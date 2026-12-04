import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";
import { getFileExtension, getVerifiedContentType } from "@/lib/upload-validation";

const MAX_FILE_SIZE = 4 * 1024 * 1024;
const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.user.role !== "CUSTOMER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Choose an image to upload." }, { status: 400 });
    }

    const contentType = await getVerifiedContentType(file);
    if (
      file.size <= 0 ||
      file.size > MAX_FILE_SIZE ||
      !contentType ||
      !IMAGE_TYPES.has(contentType)
    ) {
      return NextResponse.json(
        { error: "Use a valid JPG, PNG, or WebP image up to 4 MB." },
        { status: 400 }
      );
    }

    const storage = createSupabaseAdminClient();
    const filePath = `${session.user.id}/jobs/${crypto.randomUUID()}.${getFileExtension(contentType)}`;
    const { error } = await storage.storage
      .from("job-media")
      .upload(filePath, new Uint8Array(await file.arrayBuffer()), {
        contentType,
        upsert: false,
      });

    if (error) {
      console.error("[JOB_MEDIA_UPLOAD]", {
        name: error.name,
        statusCode: error.statusCode,
      });
      return NextResponse.json(
        { error: "Image storage is unavailable. Please try again later." },
        { status: 503 }
      );
    }

    const url = storage.storage.from("job-media").getPublicUrl(filePath).data.publicUrl;
    return NextResponse.json({ url });
  } catch (error) {
    console.error("[JOB_MEDIA_UPLOAD]", error);
    return NextResponse.json({ error: "Unable to upload job image." }, { status: 500 });
  }
}
