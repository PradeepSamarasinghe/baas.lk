import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await req.json();
    const {
      fullName,
      bio,
      yearsExperience,
      baseDailyRate,
      nicNumber,
      tradeId,
      districtId,
      profilePhotoUrl,
      selfieUrl
    } = data;

    // Update User name
    await db.user.update({
      where: { id: session.user.id } as any,
      data: { fullName } as any,
    });

    // Update Worker Profile
    const updatedProfile = await db.workerProfile.update({
      where: { userId: session.user.id } as any,
      data: {
        bio,
        yearsExperience,
        baseDailyRate,
        nicNumber,
        districtId,
        ...(profilePhotoUrl && { profilePhotoUrl }),
        ...(selfieUrl && { selfieUrl }),
        verificationStatus: "PENDING" // Move to pending since they uploaded KYC
      } as any,
    });

    // Add Trade
    // First, check if a trade relation already exists to avoid duplicates
    const existingTrade = await db.workerTrade.findUnique({
      where: {
        workerProfileId_tradeId: {
          workerProfileId: updatedProfile.id,
          tradeId: tradeId
        }
      } as any,
    });

    if (!existingTrade) {
      await db.workerTrade.create({
        data: {
          workerProfileId: updatedProfile.id,
          tradeId: tradeId,
          yearsExperience
        } as any,
      });
    }

    // Add Service Area (District)
    const existingArea = await db.workerServiceArea.findUnique({
      where: {
        workerProfileId_districtId: {
          workerProfileId: updatedProfile.id,
          districtId: districtId
        }
      } as any,
    });

    if (!existingArea) {
      await db.workerServiceArea.create({
        data: {
          workerProfileId: updatedProfile.id,
          districtId: districtId,
        } as any,
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[WORKER SETUP ERROR]", error);
    return NextResponse.json({ error: "Failed to complete setup" }, { status: 500 });
  }
}
