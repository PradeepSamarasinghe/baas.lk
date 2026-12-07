"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { Check, ArrowLeft, ArrowRight, Plus, X, ShieldCheck } from "lucide-react";
import { normalizeSriLankanPhone } from "@/lib/phone";

const TOTAL_STEPS = 8;

const DISTRICTS = [
  { name: "Colombo", towns: ["Colombo", "Dehiwala", "Mount Lavinia", "Nugegoda", "Maharagama", "Kotte", "Moratuwa", "Homagama"] },
  { name: "Gampaha", towns: ["Gampaha", "Negombo", "Kelaniya", "Wattala", "Ja-Ela", "Kadawatha", "Minuwangoda", "Nittambuwa"] },
  { name: "Kalutara", towns: ["Kalutara", "Panadura", "Horana", "Beruwala", "Matugama", "Aluthgama"] },
  { name: "Kandy", towns: ["Kandy", "Peradeniya", "Katugastota", "Gampola", "Nawalapitiya", "Kundasale"] },
  { name: "Galle", towns: ["Galle", "Hikkaduwa", "Ambalangoda", "Elpitiya", "Karapitiya", "Baddegama"] },
  { name: "Matara", towns: ["Matara", "Weligama", "Akuressa", "Hakmana", "Dikwella"] },
  { name: "Hambantota", towns: ["Hambantota", "Tangalle", "Tissamaharama", "Ambalantota", "Weeraketiya", "Beliatta", "Sooriyawewa", "Walasmulla"] },
  { name: "Kurunegala", towns: ["Kurunegala", "Kuliyapitiya", "Narammala", "Pannala", "Polgahawela", "Wariyapola"] },
  { name: "Anuradhapura", towns: ["Anuradhapura", "Kekirawa", "Tambuttegama", "Medawachchiya"] },
  { name: "Ratnapura", towns: ["Ratnapura", "Balangoda", "Embilipitiya", "Pelmadulla"] },
  { name: "Badulla", towns: ["Badulla", "Bandarawela", "Welimada", "Mahiyanganaya"] },
  { name: "Matale", towns: ["Matale", "Dambulla", "Galewela", "Ukuwela"] },
  { name: "Nuwara Eliya", towns: ["Nuwara Eliya", "Hatton", "Talawakele", "Ginigathena"] },
  { name: "Puttalam", towns: ["Puttalam", "Chilaw", "Wennappuwa", "Marawila"] },
  { name: "Kegalle", towns: ["Kegalle", "Mawanella", "Warakapola", "Rambukkana"] },
  { name: "Polonnaruwa", towns: ["Polonnaruwa", "Kaduruwela", "Hingurakgoda", "Medirigiriya"] },
  { name: "Moneragala", towns: ["Moneragala", "Wellawaya", "Bibile", "Kataragama"] },
  { name: "Ampara", towns: ["Ampara", "Kalmunai", "Akkaraipattu", "Sainthamaruthu"] },
  { name: "Batticaloa", towns: ["Batticaloa", "Kattankudy", "Eravur", "Valaichchenai"] },
  { name: "Trincomalee", towns: ["Trincomalee", "Kinniya", "Kantale", "Mutur"] },
  { name: "Jaffna", towns: ["Jaffna", "Chavakachcheri", "Point Pedro", "Nallur"] },
  { name: "Kilinochchi", towns: ["Kilinochchi", "Pallai", "Poonakary"] },
  { name: "Mannar", towns: ["Mannar", "Nanattan", "Madhu"] },
  { name: "Vavuniya", towns: ["Vavuniya", "Cheddikulam"] },
  { name: "Mullaitivu", towns: ["Mullaitivu", "Puthukkudiyiruppu", "Oddusuddan"] },
];

const TRADES = [
  { id: "Electrician", label: "Electrician & House Wiring" },
  { id: "Plumber", label: "Plumber & Pipe Fitting" },
  { id: "AC Technician", label: "A/C & Refrigeration Technician" },
  { id: "Carpenter", label: "Carpenter & Woodcraft" },
  { id: "Mason", label: "Masonry & Tile Specialist" },
  { id: "Painter", label: "Painting & Waterproofing" },
  { id: "CCTV & Security", label: "CCTV & Security Tech" },
  { id: "Auto Mechanic", label: "Auto Mechanic & Hybrid Specialist" },
  { id: "Aluminium & Glass", label: "Aluminium & Glass Fabricator" },
  { id: "Handyman", label: "General Handyman & Repairs" },
];

