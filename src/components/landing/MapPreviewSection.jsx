"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { RealLeafletMapPreview } from "@/components/MapLoader";

export default function MapPreviewSection() {
  const [data, setData] = useState({ requests: [], teams: [], shelters: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    fetch("/api/map/public")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch map data");
        return res.json();
      })
      .then((json) => {
        if (mounted && json) {
          setData({
            requests: json.requests || [],
            teams: json.teams || [],
            shelters: json.shelters || [],
          });
        }
      })
      .catch((err) => {
        console.error("Map data fetch error:", err);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const totalMarkers = data.requests.length + data.teams.filter((t) => t.teamType === "BOAT").length + data.shelters.length;

  return (
    <section id="map-preview" className="relative bg-[#0F1F17] py-20 sm:py-28 border-t border-[#1E3A2E] text-[#C7CBB8]">
      {/* Background ambient glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute top-1/4 left-1/3 h-[500px] w-[500px] rounded-full bg-[#1E3A2E]/40 blur-[140px]" />
        <div className="absolute bottom-10 right-1/4 h-[400px] w-[400px] rounded-full bg-[#3E5A3F]/20 blur-[130px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#1E3A2E] pb-8">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3.5 py-1 text-xs font-bold text-emerald-300 font-mono">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Real Geographical Map · OpenStreetMap</span>
            </div>

            <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#F6F7F2]">
              Interactive Rescue Map Preview
            </h2>
            <p className="mt-3 text-base text-[#C7CBB8] max-w-2xl leading-relaxed">
              Explore real roads, landmarks, and rescue coordinates stored in our database. Click any colored marker to inspect incident details, urgency, and response status.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl border border-[#3E5A3F] bg-[#1E3A2E] px-4 py-2.5 text-xs font-semibold text-[#F6F7F2] hover:bg-[#254834] hover:border-emerald-400 transition-colors shadow-sm"
            >
              <span>Full Operator Map Console</span>
              <span className="text-emerald-400">→</span>
            </Link>
          </div>
        </div>

        {/* Marker Legend */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#1E3A2E] bg-[#14261C]/80 px-4 py-3 backdrop-blur-sm">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#6B7F67]">
              Marker Legend:
            </span>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-[#EF4444] border border-white shadow-sm" />
              <span className="text-[#F6F7F2] font-medium">Emergency Requests</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-[#10B981] border border-white shadow-sm" />
              <span className="text-[#F6F7F2] font-medium">Rescue Boats</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-[#F59E0B] border border-white shadow-sm" />
              <span className="text-[#F6F7F2] font-medium">Food & Water Needs</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-[#3B82F6] border border-white shadow-sm" />
              <span className="text-[#F6F7F2] font-medium">Relief Shelters</span>
            </div>
          </div>

          <div className="text-[11px] font-mono text-[#6B7F67] flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span>{loading ? "Loading database records..." : `${totalMarkers} Active Geospatial Points`}</span>
          </div>
        </div>

        {/* Real Leaflet Map Container */}
        <div className="mt-6 relative w-full h-[520px] sm:h-[580px] overflow-hidden rounded-2xl border border-[#3E5A3F]/50 shadow-2xl bg-[#0F1F17]">
          {loading ? (
            <div className="grid h-full place-items-center bg-[#14261C] text-sm text-[#C7CBB8]">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                <span>Loading real OpenStreetMap data...</span>
              </div>
            </div>
          ) : (
            <RealLeafletMapPreview
              requests={data.requests}
              teams={data.teams}
              shelters={data.shelters}
            />
          )}
        </div>
      </div>
    </section>
  );
}
