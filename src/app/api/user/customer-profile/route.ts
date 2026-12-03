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
    const { type, district } = body;

    if (!type || !district) {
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
      },
      create: {
        userId: session.user.id as string,
        customerType: type,
        districtId: districtRecord.id,
      },
    });

    // Update the user's role to CUSTOMER if not already set
    await db.user.update({
      where: { id: session.user.id },
      data: { role: "CUSTOMER" },
    });

    return NextResponse.json(customerProfile);
  } catch (error) {
    console.error("[CUSTOMER_PROFILE_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
