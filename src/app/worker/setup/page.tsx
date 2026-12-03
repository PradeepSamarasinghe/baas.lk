"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Camera, CheckCircle2, ChevronRight, Loader2, UploadCloud } from "lucide-react";
import { toast } from "sonner";

export default function WorkerSetupPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [referenceData, setReferenceData] = useState({ trades: [], districts: [] });

  // Form State
  const [fullName, setFullName] = useState("");
  const [bio, setBio] = useState("");
  const [yearsExperience, setYearsExperience] = useState("");
  const [baseDailyRate, setBaseDailyRate] = useState("");
  const [nicNumber, setNicNumber] = useState("");
  const [tradeId, setTradeId] = useState("");
  const [districtId, setDistrictId] = useState("");

  // Files State
  const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
  const [nicPhoto, setNicPhoto] = useState<File | null>(null);
  const [selfiePhoto, setSelfiePhoto] = useState<File | null>(null);

  useEffect(() => {
    // Redirect if not a worker
    if (status === "authenticated" && session?.user?.role !== "WORKER") {
      router.push("/");
    }
  }, [session, status, router]);

  useEffect(() => {
    // Fetch trades and districts
    fetch("/api/data/reference")
      .then((res) => res.json())
      .then((data) => setReferenceData(data))
      .catch((err) => console.error("Failed to load reference data", err));
  }, []);

  const uploadWorkerFile = async (
    file: File,
    type: "NIC" | "SELFIE" | "PROFILE_PHOTO",
    identityNumber?: string
  ) => {
    const formData = new FormData();
    formData.append("type", type);
    formData.append("file", file);
    if (identityNumber) formData.append("nicNumber", identityNumber);

    const response = await fetch("/api/user/worker-documents", {
      method: "POST",
      body: formData,
    });
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Failed to upload file.");
    }
  };

  const handleSubmit = async () => {
    if (!fullName || !tradeId || !districtId || !nicNumber || !nicPhoto || !selfiePhoto) {
      toast.error("Complete the required fields and select both identity documents.");
      return;
    }

    setIsLoading(true);
    try {
      if (profilePhoto) {
        toast.info("Uploading profile photo...");
        await uploadWorkerFile(profilePhoto, "PROFILE_PHOTO");
      }

      toast.info("Uploading private identity documents...");
      await uploadWorkerFile(nicPhoto, "NIC", nicNumber);
      await uploadWorkerFile(selfiePhoto, "SELFIE");

      // Save to database
      toast.info("Saving profile...");
      const res = await fetch("/api/worker/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          bio,
          yearsExperience: parseInt(yearsExperience) || 0,
          baseDailyRate: parseFloat(baseDailyRate) || 0,
          nicNumber,
          tradeId: parseInt(tradeId),
          districtId: parseInt(districtId),
        }),
      });

      if (!res.ok) {
        const result = await res.json();
        throw new Error(result.error || "Failed to save profile.");
      }

      toast.success("Profile setup complete!");
      router.push("/worker/dashboard");

    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : "An error occurred during setup.");
    } finally {
      setIsLoading(false);
    }
  };

  if (status === "loading") return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">

        {/* Progress Bar */}
        <div className="flex border-b border-gray-100">
          {[1, 2, 3].map((i) => (
            <div key={i} className={`flex-1 h-2 ${step >= i ? "bg-secondary" : "bg-gray-100"}`} />
          ))}
        </div>

        <div className="p-8 sm:p-12">
          {/* Header */}
          <div className="mb-10 text-center">
            <h1 className="font-display font-bold text-3xl text-primary mb-2">
              {step === 1 && "Personal Information"}
              {step === 2 && "Professional Details"}
              {step === 3 && "Identity Verification"}
            </h1>
            <p className="text-gray-500">
              {step === 1 && "Let's get to know you better. This is how customers will see you."}
              {step === 2 && "Tell us about your skills, location, and rates."}
              {step === 3 && "We need to verify your identity to keep the platform safe."}
            </p>
          </div>

          <div className="space-y-8">
            {/* Step 1: Personal Info */}
            {step === 1 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex flex-col items-center justify-center space-y-4">
                  <div className="relative w-24 h-24 rounded-full bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden">
                    {profilePhoto ? (
                      <img src={URL.createObjectURL(profilePhoto)} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <Camera className="w-8 h-8 text-gray-400" />
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setProfilePhoto(e.target.files?.[0] || null)}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  </div>
                  <span className="text-sm text-gray-500 font-medium">Upload Profile Photo</span>
                </div>

                <div className="space-y-2">
                  <Label>Full Name *</Label>
                  <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="E.g. Kamal Perera" />
                </div>

                <div className="space-y-2">
                  <Label>Bio (Optional)</Label>
                  <Textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Tell customers a bit about yourself and your work ethic..."
                    className="h-24 resize-none"
                  />
                </div>
              </div>
            )}

            {/* Step 2: Professional Details */}
            {step === 2 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Primary Trade *</Label>
                    <select
                      value={tradeId}
                      onChange={(e) => setTradeId(e.target.value)}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      <option value="">Select a trade</option>
                      {referenceData.trades.map((t: any) => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label>Years of Experience *</Label>
                    <Input type="number" min="0" value={yearsExperience} onChange={(e) => setYearsExperience(e.target.value)} placeholder="e.g. 5" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Primary District *</Label>
                    <select
                      value={districtId}
                      onChange={(e) => setDistrictId(e.target.value)}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      <option value="">Select a district</option>
                      {referenceData.districts.map((d: any) => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label>Base Daily Rate (LKR)</Label>
                    <Input type="number" min="0" value={baseDailyRate} onChange={(e) => setBaseDailyRate(e.target.value)} placeholder="e.g. 3500" />
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: KYC / Verification */}
            {step === 3 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex gap-3 text-sm text-blue-800">
                  <CheckCircle2 className="w-5 h-5 text-blue-500 flex-shrink-0" />
                  <p>Your documents are encrypted and stored securely. They are only reviewed by our admin team and will never be shared publicly.</p>
                </div>

                <div className="space-y-2">
                  <Label>NIC Number *</Label>
                  <Input value={nicNumber} onChange={(e) => setNicNumber(e.target.value)} placeholder="E.g. 199012345678 or 901234567V" />
                </div>

                <div className="space-y-2">
                  <Label>NIC image *</Label>
                  <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 flex flex-col items-center justify-center text-center relative hover:bg-gray-50 transition-colors">
                    {nicPhoto ? (
                      <div className="flex flex-col items-center gap-2">
                        <CheckCircle2 className="w-8 h-8 text-secondary" />
                        <span className="font-medium text-gray-900">{nicPhoto.name}</span>
                      </div>
                    ) : (
                      <>
                        <UploadCloud className="w-10 h-10 text-gray-400 mb-3" />
                        <p className="text-sm text-gray-600 mb-1">Select a photo or PDF of your NIC</p>
                        <p className="text-xs text-gray-400">JPG, PNG, WebP, or PDF up to 4 MB</p>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      onChange={(e) => setNicPhoto(e.target.files?.[0] || null)}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Selfie with NIC *</Label>
                  <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 flex flex-col items-center justify-center text-center relative hover:bg-gray-50 transition-colors">
                    {selfiePhoto ? (
                      <div className="flex flex-col items-center gap-2">
                        <CheckCircle2 className="w-8 h-8 text-secondary" />
                        <span className="font-medium text-gray-900">{selfiePhoto.name}</span>
                      </div>
                    ) : (
                      <>
                        <UploadCloud className="w-10 h-10 text-gray-400 mb-3" />
                        <p className="text-sm text-gray-600 mb-1">Select a selfie holding your NIC</p>
                        <p className="text-xs text-gray-400">JPG, PNG, or WebP up to 4 MB</p>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => setSelfiePhoto(e.target.files?.[0] || null)}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Navigation */}
          <div className="mt-10 flex gap-4 pt-6 border-t border-gray-100">
            {step > 1 && (
              <Button
                variant="outline"
                onClick={() => setStep(step - 1)}
                className="w-full h-12 rounded-xl font-semibold"
                disabled={isLoading}
              >
                Back
              </Button>
            )}

            {step < 3 ? (
              <Button
                onClick={() => setStep(step + 1)}
                className="w-full h-12 rounded-xl bg-primary hover:bg-primary/90 text-white font-semibold flex items-center justify-center gap-2"
              >
                Continue <ChevronRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={isLoading}
                className="w-full h-12 rounded-xl bg-secondary hover:bg-secondary/90 text-primary font-bold flex items-center justify-center gap-2"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Complete Setup"}
              </Button>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
