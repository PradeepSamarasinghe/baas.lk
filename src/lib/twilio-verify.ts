import { normalizeSriLankanPhone } from "@/lib/phone";

type VerifyResponse = {
  status?: string;
  code?: number;
};

function getDevelopmentOtp(phoneNumber: string): string | null {
  if (process.env.NODE_ENV !== "development") {
    return null;
  }

  const configuredPhone = process.env.DEV_OTP_PHONE;
  const configuredCode = process.env.DEV_OTP_CODE;

  if (!configuredPhone && !configuredCode) {
    return null;
  }

  const normalizedPhones = (configuredPhone ?? "")
    .split(",")
    .map((p) => normalizeSriLankanPhone(p.trim()))
    .filter((p): p is string => Boolean(p));

  if (normalizedPhones.length === 0 || !configuredCode || !/^\d{6}$/.test(configuredCode)) {
    throw new Error(
      "Development OTP requires a valid DEV_OTP_PHONE and six-digit DEV_OTP_CODE."
    );
  }

  return normalizedPhones.includes(phoneNumber) ? configuredCode : null;
}

export function isDevelopmentOtpPhone(phoneNumber: string): boolean {
  return getDevelopmentOtp(phoneNumber) !== null;
}

function getTwilioConfig() {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const serviceSid = process.env.TWILIO_VERIFY_SERVICE_SID;

  if (!accountSid || !authToken || !serviceSid) {
    throw new Error("Twilio Verify is not configured.");
  }

  return { accountSid, authToken, serviceSid };
}

async function requestVerify(
  action: "Verifications" | "VerificationCheck",
  params: Record<string, string>
): Promise<VerifyResponse> {
  const { accountSid, authToken, serviceSid } = getTwilioConfig();
  const authorization = Buffer.from(`${accountSid}:${authToken}`).toString("base64");
  const response = await fetch(
    `https://verify.twilio.com/v2/Services/${encodeURIComponent(serviceSid)}/${action}`,
    {
      method: "POST",
      headers: {
        Authorization: `Basic ${authorization}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams(params),
      cache: "no-store",
    }
  );
  const result = (await response.json().catch(() => null)) as VerifyResponse | null;

  if (!response.ok || !result) {
    console.error("[TWILIO_VERIFY]", {
      status: response.status,
      code: result?.code,
    });
    throw new Error("Twilio Verify request failed.");
  }

  return result;
}

export async function sendPhoneVerification(phoneNumber: string): Promise<void> {
  if (isDevelopmentOtpPhone(phoneNumber)) {
    return;
  }

  await requestVerify("Verifications", {
    To: phoneNumber,
    Channel: "sms",
  });
}

export async function checkPhoneVerification(
  phoneNumber: string,
  code: string
): Promise<boolean> {
  const developmentOtp = getDevelopmentOtp(phoneNumber);
  if (developmentOtp !== null) {
    return developmentOtp === code;
  }

  const result = await requestVerify("VerificationCheck", {
    To: phoneNumber,
    Code: code,
  });

  return result.status === "approved";
}
