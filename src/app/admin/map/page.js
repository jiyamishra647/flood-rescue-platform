import { prisma } from "@/lib/prisma";
import { listRequests } from "@/services/requestService";
import { computeClusters, parseParams } from "@/services/clusterService";
import RescueIntelligenceView from "@/components/RescueIntelligenceView";
import { ACTIVE_STATUSES } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function RescueIntelligencePage({ searchParams }) {
  const sp = await searchParams;
  const params = parseParams(sp);
  const focusRequestId = typeof sp?.requestId === "string" ? sp.requestId : null;
  const parsedLat = sp?.lat !== undefined ? Number(sp.lat) : null;
  const parsedLng = sp?.lng !== undefined ? Number(sp.lng) : null;
  const focusCoords =
    parsedLat !== null && parsedLng !== null && Number.isFinite(parsedLat) && Number.isFinite(parsedLng)
      ? [parsedLat, parsedLng]
      : null;

  const [all, teams] = await Promise.all([
    listRequests(),
    prisma.rescueTeam.findMany({ orderBy: { teamName: "asc" } }),
  ]);

  const activeRequests = all.filter((r) => ACTIVE_STATUSES.includes(r.status));
  const { clusters, noise } = computeClusters(activeRequests, params);

  const serializedRequests = all.map((r) => ({
    id: r.id,
    citizenName: r.citizenName,
    latitude: r.latitude,
    longitude: r.longitude,
    priority: r.priority,
    priorityScore: r.priorityScore,
    status: r.status,
    emergencyType: r.emergencyType,
    peopleAffected: r.peopleAffected,
    isDemo: r.isDemo,
  }));

  const serializedTeams = teams.map((x) => ({
    id: x.id,
    teamName: x.teamName,
    teamType: x.teamType,
    capacity: x.capacity,
    available: x.available,
    latitude: x.latitude,
    longitude: x.longitude,
  }));

  return (
    <RescueIntelligenceView
      requests={serializedRequests}
      clusters={clusters}
      teams={serializedTeams}
      noiseIds={noise.map((r) => r.id)}
      params={params}
      initialFocusRequestId={focusRequestId}
      initialFocusCoords={focusCoords}
    />
  );
}
