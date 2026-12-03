import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { Prisma } from "@prisma/client";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { type, url } = await req.json();

    if (!type || !url) {
      return new NextResponse("Missing document type or URL", { status: 400 });
    }

    const updateData: Prisma.WorkerProfileUpdateInput = {
      verificationStatus: "PENDING",
    };

    switch (type) {
      case "NIC":
        updateData.nicUrl = url;
        break;
      case "SELFIE":
        updateData.selfieUrl = url;
        break;
      case "CERTIFICATE":
        updateData.certificates = { push: url };
        break;
      default:
        return new NextResponse("Invalid document type", { status: 400 });
    }

    const workerProfile = await db.workerProfile.update({
      where: { userId: session.user.id },
      data: updateData,
    });

    return NextResponse.json(workerProfile);
  } catch (error) {
    console.error("[UPLOAD_DOC_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
