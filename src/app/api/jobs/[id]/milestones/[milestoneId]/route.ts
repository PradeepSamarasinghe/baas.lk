import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/auth";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string; milestoneId: string }> }
) {
  try {
    const { id, milestoneId } = await params;
    const session = await auth();
    if (!session || !session.user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const body = await req.json();
    const status = body.status;

    if (status === "RELEASED") {
      return NextResponse.json(
        { error: "Payments are not enabled for this launch." },
        { status: 409 }
      );
    }
    if (status !== "SUBMITTED" && status !== "APPROVED") {
      return NextResponse.json({ error: "Invalid status transition." }, { status: 400 });
    }

    const milestone = await db.milestone.findFirst({
      where: { id: milestoneId, jobAssignment: { jobId: id } },
      include: { jobAssignment: { select: { workerId: true } } },
    });
    if (!milestone) {
      return NextResponse.json({ error: "Milestone not found." }, { status: 404 });
    }

    if (status === "SUBMITTED") {
      if (milestone.jobAssignment.workerId !== session.user.id) {
        return NextResponse.json({ error: "Forbidden." }, { status: 403 });
      }
      if (milestone.status !== "PENDING") {
        return NextResponse.json({ error: "Milestone is not pending." }, { status: 409 });
      }

      const updated = await db.milestone.updateMany({
        where: { id: milestoneId, status: "PENDING" },
        data: { status: "SUBMITTED" },
      });
      if (updated.count !== 1) {
        return NextResponse.json({ error: "Milestone has already changed." }, { status: 409 });
      }

      return NextResponse.json(
        await db.milestone.findUnique({ where: { id: milestoneId } })
      );
    }

    const job = await db.job.findFirst({
      where: { id, customerId: session.user.id },
    });
    if (!job) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }
    if (milestone.status !== "SUBMITTED") {
      return NextResponse.json(
        { error: "Only submitted work can be approved." },
        { status: 409 }
      );
    }

    const updatedMilestone = await db.$transaction(async (tx) => {
      const updated = await tx.milestone.updateMany({
        where: { id: milestoneId, status: "SUBMITTED" },
        data: { status: "APPROVED" },
      });
      if (updated.count !== 1) {
        return null;
      }

      const unapprovedCount = await tx.milestone.count({
        where: {
          jobAssignment: { jobId: id },
          status: { not: "APPROVED" },
        },
      });
      if (unapprovedCount === 0) {
        await tx.job.update({ where: { id }, data: { status: "COMPLETED" } });
      }

      return tx.milestone.findUnique({ where: { id: milestoneId } });
    });
    if (!updatedMilestone) {
      return NextResponse.json({ error: "Milestone has already changed." }, { status: 409 });
    }
    return NextResponse.json(updatedMilestone);
  } catch (error) {
    console.error("[MILESTONE_SUBMIT_PATCH]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
