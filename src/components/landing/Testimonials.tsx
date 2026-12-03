"use client";

import { useEffect, useRef, useState } from "react";
import { Star, ArrowLeft, ArrowRight } from "lucide-react";

const testimonials = [
  {
    name: "Rahul A. Islam",
    role: "Happy Homeowner",
    text: "The pipe burst in the middle of the night, and Flow Friendly Plumbing was at my door within 30 minutes. The technicians are professional heroes!",
    rating: 5,
    avatar: "https://randomuser.me/api/portraits/men/32.jpg",
    bgImage: "/images/testimonials/1.png"
  },
  {
    name: "Saman Perera",
    role: "Master Mason",
    text: "Baas.lk helped me get consistent work. The verification badge makes customers trust me immediately. My income has doubled and the platform is incredibly easy to use.",
    rating: 5,
    avatar: "https://randomuser.me/api/portraits/men/44.jpg",
    bgImage: "/images/testimonials/1.png"
  },
  {
    name: "Dilani Fernando",
    role: "Property Developer",
    text: "Managing multiple projects with different contractors used to be chaos. Now I track everything on one platform. Game changer for the construction industry in Sri Lanka.",
    rating: 5,
    avatar: "https://randomuser.me/api/portraits/women/65.jpg",
    bgImage: "/images/testimonials/1.png"
  },
];

const Testimonials = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => e.isIntersecting && setVisible(true), { threshold: 0.1 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  const next = () => setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  const prev = () => setCurrentIndex((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1));

  return (
    <section id="testimonials" className="py-24 md:pt-32 md:pb-40 bg-white" ref={ref}>
      <div className="container mx-auto px-4 max-w-[1400px]">

        <div className={`bg-primary rounded-[32px] md:rounded-[40px] md:rounded-br-[120px] relative w-full flex flex-col lg:flex-row shadow-[0_30px_60px_rgba(0,0,0,0.15)] mt-12 transition-all duration-1000 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"}`}>

          {/* Vertical "REVIEWS" Text */}
          <div className="hidden xl:flex items-center justify-center w-[160px] shrink-0 relative z-0 overflow-hidden rounded-l-[40px]">
            <span className="text-[130px] font-black text-transparent -rotate-90 whitespace-nowrap select-none absolute" style={{ WebkitTextStroke: '2px rgba(255,255,255,0.04)' }}>
              REVIEWS
            </span>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 flex flex-col lg:flex-row relative z-10 w-full pl-0 xl:pl-4">

            {/* Left Image Section */}
            <div className="relative w-full lg:w-[42%] shrink-0 px-8 pt-16 pb-12 lg:p-0 lg:-mb-16 lg:mt-16">
              <div className="w-full h-[350px] md:h-[450px] lg:h-[500px] rounded-[32px] rounded-tl-none overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.3)] relative group bg-gray-100">
                <img
                  src={testimonials[currentIndex].bgImage}
                  alt="Testimonial"
                  className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                />
              </div>

              {/* Overlapping Review Metric Card */}
              <div className="absolute bottom-6 lg:bottom-[-30px] right-2 lg:-right-10 bg-white rounded-[24px] p-5 shadow-2xl flex items-center gap-4 z-20">
                {/* Quote Icon overlaps top-left */}
                <div className="absolute -top-4 -left-4 w-10 h-10 bg-secondary rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-primary text-3xl font-serif leading-none mt-3">"</span>
                </div>
                <div className="text-primary font-bold text-4xl leading-none tracking-tight">4.9</div>
                <div className="flex flex-col">
                  <span className="text-secondary font-bold text-[14px] leading-tight">Overall Rating</span>
                  <span className="text-primary/60 text-[12px] font-semibold mt-0.5">Based on 2555 Reviews</span>
                </div>
              </div>
            </div>

            {/* Right Text Content Section */}
            <div className="flex-1 px-8 pb-16 lg:p-16 lg:pr-24 flex flex-col justify-center relative mt-4 lg:mt-0">

              {/* Floating Stats Card */}
              <div className="absolute -top-12 right-8 lg:right-16 bg-secondary text-primary rounded-[20px] px-8 py-6 shadow-2xl text-center z-20 hidden md:block">
                <div className="font-display font-bold text-[34px] leading-none mb-1.5">5634+</div>
                <div className="text-[11px] font-bold uppercase tracking-wider opacity-80">Project Done</div>
              </div>

              {/* Testimonial Text */}
              <div className="mb-10 mt-12 lg:mt-16 relative min-h-[160px] md:min-h-[140px] lg:min-h-[180px] flex items-center">
                <h3 className="text-white text-[22px] md:text-[26px] lg:text-[28px] font-medium italic leading-[1.6] transition-opacity duration-500">
                  “{testimonials[currentIndex].text}”
                </h3>
              </div>

              {/* Author and Navigation */}
              <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-8 mt-auto">

                {/* Author */}
                <div className="flex items-center gap-5">
                  <div className="w-[60px] h-[60px] rounded-[14px] overflow-hidden shadow-lg shrink-0 border-2 border-white/10">
                    <img
                      src={testimonials[currentIndex].avatar}
                      alt={testimonials[currentIndex].name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-white font-bold text-[19px] leading-tight mb-1">
                      {testimonials[currentIndex].name}
                    </span>
                    <span className="text-secondary text-[12px] font-bold uppercase tracking-widest">
                      - {testimonials[currentIndex].role}
                    </span>
                  </div>
                </div>

                {/* Stars and Nav */}
                <div className="flex flex-col sm:items-end gap-6 w-full sm:w-auto">
                  <div className="flex gap-1.5">
                    {Array.from({ length: testimonials[currentIndex].rating }).map((_, j) => (
                      <Star key={j} className="w-5 h-5 fill-secondary text-secondary" />
                    ))}
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={prev}
                      className="w-12 h-12 bg-white rounded-full flex items-center justify-center hover:bg-secondary transition-colors group shadow-lg"
                      aria-label="Previous testimonial"
                    >
                      <ArrowLeft className="w-[20px] h-[20px] text-primary" />
                    </button>
                    <button
                      onClick={next}
                      className="w-12 h-12 bg-white rounded-full flex items-center justify-center hover:bg-secondary transition-colors group shadow-lg"
                      aria-label="Next testimonial"
                    >
                      <ArrowRight className="w-[20px] h-[20px] text-primary" />
                    </button>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
};

export default Testimonials;

