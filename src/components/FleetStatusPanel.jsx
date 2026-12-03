"use client";

import { useState } from "react";
import { STATUS_LABEL, TYPE_LABEL } from "@/lib/utils";

export default function FleetStatusPanel({ teams = [] }) {
  const [filter, setFilter] = useState("ALL");

  const availableCount = teams.filter((t) => t.state === "AVAILABLE").length;
  const assignedCount = teams.filter((t) => t.state === "ASSIGNED").length;
  const busyCount = teams.filter((t) => t.state === "BUSY").length;

  const filtered = teams.filter((t) => {
    if (filter === "AVAILABLE") return t.state === "AVAILABLE";
    if (filter === "ASSIGNED") return t.state === "ASSIGNED";
    if (filter === "BUSY") return t.state === "BUSY" || t.state === "ASSIGNED";
    return true;
  });

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xs font-bold text-[#0F1F17] uppercase tracking-wider flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-600" />
          Rescue Fleet Overview (Available, Busy & Assigned)
        </h2>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium">
          {[
            { key: "ALL", label: `All (${teams.length})` },
            { key: "AVAILABLE", label: `Available (${availableCount})` },
            { key: "ASSIGNED", label: `Assigned (${assignedCount})` },
            { key: "BUSY", label: `Busy / Unavailable (${assignedCount + busyCount})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`rounded-full px-3 py-1 border transition-colors cursor-pointer ${
                filter === tab.key
                  ? "bg-[#0F1F17] text-white border-[#0F1F17]"
                  : "bg-white text-[#3D4337] border-[#DCE1D3] hover:bg-[#FAFBF8]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map((t) => (
          <div
            key={t.id}
            className="rounded-xl border border-[#E5E8DD] bg-white p-4 shadow-2xs flex flex-col justify-between gap-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-bold text-sm text-[#0F1F17]">{t.teamName}</div>
                <div className="mt-1 flex items-center gap-2 text-[11px] font-mono text-[#6B7F67]">
                  <span className="rounded bg-[#FAFBF8] border border-[#E5E8DD] px-1.5 py-0.5 font-semibold text-[#3D4337]">
                    {t.teamType}
                  </span>
                  <span>Capacity: {t.capacity} people</span>
                </div>
              </div>

              {t.state === "AVAILABLE" ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF1EC] px-2.5 py-0.5 text-[10px] font-semibold text-[#1E3A2E] border border-[#3E5A3F]/30">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                  Available
                </span>
              ) : t.state === "ASSIGNED" ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF3ED] px-2.5 py-0.5 text-[10px] font-semibold text-[#C2673B] border border-[#C2673B]/30">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C2673B]" />
                  Assigned
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF0EC] px-2.5 py-0.5 text-[10px] font-semibold text-[#E05A3A] border border-[#E05A3A]/30">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E05A3A]" />
                  Busy
                </span>
              )}
            </div>

            <div className="border-t border-[#F6F7F2] pt-2.5 text-[11px] text-[#3D4337]">
              {t.activeAssignment ? (
                <div className="flex items-center justify-between gap-2">
                  <span>
                    Mission: <strong>{t.activeAssignment.citizenName}</strong> (
                    {TYPE_LABEL[t.activeAssignment.emergencyType] || t.activeAssignment.emergencyType})
                  </span>
                  <span className="font-mono text-[10px] text-[#1E3A2E]">
                    {STATUS_LABEL[t.activeAssignment.requestStatus] || t.activeAssignment.requestStatus}
                  </span>
                </div>
              ) : t.state === "AVAILABLE" ? (
                <span className="text-[#6B7F67]">Ready for immediate dispatch</span>
              ) : (
                <span className="text-[#C2673B]">Currently marked unavailable</span>
              )}
            </div>
          </div>
        ))}

        {!filtered.length && (
          <div className="col-span-full rounded-xl border border-[#E5E8DD] bg-white p-6 text-center text-xs text-[#6B7F67]">
            No rescue teams match the selected availability filter.
          </div>
        )}
      </div>
    </section>
  );
}
