import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { listRequests } from "@/services/requestService";
import { suggestAssignments } from "@/algorithms/allocation";
import SuggestionList from "@/components/SuggestionList";
import FleetStatusPanel from "@/components/FleetStatusPanel";
import DispatchTrackerTable from "@/components/DispatchTrackerTable";

export const dynamic = "force-dynamic";

export default async function TeamDispatchPage() {
  const [all, teams, assignments] = await Promise.all([
    listRequests(),
    prisma.rescueTeam.findMany({ orderBy: { teamName: "asc" } }),
    prisma.assignment.findMany({
      orderBy: { assignedAt: "desc" },
      take: 25,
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

  const activeByTeamId = new Map();
  for (const a of assignments) {
    if (a.status === "ACTIVE" && !activeByTeamId.has(a.teamId)) {
      activeByTeamId.set(a.teamId, {
        assignmentId: a.id,
        citizenName: a.request.citizenName,
        emergencyType: a.request.emergencyType,
        requestStatus: a.request.status,
      });
    }
  }

  const fleetTeams = teams.map((t) => {
    const active = activeByTeamId.get(t.id) || null;
    const state = t.available ? "AVAILABLE" : active ? "ASSIGNED" : "BUSY";
    return {
      id: t.id,
      teamName: t.teamName,
      teamType: t.teamType,
      capacity: t.capacity,
      available: t.available,
      state,
      activeAssignment: active,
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

  const serializedAssignments = assignments.map((a) => ({
    id: a.id,
    status: a.status,
    assignedAt: a.assignedAt.toISOString(),
    overrideReason: a.overrideReason,
    notes: a.notes,
    teamId: a.teamId,
    teamName: a.team.teamName,
    teamType: a.team.teamType,
    teamCapacity: a.team.capacity,
    requestId: a.requestId,
    citizenName: a.request.citizenName,
    emergencyType: a.request.emergencyType,
    peopleAffected: a.request.peopleAffected,
    requestStatus: a.request.status,
  }));

  const pending = all.filter((r) => r.status === "PENDING").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E5E8DD] pb-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F1F17]">Team Dispatch</h1>
          <p className="text-xs text-[#6B7F67] mt-0.5">
            Monitor available, busy, and assigned rescue teams, run algorithmic matching, and track active dispatches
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

      {/* 1. Rescue Fleet Status (Available, Busy, Assigned) */}
      <FleetStatusPanel teams={fleetTeams} />

      {/* 2. Algorithmic Dispatch Suggestions */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-[#0F1F17] uppercase tracking-wider flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#3E5A3F]" />
            Algorithmic Dispatch Suggestions
          </h2>
          <span className="text-[11px] font-mono text-[#6B7F67]">
            {rows.length} suggestions · {freeTeams.length} available teams
          </span>
        </div>
        <SuggestionList rows={rows} teams={freeTeams} />
      </section>

      {/* 3. Active & Recent Dispatches with Reassign & Status Tracking */}
      <DispatchTrackerTable assignments={serializedAssignments} availableTeams={freeTeams} />
    </div>
  );
}
