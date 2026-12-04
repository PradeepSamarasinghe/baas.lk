type VerifyResponse = {
  status?: string;
  code?: number;
};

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
  await requestVerify("Verifications", {
    To: phoneNumber,
    Channel: "sms",
  });
}

export async function checkPhoneVerification(
  phoneNumber: string,
  code: string
): Promise<boolean> {
  const result = await requestVerify("VerificationCheck", {
    To: phoneNumber,
    Code: code,
  });

  return result.status === "approved";
}
