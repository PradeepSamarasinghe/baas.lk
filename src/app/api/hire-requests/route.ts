import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/lib/db";

const createHireRequestSchema = z.object({
  workerProfileId: z.string().uuid("Invalid worker ID"),
  service: z.string().trim().min(2, "Service is required").max(120),
  description: z.string().trim().min(10, "Please describe the job (at least 10 characters)").max(2000),
  location: z.string().trim().min(2, "Location is required").max(200),
  preferredDate: z.string().optional().nullable(),
  budget: z.union([z.number(), z.string()]).optional().nullable(),
});

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const role = session.user.role;

    if (role === "WORKER") {
      const workerProfile = await db.workerProfile.findUnique({
        where: { userId: session.user.id },
        select: { id: true },
      });

      if (!workerProfile) {
        return NextResponse.json({ hireRequests: [] });
      }

      const hireRequests = await db.hireRequest.findMany({
        where: { workerProfileId: workerProfile.id },
        include: {
          customer: {
            select: {
              userId: true,
              town: true,
              district: { select: { name: true } },
              user: { select: { fullName: true, phone: true } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      });

      return NextResponse.json({ hireRequests });
    }

    if (role === "CUSTOMER" || role === "CONTRACTOR") {
      const hireRequests = await db.hireRequest.findMany({
        where: { customerId: session.user.id },
        include: {
          workerProfile: {
            select: {
              id: true,
              profilePhotoUrl: true,
              baseDailyRate: true,
              verificationStatus: true,
              whatsappNumber: true,
              district: { select: { name: true } },
              user: { select: { fullName: true, phone: true } },
              trades: { select: { trade: { select: { name: true } } } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      });

      const sanitized = hireRequests.map((req) => {
        const canSeeContact = req.status === "ACCEPTED" || req.status === "COMPLETED";
        return {
          ...req,
          workerProfile: {
            ...req.workerProfile,
            whatsappNumber: canSeeContact ? req.workerProfile.whatsappNumber : null,
            user: {
              fullName: req.workerProfile.user.fullName,
              phone: canSeeContact ? req.workerProfile.user.phone : null,
            },
          },
        };
      });

      return NextResponse.json({ hireRequests: sanitized });
    }

    if (role === "ADMIN") {
      const hireRequests = await db.hireRequest.findMany({
        include: {
          customer: {
            select: { user: { select: { fullName: true, phone: true } } },
          },
          workerProfile: {
            select: { user: { select: { fullName: true, phone: true } } },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 100,
      });
      return NextResponse.json({ hireRequests });
    }

    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  } catch (error) {
    console.error("[HIRE_REQUESTS_GET]", error);
    return NextResponse.json({ error: "Failed to load hire requests" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.user.role !== "CUSTOMER" && session.user.role !== "CONTRACTOR") {
      return NextResponse.json(
        { error: "Only customers can send hire requests" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = createHireRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid request data" },
        { status: 400 }
      );
    }

    const { workerProfileId, service, description, location, preferredDate, budget } = parsed.data;

    const workerProfile = await db.workerProfile.findUnique({
      where: { id: workerProfileId },
      select: { id: true, userId: true, verificationStatus: true, isAvailable: true },
    });

    if (!workerProfile) {
      return NextResponse.json({ error: "Worker not found" }, { status: 404 });
    }

    if (workerProfile.userId === session.user.id) {
      return NextResponse.json({ error: "You cannot hire yourself" }, { status: 400 });
    }

    if (workerProfile.verificationStatus !== "VERIFIED") {
      return NextResponse.json(
        { error: "This worker is not yet verified for public hiring" },
        { status: 400 }
      );
    }

    if (!workerProfile.isAvailable) {
      return NextResponse.json(
        { error: "This worker is currently unavailable for new work" },
        { status: 400 }
      );
    }

    let parsedDate: Date | null = null;
    if (preferredDate) {
      const d = new Date(preferredDate);
      if (Number.isNaN(d.getTime())) {
        return NextResponse.json({ error: "Invalid preferred date" }, { status: 400 });
      }
      parsedDate = d;
    }

    let parsedBudget: number | null = null;
    if (budget !== undefined && budget !== null && budget !== "") {
      const num = Number(budget);
      if (!Number.isFinite(num) || num < 0) {
        return NextResponse.json({ error: "Invalid budget amount" }, { status: 400 });
      }
      parsedBudget = num;
    }

    // Ensure customer profile exists
    await db.customerProfile.upsert({
      where: { userId: session.user.id },
      update: {},
      create: { userId: session.user.id },
    });

    const hireRequest = await db.hireRequest.create({
      data: {
        customerId: session.user.id,
        workerProfileId,
        service,
        description,
        location,
        preferredDate: parsedDate,
        budget: parsedBudget,
        status: "PENDING",
      },
    });

    return NextResponse.json({ hireRequest }, { status: 201 });
  } catch (error) {
    console.error("[HIRE_REQUESTS_POST]", error);
    return NextResponse.json({ error: "Failed to create hire request" }, { status: 500 });
  }
}
