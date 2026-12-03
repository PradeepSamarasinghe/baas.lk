"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Settings, Briefcase, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";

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
    <section className="py-[100px] bg-white overflow-hidden" ref={ref}>
      <div className="container mx-auto px-4 max-w-[1200px]">
        <div className={`grid grid-cols-1 lg:grid-cols-[4.5fr_5.5fr] gap-[40px] lg:gap-[60px] items-center transition-all duration-1000 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"}`}>

          {/* Left Column: Image */}
          <div className="relative w-full max-w-[500px] mx-auto lg:max-w-none">
            <div className="w-full aspect-square md:aspect-[4/5] rounded-[40px] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.08)] bg-gray-100">
              <img 
                src="/images/about_us_handshake.png" 
                alt="Professional tradesman shaking hands with homeowner" 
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
              Meet The Team Behind Baas.lk
            </h2>

            {/* Paragraph */}
            <p className="text-gray-500 text-[16px] leading-[1.8] mb-10 font-medium max-w-[95%]">
              At Baas.lk, we're more than just a platform; we are a dedicated team of problem solvers committed to keeping your projects running smoothly with verified Sri Lankan talent.
            </p>

            {/* Bullets */}
            <div className="flex flex-col gap-4 mb-10">
              <div className="flex items-center gap-3">
                <ArrowRight className="w-5 h-5 text-primary shrink-0" strokeWidth={2.5} />
                <span className="font-bold text-[16px] text-primary">Locally Owned & Operated in Sri Lanka</span>
              </div>
              <div className="flex items-center gap-3">
                <ArrowRight className="w-5 h-5 text-primary shrink-0" strokeWidth={2.5} />
                <span className="font-bold text-[16px] text-primary">Certified Professional Workers</span>
              </div>
            </div>

            {/* Stats Row */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-8 sm:gap-12 mb-12">
              
              {/* Stat 1 */}
              <div className="flex items-center gap-4">
                <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
                  <div className="absolute inset-0 bg-blue-50 rounded-[40%] -z-10" style={{ borderRadius: '40% 60% 70% 30% / 40% 50% 60% 50%' }}></div>
                  <Settings className="w-8 h-8 text-secondary" strokeWidth={1.5} />
                </div>
                <div className="flex flex-col">
                  <span className="font-display font-black text-[32px] text-primary leading-none mb-1.5">10K+</span>
                  <span className="text-gray-500 text-[13px] font-bold uppercase tracking-wide">Jobs Completed</span>
                </div>
              </div>

              {/* Vertical Divider */}
              <div className="hidden sm:block w-[1px] h-[50px] bg-gray-200"></div>

              {/* Stat 2 */}
              <div className="flex items-center gap-4">
                <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
                  <div className="absolute inset-0 bg-blue-50 rounded-[40%] -z-10" style={{ borderRadius: '60% 40% 30% 70% / 50% 60% 40% 50%' }}></div>
                  <Briefcase className="w-8 h-8 text-secondary" strokeWidth={1.5} />
                </div>
                <div className="flex flex-col">
                  <span className="font-display font-black text-[32px] text-primary leading-none mb-1.5">12K+</span>
                  <span className="text-gray-500 text-[13px] font-bold uppercase tracking-wide">Verified Workers</span>
                </div>
              </div>

            </div>

            {/* Bottom Row */}
            <div className="flex flex-col sm:flex-row items-center gap-8">
              <Button className="bg-primary hover:bg-primary/90 text-white font-bold text-[16px] px-10 h-14 rounded-full transition-all duration-300 w-full sm:w-auto">
                Get Help Now
              </Button>

              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full border-2 border-secondary flex items-center justify-center shrink-0 bg-white shadow-sm">
                  <Phone className="w-5 h-5 text-secondary" strokeWidth={2.5} />
                </div>
                <div className="flex flex-col">
                  <span className="text-gray-500 text-[13px] font-medium mb-0.5">support@baas.lk</span>
                  <span className="font-bold text-primary text-[18px] leading-none">+94 77 123 4567</span>
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
};

export default Stats;
