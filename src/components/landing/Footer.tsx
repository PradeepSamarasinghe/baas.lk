import Link from "next/link";

const Footer = () => (
  <footer id="footer" className="border-t border-gray-100 bg-[#f6f8f7] pt-16 pb-8">
    <div className="container mx-auto px-4 md:px-6">
      <div className="mb-12 grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
        <div className="flex flex-col gap-5 lg:col-span-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#badb27]">
              <span className="text-lg font-extrabold text-[#0a3a30]">B</span>
            </div>
            <span className="font-sans text-xl font-black tracking-wider text-[#0a3a30]">
              BAAS<span className="text-[#badb27]">.LK</span>
            </span>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-gray-500">
            Find local professionals, post jobs, compare quotes, and manage work milestones.
          </p>
          <Link
            href="/auth/login"
            className="inline-flex w-fit rounded-full bg-[#0a3a30] px-5 py-3 text-sm font-bold text-[#badb27] transition-colors hover:bg-[#0c473c]"
          >
            Sign in or create an account
          </Link>
        </div>

        <div className="lg:col-span-2">
          <h2 className="mb-5 text-sm font-black uppercase tracking-wider text-[#0a3a30]">
            Explore
          </h2>
          <ul className="space-y-3.5 text-sm font-medium text-gray-500">
            <li><a href="#home" className="transition-colors hover:text-[#0a3a30]">Home</a></li>
            <li><a href="#how-it-works" className="transition-colors hover:text-[#0a3a30]">How it works</a></li>
            <li><a href="#services" className="transition-colors hover:text-[#0a3a30]">Services</a></li>
            <li><a href="#faq" className="transition-colors hover:text-[#0a3a30]">FAQ</a></li>
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h2 className="mb-5 text-sm font-black uppercase tracking-wider text-[#0a3a30]">
            For customers
          </h2>
          <ul className="space-y-3.5 text-sm font-medium text-gray-500">
            <li><Link href="/workers" className="transition-colors hover:text-[#0a3a30]">Find workers</Link></li>
            <li><Link href="/auth/login" className="transition-colors hover:text-[#0a3a30]">Post a job</Link></li>
            <li><Link href="/auth/login" className="transition-colors hover:text-[#0a3a30]">Sign in</Link></li>
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h2 className="mb-5 text-sm font-black uppercase tracking-wider text-[#0a3a30]">
            For workers
          </h2>
          <ul className="space-y-3.5 text-sm font-medium text-gray-500">
            <li><Link href="/auth/login" className="transition-colors hover:text-[#0a3a30]">Create a worker account</Link></li>
            <li><Link href="/auth/login" className="transition-colors hover:text-[#0a3a30]">Worker sign in</Link></li>
          </ul>
        </div>
      </div>

      <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-200 pt-6 text-center text-xs font-semibold text-gray-500 md:flex-row md:text-left">
        <span>© Copyright 2026 Baas.lk</span>
        <span>Payments are not processed through Baas.lk yet.</span>
      </div>
    </div>
  </footer>
);

export default Footer;
