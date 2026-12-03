import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const body = await req.json();
    if (body.status !== "VERIFIED" && body.status !== "REJECTED") {
      return NextResponse.json({ error: "Invalid verification status." }, { status: 400 });
    }

    const workerProfile = await db.workerProfile.findUnique({
      where: { id },
      select: { id: true, nicUrl: true, selfieUrl: true },
    });
    if (!workerProfile) {
      return NextResponse.json({ error: "Worker profile not found." }, { status: 404 });
    }

    if (body.status === "VERIFIED" && (!workerProfile.nicUrl || !workerProfile.selfieUrl)) {
      return NextResponse.json(
        { error: "Both identity documents must be uploaded before verification." },
        { status: 409 }
      );
    }

    await db.$transaction([
      db.workerProfile.update({
        where: { id },
        data: { verificationStatus: body.status },
      }),
      db.documentVerificationLog.create({
        data: {
          workerProfileId: id,
          documentType: "IDENTITY",
          reviewedById: session.user.id,
          decision: body.status,
        },
      }),
    ]);

    return NextResponse.json({ success: true, status: body.status });
  } catch (error) {
    console.error("[ADMIN_WORKER_VERIFY]", error);
    return NextResponse.json(
      { error: "Unable to update worker verification." },
      { status: 500 }
    );
  }
}
