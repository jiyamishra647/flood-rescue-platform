"use client";

import { motion } from "framer-motion";

export default function SituationOverview() {
  const stats = [
    {
      id: "active-requests",
      label: "Active Requests",
      value: "24",
      subtext: "19 pending & verified triage calls",
      change: "+4 in last 30m",
      status: "critical",
      code: "METRIC.REQ_ACTIVE",
      trend: "up",
    },
    {
      id: "awaiting-rescue",
      label: "People Awaiting Rescue",
      value: "86",
      subtext: "Across 4 mapped distress zones",
      change: "21 critical triage status",
      status: "alert",
      code: "METRIC.CIVIL_AFFECTED",
      trend: "urgent",
    },
    {
      id: "available-teams",
      label: "Available Teams",
      value: "5",
      subtext: "2 Boat, 1 Ambulance, 1 Rescue, 1 Supply",
      change: "64 total seat capacity",
      status: "optimal",
      code: "METRIC.FLEET_READY",
      trend: "stable",
    },
    {
      id: "high-demand-zones",
      label: "High-Demand Zones",
      value: "3",
      subtext: "DBSCAN clusters (Eps = 1.0 km, MinPts = 3)",
      change: "North Sector C1 priority highest",
      status: "cluster",
      code: "METRIC.SPATIAL_CLUSTERS",
      trend: "focal",
    },
  ];

  return (
    <section id="situation" className="relative border-b border-[#232830] bg-[#0E1117] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#232830] pb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs uppercase tracking-widest text-[#E05A2B]">
                01 / SITUATIONAL OVERVIEW
              </span>
              <span className="rounded bg-[#1A1F28] px-2 py-0.5 font-mono text-[10px] text-[#A6A094] border border-[#2B3340]">
                DEMO / SIMULATED DATA
              </span>
            </div>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#F5F2EB] sm:text-3xl">
              Live Basin Operational Metrics
            </h2>
            <p className="mt-1 text-sm text-[#A6A094]">
              Real-time aggregation from emergency dispatch logs and spatial clustering calculations.
            </p>
          </div>

          <div className="flex items-center gap-3 font-mono text-xs text-[#8A847A]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#10B981]" />
              Telemetry Sync: Realtime
            </span>
            <span>·</span>
            <span>Sector: Jalandhar / Punjab</span>
          </div>
        </div>

        {/* 4 Statistics Grid */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, idx) => (
            <motion.div
              key={stat.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.1 }}
              whileHover={{ y: -2 }}
              className="relative flex flex-col justify-between rounded-lg border border-[#232830] bg-[#12161E] p-5 transition-colors hover:border-[#3A4352]"
            >
              {/* Top Row: Code + Tag */}
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="text-[#8A847A] tracking-wider">{stat.code}</span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[9px] uppercase font-bold tracking-wider ${
                    stat.status === "critical"
                      ? "bg-[#E05A2B]/15 text-[#E05A2B] border border-[#E05A2B]/30"
                      : stat.status === "alert"
                      ? "bg-amber-950/40 text-amber-400 border border-amber-800/40"
                      : stat.status === "optimal"
                      ? "bg-emerald-950/40 text-emerald-400 border border-emerald-800/40"
                      : "bg-[#1E2530] text-[#D8D3C8] border border-[#303846]"
                  }`}
                >
                  {stat.trend}
                </span>
              </div>

              {/* Stat Value */}
              <div className="mt-4">
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-4xl font-extrabold tracking-tight text-[#F5F2EB] sm:text-5xl">
                    {stat.value}
                  </span>
                  <span className="text-xs font-mono text-[#E05A2B]">units</span>
                </div>
                <h3 className="mt-1 font-sans text-sm font-semibold text-[#E8E4DC]">
                  {stat.label}
                </h3>
              </div>

              {/* Bottom Meta */}
              <div className="mt-5 border-t border-[#1C2028] pt-3 text-xs">
                <p className="text-[#B5B0A4]">{stat.subtext}</p>
                <p className="mt-1 font-mono text-[11px] text-[#8A847A]">{stat.change}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Prototype disclaimer pill */}
        <div className="mt-6 flex items-start gap-3 rounded border border-[#262B34] bg-[#12151B] p-4 text-xs text-[#A6A094]">
          <svg className="h-4 w-4 shrink-0 text-[#E05A2B] mt-0.5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          <div className="flex-1">
            <span className="font-semibold text-[#D8D3C8]">Operational Simulation Notice: </span>
            The statistics shown above reflect the active simulation testbed populated with synthetic incident nodes. 
            All response coordinates are verified against the Sutlej/Beas River hydrological basin model. 
            In an actual life-safety emergency, dial <strong className="text-[#F5F2EB]">112</strong> immediately.
          </div>
        </div>
      </div>
    </section>
  );
}
