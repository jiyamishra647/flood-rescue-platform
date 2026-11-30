"use client";

import Link from "next/link";
import { motion } from "framer-motion";

export default function ImpactSection() {
  const citizenPoints = [
    {
      title: "Pinpoint Location & Needs",
      desc: "Drop an exact rooftop GPS pin and specify evacuation, medical, or food requirements.",
      icon: (
        <svg className="h-4 w-4 text-emerald-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
    {
      title: "Family & Special Needs Count",
      desc: "Declare headcounts including children, elderly, and mobility-impaired individuals.",
      icon: (
        <svg className="h-4 w-4 text-emerald-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
    },
    {
      title: "Live Rescue Tracking",
      desc: "Monitor your emergency status in real time via a secure personal tracking link.",
      icon: (
        <svg className="h-4 w-4 text-emerald-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
  ];

  const operatorPoints = [
    {
      title: "Live Urgency Triage",
      desc: "Review incoming distress calls sorted automatically by flood depth and medical severity.",
      icon: (
        <svg className="h-4 w-4 text-emerald-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
    },
    {
      title: "Cluster & Team Dispatch",
      desc: "Group nearby families and dispatch optimal boats and paramedics in single trips.",
      icon: (
        <svg className="h-4 w-4 text-emerald-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
    },
    {
      title: "Supply Inventory Control",
      desc: "Allocate clean water, rations, and first aid kits with instant stock synchronization.",
      icon: (
        <svg className="h-4 w-4 text-emerald-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      ),
    },
  ];

  return (
    <section id="two-sides" className="relative bg-[#0F1F17] py-20 sm:py-28 border-t border-[#1E3A2E] text-[#C7CBB8]">
      {/* Background ambient lighting */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute top-1/3 left-10 h-[450px] w-[450px] rounded-full bg-[#1E3A2E]/50 blur-[130px]" />
        <div className="absolute bottom-10 right-10 h-[400px] w-[400px] rounded-full bg-[#3E5A3F]/20 blur-[120px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-widest text-[#6B7F67] font-mono">
            Who It Helps
          </span>
          <h2 className="mt-2.5 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#F6F7F2]">
            Two Sides of ResQFlow
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#C7CBB8] leading-relaxed">
            A unified platform connecting affected communities directly with response teams.
          </p>
        </div>

        {/* 2 Clear Sides Grid */}
        <div className="mt-14 grid gap-8 lg:grid-cols-2 items-stretch">
          {/* Side 1: For Citizens */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="rounded-3xl border border-[#3E5A3F]/40 bg-[#14261C]/90 p-8 sm:p-10 shadow-xl flex flex-col justify-between backdrop-blur-sm hover:border-[#3E5A3F] transition-all"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3.5 py-1 text-xs font-bold text-emerald-300 font-mono uppercase tracking-wider">
                  For Citizens
                </span>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F1F17] border border-[#3E5A3F]/40 text-emerald-400">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
              </div>

              <h3 className="mt-5 text-2xl font-extrabold text-[#F6F7F2] tracking-tight">
                Request Emergency Rescue
              </h3>
              <p className="mt-2 text-sm text-[#C7CBB8]/90 leading-relaxed">
                Send your exact location and distress details directly to rescue responders without downloading an app.
              </p>

              {/* 3 Key Feature Points */}
              <div className="mt-7 space-y-4">
                {citizenPoints.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-3.5 rounded-xl border border-[#1E3A2E] bg-[#0F1F17]/60 p-3.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#14261C] border border-[#3E5A3F]/50">
                      {item.icon}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#F6F7F2] uppercase tracking-wide">
                        {item.title}
                      </h4>
                      <p className="mt-0.5 text-xs text-[#C7CBB8] leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-[#1E3A2E]">
              <Link
                href="/citizen/request"
                className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#E05A3A] to-[#C04526] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#E05A3A]/25 hover:from-[#EA6545] hover:to-[#CE4D2C] transition-all"
              >
                <span>Request Rescue Assistance</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </Link>
            </div>
          </motion.div>

          {/* Side 2: For Rescue Operators */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.12 }}
            className="rounded-3xl border border-[#3E5A3F]/40 bg-[#14261C]/90 p-8 sm:p-10 shadow-xl flex flex-col justify-between backdrop-blur-sm hover:border-[#3E5A3F] transition-all"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#1E3A2E] border border-[#3E5A3F]/60 px-3.5 py-1 text-xs font-bold text-[#C7CBB8] font-mono uppercase tracking-wider">
                  For Rescue Operators
                </span>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F1F17] border border-[#3E5A3F]/40 text-emerald-400">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
                  </svg>
                </div>
              </div>

              <h3 className="mt-5 text-2xl font-extrabold text-[#F6F7F2] tracking-tight">
                Coordinate Relief Operations
              </h3>
              <p className="mt-2 text-sm text-[#C7CBB8]/90 leading-relaxed">
                Triage incoming emergencies, dispatch boat teams to cluster hotspots, and allocate life-saving inventory.
              </p>

              {/* 3 Key Feature Points */}
              <div className="mt-7 space-y-4">
                {operatorPoints.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-3.5 rounded-xl border border-[#1E3A2E] bg-[#0F1F17]/60 p-3.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#14261C] border border-[#3E5A3F]/50">
                      {item.icon}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#F6F7F2] uppercase tracking-wide">
                        {item.title}
                      </h4>
                      <p className="mt-0.5 text-xs text-[#C7CBB8] leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-[#1E3A2E]">
              <Link
                href="/login"
                className="group inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#3E5A3F] bg-[#1E3A2E] px-6 py-3.5 text-sm font-semibold text-[#F6F7F2] hover:bg-[#254834] hover:border-emerald-400 transition-all shadow-sm"
              >
                <span>Open Operator Console</span>
                <span className="text-emerald-400 group-hover:translate-x-1 transition-transform">→</span>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}