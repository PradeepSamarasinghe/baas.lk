import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user?.id || session.user.role !== "CUSTOMER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const {
      title, 
      description, 
      tradeId, 
      districtId, 
      budgetMin, 
      budgetMax, 
      urgency, 
      mediaUrls 
    } = await req.json();

    if (
      !Array.isArray(mediaUrls ?? []) ||
      (mediaUrls?.length ?? 0) > 5 ||
      (mediaUrls ?? []).some((mediaUrl: unknown) => {
        if (typeof mediaUrl !== "string" || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
          return true;
        }
        try {
          const projectUrl = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL);
          const submittedUrl = new URL(mediaUrl);
          const allowedPath = `/storage/v1/object/public/job-media/${session.user.id}/`;
          return (
            submittedUrl.origin !== projectUrl.origin ||
            !submittedUrl.pathname.startsWith(allowedPath)
          );
        } catch {
          return true;
        }
      })
    ) {
      return NextResponse.json({ error: "Invalid job images." }, { status: 400 });
    }

    // The Customer Profile userId is the same as the session user.id
    const job = await db.job.create({
      data: {
        customerId: session.user.id,
        title,
        description,
        tradeId,
        districtId,
        budgetMin,
        budgetMax,
        urgency,
        status: "OPEN",
        ...(mediaUrls && mediaUrls.length > 0 && {
          media: {
            create: mediaUrls.map((url: string) => ({
              mediaUrl: url,
              mediaType: "image",
              uploadedById: session.user.id
            }))
          }
        })
      } as any
    });

    return NextResponse.json({ success: true, jobId: job.id });
  } catch (error) {
    console.error("[POST JOB ERROR]", error);
    return NextResponse.json({ error: "Failed to post job" }, { status: 500 });
  }
}
