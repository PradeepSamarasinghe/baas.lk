import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    const { id: jobId } = await params;

    const job = await db.job.findUnique({
      where: { id: jobId },
      select: {
        id: true,
        title: true,
        description: true,
        budgetMin: true,
        budgetMax: true,
        urgency: true,
        status: true,
        createdAt: true,
        trade: { select: { name: true } },
        district: { select: { name: true } },
        media: {
          select: { id: true, mediaType: true, mediaUrl: true },
        },
        customer: {
          select: {
            id: true,
            userId: true,
            createdAt: true,
            _count: { select: { jobs: true } },
          },
        },
      },
    });

    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    let hasQuoted = false;

    // Check if the current worker has already submitted a quote
    if (session?.user?.role === "WORKER") {
      const existingQuote = await db.quote.findFirst({
        where: {
          jobId: jobId,
          workerId: session.user.id
        } as any
      });
      hasQuoted = !!existingQuote;
    }

    return NextResponse.json({ job, hasQuoted });
  } catch (error) {
    console.error("[GET JOB ERROR]", error);
    return NextResponse.json({ error: "Failed to fetch job" }, { status: 500 });
  }
}
