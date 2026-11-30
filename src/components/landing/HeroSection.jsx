"use client";

import Link from "next/link";
import { motion } from "framer-motion";

export default function HeroSection() {
  return (
    <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden bg-[#0F1F17] py-20 sm:py-28 lg:py-32 border-b border-[#1E3A2E]">
      {/* Atmospheric Forest Background & Animated Topographic Contours */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        {/* Soft atmospheric ambient glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[550px] w-[550px] rounded-full bg-[#1E3A2E]/50 blur-[140px]" />
        <div className="absolute bottom-0 left-1/4 h-[400px] w-[400px] rounded-full bg-[#3E5A3F]/20 blur-[130px]" />
        <div className="absolute top-1/2 right-1/4 h-[450px] w-[450px] rounded-full bg-[#1E3A2E]/40 blur-[130px]" />

        {/* Animated topographic contour lines */}
        <div className="absolute inset-0 opacity-[0.12] animate-topo-drift">
          <svg className="w-full h-full" viewBox="0 0 1440 900" fill="none" preserveAspectRatio="none">
            <path d="M-100,180 C300,100 600,300 900,160 C1200,30 1350,280 1600,200" stroke="#C7CBB8" strokeWidth="1.5" />
            <path d="M-100,300 C320,220 580,420 920,280 C1180,160 1380,400 1600,320" stroke="#C7CBB8" strokeWidth="1.5" />
            <path d="M-100,420 C340,340 620,520 940,400 C1220,280 1400,500 1600,440" stroke="#6B7F67" strokeWidth="1.2" strokeDasharray="4 6" />
            <path d="M-100,540 C360,460 640,640 960,520 C1240,400 1420,620 1600,560" stroke="#C7CBB8" strokeWidth="1.5" />
            <path d="M-100,660 C380,580 660,760 980,640 C1260,520 1440,740 1600,680" stroke="#6B7F67" strokeWidth="1" />
          </svg>
        </div>

        {/* Radial vignette */}
        <div className="absolute inset-0 bg-radial from-transparent via-[#0F1F17]/40 to-[#0F1F17]" />
      </div>

      <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 w-full text-center flex flex-col items-center">
        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-[#F6F7F2] leading-[1.12] max-w-3xl"
        >
          When Floods Rise, <br className="hidden sm:inline" />
          <span className="text-[#C7CBB8] underline decoration-[#3E5A3F] decoration-wavy decoration-2 underline-offset-8">
            Help Should Reach Faster.
          </span>
        </motion.h1>

        {/* Description */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="mt-6 sm:mt-8 text-base sm:text-xl text-[#C7CBB8] leading-relaxed max-w-2xl font-normal"
        >
          ResQFlow brings people in need, rescue teams and essential supplies together on one platform. Report emergencies, coordinate rescue operations and deliver critical resources when every second matters.
        </motion.p>

        {/* Two Centered Action CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-10 sm:mt-12 flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto"
        >
          {/* Primary CTA */}
          <Link
            href="/citizen/request"
            className="group inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#E05A3A] to-[#C04526] px-8 py-4 text-base font-bold text-white shadow-xl shadow-[#E05A3A]/25 transition-all hover:from-[#EA6545] hover:to-[#CE4D2C] hover:shadow-[#E05A3A]/40 active:scale-[0.98]"
          >
            <span>I Need Emergency Help</span>
            <svg
              className="h-4 w-4 text-white group-hover:translate-x-1 transition-transform"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </Link>

          {/* Secondary CTA */}
          <Link
            href="/login"
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-[#3E5A3F] bg-[#1E3A2E]/70 px-8 py-4 text-base font-semibold text-[#C7CBB8] hover:bg-[#1E3A2E] hover:text-white hover:border-[#6B7F67] transition-all shadow-md"
          >
            <span>I&apos;m a Rescue Operator</span>
            <span className="text-xs text-[#6B7F67]">→</span>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
