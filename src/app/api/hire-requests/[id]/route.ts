import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/lib/db";

const updateHireRequestSchema = z.object({
  status: z.enum(["ACCEPTED", "DECLINED", "COMPLETED", "CANCELLED"]),
  workerResponse: z.string().trim().max(500).optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const parsed = updateHireRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid status update" },
        { status: 400 }
      );
    }

    const existing = await db.hireRequest.findUnique({
      where: { id },
      include: {
        workerProfile: { select: { userId: true } },
      },
    });

    if (!existing) {
      return NextResponse.json({ error: "Hire request not found" }, { status: 404 });
    }

    const { status: nextStatus, workerResponse } = parsed.data;
    const isWorkerOwner = existing.workerProfile.userId === session.user.id;
    const isCustomerOwner = existing.customerId === session.user.id;

    if (!isWorkerOwner && !isCustomerOwner) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (isWorkerOwner) {
      const allowedFromPending = nextStatus === "ACCEPTED" || nextStatus === "DECLINED";
      const allowedFromAccepted = nextStatus === "COMPLETED";

      if (
        (existing.status === "PENDING" && !allowedFromPending) ||
        (existing.status === "ACCEPTED" && !allowedFromAccepted) ||
        (existing.status !== "PENDING" && existing.status !== "ACCEPTED")
      ) {
        return NextResponse.json(
          { error: `Cannot change status from ${existing.status} to ${nextStatus}` },
          { status: 400 }
        );
      }
    } else if (isCustomerOwner) {
      const allowedFromPending = nextStatus === "CANCELLED";
      const allowedFromAccepted = nextStatus === "COMPLETED";

      if (
        (existing.status === "PENDING" && !allowedFromPending) ||
        (existing.status === "ACCEPTED" && !allowedFromAccepted) ||
        (existing.status !== "PENDING" && existing.status !== "ACCEPTED")
      ) {
        return NextResponse.json(
          { error: `Cannot change status from ${existing.status} to ${nextStatus}` },
          { status: 400 }
        );
      }
    }

    const updated = await db.hireRequest.update({
      where: { id },
      data: {
        status: nextStatus,
        ...(isWorkerOwner && workerResponse !== undefined ? { workerResponse } : {}),
      },
    });

    return NextResponse.json({ hireRequest: updated });
  } catch (error) {
    console.error("[HIRE_REQUEST_PATCH]", error);
    return NextResponse.json({ error: "Failed to update hire request" }, { status: 500 });
  }
}
