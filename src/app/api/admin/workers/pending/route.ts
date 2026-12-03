import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const pendingWorkers = await db.workerProfile.findMany({
      where: { verificationStatus: "PENDING" },
      include: {
        user: true,
        district: true
      },
      orderBy: { createdAt: 'desc' }
    } as any);

    return NextResponse.json({ workers: pendingWorkers });
  } catch (error) {
    console.error("[GET PENDING WORKERS ERROR]", error);
    return NextResponse.json({ error: "Failed to fetch workers" }, { status: 500 });
  }
}
