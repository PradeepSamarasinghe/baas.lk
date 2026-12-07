import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const trade = searchParams.get("trade")?.trim();
    const district = searchParams.get("district")?.trim();
    const availableOnly = searchParams.get("available") === "true";

    const workers = await db.workerProfile.findMany({
      where: {
        // Public search only ever returns VERIFIED workers
        verificationStatus: "VERIFIED",
        ...(availableOnly ? { isAvailable: true } : {}),
        ...(trade ? { trades: { some: { trade: { name: trade } } } } : {}),
        ...(district ? { district: { is: { name: district } } } : {}),
      },
      select: {
        id: true,
        bio: true,
        yearsExperience: true,
        baseDailyRate: true,
        verificationStatus: true,
        avgRating: true,
        totalReviews: true,
        jobsCompleted: true,
        profilePhotoUrl: true,
        subSkills: true,
        nvqLevel: true,
        baseTown: true,
        emergency24x7: true,
        isAvailable: true,
        createdAt: true,
        user: {
          select: {
            fullName: true,
          },
        },
        district: { select: { name: true } },
        trades: {
          select: {
            trade: { select: { name: true } },
          },
        },
        _count: {
          select: { reviews: true },
        },
        reviews: {
          select: { rating: true },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const workersWithStats = workers.map((worker) => {
      const avgRating =
        worker.reviews.length > 0
          ? worker.reviews.reduce((acc, r) => acc + r.rating, 0) / worker.reviews.length
          : 0;

      return {
        id: worker.id,
        fullName: worker.user?.fullName || "Verified Worker",
        bio: worker.bio,
        yearsExperience: worker.yearsExperience,
        baseDailyRate: worker.baseDailyRate,
        baseRate: worker.baseDailyRate,
        verificationStatus: worker.verificationStatus,
        status: worker.verificationStatus,
        profilePhotoUrl: worker.profilePhotoUrl,
        subSkills: worker.subSkills,
        nvqLevel: worker.nvqLevel,
        baseTown: worker.baseTown,
        emergency24x7: worker.emergency24x7,
        isAvailable: worker.isAvailable,
        trade: worker.trades.map(({ trade }) => trade.name),
        district: worker.district?.name ?? "",
        averageRating: parseFloat(avgRating.toFixed(1)),
        reviewCount: worker._count.reviews,
        jobsCompleted: worker.jobsCompleted,
      };
    });

    return NextResponse.json(workersWithStats);
  } catch (error) {
    console.error("[WORKERS_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
