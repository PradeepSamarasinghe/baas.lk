"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Loader2, MapPin, Clock, Hammer, DollarSign, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

export default function JobDetailPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const jobId = params.id as string;

  const [job, setJob] = useState<any>(null);
  const [isLoadingJob, setIsLoadingJob] = useState(true);
  
  // Quote form state
  const [price, setPrice] = useState("");
  const [estimatedDays, setEstimatedDays] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasQuoted, setHasQuoted] = useState(false);

  useEffect(() => {
    if (status === "authenticated" && session?.user?.role !== "WORKER") {
      router.push("/");
    }
  }, [session, status, router]);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const res = await fetch(`/api/jobs/${jobId}`);
        if (!res.ok) throw new Error("Job not found");
        const data = await res.json();
        setJob(data.job);
        setHasQuoted(data.hasQuoted);
      } catch (err) {
        toast.error("Job not found");
        router.push("/worker/jobs");
      } finally {
        setIsLoadingJob(false);
      }
    };
    if (jobId) fetchJob();
  }, [jobId, router]);

  const handleSubmitQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!price || parseFloat(price) <= 0) {
      toast.error("Please enter a valid price");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId,
          price: parseFloat(price),
          estimatedDays: parseInt(estimatedDays) || null,
          message
        }),
      });

      if (!res.ok) throw new Error("Failed to submit quote");

      toast.success("Quote submitted successfully!");
      setHasQuoted(true);
    } catch (err) {
      toast.error("Failed to submit quote");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (status === "loading" || isLoadingJob) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  if (!job) return null;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-4">
          <Link href="/worker/jobs" className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-700" />
          </Link>
          <span className="font-bold text-gray-900 text-lg">Job Details</span>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8">
        <div className="grid md:grid-cols-3 gap-8">
          
          {/* Job Details Column */}
          <div className="md:col-span-2 space-y-8">
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-10">
              <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 mb-4">
                {job.trade.name}
              </div>
              <h1 className="font-display font-bold text-3xl text-gray-900 mb-6">{job.title}</h1>
              
              <div className="flex flex-wrap gap-4 mb-8">
                <div className="flex items-center gap-2 text-sm font-medium bg-gray-50 px-4 py-2 rounded-xl border border-gray-100">
                  <MapPin className="w-5 h-5 text-gray-400" />
                  {job.district.name}
                </div>
                <div className="flex items-center gap-2 text-sm font-medium bg-gray-50 px-4 py-2 rounded-xl border border-gray-100">
                  <Clock className="w-5 h-5 text-gray-400" />
                  {job.urgency === "urgent" ? <span className="text-red-600">Urgent</span> : "Normal Timing"}
                </div>
                <div className="flex items-center gap-2 text-sm font-medium bg-gray-50 px-4 py-2 rounded-xl border border-gray-100">
                  <DollarSign className="w-5 h-5 text-gray-400" />
                  {job.budgetMin && job.budgetMax ? `LKR ${job.budgetMin} - ${job.budgetMax}` : "Open Budget"}
                </div>
              </div>

              <div className="prose max-w-none text-gray-600 mb-8">
                <h3 className="text-lg font-bold text-gray-900 mb-3">Description</h3>
                <p className="whitespace-pre-wrap leading-relaxed">{job.description}</p>
              </div>

              {job.media && job.media.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Photos attached by customer</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {job.media.map((m: any) => (
                      <a key={m.id} href={m.mediaUrl} target="_blank" rel="noreferrer" className="aspect-square rounded-xl overflow-hidden bg-gray-100 border border-gray-200 block hover:opacity-90 transition-opacity">
                        <img src={m.mediaUrl} alt="Job Media" className="w-full h-full object-cover" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Quote Form Column */}
          <div className="md:col-span-1">
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sticky top-24">
              {hasQuoted ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-8 h-8 text-emerald-600" />
                  </div>
                  <h3 className="font-bold text-gray-900 text-xl mb-2">Quote Submitted!</h3>
                  <p className="text-gray-500 text-sm mb-6">You have successfully submitted your quote. The customer will be notified.</p>
                  <Link href="/worker/jobs">
                    <Button variant="outline" className="w-full rounded-xl h-12">Browse more jobs</Button>
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleSubmitQuote} className="space-y-6">
                  <div>
                    <h3 className="font-bold text-xl text-gray-900 mb-1">Submit a Quote</h3>
                    <p className="text-xs text-gray-500">Provide your best estimate to win this job.</p>
                  </div>

                  <div className="space-y-2">
                    <Label className="font-semibold text-gray-700">Total Price (LKR) *</Label>
                    <Input 
                      type="number" 
                      required 
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="e.g. 15000" 
                      className="h-12 bg-gray-50/50 rounded-xl text-lg font-bold"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="font-semibold text-gray-700">Estimated Days</Label>
                    <Input 
                      type="number" 
                      value={estimatedDays}
                      onChange={(e) => setEstimatedDays(e.target.value)}
                      placeholder="e.g. 2" 
                      className="h-12 bg-gray-50/50 rounded-xl"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="font-semibold text-gray-700">Message to Customer (Optional)</Label>
                    <Textarea 
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Why should they hire you? Explain your approach..." 
                      className="h-32 resize-none bg-gray-50/50 rounded-xl p-4"
                    />
                  </div>

                  <Button 
                    type="submit" 
                    disabled={isSubmitting}
                    className="w-full h-14 rounded-2xl bg-secondary hover:bg-secondary/90 text-primary font-bold text-lg"
                  >
                    {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : "Submit Quote"}
                  </Button>
                </form>
              )}
            </div>
          </div>
          
        </div>
      </main>
    </div>
  );
}
