"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Hammer, Loader2, Phone, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<"PHONE" | "OTP">("PHONE");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length < 9) {
      toast.error("Please enter a valid phone number");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber: phone }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("OTP code sent successfully!");
        setStep("OTP");
      } else {
        toast.error(data.error || "Failed to send OTP");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) {
      toast.error("Please enter the 6-digit code");
      return;
    }

    setIsLoading(true);
    try {
      const result = await signIn("credentials", {
        phoneNumber: phone,
        code: otp,
        redirect: false,
      });

      if (result?.error) {
        toast.error("Invalid or expired OTP");
      } else {
        toast.success("Logged in successfully!");
        // The auth.ts logic determines if they have a role yet.
        // Usually, we'd check their role, but for now we redirect to a unified entry point
        // or a role-check endpoint that forwards them correctly.
        router.push("/auth/role-check");
        router.refresh();
      }
    } catch {
      toast.error("Authentication failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="p-8 sm:p-10">
          
          {/* Logo & Header */}
          <div className="flex flex-col items-center text-center mb-8">
            <Link href="/" className="flex items-center gap-2 mb-6">
              <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
                <Hammer className="w-6 h-6 text-secondary" />
              </div>
              <span className="font-display font-black text-2xl tracking-tight text-primary">
                BAAS<span className="text-secondary">.LK</span>
              </span>
            </Link>
            
            <h1 className="font-display font-bold text-2xl text-gray-900 mb-2">
              {step === "PHONE" ? "Sign in or create an account" : "Verify Phone Number"}
            </h1>
            <p className="text-gray-500 text-sm">
              {step === "PHONE" 
                ? "Enter your phone number to sign in or create an account."
                : `We sent a 6-digit code to ${phone}`
              }
            </p>
          </div>

          {/* Form Content */}
          {step === "PHONE" ? (
            <form onSubmit={handleSendOtp} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Phone Number</label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <Phone className="w-5 h-5" />
                  </div>
                  <Input
                    type="tel"
                    placeholder="07X XXX XXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="pl-10 h-12 rounded-xl border-gray-200 focus-visible:ring-secondary"
                    required
                  />
                </div>
              </div>

              <Button 
                type="submit" 
                disabled={isLoading}
                className="w-full h-12 rounded-xl bg-primary hover:bg-primary/90 text-white font-semibold text-[15px]"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Send Code"}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-6 flex flex-col items-center">
              <div className="space-y-2 w-full flex flex-col items-center">
                <label className="text-sm font-medium text-gray-700 self-start">Secure Code</label>
                <InputOTP maxLength={6} value={otp} onChange={setOtp} className="gap-2">
                  <InputOTPGroup>
                    <InputOTPSlot index={0} className="w-12 h-14 text-xl rounded-lg border-gray-200 focus:ring-secondary" />
                    <InputOTPSlot index={1} className="w-12 h-14 text-xl rounded-lg border-gray-200 focus:ring-secondary" />
                    <InputOTPSlot index={2} className="w-12 h-14 text-xl rounded-lg border-gray-200 focus:ring-secondary" />
                    <InputOTPSlot index={3} className="w-12 h-14 text-xl rounded-lg border-gray-200 focus:ring-secondary" />
                    <InputOTPSlot index={4} className="w-12 h-14 text-xl rounded-lg border-gray-200 focus:ring-secondary" />
                    <InputOTPSlot index={5} className="w-12 h-14 text-xl rounded-lg border-gray-200 focus:ring-secondary" />
                  </InputOTPGroup>
                </InputOTP>
              </div>

              <Button 
                type="submit" 
                disabled={isLoading || otp.length !== 6}
                className="w-full h-12 rounded-xl bg-primary hover:bg-primary/90 text-white font-semibold text-[15px]"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Verify & Sign In"}
              </Button>

              <button 
                type="button" 
                onClick={() => setStep("PHONE")}
                className="text-sm text-gray-500 hover:text-primary font-medium"
              >
                Change phone number
              </button>
            </form>
          )}

          <div className="mt-8 flex items-center justify-center gap-2 text-xs text-gray-400">
            <ShieldCheck className="w-4 h-4" />
            <span>Secure, encrypted login</span>
          </div>

        </div>
      </div>
    </div>
  );
}
