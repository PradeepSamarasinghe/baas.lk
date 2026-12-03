import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";

async function createDocumentLink(
  storage: ReturnType<typeof createSupabaseAdminClient>,
  path: string
) {
  const { data, error } = await storage.storage
    .from("kyc-documents")
    .createSignedUrl(path, 300);
  if (error || !data) {
    throw new Error("Unable to create private document links.");
  }
  return data.signedUrl;
}

export async function GET(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const storage = createSupabaseAdminClient();
    const pendingWorkers = await db.workerProfile.findMany({
      where: {
        verificationStatus: "PENDING",
        nicUrl: { not: null },
        selfieUrl: { not: null },
      },
      include: {
        user: { select: { fullName: true, phone: true } },
        district: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    const workers = await Promise.all(
      pendingWorkers.map(async ({ nicUrl, selfieUrl, certificates, ...worker }) => {
        if (!nicUrl || !selfieUrl) {
          throw new Error("Pending worker is missing identity documents.");
        }

        const [nicPreviewUrl, selfiePreviewUrl, certificatePreviewUrls] =
          await Promise.all([
            createDocumentLink(storage, nicUrl),
            createDocumentLink(storage, selfieUrl),
            Promise.all(certificates.map((path) => createDocumentLink(storage, path))),
          ]);

        return {
          ...worker,
          nicPreviewUrl,
          selfiePreviewUrl,
          certificatePreviewUrls,
        };
      })
    );

    return NextResponse.json({ workers });
  } catch (error) {
    console.error("[GET PENDING WORKERS ERROR]", error);
    return NextResponse.json({ error: "Failed to fetch workers" }, { status: 500 });
  }
}