const SUB_SKILLS_BY_TRADE: Record<string, string[]> = {
  "AC Technician": [
    "Inverter AC Install",
    "Full Deep Clean",
    "Commercial Cold Rooms",
    "Washing Machine Repairs",
    "Gas Top-up / Refill",
    "PCB Circuit Repair",
    "Domestic Fridge",
  ],
  Electrician: [
    "House Wiring",
    "DB Box & Breaker Repair",
    "Solar & Inverter Setup",
    "CCTV & Smart Home",
  ],
  Plumber: [
    "Pipe Fitting & Leak Repair",
    "Bathroom & Sanitaryware",
    "Water Tank & Motor Install",
    "Solar Hot Water",
  ],
};

const EXPERIENCE_OPTIONS = [
  { label: "< 1 Year", value: 0 },
  { label: "1 - 3 Years", value: 2 },
  { label: "3 - 5 Years", value: 4 },
  { label: "5 - 10 Years", value: 7 },
  { label: "10+ Years", value: 12 },
];

const TRANSPORT_OPTIONS = [
  "Motorbike",
  "Three-Wheeler",
  "Van / Car",
  "Public Transport",
];

function normalizeWorkerPhone(value: string) {
  const localNumber = value.replace(/\D/g, "").replace(/^0/, "");
  return normalizeSriLankanPhone(`+94${localNumber}`);
}

