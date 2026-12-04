import Image from "next/image";
import Link from "next/link";

const CtaSection = () => {
  const jaggedPath = "M0,60 L0,20 L15,18 L30,22 L45,17 L60,25 L75,20 L90,28 L105,22 L120,30 L135,25 L150,22 L165,28 L180,18 L195,25 L210,21 L225,29 L240,23 L255,27 L270,18 L285,25 L300,20 L315,28 L330,22 L345,30 L360,24 L375,28 L390,19 L405,25 L420,21 L435,29 L450,22 L465,26 L480,18 L495,25 L510,21 L525,29 L540,23 L555,27 L570,18 L585,25 L600,20 L615,28 L630,22 L645,30 L660,24 L675,28 L690,19 L705,25 L720,21 L735,29 L750,22 L765,26 L780,18 L795,25 L810,21 L825,29 L840,23 L855,27 L870,18 L885,25 L900,20 L915,28 L930,22 L945,30 L960,24 L975,28 L990,19 L1005,25 L1020,21 L1035,29 L1050,22 L1065,26 L1080,18 L1095,25 L1110,21 L1125,29 L1140,23 L1155,27 L1170,18 L1185,25 L1200,20 L1215,28 L1230,22 L1245,30 L1260,24 L1275,28 L1290,19 L1305,25 L1320,21 L1335,29 L1350,22 L1365,26 L1380,18 L1395,25 L1410,21 L1425,29 L1440,20 L1440,60 Z";
  return (
    <section className="relative py-20 bg-white overflow-hidden">
      <div className="container mx-auto px-4 relative z-10">

        {/* Banner Container */}
        <div className="bg-[#badb27] rounded-3xl p-8 md:p-14 relative overflow-hidden shadow-xl max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">

          {/* Background overlay details */}
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[#0a3a30]/5 rounded-l-full hidden md:block" />
          {/* Left Column: Call text and Action button */}
          <div className="relative z-10 flex-1">
            <div className="inline-flex items-center gap-1.5 bg-[#0a3a30]/10 text-[#0a3a30] px-4 py-1.5 rounded-full font-bold text-xs uppercase tracking-widest mb-4">
              Find a professional or join as a worker
            </div>
            <h2 className="font-sans font-black text-3xl md:text-5xl text-[#0a3a30] mb-8 leading-tight max-w-lg">
              Get your next project moving
            </h2>
            <p className="max-w-xl text-[#0a3a30]/80 mb-6">
              Browse local professionals, post a job, or create a worker profile to get started.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href="/workers"
                className="inline-flex items-center justify-center bg-[#0a3a30] hover:bg-[#0c473c] text-[#badb27] font-black text-sm px-7 py-4 rounded-full shadow-lg transition-colors duration-200"
              >
                Find a professional
              </Link>
              <Link
                href="/auth/login"
                className="inline-flex items-center justify-center border border-[#0a3a30]/30 hover:bg-white/50 text-[#0a3a30] font-bold text-sm px-7 py-4 rounded-full transition-colors duration-200"
              >
                Get started
              </Link>
            </div>
          </div>
          {/* Right Column: Plumber crossing arms inside a Dark Teal Circle background */}
          <div className="relative z-10 shrink-0 w-64 h-64 md:w-80 md:h-80 flex items-center justify-center">

            {/* Background Teal Circle */}
            <div className="absolute inset-0 bg-[#0a3a30] rounded-full shadow-inner" />

            {/* Plumber Portrait */}
            <div className="absolute inset-2 rounded-full overflow-hidden">
              <Image
                src="/images/cta_plumber.jpg"
                alt="A local home-service professional"
                fill
                className="object-cover object-top scale-110"
              />
            </div>
          </div>
        </div>
      </div>
      {/* Bottom Jagged Separator */}
      <div className="absolute bottom-0 left-0 right-0 pointer-events-none z-10 leading-[0] transform rotate-180">
        <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className="w-full h-[30px] text-white fill-current">
          <path d={jaggedPath} />
        </svg>
      </div>
    </section>
  );
};
export default CtaSection;