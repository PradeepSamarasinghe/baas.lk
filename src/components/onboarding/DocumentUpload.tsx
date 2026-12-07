"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Upload, Camera, FileCheck, CheckCircle2 } from "lucide-react";

interface UploadState {
  nic: boolean;
  selfie: boolean;
}

type DocumentType = "NIC" | "SELFIE" | "CERTIFICATE";

export function DocumentUpload() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [uploads, setUploads] = useState<UploadState>({
    nic: false,
    selfie: false,
  });
  const [selectedFiles, setSelectedFiles] = useState<Record<DocumentType, File | null>>({
    NIC: null,
    SELFIE: null,
    CERTIFICATE: null,
  });
  const [inputVersion, setInputVersion] = useState(0);
  const [nicNumber, setNicNumber] = useState("");

  const handleUpload = async (type: DocumentType) => {
    const file = selectedFiles[type];
    if (!file) {
      toast.error("Choose a file first.");
      return;
    }
    if (type === "NIC" && !/^(?:\d{12}|\d{9}[vVxX])$/.test(nicNumber.trim())) {
      toast.error("Enter a valid NIC number before uploading.");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("type", type);
      formData.append("file", file);
      if (type === "NIC") formData.append("nicNumber", nicNumber.trim());

      const response = await fetch("/api/user/worker-documents", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Failed to upload document.");
      }

      if (type !== "CERTIFICATE") {
        setUploads((prev) =>
          type === "NIC" ? { ...prev, nic: true } : { ...prev, selfie: true }
        );
      }
      setSelectedFiles((prev) => ({ ...prev, [type]: null }));
      setInputVersion((prev) => prev + 1);
      toast.success(`${type} uploaded successfully!`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setLoading(false);
    }
  };

  const setFile = (type: DocumentType, file: File | null) => {
    setSelectedFiles((prev) => ({ ...prev, [type]: file }));
  };

  const isComplete = uploads.nic && uploads.selfie;

  return (
    <Card className="w-full max-w-lg mx-auto border-none shadow-xl bg-white/80 backdrop-blur-md">
      <CardHeader>
        <CardTitle className="text-2xl font-bold bg-gradient-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">
          Identity Verification
        </CardTitle>
        <CardDescription>
          We need to verify your identity to ensure a safe marketplace for everyone.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="nic-number">NIC number</Label>
          <Input
            id="nic-number"
            value={nicNumber}
            onChange={(event) => setNicNumber(event.target.value.toUpperCase())}
            placeholder="199012345678 or 901234567V"
            maxLength={12}
            autoComplete="off"
          />
        </div>
        <div className="space-y-4">
          {/* NIC Upload */}
          <div className="flex items-center justify-between p-4 border rounded-xl bg-slate-50/50">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                <Upload size={20} />
              </div>
              <div>
                <Label className="font-semibold">NIC Photo</Label>
                <p className="text-xs text-zinc-500">Government-issued ID image or PDF (max 4 MB)</p>
              </div>
            </div>
            <input
              key={`nic-${inputVersion}`}
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={(event) => setFile("NIC", event.target.files?.[0] ?? null)}
              disabled={loading || uploads.nic}
              className="max-w-40 text-xs"
            />
            <Button 
              variant={uploads.nic ? "ghost" : "outline"}
              size="sm"
              onClick={() => handleUpload("NIC")}
              disabled={loading || uploads.nic || !selectedFiles.NIC || !nicNumber}
              className={uploads.nic ? "text-green-600" : ""}
            >
              {uploads.nic ? <CheckCircle2 size={18} /> : "Upload"}
            </Button>
          </div>

          {/* Selfie Upload */}
          <div className="flex items-center justify-between p-4 border rounded-xl bg-slate-50/50">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600">
                <Camera size={20} />
              </div>
              <div>
                <Label className="font-semibold">Selfie with ID</Label>
                <p className="text-xs text-zinc-500">Image only, max 4 MB</p>
              </div>
            </div>
            <input
              key={`selfie-${inputVersion}`}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => setFile("SELFIE", event.target.files?.[0] ?? null)}
              disabled={loading || uploads.selfie}
              className="max-w-40 text-xs"
            />
            <Button 
              variant={uploads.selfie ? "ghost" : "outline"}
              size="sm"
              onClick={() => handleUpload("SELFIE")}
              disabled={loading || uploads.selfie || !selectedFiles.SELFIE}
              className={uploads.selfie ? "text-green-600" : ""}
            >
              {uploads.selfie ? <CheckCircle2 size={18} /> : "Upload"}
            </Button>
          </div>

          {/* Certificates (Optional) */}
          <div className="flex items-center justify-between p-4 border rounded-xl bg-slate-50/50">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-100 rounded-lg text-amber-600">
                <FileCheck size={20} />
              </div>
              <div>
                <Label className="font-semibold">Certificates</Label>
                <p className="text-xs text-zinc-500">Optional image or PDF, max 4 MB</p>
              </div>
            </div>
            <input
              key={`certificate-${inputVersion}`}
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={(event) => setFile("CERTIFICATE", event.target.files?.[0] ?? null)}
              disabled={loading}
              className="max-w-40 text-xs"
            />
            <Button 
              variant="outline"
              size="sm"
              onClick={() => handleUpload("CERTIFICATE")}
              disabled={loading || !selectedFiles.CERTIFICATE}
            >
              Upload
            </Button>
          </div>
        </div>

        <Button 
          className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white shadow-lg shadow-teal-500/20"
          disabled={!isComplete || loading}
          onClick={() => router.push("/worker/dashboard")}
        >
          Complete Onboarding
        </Button>
      </CardContent>
    </Card>
  );
}
