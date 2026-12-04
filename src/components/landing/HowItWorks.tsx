"use client";

import { useEffect, useRef, useState } from "react";

const steps = [
  { num: "01", title: "Post a Job", desc: "Tell us what you need done, when, and where. It takes less than 2 minutes." },
  { num: "02", title: "Get Quotes", desc: "Receive competitive quotes from verified professionals in your area." },
  { num: "03", title: "We Match You", desc: "Review profiles, ratings, and choose the best worker for your budget." },
  { num: "04", title: "Review Completed Work", desc: "Approve completed milestones in the app, then share feedback after the job is done." },
];

const HowItWorks = () => {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => e.isIntersecting && setVisible(true), { threshold: 0.15 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <section id="how-it-works" className="scroll-mt-20 py-[100px] bg-white relative overflow-hidden" ref={ref}>
      <div className="container mx-auto px-4 max-w-[1200px] relative z-10">
        
        {/* Header */}
        <div className={`text-center max-w-2xl mx-auto mb-20 lg:mb-28 transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="flex items-center">
              <div className="w-2.5 h-2.5 rounded-full bg-secondary"></div>
              <div className="w-8 h-[2px] bg-secondary -ml-1"></div>
            </div>
            <span className="text-secondary font-black text-[13px] tracking-widest uppercase">
              Our Process
            </span>
          </div>
          <h2 className="font-display font-black text-[40px] md:text-[48px] text-primary leading-[1.1] tracking-tight">
            How Baas.lk Works
          </h2>
        </div>

        {/* Center Graphic & Grid Layout */}
        <div className="relative max-w-[1000px] mx-auto">
          
          {/* Central Image (Reduced by 25% to ~260px) */}
          <div className={`hidden lg:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[260px] h-[260px] rounded-full border-[8px] border-white ring-1 ring-gray-100 overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.15)] z-20 transition-all duration-1000 delay-300 ${visible ? "opacity-100 scale-100" : "opacity-0 scale-75"}`}>
            <img 
              src="/images/how_it_works_center.png" 
              alt="Professional freelancer working on tablet" 
              className="w-full h-full object-cover"
            />
            {/* Subtle Overlay */}
            <div className="absolute inset-0 bg-primary/5 hover:bg-transparent transition-colors duration-500"></div>
          </div>

          {/* Dotted Flow Connector (Wide rounded rectangle behind the steps) */}
          <div className={`hidden lg:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[720px] h-[280px] rounded-[100px] border-[2px] border-dashed border-gray-200 -z-10 transition-all duration-1000 delay-500 ${visible ? "opacity-100" : "opacity-0"}`}></div>

          {/* Central subtle pulsing background blob behind image */}
          <div className={`hidden lg:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] h-[340px] rounded-full bg-secondary/10 -z-10 transition-all duration-1000 delay-700 blur-2xl ${visible ? "opacity-100 scale-100" : "opacity-0 scale-50"}`}></div>

          {/* Steps Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-y-12 lg:gap-y-[140px] gap-x-[360px] relative z-20">
            {steps.map((step, idx) => {
              const isLeft = idx % 2 === 0;
              
              return (
                <div 
                  key={step.num}
                  className={`w-full max-w-[320px] flex gap-4 transition-all duration-700 bg-white/80 backdrop-blur-sm p-2 rounded-2xl
                    ${isLeft ? "justify-self-center lg:justify-self-end" : "justify-self-center lg:justify-self-start"}
                    ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}
                  `}
                  style={{ transitionDelay: `${(idx + 1) * 150}ms` }}
                >
                  {/* Badge */}
                  <div className="shrink-0">
                    <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center text-primary font-display text-[20px] font-black shadow-sm">
                      {step.num}
                    </div>
                  </div>
                  
                  {/* Content (Perfectly left-aligned for readability) */}
                  <div className="pt-1">
                    <h3 className="font-display text-[22px] font-bold text-primary mb-2 leading-tight tracking-tight">
                      {step.title}
                    </h3>
                    <p className="text-gray-500 text-[15px] leading-[1.6] font-medium">
                      {step.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

        </div>

      </div>
    </section>
  );
};

export default HowItWorks;