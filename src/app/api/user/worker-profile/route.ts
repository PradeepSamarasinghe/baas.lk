import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/auth";

export async function PATCH(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.user.role !== "WORKER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    if (typeof body.isAvailable !== "boolean") {
      return NextResponse.json({ error: "isAvailable must be a boolean" }, { status: 400 });
    }

    const updated = await db.workerProfile.update({
      where: { userId: session.user.id },
      data: { isAvailable: body.isAvailable },
      select: { id: true, isAvailable: true },
    });

    return NextResponse.json({ workerProfile: updated });
  } catch (error) {
    console.error("[WORKER_PROFILE_PATCH]", error);
    return NextResponse.json({ error: "Failed to update availability" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const body = await req.json();
    const {
      name,
      profilePhotoUrl,
      phone,
      whatsappNumber,
      trade,
      baseRate,
      experience,
      yearsExperience,
      subSkills,
      nvqLevel,
      district,
      baseTown,
      coverEntireDistrict,
      workingTowns,
      transportMethod,
      emergency24x7,
    } = body;
    const tradeNames = (Array.isArray(trade) ? trade : [trade]).filter(
      (item): item is string => typeof item === "string" && item.trim().length > 0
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

    const parsedYearsExp =
      yearsExperience === "" || yearsExperience === undefined || yearsExperience === null
        ? null
        : Number(yearsExperience);

    const uniqueTradeNames = [...new Set(tradeNames.map((item) => item.trim()))];
    const bio = typeof experience === "string" ? experience.trim() || null : null;
    const cleanSubSkills = Array.isArray(subSkills)
      ? subSkills.filter((s): s is string => typeof s === "string" && s.trim().length > 0)
      : [];

    await db.trade.createMany({
      data: uniqueTradeNames.map((tradeName) => ({
        name: tradeName,
        category: "General",
        isActive: true,
      })),
      skipDuplicates: true,
    });

    const tradeRecords = await db.trade.findMany({
      where: { name: { in: uniqueTradeNames }, isActive: true },
    });

    let resolvedDistrict = await db.district.findFirst({
      where: { name: districtName },
    });
    if (!resolvedDistrict) {
      resolvedDistrict = await db.district.create({
        data: { name: districtName, province: "Sri Lanka" },
      });
    }

    const tradesByName = new Map(tradeRecords.map((record) => [record.name, record]));
    const workerProfile = await db.workerProfile.upsert({
      where: { userId: session.user.id },
      update: {
        districtId: resolvedDistrict.id,
        baseDailyRate: parsedBaseRate,
        bio,
        yearsExperience: Number.isFinite(parsedYearsExp) ? parsedYearsExp : null,
        profilePhotoUrl: typeof profilePhotoUrl === "string" ? profilePhotoUrl.trim() || null : null,
        whatsappNumber: typeof whatsappNumber === "string" ? whatsappNumber.trim() || null : null,
        subSkills: cleanSubSkills,
        nvqLevel: typeof nvqLevel === "string" ? nvqLevel.trim() || null : null,
        baseTown: typeof baseTown === "string" ? baseTown.trim() || null : null,
        coverEntireDistrict: Boolean(coverEntireDistrict),
        transportMethod: typeof transportMethod === "string" ? transportMethod.trim() || null : null,
        emergency24x7: Boolean(emergency24x7),
      },
      create: {
        userId: session.user.id,
        districtId: resolvedDistrict.id,
        baseDailyRate: parsedBaseRate,
        bio,
        yearsExperience: Number.isFinite(parsedYearsExp) ? parsedYearsExp : null,
        profilePhotoUrl: typeof profilePhotoUrl === "string" ? profilePhotoUrl.trim() || null : null,
        whatsappNumber: typeof whatsappNumber === "string" ? whatsappNumber.trim() || null : null,
        subSkills: cleanSubSkills,
        nvqLevel: typeof nvqLevel === "string" ? nvqLevel.trim() || null : null,
        baseTown: typeof baseTown === "string" ? baseTown.trim() || null : null,
        coverEntireDistrict: Boolean(coverEntireDistrict),
        transportMethod: typeof transportMethod === "string" ? transportMethod.trim() || null : null,
        emergency24x7: Boolean(emergency24x7),
      },
    });

    await db.workerTrade.deleteMany({
      where: { workerProfileId: workerProfile.id },
    });
    await db.workerTrade.createMany({
      data: [...tradesByName.values()].map(({ id }) => ({
        workerProfileId: workerProfile.id,
        tradeId: id,
      })),
    });

    await db.user.update({
      where: { id: session.user.id },
      data: {
        role: "WORKER",
        ...(typeof name === "string" && name.trim() ? { fullName: name.trim() } : {}),
        ...(typeof phone === "string" && phone.trim() ? { phone: phone.trim() } : {}),
      },
    });

    return NextResponse.json(workerProfile);
  } catch (error) {
    console.error("[WORKER_PROFILE_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
