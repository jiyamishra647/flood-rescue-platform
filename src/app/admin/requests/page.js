import Link from "next/link";
import { listRequests } from "@/services/requestService";
import RequestsTable from "@/components/RequestsTable";
import { PRIORITY_STYLE, STATUS_LABEL } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function Requests({ searchParams }) {
  const sp = await searchParams;
  const allReqs = await listRequests();
  let reqs = allReqs;
  if (sp?.status in STATUS_LABEL) reqs = reqs.filter((r) => r.status === sp.status);
  if (sp?.priority in PRIORITY_STYLE) reqs = reqs.filter((r) => r.priority === sp.priority);

  const serializedReqs = reqs.map((r) => ({
    id: r.id,
    citizenName: r.citizenName,
    contactPhone: r.contactPhone,
    latitude: r.latitude,
    longitude: r.longitude,
    emergencyType: r.emergencyType,
    peopleAffected: r.peopleAffected,
    immediateDanger: r.immediateDanger,
    medicalNeeded: r.medicalNeeded,
    specialNeeds: r.specialNeeds,
    description: r.description,
    status: r.status,
    priority: r.priority,
    priorityScore: r.priorityScore,
    resourceAllocation: r.resourceAllocation
      ? {
          id: r.resourceAllocation.id,
          status: r.resourceAllocation.status,
        }
      : null,
  }));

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

      {/* Simplified Requests Data Table + Citizen Details Modal */}
      <RequestsTable requests={serializedReqs} />
    </div>
  );
}
