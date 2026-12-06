import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { normalizeSriLankanPhone } from "@/lib/phone";
import {
  isDevelopmentOtpPhone,
  sendPhoneVerification,
} from "@/lib/twilio-verify";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const phoneNumber =
      typeof body.phoneNumber === "string"
        ? normalizeSriLankanPhone(body.phoneNumber)
        : null;

    if (!phoneNumber) {
      return NextResponse.json(
        { error: "Enter a valid Sri Lankan mobile number." },
        { status: 400 }
      );
    }

    if (!isDevelopmentOtpPhone(phoneNumber)) {
      const rateLimit = await db.$queryRaw<{ attempts: number }[]>`
        INSERT INTO "OtpRateLimit" (
          "phoneNumber",
          "windowStartedAt",
          "attempts",
          "updatedAt"
        )
        VALUES (${phoneNumber}, CURRENT_TIMESTAMP, 1, CURRENT_TIMESTAMP)
        ON CONFLICT ("phoneNumber") DO UPDATE
        SET
          "attempts" = CASE
            WHEN "OtpRateLimit"."windowStartedAt" <= CURRENT_TIMESTAMP - INTERVAL '10 minutes' THEN 1
            ELSE "OtpRateLimit"."attempts" + 1
          END,
          "windowStartedAt" = CASE
            WHEN "OtpRateLimit"."windowStartedAt" <= CURRENT_TIMESTAMP - INTERVAL '10 minutes' THEN CURRENT_TIMESTAMP
            ELSE "OtpRateLimit"."windowStartedAt"
          END,
          "updatedAt" = CURRENT_TIMESTAMP
        RETURNING "attempts"
      `;

      if (rateLimit[0]?.attempts > 3) {
        return NextResponse.json(
          { error: "Too many code requests. Please try again in 10 minutes." },
          { status: 429 }
        );
      }
    }

    await sendPhoneVerification(phoneNumber);

    return NextResponse.json({ success: true, message: "OTP sent successfully" });
  } catch (error) {
    console.error("[OTP SEND ERROR]", error);
    return NextResponse.json(
      { error: "Unable to send a verification code. Please try again later." },
      { status: 502 }
    );
  }
}
