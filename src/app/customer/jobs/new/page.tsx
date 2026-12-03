"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Loader2, UploadCloud, X, Home } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import Link from "next/link";

export default function PostJobPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(false);
  const [referenceData, setReferenceData] = useState({ trades: [], districts: [] });

  // Form State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tradeId, setTradeId] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [budgetMin, setBudgetMin] = useState("");
  const [budgetMax, setBudgetMax] = useState("");
  const [urgency, setUrgency] = useState("normal");
  
  // Media Files
  const [photos, setPhotos] = useState<File[]>([]);

  useEffect(() => {
    if (status === "authenticated" && session?.user?.role !== "CUSTOMER") {
      router.push("/");
    }
  }, [session, status, router]);

  useEffect(() => {
    fetch("/api/data/reference")
      .then((res) => res.json())
      .then((data) => setReferenceData(data))
      .catch((err) => console.error(err));
  }, []);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setPhotos((prev) => [...prev, ...newFiles].slice(0, 5)); // Limit to 5 photos
    }
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const uploadMediaToSupabase = async (file: File) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${session?.user?.id}_job_${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
    
    const { data, error } = await supabase.storage
      .from('job-media')
      .upload(fileName, file, { upsert: true });

    if (error) throw error;
    const { data: publicUrlData } = supabase.storage.from('job-media').getPublicUrl(fileName);
    return publicUrlData.publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !tradeId || !districtId) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsLoading(true);
    try {
      let uploadedMediaUrls: string[] = [];
      
      if (photos.length > 0) {
        toast.info(`Uploading ${photos.length} photos...`);
        uploadedMediaUrls = await Promise.all(photos.map(p => uploadMediaToSupabase(p)));
      }

      toast.info("Posting your job...");
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          tradeId: parseInt(tradeId),
          districtId: parseInt(districtId),
          budgetMin: budgetMin ? parseFloat(budgetMin) : null,
          budgetMax: budgetMax ? parseFloat(budgetMax) : null,
          urgency,
          mediaUrls: uploadedMediaUrls
        }),
      });

      if (!res.ok) throw new Error("Failed to post job");

      toast.success("Job posted successfully!");
      router.push("/customer/dashboard");
      
    } catch (error) {
      console.error(error);
      toast.error("Failed to post job. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (status === "loading") return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-4">
          <Link href="/customer/dashboard" className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-700" />
          </Link>
          <span className="font-bold text-gray-900 text-lg">Post a New Job</span>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-8">
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-10 space-y-8">
          
          {/* Basic Info */}
          <section className="space-y-6">
            <h2 className="font-bold text-xl text-gray-900 border-b border-gray-100 pb-2">Job Details</h2>
            
            <div className="space-y-2">
              <Label className="text-gray-700 font-semibold">Job Title *</Label>
              <Input 
                value={title} 
                onChange={(e) => setTitle(e.target.value)} 
                placeholder="E.g. Leaking pipe in the kitchen sink" 
                className="h-12 text-base rounded-xl bg-gray-50/50"
                required 
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-gray-700 font-semibold">Type of Service *</Label>
                <select 
                  value={tradeId} 
                  onChange={(e) => setTradeId(e.target.value)}
                  className="flex h-12 w-full rounded-xl border border-input bg-gray-50/50 px-3 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  required
                >
                  <option value="">Select a trade</option>
                  {referenceData.trades.map((t: any) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label className="text-gray-700 font-semibold">Location (District) *</Label>
                <select 
                  value={districtId} 
                  onChange={(e) => setDistrictId(e.target.value)}
                  className="flex h-12 w-full rounded-xl border border-input bg-gray-50/50 px-3 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  required
                >
                  <option value="">Select a district</option>
                  {referenceData.districts.map((d: any) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-gray-700 font-semibold">Detailed Description *</Label>
              <Textarea 
                value={description} 
                onChange={(e) => setDescription(e.target.value)} 
                placeholder="Describe the issue or the work required in detail..."
                className="h-32 resize-none text-base rounded-xl bg-gray-50/50 p-4"
                required
              />
            </div>
          </section>

          {/* Media Upload */}
          <section className="space-y-4">
            <h2 className="font-bold text-xl text-gray-900 border-b border-gray-100 pb-2">Photos (Optional)</h2>
            <p className="text-sm text-gray-500">Uploading photos helps workers understand the job and provide accurate quotes.</p>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {photos.map((photo, index) => (
                <div key={index} className="relative aspect-square rounded-xl overflow-hidden border border-gray-200 group">
                  <img src={URL.createObjectURL(photo)} alt="Preview" className="w-full h-full object-cover" />
                  <button 
                    type="button"
                    onClick={() => removePhoto(index)}
                    className="absolute top-2 right-2 w-8 h-8 bg-black/50 hover:bg-black/70 backdrop-blur text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
              
              {photos.length < 5 && (
                <div className="relative aspect-square rounded-xl border-2 border-dashed border-gray-300 hover:border-gray-400 bg-gray-50 hover:bg-gray-100 transition-colors flex flex-col items-center justify-center cursor-pointer">
                  <UploadCloud className="w-8 h-8 text-gray-400 mb-2" />
                  <span className="text-xs font-semibold text-gray-500">Add Photo</span>
                  <input 
                    type="file" 
                    accept="image/*"
                    multiple
                    onChange={handlePhotoUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </div>
              )}
            </div>
          </section>

          {/* Budget & Urgency */}
          <section className="space-y-6">
            <h2 className="font-bold text-xl text-gray-900 border-b border-gray-100 pb-2">Budget & Timing</h2>
            
            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-gray-700 font-semibold">Estimated Budget (LKR)</Label>
                <div className="flex items-center gap-2">
                  <Input type="number" value={budgetMin} onChange={(e) => setBudgetMin(e.target.value)} placeholder="Min" className="bg-gray-50/50 rounded-xl" />
                  <span className="text-gray-400">-</span>
                  <Input type="number" value={budgetMax} onChange={(e) => setBudgetMax(e.target.value)} placeholder="Max" className="bg-gray-50/50 rounded-xl" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-gray-700 font-semibold">How urgent is this? *</Label>
                <select 
                  value={urgency} 
                  onChange={(e) => setUrgency(e.target.value)}
                  className="flex h-10 w-full rounded-xl border border-input bg-gray-50/50 px-3 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="normal">Normal (Within a week)</option>
                  <option value="urgent">Urgent (As soon as possible)</option>
                </select>
              </div>
            </div>
          </section>

          <div className="pt-6 border-t border-gray-100">
            <Button 
              type="submit"
              disabled={isLoading}
              className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/90 text-white font-bold text-lg"
            >
              {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : "Post Job to Marketplace"}
            </Button>
          </div>

        </form>
      </main>
    </div>
  );
}
