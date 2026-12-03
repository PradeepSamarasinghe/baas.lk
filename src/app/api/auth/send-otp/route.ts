import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const { phoneNumber } = await req.json();

    if (!phoneNumber) {
      return NextResponse.json({ error: "Phone number is required" }, { status: 400 });
    }

    // Generate a 6-digit OTP
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Set expiry (e.g., 5 minutes)
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    // Save to database
    await db.otpRecord.create({
      data: {
        phoneNumber,
        code,
        expiresAt,
      },
    });

    // TODO: Integrate actual SMS provider (e.g., Twilio, Dialog API) here
    // For now, we mock the SMS sending for development
    console.log(`\n\n========================================`);
    console.log(`[SMS MOCK] 📱 Sent OTP ${code} to ${phoneNumber}`);
    console.log(`========================================\n\n`);

    return NextResponse.json({ success: true, message: "OTP sent successfully" });
  } catch (error) {
    console.error("[OTP ERROR]", error);
    return NextResponse.json({ error: "Failed to send OTP" }, { status: 500 });
  }
}
