import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    const { id: jobId } = await params;

    if (!session?.user?.id || session.user.role !== "CUSTOMER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { quoteId } = await req.json();

    if (!quoteId) {
      return NextResponse.json({ error: "Quote ID is required" }, { status: 400 });
    }

    // Wrap everything in a Prisma transaction
    await db.$transaction(async (tx: any) => {
      // 1. Verify job belongs to customer and is OPEN
      const job = await tx.job.findUnique({
        where: { id: jobId }
      });

      if (!job || job.customerId !== session.user.id) {
        throw new Error("Job not found or unauthorized");
      }

      if (job.status !== "OPEN") {
        throw new Error("Job is no longer open");
      }

      // 2. Verify quote belongs to this job
      const quote = await tx.quote.findUnique({
        where: { id: quoteId }
      });

      if (!quote || quote.jobId !== jobId) {
        throw new Error("Invalid quote");
      }

      // 3. Update the Job status
      await tx.job.update({
        where: { id: jobId },
        data: { status: "ASSIGNED" }
      });

      // 4. Update Quote status to ACCEPTED
      await tx.quote.update({
        where: { id: quoteId },
        data: { status: "ACCEPTED" }
      });

      // 5. Reject all other quotes for this job
      await tx.quote.updateMany({
        where: {
          jobId: jobId,
          id: { not: quoteId }
        },
        data: { status: "REJECTED" }
      });

      // 6. Create the Job Assignment
      await tx.jobAssignment.create({
        data: {
          jobId: jobId,
          workerId: quote.workerId,
          quoteId: quote.id,
          agreedPrice: quote.price,
          status: "ASSIGNED"
        }
      });
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("[HIRE WORKER ERROR]", error);
    return NextResponse.json({ error: error.message || "Failed to hire worker" }, { status: 500 });
  }
}
