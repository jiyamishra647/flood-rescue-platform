"use client";

import { motion } from "framer-motion";

export default function FeaturesSection() {
  const activities = [
    {
      step: "01",
      title: "Share Location & Request Help",
      summary: "GPS Location",
      description:
        "Stranded citizens drop an exact map pin from any mobile phone so rescue teams find them even when landmarks are underwater.",
      icon: (
        <svg className="h-7 w-7 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
      highlight: "Works on any phone · No app required",
    },
    {
      step: "02",
      title: "Review & Prioritize Requests",
      summary: "Urgency Triage",
      description:
        "Operators verify distress calls on a central dashboard, prioritizing high-water and medical emergencies first.",
      icon: (
        <svg className="h-7 w-7 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
      highlight: "Prioritizes life-threatening cases",
    },
    {
      step: "03",
      title: "Group Nearby Requests",
      summary: "Cluster Response",
      description:
        "Distress calls in the same neighborhood are grouped together so rescue teams can help multiple families in one trip.",
      icon: (
        <svg className="h-7 w-7 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
      highlight: "Saves critical fuel and boat trips",
    },
    {
      step: "04",
      title: "Manage Relief Supplies",
      summary: "Supply Tracking",
      description:
        "The system calculates clean water, rations, and first aid kits, tracking warehouse stock in real time.",
      icon: (
        <svg className="h-7 w-7 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      ),
      highlight: "Prevents shortages · Real-time stock",
    },
  ];

  return (
    <section id="what-it-does" className="relative bg-[#0F1F17] py-20 sm:py-28 border-t border-[#1E3A2E] text-[#C7CBB8]">
      {/* Background ambient lighting */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute top-1/2 left-0 h-96 w-96 -translate-y-1/2 rounded-full bg-[#1E3A2E]/40 blur-[130px]" />
        <div className="absolute top-1/2 right-0 h-96 w-96 -translate-y-1/2 rounded-full bg-[#3E5A3F]/20 blur-[130px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-widest text-[#6B7F67] font-mono">
            Core Operations
          </span>
          <h2 className="mt-2.5 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#F6F7F2]">
            What ResQFlow Does
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#C7CBB8] leading-relaxed">
            During flood crises, confusion and blocked communications cost lives. ResQFlow streamlines the four most critical emergency coordination activities.
          </p>
        </div>

        {/* 4 Feature Cards */}
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {activities.map((act, idx) => (
            <motion.div
              key={act.step}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: idx * 0.1 }}
              className="group rounded-2xl border border-[#1E3A2E] bg-[#14261C]/80 p-6 shadow-sm hover:border-[#3E5A3F] hover:bg-[#1E3A2E]/90 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0F1F17] border border-[#3E5A3F]/50 shadow-inner group-hover:scale-105 transition-transform">
                    {act.icon}
                  </div>
                  <span className="font-mono text-xs font-bold text-[#6B7F67] bg-[#0F1F17] px-2 py-1 rounded-md border border-[#1E3A2E]">
                    {act.step}
                  </span>
                </div>

                <div className="mt-5">
                  <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-emerald-400">
                    {act.summary}
                  </span>
                  <h3 className="mt-1.5 text-base font-bold text-[#F6F7F2] leading-snug">
                    {act.title}
                  </h3>
                  <p className="mt-3 text-xs text-[#C7CBB8] leading-relaxed">
                    {act.description}
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-[#1E3A2E] text-[11px] text-[#8A9685] font-medium flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0" />
                <span>{act.highlight}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
