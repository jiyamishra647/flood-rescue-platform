import Link from "next/link";
import { listRequests } from "@/services/requestService";
import RequestActions from "@/components/RequestActions";
import { PRIORITY_STYLE, STATUS_LABEL, TYPE_LABEL, timeAgo } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function Requests({ searchParams }) {
  const sp = await searchParams;
  let allReqs = await listRequests();
  let reqs = allReqs;
  if (sp?.status in STATUS_LABEL) reqs = reqs.filter((r) => r.status === sp.status);
  if (sp?.priority in PRIORITY_STYLE) reqs = reqs.filter((r) => r.priority === sp.priority);

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E5E8DD] pb-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F1F17]">Citizen Distress Requests</h1>
          <p className="text-xs text-[#6B7F67] mt-0.5">
            Review, triage, and update incoming emergency calls across flood sectors
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="rounded-full bg-[#EAF1EC] px-3 py-1 font-semibold text-[#1E3A2E] border border-[#3E5A3F]/20">
            {allReqs.length} Total Calls
          </span>
        </div>
      </div>

      {/* Filter Toolbar */}
      <form className="flex flex-wrap items-center gap-3 text-xs bg-white p-3.5 rounded-xl border border-[#E5E8DD] shadow-2xs">
        <label className="flex items-center text-[#3D4337] font-medium">
          Status:
          <select
            name="status"
            defaultValue={sp?.status ?? ""}
            className="ml-2 rounded-lg border border-[#DCE1D3] bg-[#FAFBF8] px-2.5 py-1 text-xs text-[#0F1F17] focus:border-[#3E5A3F] focus:outline-none focus:ring-1 focus:ring-[#3E5A3F]"
          >
            <option value="">All Statuses ({allReqs.length})</option>
            {Object.entries(STATUS_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center text-[#3D4337] font-medium">
          Priority:
          <select
            name="priority"
            defaultValue={sp?.priority ?? ""}
            className="ml-2 rounded-lg border border-[#DCE1D3] bg-[#FAFBF8] px-2.5 py-1 text-xs text-[#0F1F17] focus:border-[#3E5A3F] focus:outline-none focus:ring-1 focus:ring-[#3E5A3F]"
          >
            <option value="">All Priorities</option>
            {Object.entries(PRIORITY_STYLE).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>
        </label>

        <button
          type="submit"
          className="rounded-lg bg-[#0F1F17] px-4 py-1.5 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-[#1E3A2E]"
        >
          Filter
        </button>

        {(sp?.status || sp?.priority) && (
          <Link
            href="/admin/requests"
            className="text-xs text-[#6B7F67] hover:text-[#0F1F17] hover:underline"
          >
            Clear Filters
          </Link>
        )}

        <span className="text-[#6B7F67] ml-auto font-mono text-[11px]">
          {reqs.length} matching of {allReqs.length}
        </span>
      </form>

      {/* Requests Data Table */}
      <div className="overflow-x-auto rounded-xl border border-[#E5E8DD] bg-white shadow-2xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E5E8DD] bg-[#FAFBF8] text-[11px] font-semibold text-[#6B7F67] uppercase tracking-wider">
            <tr>
              <th className="px-3.5 py-3" title="Risk score computed from water depth, medical urgency, and wait time">
                Priority
              </th>
              <th className="px-3.5 py-3">Distress Need</th>
              <th className="px-3.5 py-3">People</th>
              <th className="px-3.5 py-3">Calculated Supplies</th>
              <th className="px-3.5 py-3">Supplies Status</th>
              <th className="px-3.5 py-3">Waiting</th>
              <th className="px-3.5 py-3">Urgency Flags</th>
              <th className="px-3.5 py-3">Citizen Contact</th>
              <th className="px-3.5 py-3">Location</th>
              <th className="px-3.5 py-3">Status Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F6F7F2]">
            {reqs.map((r) => {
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
                <tr key={r.id} className="hover:bg-[#FAFBF8] transition-colors align-middle">
                  <td className="px-3.5 py-3 whitespace-nowrap">
                    <span
                      className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold border"
                      style={{
                        background: priorityBg,
                        color: priorityColor,
                        borderColor: `${priorityColor}35`,
                      }}
                      title={`Priority Score: ${r.priorityScore}`}
                    >
                      {PRIORITY_STYLE[r.priority].label} · {r.priorityScore}
                    </span>
                  </td>
                  <td className="px-3.5 py-3">
                    <span className="font-semibold text-[#0F1F17]">{TYPE_LABEL[r.emergencyType]}</span>
                    {r.description && <div className="max-w-xs text-[11px] text-[#6B7F67] truncate">{r.description}</div>}
                  </td>
                  <td className="px-3.5 py-3 font-mono font-bold text-[#0F1F17]">{r.peopleAffected}</td>
                  <td className="px-3.5 py-3 whitespace-nowrap">
                    <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#3D4337]">
                      <span className="rounded bg-[#F6F7F2] border border-[#E5E8DD] px-1.5 py-0.5" title="Water">
                        💧 {r.resourceRequirements?.drinkingWater ?? 0}L
                      </span>
                      <span className="rounded bg-[#F6F7F2] border border-[#E5E8DD] px-1.5 py-0.5" title="Food">
                        🥫 {r.resourceRequirements?.foodPacks ?? 0}p
                      </span>
                      {r.resourceRequirements?.medicalKits > 0 && (
                        <span className="rounded bg-[#FDF0EC] px-1.5 py-0.5 font-semibold text-[#E05A3A] border border-[#E05A3A]/30" title="Medical Kits">
                          🩹 {r.resourceRequirements.medicalKits}
                        </span>
                      )}
                      {r.resourceRequirements?.rescueBoats > 0 && (
                        <span className="rounded bg-[#EAF1EC] px-1.5 py-0.5 font-semibold text-[#1E3A2E] border border-[#3E5A3F]/30" title="Rescue Boats">
                          🚤 {r.resourceRequirements.rescueBoats}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-3.5 py-3 whitespace-nowrap">
                    {r.resourceAllocation?.status === "CONFIRMED" ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF1EC] px-2.5 py-0.5 text-[10px] font-semibold text-[#1E3A2E] border border-[#3E5A3F]/30">
                        Allocated ✓
                      </span>
                    ) : r.resourceAllocation?.status === "REJECTED" ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF0EC] px-2.5 py-0.5 text-[10px] font-semibold text-[#E05A3A] border border-[#E05A3A]/30">
                        Rejected
                      </span>
                    ) : r.status === "VERIFIED" ? (
                      <Link
                        href="/admin/allocations"
                        className="inline-flex items-center gap-1 rounded-full bg-[#FFF3ED] hover:bg-[#FFE6DA] px-2.5 py-0.5 text-[10px] font-semibold text-[#C2673B] border border-[#C2673B]/30 transition-colors"
                      >
                        Allocate →
                      </Link>
                    ) : (
                      <span className="text-[10px] text-[#6B7F67] italic">Unverified</span>
                    )}
                  </td>
                  <td className="px-3.5 py-3 whitespace-nowrap font-mono text-[#6B7F67]">
                    {timeAgo(r.createdAt)}
                  </td>
                  <td className="px-3.5 py-3">
                    <div className="flex flex-wrap gap-1">
                      {r.immediateDanger && (
                        <span className="rounded bg-[#FDF0EC] px-1.5 py-0.5 text-[10px] font-bold text-[#E05A3A] border border-[#E05A3A]/25" title="Immediate danger">
                          Danger
                        </span>
                      )}
                      {r.medicalNeeded && (
                        <span className="rounded bg-[#FFF3ED] px-1.5 py-0.5 text-[10px] font-bold text-[#C2673B] border border-[#C2673B]/25" title="Medical needed">
                          Medical
                        </span>
                      )}
                      {r.specialNeeds && (
                        <span className="rounded bg-[#F5F2F7] px-1.5 py-0.5 text-[10px] font-bold text-[#5B4F73] border border-[#5B4F73]/25" title="Special accessibility needs">
                          Special
                        </span>
                      )}
                      {!r.immediateDanger && !r.medicalNeeded && !r.specialNeeds && (
                        <span className="text-[#6B7F67] text-[10px]">None</span>
                      )}
                    </div>
                  </td>
                  <td className="px-3.5 py-3 whitespace-nowrap">
                    <div className="font-semibold text-[#0F1F17]">{r.citizenName}</div>
                    <div className="text-[11px] text-[#6B7F67] font-mono">
                      <a href={`tel:${r.contactPhone}`} className="hover:text-[#1E3A2E] hover:underline">
                        {r.contactPhone}
                      </a>
                    </div>
                  </td>
                  <td className="px-3.5 py-3 whitespace-nowrap font-mono text-[#3D4337]">
                    <Link
                      href={`/admin/map?lat=${r.latitude}&lng=${r.longitude}`}
                      className="hover:text-[#1E3A2E] hover:underline flex items-center gap-1"
                      title="View on Live Map"
                    >
                      <svg className="h-3 w-3 text-[#3E5A3F]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      {r.latitude.toFixed(4)}, {r.longitude.toFixed(4)}
                    </Link>
                  </td>
                  <td className="px-3.5 py-3">
                    <RequestActions id={r.id} status={r.status} />
                  </td>
                </tr>
              );
            })}
            {!reqs.length && (
              <tr>
                <td colSpan={10} className="px-4 py-10 text-center text-[#6B7F67]">
                  No distress requests matching the selected filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
