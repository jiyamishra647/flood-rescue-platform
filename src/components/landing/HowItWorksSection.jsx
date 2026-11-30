"use client";

import { motion } from "framer-motion";
import Link from "next/link";

export default function HowItWorksSection() {
  const steps = [
    {
      number: "1",
      title: "Share Your Location",
      subtitle: "Pinpoint where you are",
      description:
        "Open ResQFlow on any phone and tap the interactive map to drop a pin directly on your roof, balcony, or building. You can also tap 'Use My Location' for automatic GPS.",
      badge: "Takes 20 seconds",
      icon: (
        <svg className="h-6 w-6 text-[#1E3A2E]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
    {
      number: "2",
      title: "Tell Us What Help You Need",
      subtitle: "State your emergency urgency",
      description:
        "Choose what help you need most — trapped by rising water, medical emergency, food & clean water, or boat transport. Tell us how many people need evacuation.",
      badge: "No complex forms",
      icon: (
        <svg className="h-6 w-6 text-[#1E3A2E]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        </svg>
      ),
    },
    {
      number: "3",
      title: "Operators Review and Coordinate Requests",
      subtitle: "Help is organized and tracked",
      description:
        "Emergency operators see your distress call on a live map, group nearby requests to coordinate rescue boats, and reserve life-saving food, water, and medical kits.",
      badge: "Real-time coordination",
      icon: (
        <svg className="h-6 w-6 text-[#1E3A2E]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
    },
  ];

  return (
    <section id="how-it-works" className="relative bg-[#C7CBB8] py-20 sm:py-28 border-t border-[#3E5A3F]/20 text-[#0F1F17]">
      {/* Subtle organic contour pattern */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.04]" aria-hidden="true">
        <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d="M0,30 Q25,10 50,30 T100,30 L100,100 L0,100 Z" fill="#0F1F17" />
        </svg>
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-widest text-[#1E3A2E] font-mono">
            Simple 3-Step Process
          </span>
          <h2 className="mt-2.5 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#0F1F17]">
            How It Works
          </h2>
          <p className="mt-3.5 text-base sm:text-lg text-[#3D4337] leading-relaxed">
            Designed for high stress and low internet connections. Anyone can request help in three clear steps.
          </p>
        </div>

        {/* 3 Step Visual Cards */}
        <div className="mt-14 grid gap-8 md:grid-cols-3">
          {steps.map((step, idx) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: idx * 0.12 }}
              className="group relative rounded-2xl bg-[#D6DAC8] border border-[#3E5A3F]/30 p-7 shadow-xs hover:shadow-lg hover:border-[#3E5A3F]/60 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1E3A2E] text-white font-mono text-lg font-bold shadow-xs">
                    {step.number}
                  </span>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C7CBB8] border border-[#3E5A3F]/30 shadow-xs">
                    {step.icon}
                  </div>
                </div>

                <div className="mt-6">
                  <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#3E5A3F]">
                    {step.subtitle}
                  </span>
                  <h3 className="mt-1 text-xl font-bold text-[#0F1F17]">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-sm text-[#3D4337] leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>

              <div className="mt-8 pt-4 border-t border-[#3E5A3F]/20 flex items-center justify-between text-xs">
                <span className="font-semibold text-[#1E3A2E] flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1E3A2E]" />
                  <span>{step.badge}</span>
                </span>
                <span className="font-mono text-[#3E5A3F] font-bold">Step 0{step.number}</span>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Helpful Prompt linking to request form */}
        <div className="mt-12 text-center">
          <Link
            href="/citizen/request"
            className="inline-flex items-center gap-2 rounded-xl bg-[#1E3A2E] px-6 py-3 text-sm font-bold text-white hover:bg-[#0F1F17] transition-colors shadow-sm"
          >
            <span>Start a Rescue Request Now</span>
            <span className="text-emerald-400">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
