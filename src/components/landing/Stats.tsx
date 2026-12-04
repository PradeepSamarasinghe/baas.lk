"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

const Stats = () => {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => e.isIntersecting && setVisible(true),
      { threshold: 0.1 }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <section id="about" className="py-[100px] bg-white overflow-hidden" ref={ref}>
      <div className="container mx-auto px-4 max-w-[1200px]">
        <div className={`grid grid-cols-1 lg:grid-cols-[4.5fr_5.5fr] gap-[40px] lg:gap-[60px] items-center transition-all duration-1000 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"}`}>

          {/* Left Column: Image */}
          <div className="relative w-full max-w-[500px] mx-auto lg:max-w-none">
            <div className="w-full aspect-square md:aspect-[4/5] rounded-[40px] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.08)] bg-gray-100">
              <img 
                src="/images/about_us_handshake.png" 
                alt="A home-service professional discussing a project with a customer"
                className="w-full h-full object-cover" 
              />
            </div>
          </div>

          {/* Right Column: Content */}
          <div className="flex flex-col justify-center">
            
            {/* Small Header */}
            <div className="text-secondary font-black text-[13px] tracking-widest uppercase mb-4">
              ABOUT US
            </div>

            {/* Heading */}
            <h2 className="font-display font-black text-[40px] md:text-[48px] lg:text-[52px] text-primary leading-[1.1] mb-6 tracking-tight">
              A simpler way to hire and work
            </h2>

            {/* Paragraph */}
            <p className="text-gray-500 text-[16px] leading-[1.8] mb-10 font-medium max-w-[95%]">
              Baas.lk connects customers looking for home-service professionals with workers offering their skills. Use the platform to post jobs, compare quotes, and follow work milestones.
            </p>

            {/* Bullets */}
            <div className="flex flex-col gap-4 mb-10">
              <div className="flex items-center gap-3">
                <ArrowRight className="w-5 h-5 text-primary shrink-0" strokeWidth={2.5} />
                <span className="font-bold text-[16px] text-primary">Customers can post jobs and compare worker quotes.</span>
              </div>
              <div className="flex items-center gap-3">
                <ArrowRight className="w-5 h-5 text-primary shrink-0" strokeWidth={2.5} />
                <span className="font-bold text-[16px] text-primary">Workers can create profiles and submit documents for review.</span>
              </div>
            </div>

            {/* Marketplace roles */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-8 sm:gap-12 mb-12">
              
              <div className="flex items-center gap-4">
                <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
                  <div className="absolute inset-0 bg-blue-50 rounded-[40%] -z-10" style={{ borderRadius: '40% 60% 70% 30% / 40% 50% 60% 50%' }}></div>
                  <ArrowRight className="w-8 h-8 text-secondary" strokeWidth={1.5} />
                </div>
                <div className="flex flex-col">
                  <span className="font-display font-black text-[22px] text-primary leading-none mb-1.5">Customers</span>
                  <span className="text-gray-500 text-[13px] font-bold tracking-wide">Post jobs and compare quotes</span>
                </div>
              </div>

              {/* Vertical Divider */}
              <div className="hidden sm:block w-[1px] h-[50px] bg-gray-200"></div>

              <div className="flex items-center gap-4">
                <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
                  <div className="absolute inset-0 bg-blue-50 rounded-[40%] -z-10" style={{ borderRadius: '60% 40% 30% 70% / 50% 60% 40% 50%' }}></div>
                  <ArrowRight className="w-8 h-8 text-secondary" strokeWidth={1.5} />
                </div>
                <div className="flex flex-col">
                  <span className="font-display font-black text-[22px] text-primary leading-none mb-1.5">Workers</span>
                  <span className="text-gray-500 text-[13px] font-bold tracking-wide">Build a profile and find opportunities</span>
                </div>
              </div>

            </div>

            {/* Bottom Row */}
            <div className="flex flex-col sm:flex-row items-center gap-8">
              <Link
                href="/workers"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-8 py-4 text-[16px] font-bold text-white transition-colors hover:bg-primary/90"
              >
                Browse workers
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
              <Link
                href="/auth/login"
                className="font-bold text-primary underline-offset-4 hover:underline"
              >
                Sign in or get started
              </Link>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
};

export default Stats;
