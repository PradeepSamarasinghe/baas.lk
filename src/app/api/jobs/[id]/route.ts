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
      include: {
        trade: true,
        district: true,
        media: true,
        customer: {
          include: { user: true }
        }
      } as any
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
