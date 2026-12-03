"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2, MapPin, Clock, DollarSign, CheckCircle2, User, Star, Hammer } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

export default function CustomerJobDetailPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const jobId = params.id as string;

  const [job, setJob] = useState<any>(null);
  const [quotes, setQuotes] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isHiring, setIsHiring] = useState<string | null>(null); // quoteId being hired

  useEffect(() => {
    if (status === "authenticated" && session?.user?.role !== "CUSTOMER") {
      router.push("/");
    }
  }, [session, status, router]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`/api/customer/jobs/${jobId}`);
        if (!res.ok) throw new Error("Job not found");
        const data = await res.json();
        setJob(data.job);
        setQuotes(data.quotes);
      } catch (err) {
        toast.error("Job not found");
        router.push("/customer/dashboard");
      } finally {
        setIsLoading(false);
      }
    };
    if (jobId) fetchData();
  }, [jobId, router]);

  const handleHire = async (quoteId: string) => {
    if (!confirm("Are you sure you want to hire this worker?")) return;
    
    setIsHiring(quoteId);
    try {
      const res = await fetch(`/api/jobs/${jobId}/hire`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quoteId }),
      });

      if (!res.ok) throw new Error("Failed to hire worker");

      toast.success("Worker hired successfully!");
      router.push("/customer/dashboard");
    } catch (err) {
      toast.error("Failed to hire worker");
      setIsHiring(null);
    }
  };

  if (status === "loading" || isLoading) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  if (!job) return null;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/customer/dashboard" className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors">
              <ArrowLeft className="w-5 h-5 text-gray-700" />
            </Link>
            <span className="font-bold text-gray-900 text-lg">Review Quotes</span>
          </div>
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
            job.status === "OPEN" ? "bg-emerald-100 text-emerald-800" :
            job.status === "ASSIGNED" ? "bg-blue-100 text-blue-800" :
            "bg-gray-100 text-gray-800"
          }`}>
            {job.status}
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8">
        <div className="grid md:grid-cols-3 gap-8">
          
          {/* Quotes Column */}
          <div className="md:col-span-2 space-y-6">
            <h2 className="font-display font-bold text-2xl text-gray-900">Quotes Received ({quotes.length})</h2>
            
            {quotes.length === 0 ? (
              <div className="bg-white rounded-3xl border border-gray-100 p-12 text-center flex flex-col items-center">
                <Hammer className="w-12 h-12 text-gray-300 mb-4" />
                <h3 className="font-bold text-gray-900 text-xl mb-2">No quotes yet</h3>
                <p className="text-gray-500">Workers in your area have been notified. Check back soon for quotes.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {quotes.map((quote: any) => (
                  <div key={quote.id} className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 overflow-hidden">
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-4 pb-4 border-b border-gray-50">
                      
                      <div className="flex items-center gap-4">
                        {quote.worker.workerProfile?.profilePhotoUrl ? (
                          <img src={quote.worker.workerProfile.profilePhotoUrl} alt="Worker" className="w-12 h-12 rounded-full object-cover border border-gray-200" />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center border border-gray-200">
                            <User className="w-6 h-6 text-gray-400" />
                          </div>
                        )}
                        <div>
                          <h3 className="font-bold text-gray-900 text-lg">{quote.worker.fullName}</h3>
                          <div className="flex items-center gap-2 text-sm text-gray-500">
                            <span className="flex items-center gap-1 font-bold text-gray-700">
                              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                              {quote.worker.workerProfile?.avgRating?.toString() || "0"}
                            </span>
                            <span>•</span>
                            <span>{quote.worker.workerProfile?.jobsCompleted || 0} jobs done</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-left sm:text-right w-full sm:w-auto bg-gray-50 sm:bg-transparent p-3 sm:p-0 rounded-xl">
                        <div className="text-xs uppercase font-bold text-gray-400 tracking-wider mb-1">Total Estimate</div>
                        <div className="font-black text-2xl text-primary">LKR {quote.price}</div>
                        {quote.estimatedDays && (
                          <div className="text-sm font-medium text-gray-500 mt-1">{quote.estimatedDays} Days to complete</div>
                        )}
                      </div>
                    </div>

                    {quote.message && (
                      <div className="bg-blue-50/50 rounded-xl p-4 mb-6">
                        <p className="text-gray-700 italic text-sm">"{quote.message}"</p>
                      </div>
                    )}

                    {job.status === "OPEN" ? (
                      <Button 
                        onClick={() => handleHire(quote.id)}
                        disabled={isHiring !== null}
                        className="w-full sm:w-auto bg-secondary hover:bg-secondary/90 text-primary font-bold h-12 px-8 rounded-xl"
                      >
                        {isHiring === quote.id ? <Loader2 className="w-5 h-5 animate-spin" /> : "Accept & Hire Worker"}
                      </Button>
                    ) : quote.status === "ACCEPTED" ? (
                      <div className="flex items-center justify-center gap-2 w-full sm:w-auto bg-emerald-100 text-emerald-800 font-bold h-12 px-8 rounded-xl">
                        <CheckCircle2 className="w-5 h-5" /> You Hired This Worker
                      </div>
                    ) : (
                      <div className="text-sm font-medium text-gray-400 py-3">Quote was not accepted</div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Job Summary Column */}
          <div className="md:col-span-1">
            <div className="bg-gray-50 rounded-3xl border border-gray-200 p-6 sticky top-24">
              <h3 className="text-xs uppercase font-bold tracking-wider text-gray-400 mb-4">Job Summary</h3>
              
              <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800 mb-3">
                {job.trade.name}
              </div>
              <h4 className="font-bold text-gray-900 text-lg mb-4">{job.title}</h4>
              
              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  {job.district.name}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Clock className="w-4 h-4 text-gray-400" />
                  {job.urgency === "urgent" ? <span className="text-red-600 font-medium">Urgent</span> : "Normal Timing"}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <DollarSign className="w-4 h-4 text-gray-400" />
                  {job.budgetMin && job.budgetMax ? `LKR ${job.budgetMin} - ${job.budgetMax}` : "Open Budget"}
                </div>
              </div>

              <div className="text-sm text-gray-600 border-t border-gray-200 pt-4 mb-6">
                <p className="line-clamp-4">{job.description}</p>
              </div>

              {job.media && job.media.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {job.media.map((m: any) => (
                    <div key={m.id} className="aspect-square rounded-lg overflow-hidden bg-gray-200">
                      <img src={m.mediaUrl} alt="Media" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          
        </div>
      </main>
    </div>
  );
}
