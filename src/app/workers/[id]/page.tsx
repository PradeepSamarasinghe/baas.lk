import { db } from "@/lib/db";
import { auth } from "@/auth";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  MapPin,
  Star,
  Hammer,
  Clock,
  ArrowLeft,
  CheckCircle2,
  Briefcase,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import { HireRequestModal } from "@/components/marketplace/HireRequestModal";

async function getWorker(id: string) {
  return db.workerProfile.findUnique({
    where: { id },
    select: {
      id: true,
      userId: true,
      bio: true,
      yearsExperience: true,
      baseDailyRate: true,
      verificationStatus: true,
      profilePhotoUrl: true,
      subSkills: true,
      nvqLevel: true,
      baseTown: true,
      emergency24x7: true,
      isAvailable: true,
      jobsCompleted: true,
      user: {
        select: {
          fullName: true,
        },
      },
      district: {
        select: {
          name: true,
        },
      },
      trades: {
        select: {
          trade: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
      _count: {
        select: { reviews: true },
      },
      reviews: {
        select: {
          id: true,
          customerId: true,
          rating: true,
          reviewText: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
        take: 10,
      },
    },
  });
}

export default async function WorkerProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [worker, session] = await Promise.all([getWorker(id), auth()]);

  if (!worker) {
    notFound();
  }

  const isOwner = session?.user?.id === worker.userId;
  const isAdmin = session?.user?.role === "ADMIN";
  if (worker.verificationStatus !== "VERIFIED" && !isOwner && !isAdmin) {
    notFound();
  }

  const displayName = worker.user?.fullName || "Verified Worker";
  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const avgRating =
    worker.reviews.length > 0
      ? worker.reviews.reduce((acc, r) => acc + r.rating, 0) / worker.reviews.length
      : 0;

  const tradeNames = worker.trades.map(({ trade }) => trade.name);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      {/* Profile Header */}
      <div className="bg-white border-b border-slate-200 pt-28 md:pt-32 pb-10 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto space-y-6">
          <Link
            href="/workers"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Find Workers
          </Link>

          <div className="flex flex-col md:flex-row gap-6 md:gap-8 items-start">
            {/* Avatar */}
            {worker.profilePhotoUrl ? (
              <img
                src={worker.profilePhotoUrl}
                alt={displayName}
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border border-slate-200 shadow-sm flex-shrink-0"
              />
            ) : (
              <div className="w-24 h-24 sm:w-28 sm:h-28 bg-primary/10 rounded-2xl flex items-center justify-center text-3xl font-black text-primary border border-primary/20 flex-shrink-0">
                {initials}
              </div>
            )}

            <div className="flex-1 min-w-0 space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {displayName}
                </h1>
                {worker.verificationStatus === "VERIFIED" && (
                  <Badge className="bg-primary/10 text-primary hover:bg-primary/15 border-none px-2.5 py-1 font-semibold flex items-center gap-1">
                    <ShieldCheck size={14} />
                    Verified
                  </Badge>
                )}
                <Badge
                  variant="outline"
                  className={
                    worker.isAvailable
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-slate-200 bg-slate-100 text-slate-600"
                  }
                >
                  {worker.isAvailable ? "Available for work" : "Currently unavailable"}
                </Badge>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={16} className="text-primary" />
                  {worker.baseTown ? `${worker.baseTown}, ` : ""}
                  {worker.district?.name ?? "Sri Lanka"}
                </span>
                {worker.yearsExperience !== null && (
                  <span className="inline-flex items-center gap-1.5">
                    <Briefcase size={16} className="text-primary" />
                    {worker.yearsExperience} yrs experience
                  </span>
                )}
                {worker.nvqLevel && (
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 size={16} className="text-primary" />
                    {worker.nvqLevel}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 rounded-xl border border-slate-200 text-sm">
                  <Star size={16} className="text-amber-500 fill-amber-500" />
                  <span className="font-bold text-slate-900">{avgRating.toFixed(1)}</span>
                  <span className="text-slate-500">({worker._count.reviews} reviews)</span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/5 rounded-xl border border-primary/20 text-sm font-bold text-primary">
                  LKR {worker.baseDailyRate ? Number(worker.baseDailyRate).toLocaleString() : "--"} / day
                </div>
              </div>
            </div>

            <div className="w-full md:w-auto flex flex-col gap-2">
              <HireRequestModal
                workerProfileId={worker.id}
                workerName={displayName}
                trades={tradeNames}
                isAvailable={worker.isAvailable}
                isVerified={worker.verificationStatus === "VERIFIED"}
              />
              <p className="text-xs text-slate-500 text-center md:text-right">
                Contact details shared once accepted
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          {/* About */}
          <section className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-200 space-y-4">
            <h2 className="text-lg font-bold flex items-center gap-2 text-slate-900">
              <Hammer size={18} className="text-primary" />
              Services &amp; Summary
            </h2>
            <div className="flex flex-wrap gap-2">
              {tradeNames.map((name) => (
                <Badge
                  key={name}
                  className="bg-primary/10 text-primary hover:bg-primary/15 border-none rounded-lg font-semibold"
                >
                  {name}
                </Badge>
              ))}
              {worker.subSkills.map((skill) => (
                <Badge key={skill} variant="outline" className="rounded-lg text-slate-600">
                  {skill}
                </Badge>
              ))}
            </div>
            <p className="text-slate-600 leading-relaxed">
              {worker.bio || "No professional summary provided yet."}
            </p>
          </section>

          {/* Reviews */}
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Customer Reviews</h2>
            {worker.reviews.length > 0 ? (
              <div className="space-y-4">
                {worker.reviews.map((review) => (
                  <Card key={review.id} className="rounded-2xl border-slate-200 shadow-sm bg-white">
                    <CardContent className="p-5 space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-sm text-slate-900">
                          Customer #{review.customerId.slice(-4)}
                        </span>
                        <div className="flex items-center gap-1 text-amber-500 text-sm font-bold">
                          <Star size={14} className="fill-amber-500" />
                          {review.rating}.0
                        </div>
                      </div>
                      {review.reviewText && (
                        <p className="text-sm text-slate-600">{review.reviewText}</p>
                      )}
                      <p className="text-xs text-slate-400">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="bg-white p-6 rounded-2xl border border-slate-200 text-sm text-slate-500">
                No customer reviews yet.
              </div>
            )}
          </section>
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
            <h3 className="font-bold text-slate-900">Quick Facts</h3>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Jobs Completed</dt>
                <dd className="font-semibold text-slate-900">{worker.jobsCompleted}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">24/7 Emergency</dt>
                <dd className="font-semibold text-slate-900">
                  {worker.emergency24x7 ? "Yes" : "No"}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-50 flex items-center gap-1 text-slate-500">
                  <Clock size={14} /> Availability
                </dt>
                <dd className="font-semibold text-slate-900">
                  {worker.isAvailable ? "Open to requests" : "Busy"}
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </main>

      <Footer />
    </div>
  );
}
