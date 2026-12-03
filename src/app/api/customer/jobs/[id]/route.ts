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

    if (!session?.user?.id || session.user.role !== "CUSTOMER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Ensure the job belongs to the customer
    const job = await db.job.findUnique({
      where: {
        id: jobId,
        customerId: session.user.id
      } as any,
      include: {
        trade: true,
        district: true,
        media: true,
      } as any
    });

    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    // Fetch quotes for this job
    const quotes = await db.quote.findMany({
      where: { jobId },
      include: {
        worker: {
          select: {
            id: true,
            fullName: true,
            workerProfile: {
              select: {
                profilePhotoUrl: true,
                avgRating: true,
                jobsCompleted: true,
                verificationStatus: true,
              },
            },
          },
        }
      },
      orderBy: { price: 'asc' } // Show lowest quotes first
    } as any);

    return NextResponse.json({ job, quotes });
  } catch (error) {
    console.error("[GET CUSTOMER JOB ERROR]", error);
    return NextResponse.json({ error: "Failed to fetch job" }, { status: 500 });
  }
}
