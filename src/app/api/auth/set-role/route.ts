import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { role } = await req.json();

    if (role !== "CUSTOMER" && role !== "WORKER") {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    }

    // Update the User record
    const user = await db.user.update({
      where: { id: session.user.id },
      data: { role },
    });

    // Create the associated profile if it doesn't exist
    if (role === "CUSTOMER") {
      // Check if profile exists
      const existingProfile = await db.customerProfile.findUnique({
        where: { userId: user.id },
      });
      if (!existingProfile) {
        await db.customerProfile.create({
          data: { userId: user.id } as any,
        });
      }
    } else if (role === "WORKER") {
      const existingProfile = await db.workerProfile.findUnique({
        where: { userId: user.id },
      });
      if (!existingProfile) {
        await db.workerProfile.create({
          data: { userId: user.id } as any,
        });
      }
    }

    return NextResponse.json({ success: true, role });
  } catch (error) {
    console.error("[SET ROLE ERROR]", error);
    return NextResponse.json({ error: "Failed to set role" }, { status: 500 });
  }
}
