import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user?.id || session.user.role !== "CUSTOMER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { fullName, address, districtId } = await req.json();

    // Update User name
    await db.user.update({
      where: { id: session.user.id } as any,
      data: { fullName } as any,
    });

    // Update Customer Profile
    await db.customerProfile.update({
      where: { userId: session.user.id } as any,
      data: {
        address,
        districtId,
      } as any,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[CUSTOMER SETUP ERROR]", error);
    return NextResponse.json({ error: "Failed to complete setup" }, { status: 500 });
  }
}
