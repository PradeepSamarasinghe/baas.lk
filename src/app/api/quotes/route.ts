import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user?.id || session.user.role !== "WORKER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { jobId, price, estimatedDays, message } = await req.json();

    // Verify job exists and is OPEN
    const job = await db.job.findUnique({ where: { id: jobId } as any });
    if (!job || job.status !== "OPEN") {
      return NextResponse.json({ error: "Job is not open for quoting" }, { status: 400 });
    }

    // Check if quote already exists
    const existingQuote = await db.quote.findFirst({
      where: {
        jobId: jobId,
        workerId: session.user.id
      } as any
    });

    if (existingQuote) {
      return NextResponse.json({ error: "You have already quoted for this job" }, { status: 400 });
    }

    // Create quote
    const quote = await db.quote.create({
      data: {
        jobId,
        workerId: session.user.id,
        price,
        estimatedDays,
        message,
        status: "PENDING"
      } as any
    });

    return NextResponse.json({ success: true, quoteId: quote.id });
  } catch (error) {
    console.error("[QUOTE POST ERROR]", error);
    return NextResponse.json({ error: "Failed to submit quote" }, { status: 500 });
  }
}
