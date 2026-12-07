import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

const mockAuth = vi.fn();
const mockDb = {
  workerProfile: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    update: vi.fn(),
  },
  customerProfile: {
    upsert: vi.fn(),
  },
  hireRequest: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  },
  documentVerificationLog: {
    create: vi.fn(),
  },
  $transaction: vi.fn(),
};

vi.mock("@/auth", () => ({
  auth: () => mockAuth(),
}));

vi.mock("@/lib/db", () => ({
  db: mockDb,
}));

describe("Marketplace workflows", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Public worker browsing (GET /api/workers)", () => {
    it("filters by VERIFIED status and omits sensitive fields", async () => {
      mockDb.workerProfile.findMany.mockResolvedValue([
        {
          id: "w-1",
          bio: "Experienced electrician",
          yearsExperience: 5,
          baseDailyRate: 4500,
          verificationStatus: "VERIFIED",
          avgRating: 4.8,
          totalReviews: 2,
          jobsCompleted: 10,
          profilePhotoUrl: null,
          subSkills: ["Wiring"],
          nvqLevel: "NVQ Level 4",
          baseTown: "Nugegoda",
          emergency24x7: false,
          isAvailable: true,
          createdAt: new Date(),
          user: { fullName: "Kamal Perera" },
          district: { name: "Colombo" },
          trades: [{ trade: { name: "Electrician" } }],
          _count: { reviews: 2 },
          reviews: [{ rating: 5 }, { rating: 4 }],
        },
      ]);

      const { GET } = await import("@/app/api/workers/route");
      const res = await GET(new Request("http://localhost:3000/api/workers"));
      expect(res.status).toBe(200);

      expect(mockDb.workerProfile.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ verificationStatus: "VERIFIED" }),
        })
      );

      const data = await res.json();
      expect(data).toHaveLength(1);
      expect(data[0].fullName).toBe("Kamal Perera");
      expect(data[0].nicNumber).toBeUndefined();
      expect(data[0].nicUrl).toBeUndefined();
      expect(data[0].selfieUrl).toBeUndefined();
    });
  });

  describe("Hire requests permissions and statuses", () => {
    it("rejects unauthenticated hire request creation", async () => {
      mockAuth.mockResolvedValue(null);
      const { POST } = await import("@/app/api/hire-requests/route");
      const req = new NextRequest("http://localhost:3000/api/hire-requests", {
        method: "POST",
        body: JSON.stringify({}),
      });
      const res = await POST(req);
      expect(res.status).toBe(401);
    });

    it("rejects non-customer roles from sending hire requests", async () => {
      mockAuth.mockResolvedValue({ user: { id: "u-1", role: "WORKER" } });
      const { POST } = await import("@/app/api/hire-requests/route");
      const req = new NextRequest("http://localhost:3000/api/hire-requests", {
        method: "POST",
        body: JSON.stringify({
          workerProfileId: "11111111-1111-1111-1111-111111111111",
          service: "Plumbing",
          description: "Fix kitchen sink leak",
          location: "Colombo",
        }),
      });
      const res = await POST(req);
      expect(res.status).toBe(403);
    });

    it("allows customer to send hire request to verified available worker", async () => {
      mockAuth.mockResolvedValue({ user: { id: "cust-1", role: "CUSTOMER" } });
      mockDb.workerProfile.findUnique.mockResolvedValue({
        id: "11111111-1111-1111-1111-111111111111",
        userId: "worker-user-1",
        verificationStatus: "VERIFIED",
        isAvailable: true,
      });
      mockDb.customerProfile.upsert.mockResolvedValue({ userId: "cust-1" });
      mockDb.hireRequest.create.mockResolvedValue({
        id: "hr-1",
        status: "PENDING",
      });

      const { POST } = await import("@/app/api/hire-requests/route");
      const req = new NextRequest("http://localhost:3000/api/hire-requests", {
        method: "POST",
        body: JSON.stringify({
          workerProfileId: "11111111-1111-1111-1111-111111111111",
          service: "Plumbing",
          description: "Fix kitchen sink leak and replace tap",
          location: "Nugegoda",
        }),
      });
      const res = await POST(req);
      expect(res.status).toBe(201);
    });

    it("allows owning worker to accept a pending hire request", async () => {
      mockAuth.mockResolvedValue({ user: { id: "worker-user-1", role: "WORKER" } });
      mockDb.hireRequest.findUnique.mockResolvedValue({
        id: "hr-1",
        customerId: "cust-1",
        status: "PENDING",
        workerProfile: { userId: "worker-user-1" },
      });
      mockDb.hireRequest.update.mockResolvedValue({ id: "hr-1", status: "ACCEPTED" });

      const { PATCH } = await import("@/app/api/hire-requests/[id]/route");
      const req = new NextRequest("http://localhost:3000/api/hire-requests/hr-1", {
        method: "PATCH",
        body: JSON.stringify({ status: "ACCEPTED" }),
      });
      const res = await PATCH(req, { params: Promise.resolve({ id: "hr-1" }) });
      expect(res.status).toBe(200);
    });
  });

  describe("Admin-only verification", () => {
    it("blocks non-admin users from verifying workers", async () => {
      mockAuth.mockResolvedValue({ user: { id: "u-1", role: "CUSTOMER" } });
      const { POST } = await import("@/app/api/admin/workers/[id]/verify/route");
      const req = new Request("http://localhost:3000/api/admin/workers/w-1/verify", {
        method: "POST",
        body: JSON.stringify({ status: "VERIFIED" }),
      });
      const res = await POST(req, { params: Promise.resolve({ id: "w-1" }) });
      expect(res.status).toBe(403);
    });

    it("allows admin to verify worker with uploaded documents", async () => {
      mockAuth.mockResolvedValue({ user: { id: "admin-1", role: "ADMIN" } });
      mockDb.workerProfile.findUnique.mockResolvedValue({
        id: "w-1",
        nicUrl: "nic.jpg",
        selfieUrl: "selfie.jpg",
      });
      mockDb.$transaction.mockResolvedValue([{}, {}]);

      const { POST } = await import("@/app/api/admin/workers/[id]/verify/route");
      const req = new Request("http://localhost:3000/api/admin/workers/w-1/verify", {
        method: "POST",
        body: JSON.stringify({ status: "VERIFIED" }),
      });
      const res = await POST(req, { params: Promise.resolve({ id: "w-1" }) });
      expect(res.status).toBe(200);
    });
  });
});
