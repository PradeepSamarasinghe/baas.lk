"use client";

import {
  Shield,
  Camera,
  FileCheck,
  BadgeCheck,
  MessageSquareWarning,
  Star,
  Lock,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

// ─── Data ──────────────────────────────────────────────────────────────────────

const features = [
  {
    icon: FileCheck,
    title: "Private Document Storage",
    desc: "Identity documents are stored in a private bucket. Administrators access them through temporary signed links.",
    step: "01",
    badge: "Private storage",
  },
  {
    icon: Camera,
    title: "Manual Review",
    desc: "An administrator reviews submitted documents and records a decision. The app does not verify identities against government records.",
    step: "02",
    badge: "Admin review",
  },
  {
    icon: BadgeCheck,
    title: "Worker Profile Details",
    desc: "Workers can list trades and qualifications on their profiles. A listed qualification is not an external licensing-body endorsement.",
    step: "03",
    badge: "Profile details",
  },
  {
    icon: Shield,
    title: "Milestone Updates",
    desc: "Workers can submit progress and supporting evidence for milestones; customers review and approve the submitted work.",
    step: "04",
    badge: "Job progress",
  },
  {
    icon: Star,
    title: "Job-Based Reviews",
    desc: "Reviews are limited to customers associated with a completed job and an accepted quote.",
    step: "05",
    badge: "Completed jobs",
  },
  {
    icon: MessageSquareWarning,
    title: "Payment and Dispute Limits",
    desc: "Payment processing and in-app dispute mediation are not currently available.",
    step: "06",
    badge: "Not enabled",
  },
];

// ─── Regular Trust Card ────────────────────────────────────────────────────────

const TrustCard = ({
  feature,
  index,
  visible,
}: {
  feature: (typeof features)[0];
  index: number;
  visible: boolean;
}) => {
  const Icon = feature.icon;
  return (
    <div
      className={`group relative bg-white rounded-[24px] overflow-hidden cursor-default
        border border-gray-100
        hover:border-transparent hover:-translate-y-2
        hover:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.1)]
        transition-all duration-500 ease-out
        ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}
      style={{ transitionDelay: `${index * 100}ms` }}
    >
      {/* Top accent line */}
      <div className="absolute top-0 left-0 right-0 h-[4px] bg-secondary scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left z-20" />

      <div className="relative z-10 p-8 lg:p-10">
        {/* Step number — decorative bg */}
        <div className="absolute top-4 right-6 font-display text-[80px] font-black text-gray-900/[0.03]
          select-none leading-none group-hover:text-secondary/10 group-hover:-translate-y-2 transition-all duration-500 pointer-events-none">
          {feature.step}
        </div>

        {/* Header flex (Icon + Badge) */}
        <div className="flex flex-col items-start mb-8">
          {/* Icon */}
          <div className="w-[60px] h-[60px] rounded-2xl bg-secondary/20 flex items-center justify-center mb-5 group-hover:scale-110 group-hover:bg-secondary transition-all duration-300 shadow-sm border border-secondary/30 group-hover:border-secondary">
            <Icon className="w-[28px] h-[28px] text-primary" strokeWidth={2} />
          </div>

          {/* Badge */}
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gray-50 border border-gray-100 text-gray-500 group-hover:text-primary group-hover:bg-secondary/10 group-hover:border-secondary/30 text-[11px] font-bold uppercase tracking-widest transition-colors duration-300">
            <Lock className="w-3 h-3" />
            {feature.badge}
          </span>
        </div>

        {/* Title */}
        <h3 className="font-display font-black text-[22px] text-primary mb-3 tracking-tight">
          {feature.title}
        </h3>

        {/* Desc */}
        <p className="text-[15px] text-gray-500 leading-[1.8] font-medium">
          {feature.desc}
        </p>
      </div>
    </div>
  );
};

// ─── Main Component ────────────────────────────────────────────────────────────

const TrustFeatures = () => {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => e.isIntersecting && setVisible(true),
      { threshold: 0.08 }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <section id="trust" className="py-[100px] bg-white overflow-hidden" ref={ref}>
      <div className="container mx-auto px-4 max-w-[1200px]">

        {/* ── Header ── */}
        <div
          className={`text-center mb-16 lg:mb-20 transition-all duration-700
            ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
        >
          <div className="flex items-center justify-center gap-3 mb-5">
            <div className="flex items-center">
              <div className="w-2.5 h-2.5 rounded-full bg-secondary"></div>
              <div className="w-8 h-[2px] bg-secondary -ml-1"></div>
            </div>
            <span className="text-secondary font-black text-[13px] tracking-widest uppercase">
              Platform Features
            </span>
          </div>

          <h2 className="font-display text-[40px] md:text-[48px] lg:text-[56px] font-black text-primary mb-6 tracking-tight leading-[1.1]">
            CLEAR PROCESS,<br className="hidden md:block" />
            <span className="text-secondary">HONEST LIMITS</span>
          </h2>

          <p className="text-gray-500 max-w-2xl mx-auto text-[17px] leading-[1.8] font-medium">
            Review what the app currently supports before you hire or offer services.
            Worker document review is manual, and payment processing is not enabled.
          </p>
        </div>

        {/* ── Grid ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {features.map((f, i) => (
            <TrustCard key={f.title} feature={f} index={i} visible={visible} />
          ))}
        </div>

      </div>
    </section>
  );
};

export default TrustFeatures;