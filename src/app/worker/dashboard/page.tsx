import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { HardHat, AlertCircle, Clock, CheckCircle2, MapPin, Star, XCircle } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { HireRequestsList } from "@/components/marketplace/HireRequestsList";
import { WorkerAvailabilityToggle } from "@/components/marketplace/WorkerAvailabilityToggle";

export default async function WorkerDashboard() {
  const session = await auth();

  if (!session?.user || session.user.role !== "WORKER") {
    redirect("/auth/login");
  }

  // Fetch the worker's profile
  const profile = await db.workerProfile.findUnique({
    where: { userId: session.user.id } as any,
    include: {
      district: true,
      trades: {
        include: { trade: true }
      }
    } as any,
  });

  if (!profile || !profile.nicNumber) {
    redirect("/onboarding/worker");
  }

  const isPending = profile.verificationStatus === "PENDING";
  const isVerified = profile.verificationStatus === "VERIFIED";
  const isRejected = profile.verificationStatus === "REJECTED";

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top Navigation */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <HardHat className="w-4 h-4 text-secondary" />
            </div>
            <span className="font-display font-black text-xl tracking-tight text-primary">
              BAAS<span className="text-secondary">.LK</span>
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <div className="text-sm font-medium text-gray-700 hidden sm:block">
              {session.user.phone}
            </div>
            {profile.profilePhotoUrl ? (
              <img src={profile.profilePhotoUrl} alt="Avatar" className="w-9 h-9 rounded-full object-cover border border-gray-200" />
            ) : (
              <div className="w-9 h-9 rounded-full bg-gray-200 border border-gray-300" />
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        
        {/* Verification Banner */}
        {isPending && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex gap-4 items-start">
              <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center shrink-0 mt-1 sm:mt-0">
                <Clock className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <h3 className="text-amber-900 font-bold text-lg mb-1">Your profile is under review</h3>
                <p className="text-amber-700 text-sm">
                  Our admin team is currently reviewing your NIC and details. You can still browse jobs, but you cannot submit quotes until verified.
                </p>
              </div>
            </div>
            <Button variant="outline" className="bg-white text-amber-700 border-amber-200 hover:bg-amber-50 whitespace-nowrap">
              Check Status
            </Button>
          </div>
        )}

        {isVerified && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex gap-3 items-center">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <p className="text-emerald-800 text-sm font-medium">Your account is fully verified. Customers can find you in search and send hire requests.</p>
          </div>
        )}

        {isRejected && (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex gap-4 items-start">
              <div className="w-10 h-10 bg-rose-100 rounded-full flex items-center justify-center shrink-0">
                <XCircle className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h3 className="text-rose-900 font-bold text-lg mb-1">Verification was not approved</h3>
                <p className="text-rose-700 text-sm">
                  Please review and re-upload clear photos of your NIC and selfie so our team can verify your profile.
                </p>
              </div>
            </div>
            <Link href="/onboarding/worker">
              <Button variant="outline" className="bg-white text-rose-700 border-rose-200 hover:bg-rose-50 whitespace-nowrap">
                Update Documents
              </Button>
            </Link>
          </div>
        )}

        <WorkerAvailabilityToggle initialAvailable={profile.isAvailable} />

        {/* Incoming Hire Requests */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-xl text-gray-900">Incoming Hire Requests</h2>
            <Link href="/onboarding/worker" className="text-sm font-semibold text-primary hover:underline">
              Edit Profile
            </Link>
          </div>
          <HireRequestsList role="WORKER" />
        </section>

        {/* Dashboard Grid */}
        <div className="grid md:grid-cols-3 gap-6">
          
          {/* Profile Summary Card */}
          <div className="md:col-span-1 bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-6 text-center border-b border-gray-50 flex flex-col items-center">
              {profile.profilePhotoUrl ? (
                <img src={profile.profilePhotoUrl} alt="Avatar" className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg mb-4" />
              ) : (
                <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center mb-4 border-4 border-white shadow-lg">
                  <HardHat className="w-10 h-10 text-gray-400" />
                </div>
              )}
              
              {/* @ts-ignore */}
              <h2 className="font-display font-bold text-xl text-gray-900 mb-1">{session.user.fullName || "Worker Name"}</h2>
              
              <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
                {/* @ts-ignore */}
                {profile.trades.map((wt: any) => (
                  <span key={wt.id} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                    {wt.trade.name}
                  </span>
                ))}
              </div>

              <div className="flex items-center justify-center gap-1 mt-4 text-gray-500 text-sm">
                <MapPin className="w-4 h-4" />
                {/* @ts-ignore */}
                <span>{profile.district?.name || "No location set"}</span>
              </div>
            </div>

            <div className="p-6 bg-gray-50/50">
              <div className="flex justify-between items-center mb-4">
                <span className="text-gray-500 text-sm">Daily Rate</span>
                <span className="font-bold text-gray-900">LKR {profile.baseDailyRate?.toString() || "0"}</span>
              </div>
              <div className="flex justify-between items-center mb-4">
                <span className="text-gray-500 text-sm">Experience</span>
                <span className="font-bold text-gray-900">{profile.yearsExperience} Years</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500 text-sm">Rating</span>
                <div className="flex items-center gap-1 font-bold text-gray-900">
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                  {profile.avgRating?.toString()} ({profile.totalReviews})
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="md:col-span-2 space-y-6">
            
            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col justify-center">
                <span className="text-gray-500 text-sm mb-1 font-medium">Active Jobs</span>
                <span className="font-display font-black text-3xl text-primary">0</span>
              </div>
              <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col justify-center">
                <span className="text-gray-500 text-sm mb-1 font-medium">Total Earnings</span>
                <span className="font-display font-black text-3xl text-primary">LKR 0</span>
              </div>
            </div>

            {/* Empty States */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8 text-center flex flex-col items-center">
              <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mb-4">
                <AlertCircle className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="font-bold text-gray-900 text-lg mb-2">No Active Jobs</h3>
              <p className="text-gray-500 max-w-sm mb-6">
                You don't have any ongoing jobs right now. Browse the marketplace to find open jobs in your area.
              </p>
              <Button className="bg-primary text-white rounded-xl h-11 px-6">
                Browse Marketplace
              </Button>
            </div>

          </div>
        </div>

      </main>
    </div>
  );
}
