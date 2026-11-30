import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { listRequests } from "@/services/requestService";
import { aggregateResourceRequirements } from "@/algorithms/resourceRequirements";
import { PRIORITY_STYLE, TYPE_LABEL, ACTIVE_STATUSES, timeAgo } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function Overview() {
  const [reqs, teams, resources] = await Promise.all([
    listRequests(),
    prisma.rescueTeam.findMany(),
    prisma.resource.findMany({ orderBy: { resourceName: "asc" } }),
  ]);

  const active = reqs.filter((r) => ACTIVE_STATUSES.includes(r.status));
  const pendingCount = reqs.filter((r) => r.status === "PENDING").length;
  const criticalCount = active.filter((r) => r.priority === "CRITICAL").length;
  const resolvedCount = reqs.filter((r) => r.status === "RESOLVED").length;
  const availableTeams = teams.filter((t) => t.available).length;

  const stats = [
    {
      label: "Total Requests",
      value: reqs.length,
      hint: "All distress calls recorded since incident onset",
      code: "TOTAL",
      highlight: "text-[#0F1F17]",
    },
    {
      label: "Pending Triage",
      value: pendingCount,
      hint: "Distress calls awaiting operator review",
      code: "PENDING",
      highlight: pendingCount > 0 ? "text-[#C2673B]" : "text-[#0F1F17]",
    },
    {
      label: "Critical Active",
      value: criticalCount,
      hint: "Life-threatening emergencies currently active",
      code: "CRITICAL",
      highlight: criticalCount > 0 ? "text-[#E05A3A]" : "text-[#0F1F17]",
    },
    {
      label: "Resolved",
      value: resolvedCount,
      hint: "Citizens successfully rescued or transferred to safety",
      code: "RESOLVED",
      highlight: "text-[#285A36]",
    },
    {
      label: "Available Teams",
      value: `${availableTeams} / ${teams.length}`,
      hint: "Rescue strike teams ready for field deployment",
      code: "FLEET",
      highlight: "text-[#1E3A2E]",
    },
  ];

  const byPriority = Object.keys(PRIORITY_STYLE).map((k) => [k, active.filter((r) => r.priority === k).length]);
  const byType = Object.entries(TYPE_LABEL).map(([k, v]) => [v, active.filter((r) => r.emergencyType === k).length]);
  const maxP = Math.max(1, ...byPriority.map(([, n]) => n));
  const maxT = Math.max(1, ...byType.map(([, n]) => n));
  const isDemo = reqs.some((r) => r.isDemo) || teams.some((t) => t.isDemo);

  const activeResourcesNeeded = aggregateResourceRequirements(active);
  const demandMap = {
    BOAT: activeResourcesNeeded.rescueBoats,
    MEDICAL: activeResourcesNeeded.medicalKits,
    WATER: activeResourcesNeeded.drinkingWater,
    FOOD: activeResourcesNeeded.foodPacks,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E5E8DD] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-[#0F1F17]">Operations Overview</h1>
            {isDemo && (
              <span className="rounded-full bg-[#EBECE3] px-2.5 py-0.5 text-[10px] font-mono font-medium text-[#3D4337] border border-[#DCE1D3]">
                Simulated Data
              </span>
            )}
          </div>
          <p className="text-xs text-[#6B7F67] mt-0.5">
            Monsoon intelligence telemetry, spatial hotspots, and emergency asset readiness
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/map"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F1F17] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-[#1E3A2E] transition-colors"
          >
            <svg className="h-3.5 w-3.5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
            </svg>
            <span>Live Tactical Map</span>
          </Link>
        </div>
      </header>

      {/* 5 Compact Stat Cards */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-5">
        {stats.map(({ label, value, hint, code, highlight }) => (
          <div
            key={label}
            title={hint}
            className="rounded-xl border border-[#E5E8DD] bg-white p-4 shadow-2xs hover:border-[#DCE1D3] hover:shadow-xs transition-all duration-150 cursor-default"
          >
            <div className="flex items-center justify-between text-[10px] font-mono tracking-wider text-[#6B7F67] uppercase">
              <span>{code}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#DCE1D3]" />
            </div>
            <dd className={`mt-2 text-2xl font-black tracking-tight ${highlight}`}>
              {value}
            </dd>
            <dt className="text-xs font-medium text-[#3D4337] truncate mt-1" title={label}>
              {label}
            </dt>
          </div>
        ))}
      </div>

      {/* Emergency Distribution Charts */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Active by Priority */}
        <section className="rounded-xl border border-[#E5E8DD] bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-3.5">
            <h2 className="text-xs font-bold text-[#0F1F17] uppercase tracking-wider flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#E05A3A]"></span>
              Active Requests by Priority
            </h2>
            <span className="text-[11px] font-mono text-[#6B7F67]">{active.length} active calls</span>
          </div>
          <ul className="grid gap-3">
            {byPriority.map(([k, n]) => {
              const pct = Math.round((n / maxP) * 100);
              const barColor =
                k === "CRITICAL"
                  ? "#E05A3A"
                  : k === "HIGH"
                  ? "#C2673B"
                  : k === "MEDIUM"
                  ? "#8A7234"
                  : "#6B7F67";

              return (
                <li key={k} className="grid grid-cols-[7.5rem_1fr_2.5rem] items-center gap-3 text-xs">
                  <span className="font-medium text-[#3D4337] truncate">{PRIORITY_STYLE[k].label}</span>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F6F7F2] border border-[#E5E8DD]">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.max(pct, n > 0 ? 6 : 0)}%`,
                        backgroundColor: barColor,
                      }}
                    />
                  </div>
                  <span className="text-right font-mono font-bold text-[#0F1F17]">{n}</span>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Active by Type */}
        <section className="rounded-xl border border-[#E5E8DD] bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-3.5">
            <h2 className="text-xs font-bold text-[#0F1F17] uppercase tracking-wider flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#3E5A3F]"></span>
              Active Requests by Type
            </h2>
            <span className="text-[11px] font-mono text-[#6B7F67]">{active.length} active calls</span>
          </div>
          <ul className="grid gap-3">
            {byType.map(([label, n]) => {
              const pct = Math.round((n / maxT) * 100);
              return (
                <li key={label} className="grid grid-cols-[7.5rem_1fr_2.5rem] items-center gap-3 text-xs">
                  <span className="font-medium text-[#3D4337] truncate">{label}</span>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F6F7F2] border border-[#E5E8DD]">
                    <div
                      className="h-full rounded-full transition-all duration-300 bg-[#3E5A3F]"
                      style={{ width: `${Math.max(pct, n > 0 ? 6 : 0)}%` }}
                    />
                  </div>
                  <span className="text-right font-mono font-bold text-[#0F1F17]">{n}</span>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      {/* Resources & Recent Requests Section */}
      <div className="grid gap-5 lg:grid-cols-12 items-start">
        {/* Resources Table */}
        <section className="lg:col-span-7 rounded-xl border border-[#E5E8DD] bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-3.5">
            <h2 className="text-xs font-bold text-[#0F1F17] uppercase tracking-wider flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#3E5A3F]"></span>
              Rescue Resources & Capacity
            </h2>
            <Link
              href="/admin/allocations"
              className="text-xs font-semibold text-[#1E3A2E] hover:text-[#3E5A3F] hover:underline"
            >
              Supply Allocations →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E5E8DD] bg-[#FAFBF8] text-[11px] font-semibold text-[#6B7F67] uppercase tracking-wider">
                <tr>
                  <th className="py-2.5 px-2">Resource</th>
                  <th className="py-2.5 px-2" title="Total required by active requests">Active Demand</th>
                  <th className="py-2.5 px-2" title="Available in warehouse">Available</th>
                  <th className="py-2.5 px-2" title="Total capacity">Capacity</th>
                  <th className="py-2.5 px-2 text-right">Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F6F7F2]">
                {resources.map((r) => {
                  const pct = Math.round((r.availableQuantity / Math.max(r.totalQuantity, 1)) * 100);
                  const isLow = pct < 30;
                  const needed = demandMap[r.resourceType] ?? 0;
                  const hasDeficit = needed > r.availableQuantity;
                  return (
                    <tr key={r.id} className="hover:bg-[#FAFBF8] transition-colors">
                      <td className="py-2.5 px-2 font-medium text-[#0F1F17]">{r.resourceName}</td>
                      <td className="py-2.5 px-2 font-mono font-semibold text-[#3D4337]">
                        {needed}
                        {hasDeficit && (
                          <span className="ml-1.5 text-[10px] font-bold text-[#E05A3A] bg-[#FDF0EC] px-1.5 py-0.5 rounded border border-[#E05A3A]/30">
                            Deficit
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-2 font-mono font-bold text-[#0F1F17]">{r.availableQuantity}</td>
                      <td className="py-2.5 px-2 font-mono text-[#6B7F67]">{r.totalQuantity}</td>
                      <td className="py-2.5 px-2 text-right">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                            isLow
                              ? "bg-[#FDF0EC] text-[#E05A3A] border border-[#E05A3A]/20"
                              : "bg-[#EAF1EC] text-[#1E3A2E] border border-[#3E5A3F]/20"
                          }`}
                        >
                          {pct}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Recent Requests */}
        <section className="lg:col-span-5 rounded-xl border border-[#E5E8DD] bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-3.5">
            <h2 className="text-xs font-bold text-[#0F1F17] uppercase tracking-wider flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#E05A3A]"></span>
              Recent Distress Calls
            </h2>
            <Link
              href="/admin/requests"
              className="text-xs font-semibold text-[#1E3A2E] hover:text-[#3E5A3F] hover:underline"
            >
              View All ({reqs.length}) →
            </Link>
          </div>
          <ul className="divide-y divide-[#F6F7F2]">
            {[...reqs]
              .sort((a, b) => b.createdAt - a.createdAt)
              .slice(0, 5)
              .map((r) => {
                const priorityBg =
                  r.priority === "CRITICAL"
                    ? "#FDF0EC"
                    : r.priority === "HIGH"
                    ? "#FFF3ED"
                    : r.priority === "MEDIUM"
                    ? "#FEFCE8"
                    : "#F1F5F2";
                const priorityColor =
                  r.priority === "CRITICAL"
                    ? "#E05A3A"
                    : r.priority === "HIGH"
                    ? "#C2673B"
                    : r.priority === "MEDIUM"
                    ? "#8A7234"
                    : "#55685B";

                return (
                  <li
                    key={r.id}
                    className="py-2.5 flex items-center justify-between gap-2.5 text-xs hover:bg-[#FAFBF8] px-1.5 rounded transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="inline-block h-2 w-2 rounded-full shrink-0"
                        style={{ background: priorityColor }}
                      />
                      <div className="min-w-0 truncate">
                        <span className="font-semibold text-[#0F1F17]">{TYPE_LABEL[r.emergencyType]}</span>
                        <span className="text-[#6B7F67] ml-1">({r.peopleAffected}p)</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className="rounded px-2 py-0.5 text-[10px] font-bold border"
                        style={{
                          background: priorityBg,
                          color: priorityColor,
                          borderColor: `${priorityColor}30`,
                        }}
                      >
                        {PRIORITY_STYLE[r.priority].label}
                      </span>
                      <span className="text-[11px] text-[#6B7F67] font-mono whitespace-nowrap">
                        {timeAgo(r.createdAt)}
                      </span>
                    </div>
                  </li>
                );
              })}
          </ul>
        </section>
      </div>
    </div>
  );
}
