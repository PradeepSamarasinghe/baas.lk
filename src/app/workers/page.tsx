import { WorkerSearch } from "@/components/marketplace/WorkerSearch";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import { ShieldCheck, Users, MapPin } from "lucide-react";

export default function WorkersPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      {/* Header */}
      <section className="bg-white border-b border-slate-200 pt-28 md:pt-32 pb-14 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto space-y-5">
          <div className="space-y-2">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900">
              Find a trusted <span className="text-primary">Baas</span>
            </h1>
            <p className="text-base sm:text-lg text-slate-600 max-w-2xl">
              Browse verified skilled workers by service and location, compare profiles, and send a direct hire request.
            </p>
          </div>

          <div className="flex flex-wrap gap-4 sm:gap-6 pt-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <ShieldCheck size={18} className="text-primary" />
              Verified Profiles
            </div>
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <Users size={18} className="text-primary" />
              Direct Hire Requests
            </div>
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <MapPin size={18} className="text-primary" />
              Island-wide Coverage
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 -mt-6 pb-16">
        <WorkerSearch />
      </main>

      <Footer />
    </div>
  );
}
