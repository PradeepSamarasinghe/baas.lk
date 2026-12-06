import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/auth";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const body = await req.json();
    const { type = "HOMEOWNER", district, name, phone, town } = body;

    if (!district) {
      return new NextResponse("Missing required fields", { status: 400 });
    }

    const districtRecord = await db.district.findFirst({
      where: { name: district },
    });

    if (!districtRecord) {
      return new NextResponse("Invalid district", { status: 400 });
    }

    // Upsert the customer profile for the authenticated user
    const customerProfile = await db.customerProfile.upsert({
      where: {
        userId: session.user.id,
      },
      update: {
        customerType: type,
        districtId: districtRecord.id,
        town: typeof town === "string" ? town.trim() || null : null,
      },
      create: {
        userId: session.user.id as string,
        customerType: type,
        districtId: districtRecord.id,
        town: typeof town === "string" ? town.trim() || null : null,
      },
    });

    // Update the user's role, name, and phone
    await db.user.update({
      where: { id: session.user.id },
      data: {
        role: "CUSTOMER",
        ...(typeof name === "string" && name.trim() ? { fullName: name.trim() } : {}),
        ...(typeof phone === "string" && phone.trim() ? { phone: phone.trim() } : {}),
      },
    });

    return NextResponse.json(customerProfile);
  } catch (error) {
    console.error("[CUSTOMER_PROFILE_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
