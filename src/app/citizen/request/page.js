import Link from "next/link";
import RequestForm from "@/components/RequestForm";

export const metadata = {
  title: "Emergency Rescue Request — ResQFlow",
  description:
    "Report your location and emergency status so rescue teams can coordinate relief and evacuation.",
};

export default function RequestPage() {
  return (
    <div className="relative min-h-screen bg-[#07130C] text-[#F6F7F2] selection:bg-[#3E5A3F]/40 selection:text-white pb-20 overflow-x-hidden">
      {/* 1. ATMOSPHERIC LIGHTING & TOPOGRAPHIC BACKGROUND */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        {/* Soft atmospheric glow cones */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[550px] bg-[radial-gradient(ellipse_at_top,#1E3A2E_0%,#0F2418_45%,transparent_75%)] opacity-70 blur-2xl" />
        <div className="absolute top-1/3 -left-32 w-[600px] h-[600px] bg-[radial-gradient(circle,#162D21_0%,transparent_70%)] opacity-50 blur-3xl" />
        <div className="absolute bottom-10 -right-32 w-[700px] h-[700px] bg-[radial-gradient(circle,#1E3A2E_0%,transparent_70%)] opacity-40 blur-3xl" />

        {/* Subtle Animated Topographic Contour Lines */}
        <svg
          className="absolute inset-0 h-full w-full opacity-[0.07] stroke-[#C7CBB8]"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          strokeWidth="1.2"
        >
          <defs>
            <pattern id="topo-pattern" width="600" height="600" patternUnits="userSpaceOnUse">
              <path d="M0 80 Q 150 40 300 90 T 600 60" />
              <path d="M0 160 Q 180 120 320 180 T 600 140" />
              <path d="M0 240 Q 140 210 290 260 T 600 220" />
              <path d="M0 320 Q 200 270 360 330 T 600 300" />
              <path d="M0 400 Q 160 380 320 420 T 600 390" />
              <path d="M0 480 Q 220 440 380 500 T 600 460" />
              <path d="M0 560 Q 150 540 300 580 T 600 550" />
              <ellipse cx="280" cy="260" rx="90" ry="50" />
              <ellipse cx="280" cy="260" rx="140" ry="85" />
              <ellipse cx="450" cy="420" rx="110" ry="65" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#topo-pattern)" />
        </svg>

        {/* Floating atmospheric particles (pure CSS) */}
        <div className="absolute top-1/4 left-1/5 h-1.5 w-1.5 rounded-full bg-emerald-400/40 blur-[0.5px] animate-pulse" />
        <div className="absolute top-1/2 right-1/4 h-2 w-2 rounded-full bg-[#6B7F67]/30 blur-[1px] animate-pulse" />
        <div className="absolute bottom-1/3 left-1/3 h-1 w-1 rounded-full bg-emerald-300/50 blur-[0.5px]" />
      </div>

      {/* 2. TOP OPERATIONAL NAVIGATION */}
      <header className="sticky top-0 z-40 w-full border-b border-[#1E3A2E]/80 bg-[#07130C]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          {/* Logo & Emergency Tag */}
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#1E3A2E] to-[#0F1F17] text-white border border-[#3E5A3F]/50 shadow-md shadow-emerald-950/40 group-hover:border-[#6B7F67] transition-colors">
                <svg
                  className="h-5 w-5 text-emerald-400"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <circle cx="12" cy="12" r="7" />
                  <circle cx="12" cy="12" r="3" />
                  <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
                </svg>
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-base tracking-tight text-[#F6F7F2] leading-none">
                  ResQFlow
                </span>
                <span className="text-[10px] text-[#6B7F67] font-mono tracking-wider mt-0.5">
                  Connecting Help. Coordinating Rescue.
                </span>
              </div>
            </Link>

            <span className="text-[#1E3A2E]">/</span>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FF6B4A]/15 px-2.5 py-0.5 text-xs font-semibold text-[#FF8D75] border border-[#FF6B4A]/30">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B4A] animate-ping" />
              <span>Rescue Dispatch</span>
            </span>
          </div>

          {/* Back to Home Link */}
          <Link
            href="/"
            className="flex items-center gap-1.5 text-xs font-semibold text-[#C7CBB8] hover:text-white transition-colors py-1.5 px-3 rounded-lg border border-[#1E3A2E] hover:border-[#3E5A3F] hover:bg-[#14291E]"
          >
            <span>←</span>
            <span>Return to Home</span>
          </Link>
        </div>
      </header>

      {/* 3. MAIN FORM CONTAINER */}
      <main className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 pt-8 sm:pt-12">
        {/* Academic Demo Disclaimer Banner */}
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/25 bg-amber-950/20 p-4 text-xs text-amber-200/90 backdrop-blur-sm">
          <svg
            className="h-5 w-5 shrink-0 text-amber-400 mt-0.5"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
              clipRule="evenodd"
            />
          </svg>
          <div className="flex-1 leading-relaxed">
            <span className="font-bold text-amber-300">Emergency Protocol Notice: </span>
            Academic demonstration platform. If you are in immediate life-threatening danger, contact emergency disaster helplines at{" "}
            <strong className="underline text-white font-mono">112</strong> or your local emergency operations command immediately.
          </div>
        </div>

        {/* Page Title & Narrative */}
        <div className="mt-8 border-b border-[#1E3A2E] pb-6">
          <div className="flex items-center gap-2 text-xs font-mono text-[#6B7F67] uppercase tracking-wider">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span>Monsoon Intelligence Dispatch Service</span>
          </div>
          <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F6F7F2]">
            Request Rescue & Relief
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#C7CBB8] leading-relaxed max-w-2xl">
            Complete the 3 quick steps below to pinpoint your location, tell responders who you are, and declare critical evacuation or medical needs.
          </p>
        </div>

        {/* 3-Step Guided Request Form */}
        <div className="mt-8">
          <RequestForm />
        </div>
      </main>
    </div>
  );
}
