import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { Home, Plus, Clock, MapPin, Hammer, AlertCircle, Search } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { HireRequestsList } from "@/components/marketplace/HireRequestsList";

export default async function CustomerDashboard() {
  const session = await auth();

  if (!session?.user || session.user.role !== "CUSTOMER") {
    redirect("/auth/login");
  }

  const profile = await db.customerProfile.findUnique({
    where: { userId: session.user.id } as any,
    include: {
      user: true,
      jobs: {
        include: {
          trade: true,
          district: true,
          _count: {
            select: { quotes: true }
          }
        },
        orderBy: { createdAt: 'desc' }
      }
    } as any,
  });

  if (!profile || !(profile as any).user.fullName) {
    redirect("/onboarding/customer");
  }

  // @ts-ignore
  const jobs = profile.jobs || [];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top Navigation */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Hammer className="w-4 h-4 text-secondary" />
            </div>
            <span className="font-display font-black text-xl tracking-tight text-primary">
              BAAS<span className="text-secondary">.LK</span>
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <div className="text-sm font-medium text-gray-700 hidden sm:block">
              {(profile as any).user.fullName}
            </div>
            <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center border border-blue-200">
              <Home className="w-4 h-4 text-blue-600" />
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="font-display font-bold text-3xl text-gray-900 mb-1">Customer Dashboard</h1>
            <p className="text-gray-500">Track your direct hire requests, posted jobs, and worker quotes.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/workers">
              <Button variant="outline" className="h-12 rounded-xl font-bold flex items-center gap-2 px-5 border-primary text-primary hover:bg-primary/5">
                <Search className="w-4 h-4" />
                Find Workers
              </Button>
            </Link>
            <Link href="/customer/jobs/new">
              <Button className="h-12 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold flex items-center gap-2 px-6">
                <Plus className="w-5 h-5" />
                Post a New Job
              </Button>
            </Link>
          </div>
        </div>

        {/* Direct Hire Requests */}
        <section className="space-y-4">
          <h2 className="font-display font-bold text-xl text-gray-900">My Hire Requests</h2>
          <HireRequestsList role="CUSTOMER" />
        </section>

        <section className="space-y-4">
          <h2 className="font-display font-bold text-xl text-gray-900">My Posted Jobs</h2>

        {/* Jobs List */}
        {jobs.length === 0 ? (
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-12 text-center flex flex-col items-center">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
              <AlertCircle className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="font-bold text-gray-900 text-xl mb-2">You haven't posted any jobs yet</h3>
            <p className="text-gray-500 max-w-md mx-auto mb-8 leading-relaxed">
              Need a plumber, electrician, or mason? Post your first job now to get quotes from verified professionals in your area.
            </p>
            <Link href="/customer/jobs/new">
              <Button className="bg-secondary hover:bg-secondary/90 text-primary font-bold rounded-xl h-12 px-8">
                Post Your First Job
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jobs.map((job: any) => (
              <div key={job.id} className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow group cursor-pointer flex flex-col">
                <div className="p-6 flex-1">
                  <div className="flex justify-between items-start mb-4">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700">
                      {job.trade.name}
                    </span>
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                      job.status === "OPEN" ? "bg-emerald-100 text-emerald-800" :
                      job.status === "ASSIGNED" ? "bg-blue-100 text-blue-800" :
                      "bg-gray-100 text-gray-800"
                    }`}>
                      {job.status}
                    </span>
                  </div>
                  
                  <h3 className="font-bold text-gray-900 text-lg mb-2 line-clamp-1">{job.title}</h3>
                  <p className="text-gray-500 text-sm line-clamp-2 mb-4">{job.description}</p>
                  
                  <div className="space-y-2 mt-auto">
                    <div className="flex items-center gap-2 text-xs text-gray-500 font-medium">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      {job.district.name}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500 font-medium">
                      <Clock className="w-4 h-4 text-gray-400" />
                      {new Date(job.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                
                <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex items-center justify-between group-hover:bg-gray-100/50 transition-colors">
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider mb-0.5">Budget</span>
                    <span className="font-bold text-gray-900">
                      {job.budgetMin && job.budgetMax 
                        ? `Rs. ${job.budgetMin} - ${job.budgetMax}` 
                        : "Open Budget"}
                    </span>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider mb-0.5">Quotes</span>
                    <span className="font-bold text-primary bg-secondary/30 px-3 py-1 rounded-lg">
                      {job._count.quotes}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        </section>
      </main>
    </div>
  );
}
