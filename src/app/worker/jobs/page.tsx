import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { HardHat, MapPin, Clock, ArrowRight, Search, FileImage } from "lucide-react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default async function WorkerJobFeed() {
  const session = await auth();

  if (!session?.user || session.user.role !== "WORKER") {
    redirect("/auth/login");
  }

  // Fetch OPEN jobs, including the customer's name, trade, and media
  const jobs = await db.job.findMany({
    where: { status: "OPEN" },
    include: {
      trade: true,
      district: true,
      customer: {
        include: { user: true }
      },
      media: true,
      _count: {
        select: { quotes: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/worker/dashboard" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <HardHat className="w-4 h-4 text-secondary" />
            </div>
            <span className="font-display font-black text-xl tracking-tight text-primary">
              BAAS<span className="text-secondary">.LK</span>
            </span>
          </Link>
          <div className="flex gap-4">
            <Link href="/worker/dashboard" className="text-sm font-bold text-gray-500 hover:text-gray-900">Dashboard</Link>
            <Link href="/worker/jobs" className="text-sm font-bold text-primary">Find Jobs</Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <div>
            <h1 className="font-display font-bold text-3xl text-gray-900 mb-2">Job Marketplace</h1>
            <p className="text-gray-500">Browse open jobs and submit quotes to get hired.</p>
          </div>
          
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input 
              placeholder="Search by keyword or trade..." 
              className="pl-10 h-12 rounded-xl bg-white border-gray-200"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {jobs.length === 0 ? (
            <div className="bg-white rounded-3xl border border-gray-100 p-12 text-center text-gray-500">
              No open jobs available right now. Check back later!
            </div>
          ) : (
            jobs.map((job: any) => (
              <div key={job.id} className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden flex flex-col md:flex-row transition-all hover:shadow-md hover:border-gray-200">
                
                {/* Media Thumbnail */}
                <div className="w-full md:w-64 h-48 md:h-auto bg-gray-100 relative shrink-0">
                  {job.media && job.media.length > 0 ? (
                    <img src={job.media[0].mediaUrl} alt="Job" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                      <FileImage className="w-10 h-10 mb-2 opacity-50" />
                      <span className="text-sm font-medium">No Photos</span>
                    </div>
                  )}
                  <div className="absolute top-3 left-3 bg-white/90 backdrop-blur px-3 py-1 rounded-lg text-xs font-bold text-primary shadow-sm">
                    {job.trade.name}
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 md:p-8 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <h2 className="font-bold text-xl text-gray-900">{job.title}</h2>
                      <div className="flex items-center gap-1 text-xs font-bold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-md">
                        {job._count.quotes} Quotes
                      </div>
                    </div>
                    
                    <p className="text-gray-500 text-sm line-clamp-2 mb-4 leading-relaxed">
                      {job.description}
                    </p>
                    
                    <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-gray-500 mb-6">
                      <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                        <MapPin className="w-4 h-4 text-gray-400" />
                        {job.district.name}
                      </div>
                      <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                        <Clock className="w-4 h-4 text-gray-400" />
                        {job.urgency === "urgent" ? (
                          <span className="text-red-500 font-bold">Urgent</span>
                        ) : "Normal Timing"}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-6 border-t border-gray-100">
                    <div>
                      <div className="text-xs uppercase font-bold tracking-wider text-gray-400 mb-1">Customer Budget</div>
                      <div className="font-bold text-gray-900 text-lg">
                        {job.budgetMin && job.budgetMax 
                          ? `LKR ${job.budgetMin} - ${job.budgetMax}` 
                          : "Open to Negotiation"}
                      </div>
                    </div>
                    <Link href={`/worker/jobs/${job.id}`} className="w-full sm:w-auto">
                      <Button className="w-full bg-secondary hover:bg-secondary/90 text-primary font-bold rounded-xl h-12 px-8 flex items-center gap-2">
                        View & Quote <ArrowRight className="w-4 h-4" />
                      </Button>
                    </Link>
                  </div>
                </div>

              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
