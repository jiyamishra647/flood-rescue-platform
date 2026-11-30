import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { listRequests } from "@/services/requestService";
import { suggestAssignments } from "@/algorithms/allocation";
import SuggestionList from "@/components/SuggestionList";
import { STATUS_LABEL, TYPE_LABEL, timeAgo } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function Assignments() {
  const [all, teams, assignments] = await Promise.all([
    listRequests(),
    prisma.rescueTeam.findMany({ orderBy: { teamName: "asc" } }),
    prisma.assignment.findMany({
      orderBy: { assignedAt: "desc" },
      take: 20,
      include: { team: true, request: true },
    }),
  ]);

  const verified = all.filter((r) => r.status === "VERIFIED");
  const byId = new Map(verified.map((r) => [r.id, r]));
  const rows = suggestAssignments(verified, teams).map((s) => {
    const r = byId.get(s.requestId);
    return {
      ...s,
      priority: r.priority,
      priorityScore: r.priorityScore,
      priorityParts: r.priorityParts,
      emergencyType: r.emergencyType,
      peopleAffected: r.peopleAffected,
    };
  });

  const freeTeams = teams
    .filter((t) => t.available)
    .map((t) => ({
      id: t.id,
      teamName: t.teamName,
      teamType: t.teamType,
      capacity: t.capacity,
    }));

  const pending = all.filter((r) => r.status === "PENDING").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E5E8DD] pb-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F1F17]">Rescue Strike Team Dispatch</h1>
          <p className="text-xs text-[#6B7F67] mt-0.5">
            Algorithmic responder matching based on vehicle payload capacity, terrain access, and distance
          </p>
        </div>
        {pending > 0 && (
          <Link
            href="/admin/requests?status=PENDING"
            className="self-start sm:self-auto rounded-full bg-[#FFF3ED] px-3 py-1 text-xs font-semibold text-[#C2673B] border border-[#C2673B]/30 hover:bg-[#FFE6DA] transition-colors"
          >
            {pending} pending calls need verification →
          </Link>
        )}
      </header>

      {/* Suggested Strike Teams Section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-[#0F1F17] uppercase tracking-wider flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#3E5A3F]"></span>
            Algorithmic Dispatch Suggestions
          </h2>
          <span className="text-[11px] font-mono text-[#6B7F67]">
            {rows.length} suggestions · {freeTeams.length} available teams
          </span>
        </div>
        <SuggestionList rows={rows} teams={freeTeams} />
      </section>

      {/* Recent Assignments Table */}
      <section className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-[#0F1F17] uppercase tracking-wider flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#1E3A2E]"></span>
            Active & Recent Field Deployments
          </h2>
          <span className="text-[11px] font-mono text-[#6B7F67]">
            {assignments.length} total deployments
          </span>
        </div>
        <div className="overflow-x-auto rounded-xl border border-[#E5E8DD] bg-white shadow-2xs">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E5E8DD] bg-[#FAFBF8] text-[11px] font-semibold text-[#6B7F67] uppercase tracking-wider">
              <tr>
                <th className="px-3.5 py-3">Assigned</th>
                <th className="px-3.5 py-3">Rescue Strike Team</th>
                <th className="px-3.5 py-3">Distress Need</th>
                <th className="px-3.5 py-3">People</th>
                <th className="px-3.5 py-3">Deployment Status</th>
                <th className="px-3.5 py-3">Override / Dispatch Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F6F7F2]">
              {assignments.map((a) => (
                <tr key={a.id} className="hover:bg-[#FAFBF8] transition-colors">
                  <td className="px-3.5 py-3 font-mono text-[#6B7F67] whitespace-nowrap">
                    {timeAgo(a.assignedAt)}
                  </td>
                  <td className="px-3.5 py-3 font-semibold text-[#0F1F17]">
                    {a.team.teamName}
                    <span className="ml-1.5 text-[11px] font-normal text-[#6B7F67] font-mono">
                      ({a.team.teamType}, cap. {a.team.capacity})
                    </span>
                  </td>
                  <td className="px-3.5 py-3 font-medium text-[#3D4337]">
                    {TYPE_LABEL[a.request.emergencyType]}
                  </td>
                  <td className="px-3.5 py-3 font-mono font-bold text-[#0F1F17]">
                    {a.request.peopleAffected}
                  </td>
                  <td className="px-3.5 py-3">
                    <span className="inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold bg-[#EAF1EC] text-[#1E3A2E] border border-[#3E5A3F]/20">
                      {STATUS_LABEL[a.request.status]}
                    </span>
                  </td>
                  <td className="px-3.5 py-3 text-[#3D4337] italic">
                    {a.overrideReason || <span className="text-[#DCE1D3] not-italic">—</span>}
                  </td>
                </tr>
              ))}
              {!assignments.length && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-[#6B7F67]">
                    No field assignments have been confirmed yet.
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
