"use client";

import Link from "next/link";

export default function LandingFooter() {
  return (
    <footer className="border-t border-[#1E3A2E] bg-[#0F1F17] text-[#C7CBB8]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          {/* Original ResQFlow logo, icon, brand name and short description */}
          <div className="space-y-2.5">
            <Link href="#top" className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#3E5A3F] to-[#1E3A2E] text-emerald-400 border border-[#6B7F67]/30">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}>
                  <circle cx="12" cy="12" r="7" />
                  <circle cx="12" cy="12" r="3" />
                  <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
                </svg>
              </div>
              <div className="flex flex-col">
                <span className="text-base font-bold text-[#F6F7F2] leading-none">ResQFlow</span>
                <span className="text-[10px] text-[#6B7F67] font-mono mt-0.5">Connecting Help. Coordinating Rescue.</span>
              </div>
            </Link>
            <p className="text-xs text-[#8A9685] max-w-md leading-relaxed">
              A flood emergency coordination platform connecting stranded citizens with rescue teams to coordinate evacuation, relief supplies, and life-saving operations.
            </p>
          </div>

          {/* Simple copyright line */}
          <div className="text-xs text-[#6B7F67] sm:text-right">
            © 2026 ResQFlow. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
}
