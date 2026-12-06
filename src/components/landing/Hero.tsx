"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import heroWorkers from "@/assets/hero-workers.jpg";

const slides = [
  {
    src: "/images/Friendly_Consultation.png",
    alt: "A team of local tradespeople at a construction site",
    caption: "Skilled people. Solid work.",
  },
  {
    src: "/images/Kitchen_Plumbing.png",
    alt: "A homeowner and a service professional greeting each other",
    caption: "Good work starts with trust.",
  },
  {
    src: "/images/Electrician_Explaining.png",
    alt: "A plumber repairing a kitchen sink",
    caption: "Help for the jobs that matter.",
  },
  {
    src: "/images/Family_Shelving.png",
    alt: "A carpenter carefully crafting a piece of furniture",
    caption: "Craftsmanship for every home.",
  },
];

const Hero = () => {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const intervalId = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length);
    }, 6000);

    return () => window.clearInterval(intervalId);
  }, []);

  const showPreviousSlide = () => {
    setActiveSlide((current) => (current - 1 + slides.length) % slides.length);
  };

  const showNextSlide = () => {
    setActiveSlide((current) => (current + 1) % slides.length);
  };

  return (
    <section
      id="home"
      aria-label="Baas.lk home services"
      className="relative isolate h-[100svh] min-h-[640px] w-full overflow-hidden bg-primary"
    >
      <div className="absolute inset-0" aria-hidden="true">
        {slides.map((slide, index) => (
          <Image
            key={slide.alt}
            src={slide.src}
            alt=""
            fill
            priority={index === 0}
            sizes="100vw"
            className={`object-cover object-center transition-opacity duration-1000 ease-in-out motion-reduce:transition-none ${
              index === activeSlide ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-[#06251f]/90 via-[#06251f]/70 to-[#06251f]/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#041a16]/70 via-transparent to-[#041a16]/20" />
      </div>

      <div className="relative z-10 mx-auto flex h-full w-full max-w-7xl items-center px-5 pb-24 pt-24 sm:px-8 md:px-12 lg:px-16 lg:pt-36">
        <div className="max-w-5xl">
          <p className="mb-6 inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.24em] text-white/90 sm:text-sm">
            <span className="h-[3px] w-9 rounded-full bg-secondary" />
            Sri Lanka&apos;s trusted home-service marketplace
          </p>

          <h1 className="font-display text-[clamp(3.2rem,10vw,8.5rem)] font-black uppercase leading-[0.88] tracking-[-0.065em] text-white">
            <span className="block">Skilled hands</span>
            <span className="mt-2 block text-secondary">better homes</span>
          </h1>

          <div className="my-7 h-1 w-16 rounded-full bg-secondary sm:my-9" />

          <p className="max-w-xl text-base leading-relaxed text-white/85 sm:text-lg md:text-xl">
            From quick repairs to big plans, find trusted local professionals
            and get your next project moving with confidence.
          </p>

          <Link
            href="/workers"
            className="mt-8 inline-flex min-h-14 items-center justify-center rounded-full bg-secondary px-8 py-4 text-sm font-black uppercase tracking-[0.12em] text-primary shadow-lg shadow-black/20 transition duration-200 hover:-translate-y-0.5 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-secondary sm:mt-10"
          >
            Explore verified workers
            <ChevronRight className="ml-2 h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <a
        href="#services"
        aria-label="Scroll to services"
        className="absolute bottom-8 left-5 z-20 flex flex-col items-center gap-1 text-white/80 transition hover:text-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-secondary sm:left-1/2 sm:-translate-x-1/2"
      >
        <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Scroll</span>
        <ChevronDown className="h-6 w-6 animate-bounce motion-reduce:animate-none" />
      </a>

      <div className="absolute bottom-8 right-5 z-20 flex items-center gap-3 sm:right-8 md:right-12 lg:right-16">
        <span className="hidden text-right text-xs font-semibold uppercase tracking-[0.16em] text-white/80 sm:block">
          {slides[activeSlide].caption}
        </span>
        <span className="mr-1 text-sm font-bold tabular-nums text-white">
          {String(activeSlide + 1).padStart(2, "0")}
          <span className="mx-1 text-white/50">/</span>
          {String(slides.length).padStart(2, "0")}
        </span>
        <button
          type="button"
          onClick={showPreviousSlide}
          aria-label="Show previous image"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/40 bg-black/20 text-white backdrop-blur-sm transition hover:border-secondary hover:bg-secondary hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={showNextSlide}
          aria-label="Show next image"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/40 bg-black/20 text-white backdrop-blur-sm transition hover:border-secondary hover:bg-secondary hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </section>
  );
};

export default Hero;
