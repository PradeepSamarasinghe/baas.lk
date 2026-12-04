"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Home, HardHat, Loader2, Hammer } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function SelectRolePage() {
  const router = useRouter();
  const { update } = useSession();
  const [selectedRole, setSelectedRole] = useState<"CUSTOMER" | "WORKER" | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    if (!selectedRole) return;
    
    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/set-role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: selectedRole }),
      });

      if (res.ok) {
        // Force NextAuth to update the session with the new role
        await update({ role: selectedRole });
        toast.success("Role saved!");
        router.push("/auth/role-check");
      } else {
        toast.error("Failed to save role");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-10">
          <Link href="/" className="flex items-center gap-2 mb-6">
            <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
              <Hammer className="w-6 h-6 text-secondary" />
            </div>
          </Link>
          <h1 className="font-display font-black text-3xl text-primary tracking-tight mb-3">
            How do you want to use Baas.lk?
          </h1>
          <p className="text-gray-500 max-w-md mx-auto">
            Choose your account type. You can easily find workers or offer your own services.
          </p>
        </div>

        {/* Role Cards */}
        <div className="grid md:grid-cols-2 gap-6 mb-10">
          {/* Customer Card */}
          <button
            type="button"
            aria-pressed={selectedRole === "CUSTOMER"}
            onClick={() => setSelectedRole("CUSTOMER")}
            className={cn(
              "w-full text-left bg-white p-8 rounded-3xl border-2 cursor-pointer transition-all duration-300 group",
              selectedRole === "CUSTOMER" 
                ? "border-secondary shadow-[0_0_0_4px_rgba(204,255,0,0.2)]" 
                : "border-gray-100 hover:border-gray-200 hover:shadow-md"
            )}
          >
            <div className={cn(
              "w-16 h-16 rounded-2xl flex items-center justify-center mb-6 transition-colors duration-300",
              selectedRole === "CUSTOMER" ? "bg-secondary" : "bg-gray-100 group-hover:bg-gray-200"
            )}>
              <Home className={cn(
                "w-8 h-8",
                selectedRole === "CUSTOMER" ? "text-primary" : "text-gray-500"
              )} />
            </div>
            <h3 className="font-display font-bold text-xl text-gray-900 mb-2">I want to hire workers</h3>
            <p className="text-gray-500 text-sm leading-relaxed">
              Post jobs, request quotes, and hire verified construction professionals for your home or business projects.
            </p>
          </button>

          {/* Worker Card */}
          <button
            type="button"
            aria-pressed={selectedRole === "WORKER"}
            onClick={() => setSelectedRole("WORKER")}
            className={cn(
              "w-full text-left bg-white p-8 rounded-3xl border-2 cursor-pointer transition-all duration-300 group",
              selectedRole === "WORKER" 
                ? "border-secondary shadow-[0_0_0_4px_rgba(204,255,0,0.2)]" 
                : "border-gray-100 hover:border-gray-200 hover:shadow-md"
            )}
          >
            <div className={cn(
              "w-16 h-16 rounded-2xl flex items-center justify-center mb-6 transition-colors duration-300",
              selectedRole === "WORKER" ? "bg-secondary" : "bg-gray-100 group-hover:bg-gray-200"
            )}>
              <HardHat className={cn(
                "w-8 h-8",
                selectedRole === "WORKER" ? "text-primary" : "text-gray-500"
              )} />
            </div>
            <h3 className="font-display font-bold text-xl text-gray-900 mb-2">I am a worker</h3>
            <p className="text-gray-500 text-sm leading-relaxed">
              Create a professional profile, receive job leads, send quotes, and build your reputation on Baas.lk.
            </p>
          </button>
        </div>

        {/* Action Button */}
        <div className="flex justify-center">
          <Button
            onClick={handleSubmit}
            disabled={!selectedRole || isLoading}
            className="w-full md:w-auto min-w-[240px] h-14 rounded-2xl bg-primary hover:bg-primary/90 text-white font-bold text-base transition-all"
          >
            {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : "Continue"}
          </Button>
        </div>

      </div>
    </div>
  );
}
