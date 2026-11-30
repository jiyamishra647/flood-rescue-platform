import { listRequests } from "@/services/requestService";
import { computeClusters, parseParams } from "@/services/clusterService";
import { EmergencyMap } from "@/components/MapLoader";
import { PRIORITY_STYLE, ACTIVE_STATUSES } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function Clusters({ searchParams }) {
  const sp = await searchParams;
  const params = parseParams(sp);
  const active = (await listRequests()).filter((r) => ACTIVE_STATUSES.includes(r.status));
  const { clusters, noise, computedAt } = computeClusters(active, params);
  const requests = active.map((r) => ({
    id: r.id,
    latitude: r.latitude,
    longitude: r.longitude,
    priority: r.priority,
    priorityScore: r.priorityScore,
    status: r.status,
    emergencyType: r.emergencyType,
    peopleAffected: r.peopleAffected,
    isDemo: r.isDemo,
  }));

  const totalPeopleInHotspots = clusters.reduce((acc, c) => acc + c.people, 0);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E5E8DD] pb-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F1F17]">Rescue Hotspots & Spatial Density</h1>
          <p className="text-xs text-[#6B7F67] mt-0.5">
            Geographic density clustering (DBSCAN) identifying concentrated flood distress zones
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-[#EAF1EC] px-3 py-1 font-mono text-xs font-semibold text-[#1E3A2E] border border-[#3E5A3F]/20">
            {clusters.length} Active Hotspot Sectors
          </span>
        </div>
      </div>

      {/* Cluster Parameters Bar */}
      <form className="flex flex-wrap items-center gap-3 text-xs bg-white p-3.5 rounded-xl border border-[#E5E8DD] shadow-2xs">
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
          Min Calls Density:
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
          className="rounded-lg bg-[#0F1F17] px-4 py-1.5 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-[#1E3A2E]"
        >
          Recompute Hotspots
        </button>

        <div className="text-[#6B7F67] ml-auto flex items-center gap-2 font-mono text-[11px]">
          <span className="rounded-lg bg-[#FAFBF8] px-2.5 py-1 text-[#0F1F17] font-semibold border border-[#E5E8DD]">
            {totalPeopleInHotspots} citizens in hotspots
          </span>
          <span className="rounded-lg bg-[#FAFBF8] px-2.5 py-1 text-[#6B7F67] border border-[#E5E8DD]">
            {noise.length} isolated calls
          </span>
        </div>
      </form>

      {/* Hotspots Map Preview */}
      <div className="h-80 overflow-hidden rounded-xl border border-[#DCE1D3] shadow-2xs bg-white">
        <EmergencyMap requests={requests} clusters={clusters} noiseIds={noise.map((r) => r.id)} />
      </div>

      {/* Clusters Table */}
      <div className="overflow-x-auto rounded-xl border border-[#E5E8DD] bg-white shadow-2xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E5E8DD] bg-[#FAFBF8] text-[11px] font-semibold text-[#6B7F67] uppercase tracking-wider">
            <tr>
              <th className="px-3.5 py-3">Hotspot Sector</th>
              <th className="px-3.5 py-3">Calls</th>
              <th className="px-3.5 py-3">People</th>
              <th className="px-3.5 py-3">Calculated Supplies</th>
              <th className="px-3.5 py-3 text-[#E05A3A]">Critical</th>
              <th className="px-3.5 py-3 text-[#C2673B]">High</th>
              <th className="px-3.5 py-3 text-[#8A7234]">Medium</th>
              <th className="px-3.5 py-3 text-[#55685B]">Low</th>
              <th className="px-3.5 py-3">Epicenter Coordinates</th>
              <th className="px-3.5 py-3">Sector Radius</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F6F7F2]">
            {clusters.map((c) => (
              <tr key={c.id} className="hover:bg-[#FAFBF8] transition-colors">
                <td className="px-3.5 py-3 font-bold text-[#1E3A2E] font-mono">
                  <span className="rounded bg-[#EAF1EC] px-2 py-0.5 border border-[#3E5A3F]/20">
                    Sector {c.id}
                  </span>
                </td>
                <td className="px-3.5 py-3 font-mono font-semibold text-[#0F1F17]">{c.count}</td>
                <td className="px-3.5 py-3 font-mono font-bold text-[#0F1F17]">{c.people}</td>
                <td className="px-3.5 py-3 whitespace-nowrap">
                  <div className="font-mono text-[11px] text-[#3D4337] flex items-center gap-1.5">
                    <span className="rounded bg-[#F6F7F2] border border-[#E5E8DD] px-1.5 py-0.5">
                      💧 {c.resourceRequirements?.drinkingWater ?? 0}L
                    </span>
                    <span className="rounded bg-[#F6F7F2] border border-[#E5E8DD] px-1.5 py-0.5">
                      🥫 {c.resourceRequirements?.foodPacks ?? 0}p
                    </span>
                    {(c.resourceRequirements?.medicalKits > 0 || c.resourceRequirements?.rescueBoats > 0) && (
                      <span className="text-[#6B7F67] ml-1">
                        (🩹 {c.resourceRequirements?.medicalKits ?? 0} · 🚤 {c.resourceRequirements?.rescueBoats ?? 0})
                      </span>
                    )}
                  </div>
                </td>
                {Object.keys(PRIORITY_STYLE).map((k) => (
                  <td key={k} className="px-3.5 py-3 font-mono">
                    {c.byPriority[k] > 0 ? (
                      <span
                        className={`font-bold ${
                          k === "CRITICAL"
                            ? "text-[#E05A3A]"
                            : k === "HIGH"
                            ? "text-[#C2673B]"
                            : k === "MEDIUM"
                            ? "text-[#8A7234]"
                            : "text-[#55685B]"
                        }`}
                      >
                        {c.byPriority[k]}
                      </span>
                    ) : (
                      <span className="text-[#DCE1D3]">0</span>
                    )}
                  </td>
                ))}
                <td className="px-3.5 py-3 whitespace-nowrap font-mono text-[#3D4337]">
                  {c.center.lat.toFixed(4)}, {c.center.lng.toFixed(4)}
                </td>
                <td className="px-3.5 py-3 font-mono text-[#6B7F67]">{c.radiusKm} km</td>
              </tr>
            ))}
            {!clusters.length && (
              <tr>
                <td colSpan={10} className="px-4 py-10 text-center text-[#6B7F67]">
                  No multi-call hotspots detected within {params.epsKm} km radius.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