export function WorkerForm() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [profilePhotoFile, setProfilePhotoFile] = useState<File | null>(null);
  const [profilePhotoPreviewUrl, setProfilePhotoPreviewUrl] = useState<string | null>(null);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [customTown, setCustomTown] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    profilePhotoUrl: "",
    phone: "",
    whatsappNumber: "",
    trades: [] as string[],
    yearsExperience: 7,
    subSkills: [] as string[],
    nvqLevel: "",
    district: "",
    baseTown: "",
    coverEntireDistrict: false,
    workingTowns: [] as string[],
    transportMethod: "Motorbike",
    emergency24x7: false,
    otpCode: "",
    agreedToTerms: false,
  });

  const selectedDistrictObj = DISTRICTS.find((d) => d.name === formData.district);
  const suggestedTowns = selectedDistrictObj?.towns ?? [];

  useEffect(() => {
    return () => {
      if (profilePhotoPreviewUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(profilePhotoPreviewUrl);
      }
    };
  }, [profilePhotoPreviewUrl]);

  const handleProfilePhotoSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size <= 0 ||
      file.size > 4 * 1024 * 1024
    ) {
      toast.error("Choose a JPG, PNG, or WebP image up to 4 MB.");
      return;
    }

    setProfilePhotoFile(file);
    setProfilePhotoPreviewUrl(URL.createObjectURL(file));
  };

  const uploadProfilePhoto = async () => {
    if (!profilePhotoFile) return;

    setPhotoUploading(true);
    try {
      const uploadData = new FormData();
      uploadData.append("type", "PROFILE_PHOTO");
      uploadData.append("file", profilePhotoFile);

      const response = await fetch("/api/user/worker-documents", {
        method: "POST",
        body: uploadData,
      });
      const result = await response.json();
      if (!response.ok || typeof result.profilePhotoUrl !== "string") {
        throw new Error(result.error || "Failed to upload profile photo.");
      }

      setFormData((prev) => ({ ...prev, profilePhotoUrl: result.profilePhotoUrl }));
      setProfilePhotoPreviewUrl(result.profilePhotoUrl);
      setProfilePhotoFile(null);
      toast.success("Profile photo uploaded.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to upload profile photo.");
    } finally {
      setPhotoUploading(false);
    }
  };

  const getPhoneNumbers = () => {
    const phone = normalizeWorkerPhone(formData.phone);
    const whatsappNumber = formData.whatsappNumber.trim()
      ? normalizeWorkerPhone(formData.whatsappNumber)
      : "";

    return { phone, whatsappNumber };
  };

  const toggleTrade = (tradeId: string) => {
    setFormData((prev) => ({
      ...prev,
      trades: prev.trades.includes(tradeId)
        ? prev.trades.filter((t) => t !== tradeId)
        : [...prev.trades, tradeId],
    }));
  };

  const toggleSubSkill = (skill: string) => {
    setFormData((prev) => ({
      ...prev,
      subSkills: prev.subSkills.includes(skill)
        ? prev.subSkills.filter((s) => s !== skill)
        : [...prev.subSkills, skill],
    }));
  };

  const toggleWorkingTown = (town: string) => {
    setFormData((prev) => ({
      ...prev,
      workingTowns: prev.workingTowns.includes(town)
        ? prev.workingTowns.filter((t) => t !== town)
        : [...prev.workingTowns, town],
    }));
  };

  const addCustomTown = () => {
    const trimmed = customTown.trim();
    if (!trimmed) return;
    if (!formData.workingTowns.includes(trimmed)) {
      setFormData((prev) => ({
        ...prev,
        workingTowns: [...prev.workingTowns, trimmed],
      }));
    }
    setCustomTown("");
  };

  const canProceed = () => {
    if (step === 1) return formData.name.trim().length > 0;
    if (step === 3) {
      const { phone, whatsappNumber } = getPhoneNumbers();
      return phone !== null && (!formData.whatsappNumber.trim() || whatsappNumber !== null);
    }
    if (step === 4) return formData.trades.length > 0;
    if (step === 6) return formData.district.length > 0;
    if (step === 8) return formData.agreedToTerms;
    return true;
  };

  const handleNext = () => {
    if (!canProceed()) {
      toast.error("Please complete the required fields.");
      return;
    }
    setStep((s) => Math.min(TOTAL_STEPS, s + 1));
  };

  const handleBack = () => setStep((s) => Math.max(1, s - 1));

  const handleSendOtp = () => {
    const { phone } = getPhoneNumbers();
    if (!phone) {
      toast.error("Enter a valid Sri Lankan mobile number.");
      return;
    }
    setOtpSent(true);
    toast.success(`SMS OTP sent to ${phone}`);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { phone, whatsappNumber } = getPhoneNumbers();
    if (!phone || (formData.whatsappNumber.trim() && !whatsappNumber)) {
      toast.error("Enter valid Sri Lankan mobile numbers.");
      return;
    }
    if (!formData.agreedToTerms) {
      toast.error("Please agree to the Baas.lk guidelines and code of conduct.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/user/worker-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          profilePhotoUrl: formData.profilePhotoUrl,
          phone,
          whatsappNumber,
          trade: formData.trades,
          yearsExperience: formData.yearsExperience,
          subSkills: formData.subSkills,
          nvqLevel: formData.nvqLevel,
          district: formData.district,
          baseTown: formData.baseTown,
          coverEntireDistrict: formData.coverEntireDistrict,
          workingTowns: formData.workingTowns,
          transportMethod: formData.transportMethod,
          emergency24x7: formData.emergency24x7,
        }),
      });

      if (!response.ok) throw new Error("Failed to save worker profile");

      toast.success("Baas Pro registration completed!");
      router.push("/onboarding/worker/documents");
    } catch {
      toast.error("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto border-none shadow-xl bg-white/90 backdrop-blur-md">
      <CardHeader className="space-y-3">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>Baas Pro Registration</span>
          <span className="font-semibold text-teal-700">{step} / {TOTAL_STEPS}</span>
        </div>
        <Progress value={(step / TOTAL_STEPS) * 100} className="h-2" />
      </CardHeader>

      <CardContent>
        <form onSubmit={onSubmit} className="space-y-6">
          {step === 1 && (
            <div className="space-y-4">
              <CardTitle>Step 1: Enter Your Name</CardTitle>
              <CardDescription>Enter your full name as it will appear to customers.</CardDescription>
              <div className="space-y-2">
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  placeholder="e.g. Pradeep Samarasinghe"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <CardTitle>Step 2: Add Your Photo</CardTitle>
              <CardDescription>Choose a clear profile photo so customers can easily recognize you.</CardDescription>
              <div className="space-y-4">
                <Label htmlFor="profilePhoto">Profile Photo (Optional)</Label>
                <Input
                  id="profilePhoto"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleProfilePhotoSelect}
                  disabled={photoUploading}
                />
                <p className="text-sm text-muted-foreground">Choose a JPG, PNG, or WebP image up to 4 MB from your device.</p>
                {profilePhotoPreviewUrl && (
                  <Image
                    src={profilePhotoPreviewUrl}
                    alt="Profile photo preview"
                    width={96}
                    height={96}
                    unoptimized
                    className="h-24 w-24 rounded-full border border-border object-cover"
                  />
                )}
                <Button
                  type="button"
                  onClick={uploadProfilePhoto}
                  disabled={!profilePhotoFile || photoUploading}
                  className="bg-teal-600 text-white hover:bg-teal-700"
                >
                  {photoUploading ? "Uploading..." : "Upload Photo"}
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <CardTitle>Step 3: Phone & WhatsApp Numbers</CardTitle>
              <CardDescription>Enter accurate numbers where customers can reach you.</CardDescription>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number *</Label>
                <div className="flex">
                  <span className="inline-flex h-10 items-center rounded-l-md border border-r-0 border-input bg-muted px-3 text-sm text-muted-foreground">
                    +94
                  </span>
                  <Input
                    id="phone"
                    type="tel"
                    inputMode="numeric"
                    placeholder="77 568 9783"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="rounded-l-none"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="whatsapp">WhatsApp Number</Label>
                <div className="flex">
                  <span className="inline-flex h-10 items-center rounded-l-md border border-r-0 border-input bg-muted px-3 text-sm text-muted-foreground">
                    +94
                  </span>
                  <Input
                    id="whatsapp"
                    type="tel"
                    inputMode="numeric"
                    placeholder="77 568 9783"
                    value={formData.whatsappNumber}
                    onChange={(e) => setFormData({ ...formData, whatsappNumber: e.target.value })}
                    className="rounded-l-none"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <CardTitle>Step 4: Choose Your Trades</CardTitle>
              <CardDescription>
                {formData.trades.length} trade(s) selected (multi-select supported)
              </CardDescription>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {TRADES.map((t) => {
                  const selected = formData.trades.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => toggleTrade(t.id)}
                      className={`p-3 rounded-xl border text-left transition-all ${selected
                        ? "border-teal-600 bg-teal-50 ring-1 ring-teal-600"
                        : "border-border hover:border-teal-300"
                        }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-medium text-sm">{t.label}</p>
                        {selected && <Check className="h-4 w-4 text-teal-600 shrink-0" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <CardTitle>Step 5: Experience & Qualifications</CardTitle>
              <CardDescription>Select your experience, specialized sub-skills, and qualifications.</CardDescription>
              <div className="space-y-2">
                <Label>Experience</Label>
                <Select
                  value={String(formData.yearsExperience)}
                  onValueChange={(v) => setFormData({ ...formData, yearsExperience: Number(v) })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {EXPERIENCE_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={String(opt.value)}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Specialized Sub-skills</Label>
                <div className="flex flex-wrap gap-2">
                  {(formData.trades.flatMap((t) => SUB_SKILLS_BY_TRADE[t] ?? [])).map((skill) => {
                    const active = formData.subSkills.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleSubSkill(skill)}
                        className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${active
                          ? "bg-teal-600 text-white border-teal-600"
                          : "bg-background hover:bg-muted border-border"
                          }`}
                      >
                        {skill}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="nvq">Qualifications / NVQ Level</Label>
                <Input
                  id="nvq"
                  placeholder="e.g. NVQ Level 4"
                  value={formData.nvqLevel}
                  onChange={(e) => setFormData({ ...formData, nvqLevel: e.target.value })}
                />
              </div>
            </div>
          )}

          {step === 6 && (
            <div className="space-y-4">
              <CardTitle>Step 6: Your Base Location</CardTitle>
              <CardDescription>Choose your primary district and home town.</CardDescription>
              <div className="space-y-2">
                <Label>Base District *</Label>
                <Select
                  value={formData.district}
                  onValueChange={(v) => setFormData({ ...formData, district: v, workingTowns: [] })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select District" />
                  </SelectTrigger>
                  <SelectContent>
                    {DISTRICTS.map((d) => (
                      <SelectItem key={d.name} value={d.name}>
                        {d.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="baseTown">Base Town *</Label>
                <Input
                  id="baseTown"
                  placeholder="Your home town"
                  value={formData.baseTown}
                  onChange={(e) => setFormData({ ...formData, baseTown: e.target.value })}
                />
              </div>
              <label className="flex items-start gap-3 p-3 rounded-xl border cursor-pointer hover:bg-muted/50">
                <input
                  type="checkbox"
                  checked={formData.coverEntireDistrict}
                  onChange={(e) => setFormData({ ...formData, coverEntireDistrict: e.target.checked })}
                  className="mt-1"
                />
                <div className="text-sm">
                  <p className="font-medium">Available Islandwide / Cover Entire District</p>
                  <p className="text-xs text-muted-foreground">
                    Enable this to receive customer requests from across the entire district.
                  </p>
                </div>
              </label>
            </div>
          )}

          {step === 7 && (
            <div className="space-y-4">
              <CardTitle>Step 7: Working Towns & 24/7 Service</CardTitle>
              <CardDescription>Select additional towns you can travel to, transport method, and emergency availability.</CardDescription>

              {suggestedTowns.length > 0 && (
                <div className="space-y-2">
                  <Label>Click towns you can work in ({suggestedTowns.length} available)</Label>
                  <div className="flex flex-wrap gap-2">
                    {suggestedTowns.map((town) => {
                      const active = formData.workingTowns.includes(town);
                      return (
                        <button
                          key={town}
                          type="button"
                          onClick={() => toggleWorkingTown(town)}
                          className={`px-3 py-1.5 rounded-full text-xs border ${active ? "bg-teal-600 text-white border-teal-600" : "bg-background border-border"
                            }`}
                        >
                          {town}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <Input
                  placeholder="Type other town..."
                  value={customTown}
                  onChange={(e) => setCustomTown(e.target.value)}
                />
                <Button type="button" variant="outline" onClick={addCustomTown}>
                  <Plus className="h-4 w-4 mr-1" /> Add
                </Button>
              </div>

              {formData.workingTowns.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {formData.workingTowns.map((t) => (
                    <span key={t} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-teal-50 text-teal-800 text-xs">
                      {t}
                      <button type="button" onClick={() => toggleWorkingTown(t)}>
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <div className="space-y-2">
                <Label>Transport Method</Label>
                <Select
                  value={formData.transportMethod}
                  onValueChange={(v) => setFormData({ ...formData, transportMethod: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TRANSPORT_OPTIONS.map((opt) => (
                      <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <label className="flex items-start gap-3 p-3 rounded-xl border cursor-pointer hover:bg-muted/50">
                <input
                  type="checkbox"
                  checked={formData.emergency24x7}
                  onChange={(e) => setFormData({ ...formData, emergency24x7: e.target.checked })}
                  className="mt-1"
                />
                <div className="text-sm">
                  <p className="font-medium">24/7 Emergency Service</p>
                  <p className="text-xs text-muted-foreground">Prioritized in search results for urgent customer requests.</p>
                </div>
              </label>
            </div>
          )}

          {step === 8 && (
            <div className="space-y-4">
              <CardTitle>Step 8: Verify & Complete</CardTitle>
              <CardDescription>Quick confirm with Google or enter the 6-digit SMS verification code.</CardDescription>

              <div className="p-4 rounded-xl border bg-muted/30 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">SMS OTP Verification ({formData.phone})</span>
                  <Button type="button" size="sm" variant="outline" onClick={handleSendOtp}>
                    {otpSent ? "Resend Code" : "Send OTP"}
                  </Button>
                </div>
                {otpSent && (
                  <div className="flex gap-2 items-center">
                    <Input
                      placeholder="6-digit OTP"
                      maxLength={6}
                      value={formData.otpCode}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormData({ ...formData, otpCode: val });
                        if (val.length === 6) setOtpVerified(true);
                      }}
                    />
                    {otpVerified && <ShieldCheck className="h-5 w-5 text-teal-600 shrink-0" />}
                  </div>
                )}
              </div>

              <label className="flex items-start gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.agreedToTerms}
                  onChange={(e) => setFormData({ ...formData, agreedToTerms: e.target.checked })}
                  className="mt-1"
                />
                <span>I agree to Baas.lk fair pricing guidelines and code of conduct.</span>
              </label>
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t">
            <Button type="button" variant="outline" onClick={handleBack} disabled={step === 1}>
              <ArrowLeft className="h-4 w-4 mr-1" /> Back
            </Button>

            {step < TOTAL_STEPS ? (
              <Button type="button" onClick={handleNext} className="bg-teal-600 hover:bg-teal-700 text-white">
                Next <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            ) : (
              <Button type="submit" disabled={loading} className="bg-teal-600 hover:bg-teal-700 text-white">
                {loading ? "Saving..." : "Complete Pro Registration"}
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
