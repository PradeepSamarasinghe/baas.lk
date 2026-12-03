"use client";

const Hero = () => {
  return (
    <section className="relative w-full h-[720px] md:h-[820px] lg:h-[880px] bg-primary overflow-hidden isolate">

      {/* ── Content Container ── */}
      <div className="relative container mx-auto px-4 h-full">

        {/* ════════ TEXT CONTENT ════════ */}
        <div className="absolute top-[18%] lg:top-[20%] left-4 lg:left-8 z-10 pointer-events-none">

          {/* Subheading with arrow indicator */}
          <div className="flex items-center gap-5 mb-4 lg:mb-6">
            <div className="relative flex items-center flex-shrink-0">
              {/* Lime circle */}
              <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-full bg-secondary" />
              {/* White arrow shaft */}
              <div className="h-[2.5px] w-10 lg:w-14 bg-white absolute left-4 lg:left-5" />
              {/* Arrow head */}
              <div className="w-3 h-3 lg:w-3.5 lg:h-3.5 border-t-[2.5px] border-r-[2.5px] border-white rotate-45 absolute left-[52px] lg:left-[66px]" />
            </div>
            <span className="text-lg md:text-xl lg:text-2xl text-white font-medium tracking-wide">
              Sri Lanka&#39;s #1 Labor Marketplace
            </span>
          </div>

          {/* Giant Headline */}
          <h1 className="font-display font-black text-white uppercase leading-none">
            <span className="block text-[72px] md:text-[110px] lg:text-[150px] xl:text-[165px] tracking-tighter">
              VERIFIED
            </span>
            {/* Second line — small oval overlaps its left side, so it sits z-above text */}
            <span className="block text-[72px] md:text-[110px] lg:text-[150px] xl:text-[165px] tracking-tighter">
              WORKERS
            </span>
          </h1>
        </div>

        {/* ════════ IMAGES & BADGE ════════ */}

        {/* Small oval — LEFT, overlapping "WORKERS" line */}
        <div
          className="absolute top-[52%] lg:top-[55%] left-[0%] md:left-[1%] w-[140px] h-[190px] md:w-[190px] md:h-[260px] lg:w-[230px] lg:h-[310px] border-[5px] lg:border-[6px] border-secondary overflow-hidden z-20 shadow-2xl"
          style={{ borderRadius: "80px" }}
        >
          <img
            src="/handyman_tools.png"
            alt="Worker"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Large circle — CENTER RIGHT, behind standing figure */}
        <div className="absolute top-[6%] right-[16%] md:right-[20%] lg:right-[26%] w-[270px] h-[270px] md:w-[390px] md:h-[390px] lg:w-[470px] lg:h-[470px] rounded-full border-[6px] lg:border-[8px] border-secondary overflow-hidden z-20 shadow-2xl">
          <img
            src="/handyman_working.png"
            alt="Work detail"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Standing worker — FAR RIGHT, tallest element */}
        <div className="absolute bottom-[8%] right-[-2%] md:right-[0%] w-[210px] md:w-[310px] lg:w-[400px] h-[360px] md:h-[530px] lg:h-[680px] z-30 overflow-hidden rounded-tl-[120px] md:rounded-tl-[180px]">
          <img
            src="/handyman_standing.png"
            alt="Standing worker"
            className="w-full h-full object-cover object-top"
          />
        </div>

        {/* BOOK NOW — octagon badge */}
        <div
          className="absolute bottom-[20%] md:bottom-[24%] right-[22%] md:right-[26%] lg:right-[30%] z-40 w-28 h-28 md:w-36 md:h-36 lg:w-44 lg:h-44 bg-secondary flex items-center justify-center shadow-2xl cursor-pointer hover:scale-105 transition-transform duration-300"
          style={{
            clipPath:
              "polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)",
          }}
        >
          <div className="text-center -rotate-12">
            <span className="block font-display font-black text-[22px] md:text-[28px] lg:text-[34px] text-primary leading-tight tracking-tight">
              BOOK
            </span>
            <span className="block font-display font-black text-[22px] md:text-[28px] lg:text-[34px] text-primary leading-tight tracking-tight">
              NOW
            </span>
          </div>
        </div>

      </div>

      {/* ── White Brush Stroke Bottom Edge (PNG) ── */}
      <div className="absolute bottom-[-1px] left-0 w-full z-50 flex items-end pointer-events-none">
        <img
          src="/brush-stroke.png"
          alt="Brush Stroke Divider"
          className="w-[104%] -ml-[2%] h-[220px] md:h-[280px] lg:h-[320px] object-cover object-bottom mb-[-2px]"
        />
      </div>

    </section>
  );
};

export default Hero;