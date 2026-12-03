import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/auth";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const body = await req.json();
    const { trade, district, baseRate, experience } = body;
    const tradeNames = (Array.isArray(trade) ? trade : [trade]).filter(
      (name): name is string => typeof name === "string" && name.trim().length > 0
    );
    const districtName = typeof district === "string" ? district.trim() : "";

    if (tradeNames.length === 0 || !districtName) {
      return new NextResponse("Missing required fields", { status: 400 });
    }

    const parsedBaseRate =
      baseRate === "" || baseRate === undefined || baseRate === null
        ? null
        : Number(baseRate);

    if (parsedBaseRate !== null && (!Number.isFinite(parsedBaseRate) || parsedBaseRate < 0)) {
      return new NextResponse("Invalid base rate", { status: 400 });
    }

    const uniqueTradeNames = [...new Set(tradeNames.map((name) => name.trim()))];
    const [tradeRecords, districtRecord] = await Promise.all([
      db.trade.findMany({
        where: { name: { in: uniqueTradeNames }, isActive: true },
      }),
      db.district.findFirst({ where: { name: districtName } }),
    ]);

    const tradesByName = new Map(tradeRecords.map((record) => [record.name, record]));
    if (!districtRecord || uniqueTradeNames.some((name) => !tradesByName.has(name))) {
      return new NextResponse("Invalid trade or district", { status: 400 });
    }

    const bio = typeof experience === "string" ? experience.trim() || null : null;
    const workerProfile = await db.$transaction(async (tx) => {
      const profile = await tx.workerProfile.upsert({
        where: { userId: session.user.id },
        update: {
          districtId: districtRecord.id,
          baseDailyRate: parsedBaseRate,
          bio,
        },
        create: {
          userId: session.user.id,
          districtId: districtRecord.id,
          baseDailyRate: parsedBaseRate,
          bio,
        },
      });

      await tx.workerTrade.deleteMany({
        where: { workerProfileId: profile.id },
      });
      await tx.workerTrade.createMany({
        data: [...tradesByName.values()].map(({ id }) => ({
          workerProfileId: profile.id,
          tradeId: id,
        })),
      });
      await tx.user.update({
        where: { id: session.user.id },
        data: { role: "WORKER" },
      });

      return profile;
    });

    return NextResponse.json(workerProfile);
  } catch (error) {
    console.error("[WORKER_PROFILE_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
