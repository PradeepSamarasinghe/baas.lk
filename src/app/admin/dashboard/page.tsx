"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Loader2, ShieldCheck, UserCheck, XCircle, FileImage, ExternalLink } from "lucide-react";
import { toast } from "sonner";

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [pendingWorkers, setPendingWorkers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/auth/login");
    } else if (status === "authenticated" && session?.user?.role !== "ADMIN") {
      router.replace("/");
    }
  }, [session, status, router]);

  const fetchPendingWorkers = async () => {
    try {
      const res = await fetch("/api/admin/workers/pending");
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setPendingWorkers(data.workers);
    } catch (err) {
      toast.error("Failed to load pending workers");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (status === "authenticated") {
      fetchPendingWorkers();
    }
  }, [status]);

  const handleAction = async (workerProfileId: string, action: "VERIFIED" | "REJECTED") => {
    if (!confirm(`Are you sure you want to ${action.toLowerCase()} this worker?`)) return;
    
    setProcessingId(workerProfileId);
    try {
      const res = await fetch(`/api/admin/workers/${workerProfileId}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: action }),
      });

      if (!res.ok) throw new Error("Failed to update status");

      toast.success(`Worker ${action.toLowerCase()} successfully!`);
      // Remove from list
      setPendingWorkers(prev => prev.filter(w => w.id !== workerProfileId));
    } catch (err) {
      toast.error("An error occurred");
    } finally {
      setProcessingId(null);
    }
  };

  if (status === "loading" || isLoading) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-slate-900 text-white sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-secondary" />
            <span className="font-display font-black text-xl tracking-tight">
              BAAS<span className="text-secondary">.LK</span> ADMIN
            </span>
          </div>
          <div className="flex items-center gap-4 text-sm font-medium">
            <span>{session?.user?.phone}</span>
            <div className="bg-slate-800 px-3 py-1 rounded-full text-slate-300">Super Admin</div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        <div className="mb-8">
          <h1 className="font-display font-bold text-3xl text-gray-900 mb-2">Pending Verifications</h1>
          <p className="text-gray-500">Review NIC and Selfies to verify new worker accounts.</p>
        </div>

        {pendingWorkers.length === 0 ? (
          <div className="bg-white rounded-3xl border border-gray-200 border-dashed p-12 text-center flex flex-col items-center">
            <UserCheck className="w-16 h-16 text-emerald-400 mb-4" />
            <h3 className="font-bold text-gray-900 text-xl mb-2">All caught up!</h3>
            <p className="text-gray-500">There are no pending worker profiles to review.</p>
          </div>
        ) : (
          <div className="grid gap-6">
            {pendingWorkers.map((worker: any) => (
              <div key={worker.id} className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden flex flex-col md:flex-row">
                
                {/* User Info */}
                <div className="p-6 md:w-1/3 border-b md:border-b-0 md:border-r border-gray-100 bg-gray-50/50">
                  <div className="flex items-center gap-4 mb-6">
                    {worker.profilePhotoUrl ? (
                      <img src={worker.profilePhotoUrl} alt="Avatar" className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-sm" />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center border-2 border-white shadow-sm" />
                    )}
                    <div>
                      <h3 className="font-bold text-gray-900 text-lg">{worker.user.fullName}</h3>
                      <p className="text-gray-500 text-sm">{worker.user.phone}</p>
                    </div>
                  </div>

                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">NIC Number:</span>
                      <span className="font-bold text-gray-900">{worker.nicNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">District:</span>
                      <span className="font-bold text-gray-900">{worker.district?.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Experience:</span>
                      <span className="font-bold text-gray-900">{worker.yearsExperience} Years</span>
                    </div>
                  </div>
                </div>

                {/* Verification Documents */}
                <div className="p-6 md:w-2/3 flex flex-col">
                  <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <FileImage className="w-4 h-4 text-gray-400" /> Identity Documents
                  </h4>
                  <div className="grid flex-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl bg-gray-100 p-4">
                      <p className="mb-2 text-sm font-semibold">NIC document</p>
                      {worker.nicPreviewUrl ? (
                        <a
                          href={worker.nicPreviewUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 text-sm text-blue-700 underline"
                        >
                          Open private document <ExternalLink className="h-4 w-4" />
                        </a>
                      ) : (
                        <p className="text-sm text-gray-500">No NIC document uploaded</p>
                      )}
                    </div>
                    <div className="rounded-2xl bg-gray-100 p-4">
                      <p className="mb-2 text-sm font-semibold">Selfie</p>
                      {worker.selfiePreviewUrl ? (
                        <a href={worker.selfiePreviewUrl} target="_blank" rel="noreferrer">
                          <img
                            src={worker.selfiePreviewUrl}
                            alt="Worker identity selfie"
                            className="max-h-48 rounded-lg object-contain"
                          />
                        </a>
                      ) : (
                        <p className="text-sm text-gray-500">No selfie uploaded</p>
                      )}
                    </div>
                    {worker.certificatePreviewUrls?.length > 0 && (
                      <div className="rounded-2xl bg-gray-100 p-4 sm:col-span-2">
                        <p className="mb-2 text-sm font-semibold">Certificates</p>
                        <div className="flex flex-wrap gap-3">
                          {worker.certificatePreviewUrls.map((url: string, index: number) => (
                            <a
                              key={url}
                              href={url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-2 text-sm text-blue-700 underline"
                            >
                              Certificate {index + 1}
                              <ExternalLink className="h-4 w-4" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-4 mt-auto">
                    <Button 
                      onClick={() => handleAction(worker.id, "REJECTED")}
                      disabled={processingId !== null}
                      variant="outline" 
                      className="flex-1 h-12 text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
                    >
                      {processingId === worker.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <><XCircle className="w-4 h-4 mr-2" /> Reject</>}
                    </Button>
                    <Button 
                      onClick={() => handleAction(worker.id, "VERIFIED")}
                      disabled={processingId !== null}
                      className="flex-1 h-12 bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                    >
                      {processingId === worker.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <><ShieldCheck className="w-4 h-4 mr-2" /> Approve & Verify</>}
                    </Button>
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
