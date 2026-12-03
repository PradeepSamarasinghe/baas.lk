import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/auth";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await auth();
    if (!session || !session.user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const body = await req.json();
    const { status } = body; // ACCEPTED or REJECTED

    if (!["ACCEPTED", "REJECTED"].includes(status)) {
      return new NextResponse("Invalid status", { status: 400 });
    }

    // Get the quote to verify ownership of the job
    const quote = await db.quote.findUnique({
      where: { id: id },
      include: {
        job: {
          include: { customer: true }
        }
      }
    });

    if (!quote) {
      return new NextResponse("Quote not found", { status: 404 });
    }

    if (quote.job.customer.userId !== session.user.id) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    const { milestones } = body; // Array of { title, amount }
    const updatedQuote = await db.$transaction(async (tx) => {
      const updatedQuote = await tx.quote.update({
        where: { id },
        data: { status }
      });

      if (status === "ACCEPTED") {
        // Update Job Status
        await tx.job.update({
          where: { id: quote.jobId },
          data: { status: "ASSIGNED" }
        });

        // Reject other quotes
        await tx.quote.updateMany({
          where: {
            jobId: quote.jobId,
            id: { not: id },
            status: "PENDING"
          },
          data: { status: "REJECTED" }
        });

        const existingAssignment = await tx.jobAssignment.findFirst({
          where: { quoteId: id }
        });
        const assignment = existingAssignment ?? await tx.jobAssignment.create({
          data: {
            jobId: quote.jobId,
            workerId: quote.workerId,
            quoteId: quote.id,
            agreedPrice: quote.price,
            status: "ASSIGNED"
          }
        });

        // Create Milestones
        if (milestones && Array.isArray(milestones) && milestones.length > 0) {
          await tx.milestone.createMany({
            data: milestones.map((m: { title: string; amount: string }, index: number) => ({
              jobAssignmentId: assignment.id,
              title: m.title,
              amount: parseFloat(m.amount),
              sequenceNo: index,
              status: "PENDING"
            }))
          });
        } else {
          // Default to a single 100% milestone
          await tx.milestone.create({
            data: {
              jobAssignmentId: assignment.id,
              title: "Full Payment",
              amount: quote.price,
              sequenceNo: 0,
              status: "PENDING"
            }
          });
        }
      }

      return updatedQuote;
    });

    return NextResponse.json(updatedQuote);
  } catch (error) {
    console.error("[QUOTE_STATUS_PATCH]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
