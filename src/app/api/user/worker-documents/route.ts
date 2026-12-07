import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { Prisma } from "@prisma/client";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";
import { getFileExtension, getVerifiedContentType } from "@/lib/upload-validation";

const MAX_FILE_SIZE = 4 * 1024 * 1024;

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.user.role !== "WORKER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const formData = await req.formData();
    const type = formData.get("type");
    const file = formData.get("file");
    const nicNumber = formData.get("nicNumber");

    if (
      typeof type !== "string" ||
      !["NIC", "SELFIE", "CERTIFICATE", "PROFILE_PHOTO"].includes(type) ||
      !(file instanceof File)
    ) {
      return NextResponse.json(
        { error: "A valid document type and file are required." },
        { status: 400 }
      );
    }

    if (
      type === "NIC" &&
      (typeof nicNumber !== "string" ||
        !/^(?:\d{12}|\d{9}[vVxX])$/.test(nicNumber.trim()))
    ) {
      return NextResponse.json({ error: "Enter a valid NIC number." }, { status: 400 });
    }

    const contentType = await getVerifiedContentType(file);
    if (
      file.size <= 0 ||
      file.size > MAX_FILE_SIZE ||
      !contentType ||
      ((type === "SELFIE" || type === "PROFILE_PHOTO") &&
        contentType === "application/pdf")
    ) {
      return NextResponse.json(
        { error: "Use a valid JPG, PNG, WebP, or PDF file up to 4 MB. Photos must be images." },
        { status: 400 }
      );
    }

    const workerProfile = await db.workerProfile.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    });

    if (!workerProfile) {
      return NextResponse.json({ error: "Worker profile not found." }, { status: 404 });
    }

    const storage = createSupabaseAdminClient();
    const bucket = type === "PROFILE_PHOTO" ? "profiles" : "kyc-documents";
    const filePath = `${session.user.id}/${type.toLowerCase()}/${crypto.randomUUID()}.${getFileExtension(contentType)}`;
    const { error: uploadError } = await storage.storage
      .from(bucket)
      .upload(filePath, new Uint8Array(await file.arrayBuffer()), {
        contentType,
        upsert: false,
      });

    if (uploadError) {
      console.error("[WORKER_DOCUMENT_UPLOAD]", {
        name: uploadError.name,
        statusCode: uploadError.statusCode,
      });
      return NextResponse.json(
        { error: "Document storage is unavailable. Please try again later." },
        { status: 503 }
      );
    }

    let uploadedProfilePhotoUrl: string | null = null;
    try {
      const updateData: Prisma.WorkerProfileUpdateInput = {};

      switch (type) {
        case "NIC":
          updateData.nicUrl = filePath;
          updateData.nicNumber = (nicNumber as string).trim().toUpperCase();
          break;
        case "SELFIE":
          updateData.selfieUrl = filePath;
          break;
        case "CERTIFICATE":
          updateData.certificates = { push: filePath };
          break;
        case "PROFILE_PHOTO":
          uploadedProfilePhotoUrl = storage.storage
            .from(bucket)
            .getPublicUrl(filePath).data.publicUrl;
          updateData.profilePhotoUrl = uploadedProfilePhotoUrl;
          break;
      }

      if (type !== "PROFILE_PHOTO") {
        updateData.verificationStatus = "PENDING";
      }

      await db.workerProfile.update({
        where: { userId: session.user.id },
        data: updateData,
      });
    } catch (error) {
      const { error: cleanupError } = await storage.storage
        .from(bucket)
        .remove([filePath]);
      if (cleanupError) {
        console.error("[WORKER_DOCUMENT_CLEANUP]", {
          name: cleanupError.name,
          statusCode: cleanupError.statusCode,
        });
      }
      throw error;
    }

    return NextResponse.json({
      success: true,
      ...(type === "PROFILE_PHOTO" ? { profilePhotoUrl: uploadedProfilePhotoUrl } : {}),
    });
  } catch (error) {
    console.error("[UPLOAD_DOC_POST]", error);
    return NextResponse.json({ error: "Unable to save document." }, { status: 500 });
  }
}
