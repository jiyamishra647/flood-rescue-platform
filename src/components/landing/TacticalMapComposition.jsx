"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

export default function TacticalMapComposition() {
  const [activeLayer, setActiveLayer] = useState({
    clusters: true,
    distress: true,
    teams: true,
    inundation: true,
  });

  const [selectedPin, setSelectedPin] = useState(null);

  // Clusters based on seed hotspot centers (lat, lng, label, people, count, priority)
  const clusters = [
    {
      id: "C1",
      name: "North Basin Cluster (Sector 4)",
      centerLat: 31.25,
      centerLng: 75.75,
      radiusKm: 1.1,
      requestsCount: 9,
      peopleAffected: 38,
      severity: "CRITICAL",
      topNeeds: "Medical, Trapped on Roofs",
      xPercent: 38,
      yPercent: 32,
    },
    {
      id: "C2",
      name: "South-East Inundation Cluster",
      centerLat: 31.20,
      centerLng: 75.80,
      radiusKm: 0.9,
      requestsCount: 7,
      peopleAffected: 29,
      severity: "HIGH",
      topNeeds: "Elderly Evacuation, Water",
      xPercent: 68,
      yPercent: 68,
    },
    {
      id: "C3",
      name: "East Riverfront Enclave",
      centerLat: 31.23,
      centerLng: 75.83,
      radiusKm: 0.8,
      requestsCount: 5,
      peopleAffected: 19,
      severity: "HIGH",
      topNeeds: "Food Supply, 3 Infants",
      xPercent: 78,
      yPercent: 44,
    },
  ];

  // Specific high-priority distress markers
  const distressPins = [
    {
      id: "REQ-01",
      code: "REQ-8429",
      lat: 31.252,
      lng: 75.748,
      clusterId: "C1",
      type: "TRAPPED",
      priority: "CRITICAL",
      score: 92,
      people: 6,
      details: "Water 1.8m deep. Family trapped in attic space. Battery at 8%.",
      x: 36,
      y: 28,
    },
    {
      id: "REQ-02",
      code: "REQ-8431",
      lat: 31.248,
      lng: 75.753,
      clusterId: "C1",
      type: "MEDICAL",
      priority: "CRITICAL",
      score: 88,
      people: 4,
      details: "Dialysis patient requires urgent evacuation. Power outage.",
      x: 41,
      y: 35,
    },
    {
      id: "REQ-03",
      code: "REQ-8418",
      lat: 31.202,
      lng: 75.798,
      clusterId: "C2",
      type: "EVACUATION",
      priority: "HIGH",
      score: 74,
      people: 9,
      details: "Single-storey structure surrounded by floodwaters. Current strong.",
      x: 66,
      y: 65,
    },
    {
      id: "REQ-04",
      code: "REQ-8422",
      lat: 31.229,
      lng: 75.832,
      clusterId: "C3",
      type: "FOOD_WATER",
      priority: "MEDIUM",
      score: 52,
      people: 7,
      details: "Safe on second floor but potable water supply depleted.",
      x: 77,
      y: 42,
    },
    {
      id: "REQ-05",
      code: "REQ-8404",
      lat: 31.218,
      lng: 75.722,
      clusterId: "NOISE",
      type: "TRAPPED",
      priority: "HIGH",
      score: 68,
      people: 2,
      details: "Isolated farmhouse. Cut off from main access road.",
      x: 22,
      y: 56,
    },
  ];

  // Deployed & staging teams
  const rescueTeams = [
    {
      id: "TEAM-1",
      name: "Demo Boat Team A",
      type: "BOAT",
      capacity: 8,
      status: "DEPLOYED",
      heading: "042° NE",
      x: 44,
      y: 38,
    },
    {
      id: "TEAM-2",
      name: "Demo Boat Team B",
      type: "BOAT",
      capacity: 10,
      status: "AVAILABLE",
      heading: "STANDBY",
      x: 72,
      y: 36,
    },
    {
      id: "TEAM-3",
      name: "Demo Ambulance 1",
      type: "AMBULANCE",
      capacity: 4,
      status: "EN ROUTE",
      heading: "185° S",
      x: 58,
      y: 72,
    },
  ];

  const toggleLayer = (key) => {
    setActiveLayer((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <section id="tactical-map" className="relative border-b border-[#232830] bg-[#0A0C0F] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header with tactical title and layer switches */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#232830] pb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs uppercase tracking-widest text-[#E05A2B]">
                02 / GEOSPATIAL INTELLIGENCE
              </span>
              <span className="rounded bg-[#1A1F28] px-2 py-0.5 font-mono text-[10px] text-[#A6A094] border border-[#2B3340]">
                COORDINATES: 31.22° N, 75.77° E
              </span>
            </div>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#F5F2EB] sm:text-3xl">
              Tactical Flood-Response Cartography
            </h2>
            <p className="mt-1 text-sm text-[#A6A094]">
              High-resolution spatial model integrating DBSCAN density clusters, telemetry pings, and watercourse inundation.
            </p>
          </div>

          {/* Interactive Layer Toggles */}
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <span className="text-[#6D685E] text-[11px] mr-1 uppercase">Layers:</span>
            <button
              onClick={() => toggleLayer("clusters")}
              className={`rounded px-2.5 py-1 transition-all border ${
                activeLayer.clusters
                  ? "border-[#E05A2B]/40 bg-[#E05A2B]/15 text-[#F5F2EB]"
                  : "border-[#232830] bg-[#12151B] text-[#706B62]"
              }`}
            >
              [Cluster Rings]
            </button>
            <button
              onClick={() => toggleLayer("distress")}
              className={`rounded px-2.5 py-1 transition-all border ${
                activeLayer.distress
                  ? "border-red-500/40 bg-red-950/30 text-[#F5F2EB]"
                  : "border-[#232830] bg-[#12151B] text-[#706B62]"
              }`}
            >
              [Distress Calls]
            </button>
            <button
              onClick={() => toggleLayer("teams")}
              className={`rounded px-2.5 py-1 transition-all border ${
                activeLayer.teams
                  ? "border-emerald-500/40 bg-emerald-950/30 text-[#F5F2EB]"
                  : "border-[#232830] bg-[#12151B] text-[#706B62]"
              }`}
            >
              [Rescue Assets]
            </button>
            <button
              onClick={() => toggleLayer("inundation")}
              className={`rounded px-2.5 py-1 transition-all border ${
                activeLayer.inundation
                  ? "border-blue-500/40 bg-blue-950/30 text-[#F5F2EB]"
                  : "border-[#232830] bg-[#12151B] text-[#706B62]"
              }`}
            >
              [Flood Inundation]
            </button>
          </div>
        </div>

        {/* Map Composition Frame */}
        <div className="mt-8 overflow-hidden rounded-xl border border-[#2B323F] bg-[#0E1117] shadow-2xl">
          {/* Tactical HUD Header */}
          <div className="flex flex-wrap items-center justify-between border-b border-[#212631] bg-[#13161F] px-4 py-2.5 font-mono text-xs text-[#8A847A]">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5 text-[#F5F2EB]">
                <span className="h-2 w-2 rounded-full bg-[#E05A2B] animate-pulse" />
                BASIN GRID: SUTLEJ-SECTOR-09
              </span>
              <span className="hidden sm:inline text-[#3E4756]">|</span>
              <span className="hidden sm:inline">DBSCAN EPS: 1.0 km (Haversine)</span>
            </div>
            <div className="flex items-center gap-3 text-[11px]">
              <span className="text-[#A6A094]">DATUM: WGS 84</span>
              <span>·</span>
              <span className="text-[#10B981]">GPS RELIABILITY: 99.4%</span>
            </div>
          </div>

          {/* Interactive Map Visual Area */}
          <div className="relative h-[480px] sm:h-[560px] w-full overflow-hidden bg-[#0A0D12]">
            {/* Topographic Background Pattern */}
            <svg
              className="absolute inset-0 h-full w-full opacity-20 pointer-events-none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <pattern id="tactical-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#252D3B" strokeWidth="0.75" />
                  <circle cx="20" cy="20" r="0.8" fill="#384355" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#tactical-grid)" />
            </svg>

            {/* Inundated River Basin & Flood Corridor SVG */}
            {activeLayer.inundation && (
              <svg
                className="absolute inset-0 h-full w-full pointer-events-none transition-opacity duration-500"
                viewBox="0 0 1000 600"
                preserveAspectRatio="none"
              >
                {/* Simulated river course */}
                <path
                  d="M -20,120 C 180,140 240,280 420,290 C 600,300 700,210 1020,260"
                  fill="none"
                  stroke="#1D3E53"
                  strokeWidth="48"
                  strokeLinecap="round"
                  className="opacity-40"
                />
                <path
                  d="M -20,120 C 180,140 240,280 420,290 C 600,300 700,210 1020,260"
                  fill="none"
                  stroke="#2E6B8E"
                  strokeWidth="16"
                  strokeDasharray="6 8"
                  className="opacity-70"
                />

                {/* Flood spillover zones */}
                <ellipse cx="380" cy="220" rx="140" ry="90" fill="#173447" className="opacity-30" />
                <ellipse cx="720" cy="380" rx="160" ry="100" fill="#173447" className="opacity-25" />
              </svg>
            )}

            {/* Radar Circular Sweep Effect */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-15">
              <div className="h-[460px] w-[460px] rounded-full border border-[#E05A2B]/40" />
              <div className="absolute inset-0 m-auto h-[320px] w-[320px] rounded-full border border-[#E05A2B]/30" />
              <div className="absolute inset-0 m-auto h-[180px] w-[180px] rounded-full border border-[#E05A2B]/20" />
            </div>

            {/* DBSCAN Clusters (Layer 1) */}
            {activeLayer.clusters &&
              clusters.map((cluster) => (
                <div
                  key={cluster.id}
                  style={{ left: `${cluster.xPercent}%`, top: `${cluster.yPercent}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-auto"
                >
                  {/* Cluster perimeter ring */}
                  <motion.div
                    animate={{ scale: [1, 1.04, 1] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    className="relative flex items-center justify-center rounded-full border-2 border-dashed border-[#E05A2B]/70 bg-[#E05A2B]/[0.08]"
                    style={{ width: "170px", height: "170px" }}
                  >
                    {/* Cluster Center Tag */}
                    <div className="rounded bg-[#12161E]/95 px-2 py-1 text-center border border-[#E05A2B]/50 shadow-md">
                      <div className="flex items-center gap-1 justify-center">
                        <span className="font-mono text-xs font-bold text-[#E05A2B]">{cluster.id}</span>
                        <span className="text-[9px] text-[#A6A094]">({cluster.requestsCount} pts)</span>
                      </div>
                      <div className="font-mono text-[9px] text-[#F5F2EB]">
                        {cluster.peopleAffected} People
                      </div>
                    </div>
                  </motion.div>
                </div>
              ))}

            {/* Distress Pins (Layer 2) */}
            {activeLayer.distress &&
              distressPins.map((pin) => {
                const isSelected = selectedPin?.id === pin.id;
                const isCritical = pin.priority === "CRITICAL";

                return (
                  <button
                    key={pin.id}
                    onClick={() => setSelectedPin(isSelected ? null : pin)}
                    style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 group z-20 focus:outline-none"
                    aria-label={`Distress marker ${pin.code}`}
                  >
                    <div className="relative flex items-center justify-center">
                      {/* Pulse beacon */}
                      {isCritical && (
                        <span className="absolute h-7 w-7 rounded-full bg-red-500/40 animate-ping" />
                      )}

                      {/* Pin marker */}
                      <div
                        className={`flex h-6 w-6 items-center justify-center rounded-full border text-[10px] font-mono font-bold shadow-lg transition-transform group-hover:scale-125 ${
                          isCritical
                            ? "border-red-500 bg-red-600 text-white"
                            : pin.priority === "HIGH"
                            ? "border-[#E05A2B] bg-[#E05A2B] text-white"
                            : "border-amber-500 bg-amber-600 text-white"
                        }`}
                      >
                        !
                      </div>

                      {/* Hover / static label badge */}
                      <span className="absolute top-7 whitespace-nowrap rounded border border-[#2B323F] bg-[#11141B]/95 px-1.5 py-0.5 font-mono text-[9px] text-[#D8D3C8] opacity-80 group-hover:opacity-100">
                        {pin.code} ({pin.people}p)
                      </span>
                    </div>
                  </button>
                );
              })}

            {/* Rescue Teams & Assets (Layer 3) */}
            {activeLayer.teams &&
              rescueTeams.map((team) => (
                <div
                  key={team.id}
                  style={{ left: `${team.x}%`, top: `${team.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-20"
                >
                  <div className="group relative flex items-center justify-center">
                    <div className="flex h-7 w-7 items-center justify-center rounded border border-[#10B981] bg-[#10B981]/20 text-[#10B981] shadow-md transition-transform group-hover:scale-110">
                      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                        <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
                        <line x1="4" x2="4" y1="22" y2="15" />
                      </svg>
                    </div>
                    <span className="absolute -top-6 whitespace-nowrap rounded border border-emerald-900/60 bg-[#0E1713]/90 px-1.5 py-0.5 font-mono text-[9px] text-emerald-400">
                      {team.name}
                    </span>
                  </div>
                </div>
              ))}

            {/* Interactive Detail Drawer for Selected Pin */}
            <AnimatePresence>
              {selectedPin && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-80 rounded-lg border border-[#343D4E] bg-[#121620]/95 p-4 shadow-2xl backdrop-blur-md z-30 font-mono text-xs"
                >
                  <div className="flex items-center justify-between border-b border-[#242A36] pb-2">
                    <span className="font-bold text-[#F5F2EB]">{selectedPin.code}</span>
                    <button
                      onClick={() => setSelectedPin(null)}
                      className="text-[#8A847A] hover:text-[#F5F2EB]"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="mt-2 space-y-1.5">
                    <div className="flex justify-between text-[#A6A094]">
                      <span>TRIAGE LEVEL:</span>
                      <span className="font-bold text-red-400">{selectedPin.priority} ({selectedPin.score}/100)</span>
                    </div>
                    <div className="flex justify-between text-[#A6A094]">
                      <span>PEOPLE AFFECTED:</span>
                      <span className="text-[#F5F2EB] font-bold">{selectedPin.people} civilians</span>
                    </div>
                    <div className="flex justify-between text-[#A6A094]">
                      <span>CLUSTER ASSIGNMENT:</span>
                      <span className="text-[#E05A2B]">{selectedPin.clusterId}</span>
                    </div>
                    <div className="flex justify-between text-[#A6A094]">
                      <span>GPS LOCATION:</span>
                      <span>{selectedPin.lat}°N, {selectedPin.lng}°E</span>
                    </div>
                    <p className="mt-2 font-sans text-xs text-[#D8D3C8] border-t border-[#242A36] pt-2">
                      {selectedPin.details}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between pt-2 border-t border-[#242A36]">
                    <span className="text-[10px] text-[#8A847A]">DEMO INCIDENT DATA</span>
                    <Link
                      href="/admin"
                      className="text-[11px] font-bold text-[#E05A2B] hover:underline"
                    >
                      Open in Dispatch Console →
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Bottom Left Legend Box */}
            <div className="absolute bottom-4 left-4 hidden sm:block rounded border border-[#232935] bg-[#0E1117]/90 p-3 font-mono text-[10px] text-[#A6A094] backdrop-blur-sm z-10">
              <div className="font-bold text-[#E8E4DC] mb-1.5">MAP TELEMETRY SYMBOLOGY</div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-red-500" />
                  <span>Critical Priority (&gt;70)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#E05A2B]" />
                  <span>High Priority (50–70)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full border border-dashed border-[#E05A2B]" />
                  <span>DBSCAN Cluster (ε=1.0km)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 bg-[#10B981] rounded-sm" />
                  <span>Rescue Vessel / Ambulance</span>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Bar with Dispatch Link */}
          <div className="flex flex-col sm:flex-row items-center justify-between border-t border-[#212631] bg-[#12151D] px-5 py-3 text-xs text-[#A6A094]">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] text-[#E05A2B] font-bold">DISPATCH OVERVIEW:</span>
              <span>All requests projected using Haversine great-circle distance algorithm.</span>
            </div>
            <Link
              href="/admin/map"
              className="mt-2 sm:mt-0 font-mono text-xs font-semibold text-[#F5F2EB] hover:text-[#E05A2B] transition-colors"
            >
              Open Full Operator Map Screen →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
