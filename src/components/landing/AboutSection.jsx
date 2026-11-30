"use client";

import { motion } from "framer-motion";

export default function AboutSection() {
  const features = [
    {
      title: "Emergency Reporting",
      desc: "Stranded individuals share their exact GPS location, trapped status, and family headcount without downloading any app.",
      icon: (
        <svg className="h-6 w-6 text-[#1E3A2E]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
    {
      title: "Rescue Coordination",
      desc: "Operators review distress calls, group nearby requests into neighborhood sectors, and dispatch rescue boats efficiently.",
      icon: (
        <svg className="h-6 w-6 text-[#1E3A2E]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
    },
    {
      title: "Essential Supply Management",
      desc: "Calculates required drinking water rations, meal packets, and medical kits with real-time warehouse inventory tracking.",
      icon: (
        <svg className="h-6 w-6 text-[#1E3A2E]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      ),
    },
  ];

  return (
    <section id="about" className="relative bg-[#C7CBB8] py-20 sm:py-28 border-t border-[#3E5A3F]/20 text-[#0F1F17]">
      <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center">
        {/* Clean Centered Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#0F1F17]">
            About ResQFlow
          </h2>

          <p className="mt-6 text-base sm:text-lg text-[#3D4337] leading-relaxed max-w-3xl mx-auto">
            ResQFlow is a flood emergency coordination platform that connects people affected by floods with rescue operators. Citizens can report emergencies, share their exact location and request essential supplies, while operators manage rescue requests and coordinate available resources.
          </p>
        </motion.div>

        {/* 3 Simple Feature Cards */}
        <div className="mt-14 grid gap-6 sm:grid-cols-3 text-left">
          {features.map((item, idx) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: idx * 0.1 }}
              className="rounded-2xl border border-[#3E5A3F]/30 bg-[#D6DAC8] p-6 shadow-sm hover:border-[#3E5A3F] hover:bg-[#DDE1D0] transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#C7CBB8] border border-[#3E5A3F]/30 shadow-inner">
                  {item.icon}
                </div>
                <h3 className="mt-5 text-base font-bold text-[#0F1F17]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-xs text-[#3D4337] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
