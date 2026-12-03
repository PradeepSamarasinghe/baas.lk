"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Home, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function CustomerSetupPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(false);
  const [districts, setDistricts] = useState([]);

  // Form State
  const [fullName, setFullName] = useState("");
  const [address, setAddress] = useState("");
  const [districtId, setDistrictId] = useState("");

  useEffect(() => {
    if (status === "authenticated" && session?.user?.role !== "CUSTOMER") {
      router.push("/");
    }
  }, [session, status, router]);

  useEffect(() => {
    fetch("/api/data/reference")
      .then((res) => res.json())
      .then((data) => setDistricts(data.districts))
      .catch((err) => console.error(err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !districtId) {
      toast.error("Please fill in your name and district.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/customer/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          address,
          districtId: parseInt(districtId),
        }),
      });

      if (!res.ok) throw new Error("Failed to save profile");

      toast.success("Profile complete!");
      router.push("/customer/dashboard");
      
    } catch (error) {
      console.error(error);
      toast.error("An error occurred during setup.");
    } finally {
      setIsLoading(false);
    }
  };

  if (status === "loading") return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden p-8 sm:p-10">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
            <Home className="w-6 h-6 text-blue-600" />
          </div>
          <h1 className="font-display font-bold text-2xl text-gray-900 mb-2">Welcome to Baas.lk!</h1>
          <p className="text-gray-500 text-sm">Let's get your profile set up so you can start posting jobs and hiring workers.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label>Full Name *</Label>
            <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="E.g. Nimal Fernando" required />
          </div>

          <div className="space-y-2">
            <Label>Primary District *</Label>
            <select 
              value={districtId} 
              onChange={(e) => setDistrictId(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              required
            >
              <option value="">Select a district</option>
              {districts.map((d: any) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label>Address (Optional)</Label>
            <Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="123 Main St, Colombo" />
            <p className="text-xs text-gray-400">This helps workers find jobs near you.</p>
          </div>

          <Button 
            type="submit"
            disabled={isLoading}
            className="w-full h-12 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold"
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Complete Setup"}
          </Button>
        </form>
      </div>
    </div>
  );
}
