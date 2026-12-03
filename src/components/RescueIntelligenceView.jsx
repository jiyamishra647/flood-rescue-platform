"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { EmergencyMap } from "@/components/MapLoader";
import { PRIORITY_STYLE, STATUS_LABEL, TYPE_LABEL } from "@/lib/utils";

export default function RescueIntelligenceView({
  requests = [],
  clusters = [],
  teams = [],
  noiseIds = [],
  params = { epsKm: 1, minPts: 3 },
  initialFocusRequestId = null,
  initialFocusCoords = null,
}) {
  const [selectedClusterId, setSelectedClusterId] = useState(null);
  const [focusRequestId, setFocusRequestId] = useState(initialFocusRequestId);
  const [focusCoords, setFocusCoords] = useState(initialFocusCoords);

  const requestsById = useMemo(() => new Map(requests.map((r) => [r.id, r])), [requests]);

  const selectedCluster = useMemo(
    () => (selectedClusterId ? clusters.find((c) => c.id === selectedClusterId) || null : null),
    [selectedClusterId, clusters]
  );

  const selectedClusterRequests = useMemo(() => {
    if (!selectedCluster) return [];
    return (selectedCluster.requestIds || [])
      .map((id) => requestsById.get(id))
      .filter(Boolean)
      .sort((a, b) => b.priorityScore - a.priorityScore);
  }, [selectedCluster, requestsById]);

  const totalPeopleInHotspots = useMemo(
    () => clusters.reduce((sum, c) => sum + c.people, 0),
    [clusters]
  );

  const activeCallsCount = useMemo(
    () => requests.filter((r) => r.status !== "RESOLVED").length,
    [requests]
  );

  const availableTeams = useMemo(
    () => teams.filter((t) => t.available).length,
    [teams]
  );

  function handleSelectCluster(clusterId) {
    setSelectedClusterId((prev) => (prev === clusterId ? null : clusterId));
    setFocusRequestId(null);
    setFocusCoords(null);
  }

  function handleLocateRequest(req) {
    setFocusRequestId(req.id);
    setFocusCoords([req.latitude, req.longitude]);
  }

  function handleClearFocus() {
    setFocusRequestId(null);
    setFocusCoords(null);
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E5E8DD] pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-[#0F1F17]">Rescue Intelligence</h1>
            <span className="flex h-2 w-2 relative" title="Live coordinates & DBSCAN clustering">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
          </div>
          <p className="text-xs text-[#6B7F67] mt-0.5">
            Live geospatial emergency markers, rescue teams, and DBSCAN hotspot density analysis
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/assignments"
            className="rounded-lg bg-[#0F1F17] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1E3A2E] shadow-2xs transition-colors"
          >
            Team Dispatch ({availableTeams} Ready)
          </Link>
        </div>
      </div>

      {/* DBSCAN Controls & Summary Stats Strip */}
      <form
        method="GET"
        action="/admin/map"
        className="flex flex-wrap items-center gap-3 text-xs bg-white p-3.5 rounded-xl border border-[#E5E8DD] shadow-2xs"
      >
        <label className="flex items-center text-[#3D4337] font-medium">
          Cluster Radius:
          <input
            name="eps"
            type="number"
            step="0.1"
            min="0.1"
            max="50"
            defaultValue={params.epsKm}
            className="ml-2 w-16 rounded-lg border border-[#DCE1D3] bg-[#FAFBF8] px-2 py-1 text-xs text-[#0F1F17] focus:border-[#3E5A3F] focus:outline-none focus:ring-1 focus:ring-[#3E5A3F]"
          />
          <span className="ml-1 text-[#6B7F67]">km</span>
        </label>

        <label className="flex items-center text-[#3D4337] font-medium">
          Min Density:
          <input
            name="minPts"
            type="number"
            min="2"
            max="50"
            defaultValue={params.minPts}
            className="ml-2 w-14 rounded-lg border border-[#DCE1D3] bg-[#FAFBF8] px-2 py-1 text-xs text-[#0F1F17] focus:border-[#3E5A3F] focus:outline-none focus:ring-1 focus:ring-[#3E5A3F]"
          />
        </label>

        <button
          type="submit"
          className="rounded-lg bg-[#0F1F17] px-4 py-1.5 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-[#1E3A2E] cursor-pointer"
        >
          Recompute Hotspots
        </button>

        <div className="ml-auto flex flex-wrap items-center gap-2 font-mono text-[11px]">
          <span className="rounded-lg bg-[#EAF1EC] px-2.5 py-1 text-[#1E3A2E] font-semibold border border-[#3E5A3F]/20">
            {clusters.length} Hotspots
          </span>
          <span className="rounded-lg bg-[#FAFBF8] px-2.5 py-1 text-[#0F1F17] font-semibold border border-[#E5E8DD]">
            {totalPeopleInHotspots} People in Hotspots
          </span>
          <span className="rounded-lg bg-[#FAFBF8] px-2.5 py-1 text-[#6B7F67] border border-[#E5E8DD]">
            {noiseIds.length} Isolated · {activeCallsCount} Active
          </span>
        </div>
      </form>

      {/* Main Interactive Map */}
      <div className="h-[480px] overflow-hidden rounded-xl border border-[#DCE1D3] shadow-xs bg-white flex flex-col">
        <EmergencyMap
          requests={requests}
          clusters={clusters}
          teams={teams}
          noiseIds={noiseIds}
          focusRequestId={focusRequestId}
          focusCoords={focusCoords}
          selectedClusterId={selectedClusterId}
          onSelectCluster={handleSelectCluster}
          onClearFocus={handleClearFocus}
        />
      </div>

      {/* Selected Hotspot Associated Requests Panel */}
      {selectedCluster && (
        <section className="rounded-xl border border-[#3E5A3F]/40 bg-white shadow-xs overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E8DD] bg-[#EAF1EC]/60 px-4 py-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded bg-[#1E3A2E] px-2 py-0.5 text-[11px] font-mono font-bold text-white">
                  Sector {selectedCluster.id}
                </span>
                <h2 className="text-sm font-bold text-[#0F1F17]">
                  Associated Emergency Requests ({selectedClusterRequests.length})
                </h2>
              </div>
              <p className="text-[11px] text-[#3D4337] mt-0.5">
                {selectedCluster.people} people affected · Radius {selectedCluster.radiusKm} km · Supplies needed:{" "}
                {selectedCluster.resourceRequirements?.drinkingWater ?? 0}L water,{" "}
                {selectedCluster.resourceRequirements?.foodPacks ?? 0} food packs,{" "}
                {selectedCluster.resourceRequirements?.medicalKits ?? 0} med kits,{" "}
                {selectedCluster.resourceRequirements?.rescueBoats ?? 0} boats
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedClusterId(null)}
              className="rounded-lg border border-[#DCE1D3] bg-white px-3 py-1 text-xs font-semibold text-[#3D4337] hover:bg-[#FAFBF8] hover:text-[#0F1F17] cursor-pointer"
            >
              Close Panel
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E5E8DD] bg-[#FAFBF8] text-[11px] font-semibold text-[#6B7F67] uppercase tracking-wider">
                <tr>
                  <th className="px-3.5 py-2.5">Priority</th>
                  <th className="px-3.5 py-2.5">Citizen</th>
                  <th className="px-3.5 py-2.5">Emergency</th>
                  <th className="px-3.5 py-2.5">People</th>
                  <th className="px-3.5 py-2.5">Status</th>
                  <th className="px-3.5 py-2.5">Map Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F6F7F2]">
                {selectedClusterRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-[#FAFBF8] transition-colors">
                    <td className="px-3.5 py-2.5 whitespace-nowrap">
                      <span
                        className="inline-block rounded-full px-2 py-0.5 text-[11px] font-bold border"
                        style={{
                          color: PRIORITY_STYLE[req.priority]?.color,
                          background: PRIORITY_STYLE[req.priority]?.bg,
                          borderColor: `${PRIORITY_STYLE[req.priority]?.color}35`,
                        }}
                      >
                        {PRIORITY_STYLE[req.priority]?.label} · {req.priorityScore}
                      </span>
                    </td>
                    <td className="px-3.5 py-2.5 font-semibold text-[#0F1F17]">
                      {req.citizenName}
                    </td>
                    <td className="px-3.5 py-2.5 text-[#3D4337]">
                      {TYPE_LABEL[req.emergencyType] || req.emergencyType}
                    </td>
                    <td className="px-3.5 py-2.5 font-mono font-bold text-[#0F1F17]">
                      {req.peopleAffected}
                    </td>
                    <td className="px-3.5 py-2.5">
                      <span className="rounded-full bg-[#FAFBF8] border border-[#DCE1D3] px-2 py-0.5 text-[10px] font-semibold text-[#1E3A2E]">
                        {STATUS_LABEL[req.status] || req.status}
                      </span>
                    </td>
                    <td className="px-3.5 py-2.5">
                      <button
                        type="button"
                        onClick={() => handleLocateRequest(req)}
                        className="rounded-lg border border-[#3E5A3F]/30 bg-[#EAF1EC] px-2.5 py-1 text-[11px] font-semibold text-[#1E3A2E] hover:bg-[#DCE7DF] transition-colors cursor-pointer"
                      >
                        Focus Marker
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Hotspot Sectors & Priority Distribution Table */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-[#0F1F17] uppercase tracking-wider flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#3E5A3F]" />
            Hotspot Sectors & Priority Distribution
          </h2>
          <span className="text-[11px] text-[#6B7F67]">
            Click any hotspot row or map circle to inspect its emergency requests
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#E5E8DD] bg-white shadow-2xs">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E5E8DD] bg-[#FAFBF8] text-[11px] font-semibold text-[#6B7F67] uppercase tracking-wider">
              <tr>
                <th className="px-3.5 py-3">Hotspot Sector</th>
                <th className="px-3.5 py-3">Calls</th>
                <th className="px-3.5 py-3">People</th>
                <th className="px-3.5 py-3">Priority Distribution</th>
                <th className="px-3.5 py-3">Estimated Needs</th>
                <th className="px-3.5 py-3">Radius</th>
                <th className="px-3.5 py-3">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F6F7F2]">
              {clusters.map((c) => {
                const isSelected = selectedClusterId === c.id;
                return (
                  <tr
                    key={c.id}
                    onClick={() => handleSelectCluster(c.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? "bg-[#EAF1EC]/70" : "hover:bg-[#FAFBF8]"
                    }`}
                  >
                    <td className="px-3.5 py-3 font-bold text-[#1E3A2E] font-mono whitespace-nowrap">
                      <span
                        className={`rounded px-2 py-0.5 border ${
                          isSelected
                            ? "bg-[#1E3A2E] text-white border-[#1E3A2E]"
                            : "bg-[#EAF1EC] text-[#1E3A2E] border-[#3E5A3F]/20"
                        }`}
                      >
                        Sector {c.id}
                      </span>
                    </td>
                    <td className="px-3.5 py-3 font-mono font-semibold text-[#0F1F17]">{c.count}</td>
                    <td className="px-3.5 py-3 font-mono font-bold text-[#0F1F17]">{c.people}</td>
                    <td className="px-3.5 py-3">
                      <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                        {Object.keys(PRIORITY_STYLE).map((k) =>
                          c.byPriority[k] > 0 ? (
                            <span
                              key={k}
                              className="rounded px-1.5 py-0.5 font-bold border"
                              style={{
                                color: PRIORITY_STYLE[k].color,
                                background: PRIORITY_STYLE[k].bg,
                                borderColor: `${PRIORITY_STYLE[k].color}30`,
                              }}
                            >
                              {PRIORITY_STYLE[k].label[0]}: {c.byPriority[k]}
                            </span>
                          ) : null
                        )}
                      </div>
                    </td>
                    <td className="px-3.5 py-3 whitespace-nowrap font-mono text-[11px] text-[#3D4337]">
                      💧 {c.resourceRequirements?.drinkingWater ?? 0}L · 🥫 {c.resourceRequirements?.foodPacks ?? 0}p
                      {c.resourceRequirements?.medicalKits > 0 && ` · 🩹 ${c.resourceRequirements.medicalKits}`}
                      {c.resourceRequirements?.rescueBoats > 0 && ` · 🚤 ${c.resourceRequirements.rescueBoats}`}
                    </td>
                    <td className="px-3.5 py-3 font-mono text-[#6B7F67] whitespace-nowrap">{c.radiusKm} km</td>
                    <td className="px-3.5 py-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectCluster(c.id);
                        }}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold border transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-[#0F1F17] text-white border-[#0F1F17]"
                            : "bg-[#FAFBF8] text-[#1E3A2E] border-[#DCE1D3] hover:bg-[#EAF1EC]"
                        }`}
                      >
                        {isSelected ? "Selected" : "View Requests"}
                      </button>
                    </td>
                  </tr>
                );
              })}
              {!clusters.length && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-[#6B7F67]">
                    No multi-call hotspots detected within {params.epsKm} km radius (minimum density: {params.minPts}).
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
