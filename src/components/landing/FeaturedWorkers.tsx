"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Star, MapPin, BadgeCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

const workers = [
  { name: "Ruwan Silva", trade: "Master Mason", location: "Colombo", rating: 4.9, jobs: 340, image: "https://picsum.photos/400/400?random=11" },
  { name: "Kasun Perera", trade: "Electrician", location: "Kandy", rating: 4.8, jobs: 280, image: "https://picsum.photos/400/400?random=12" },
  { name: "Nimal Jayasinghe", trade: "Plumber", location: "Galle", rating: 4.7, jobs: 190, image: "https://picsum.photos/400/400?random=13" },
  { name: "Ajith Kumara", trade: "Carpenter", location: "Negombo", rating: 4.9, jobs: 410, image: "https://picsum.photos/400/400?random=14" },
  { name: "Saman Kumara", trade: "Painter", location: "Kurunegala", rating: 4.6, jobs: 150, image: "https://picsum.photos/400/400?random=15" },
];

const FeaturedWorkers = () => {
  const [visible, setVisible] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => e.isIntersecting && setVisible(true),
      { threshold: 0.1 }
    );
    if (sectionRef.current) obs.observe(sectionRef.current);
    return () => obs.disconnect();
  }, []);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 350;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <section id="workers" className="relative py-32 bg-primary overflow-hidden" ref={sectionRef}>
      
      {/* ── White Brush Stroke Top Edge ── */}
      <div className="absolute top-0 left-0 w-full leading-none z-20 text-white rotate-180">
        <svg 
          viewBox="0 0 1200 120" 
          preserveAspectRatio="none" 
          className="relative block w-full h-[60px] md:h-[90px]"
          fill="currentColor"
        >
          <path d="M0,80 C150,120 350,0 600,60 C850,120 1050,40 1200,80 L1200,120 L0,120 Z" />
          <path d="M0,95 C250,135 450,20 700,75 C950,135 1150,60 1200,95 L1200,120 L0,120 Z" opacity="0.5" />
          <path d="M0,105 C300,140 500,40 800,90 C1050,140 1150,80 1200,105 L1200,120 L0,120 Z" opacity="0.3" />
        </svg>
      </div>

      <div className="container mx-auto px-4 relative z-10 pt-10">

        {/* Header & Controls */}
        <div className={`flex flex-col md:flex-row md:items-end md:justify-between mb-16 gap-8 transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
          <div className="max-w-xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-[2px] bg-secondary"></div>
              <span className="text-secondary font-bold text-lg tracking-wider uppercase">Top Talent</span>
            </div>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-4 leading-tight">
              Explore Verified Workers
            </h2>
            <p className="text-white/80 text-lg">
              Hire the best-rated professionals with proven track records.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => scroll('left')}
              className="w-14 h-14 rounded-full border-2 border-secondary text-secondary flex items-center justify-center hover:bg-secondary hover:text-primary transition-colors"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <button 
              onClick={() => scroll('right')}
              className="w-14 h-14 rounded-full border-2 border-secondary text-secondary flex items-center justify-center hover:bg-secondary hover:text-primary transition-colors"
            >
              <ArrowRight className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Scrollable Container */}
        <div 
          ref={scrollRef}
          className={`flex gap-6 overflow-x-auto snap-x snap-mandatory hide-scrollbar pb-8 transition-all duration-700 delay-300 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {workers.map((worker, idx) => (
            <div 
              key={worker.name} 
              className="min-w-[280px] md:min-w-[320px] w-[280px] md:w-[320px] snap-start flex-shrink-0 bg-white rounded-3xl overflow-hidden shadow-2xl group hover:-translate-y-2 transition-transform duration-300"
            >
              <div className="relative h-64 overflow-hidden">
                <img 
                  src={worker.image} 
                  alt={worker.name} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute top-4 left-4 px-3 py-1 bg-white rounded-full flex items-center gap-1.5 shadow-md">
                  <BadgeCheck className="w-4 h-4 text-primary" />
                  <span className="text-xs font-bold text-primary tracking-wide uppercase">Verified</span>
                </div>
              </div>
              
              <div className="p-6">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-display text-2xl font-bold text-primary">
                    {worker.name}
                  </h3>
                  <div className="flex items-center gap-1 bg-secondary/20 px-2 py-1 rounded-md">
                    <Star className="w-4 h-4 fill-primary text-primary" />
                    <span className="text-primary font-bold text-sm">{worker.rating}</span>
                  </div>
                </div>
                
                <p className="text-primary/70 font-semibold mb-4 text-[15px]">
                  {worker.trade}
                </p>
                
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div className="flex items-center gap-1.5 text-primary/60">
                    <MapPin className="w-4 h-4" />
                    <span className="text-sm font-medium">{worker.location}</span>
                  </div>
                  <div className="text-sm font-bold text-primary">
                    {worker.jobs} Jobs
                  </div>
                </div>

                <Button className="w-full mt-6 bg-secondary text-primary font-bold rounded-full hover:bg-secondary/90 transition-all text-[15px]">
                  View Profile
                </Button>
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* ── White Brush Stroke Bottom Edge ── */}
      <div className="absolute bottom-0 left-0 w-full leading-none z-20 text-white">
        <svg 
          viewBox="0 0 1200 120" 
          preserveAspectRatio="none" 
          className="relative block w-full h-[60px] md:h-[90px]"
          fill="currentColor"
        >
          <path d="M0,80 C150,120 350,0 600,60 C850,120 1050,40 1200,80 L1200,120 L0,120 Z" />
          <path d="M0,95 C250,135 450,20 700,75 C950,135 1150,60 1200,95 L1200,120 L0,120 Z" opacity="0.5" />
          <path d="M0,105 C300,140 500,40 800,90 C1050,140 1150,80 1200,105 L1200,120 L0,120 Z" opacity="0.3" />
        </svg>
      </div>

      <style>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </section>
  );
};

export default FeaturedWorkers;
