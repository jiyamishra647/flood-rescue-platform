import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { listRequests } from "@/services/requestService";
import { computeClusters } from "@/services/clusterService";
import { EmergencyMap } from "@/components/MapLoader";

export const dynamic = "force-dynamic";

export default async function MapPage({ searchParams }) {
  const sp = await searchParams;
  const focusRequestId = typeof sp?.requestId === "string" ? sp.requestId : null;
  const parsedLat = sp?.lat !== undefined ? Number(sp.lat) : null;
  const parsedLng = sp?.lng !== undefined ? Number(sp.lng) : null;
  const focusCoords =
    parsedLat !== null && parsedLng !== null && Number.isFinite(parsedLat) && Number.isFinite(parsedLng)
      ? [parsedLat, parsedLng]
      : null;

  const [all, teams] = await Promise.all([listRequests(), prisma.rescueTeam.findMany()]);
  const activeRequests = all.filter((r) => r.status !== "RESOLVED");
  const { clusters, noise } = computeClusters(activeRequests);
  const requests = all.map((r) => ({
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
  const t = teams.map((x) => ({
    id: x.id,
    teamName: x.teamName,
    teamType: x.teamType,
    capacity: x.capacity,
    available: x.available,
    latitude: x.latitude,
    longitude: x.longitude,
  }));

  const criticalCount = activeRequests.filter((r) => r.priority === "CRITICAL").length;
  const availableTeams = teams.filter((x) => x.available).length;

  return (
    <div className="flex h-[calc(100vh-6rem)] flex-col space-y-3">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E5E8DD] pb-2.5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-[#0F1F17]">Live Tactical Rescue Map</h1>
            <span className="flex h-2 w-2 relative" title="Satellite feed live">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
          </div>
          <p className="text-xs text-[#6B7F67] mt-0.5">
            Geospatial coordinate tracking for citizen distress beacons, density hotspots, and field strike teams
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/clusters"
            className="rounded-lg border border-[#DCE1D3] bg-white px-3 py-1.5 text-xs font-semibold text-[#3D4337] hover:bg-[#FAFBF8] hover:text-[#0F1F17] transition-colors"
          >
            Hotspot Analysis ({clusters.length})
          </Link>
          <Link
            href="/admin/assignments"
            className="rounded-lg bg-[#0F1F17] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1E3A2E] shadow-2xs transition-colors"
          >
            Dispatch Teams ({availableTeams} Ready)
          </Link>
        </div>
      </div>

      {/* Prominent Tactical Map Container */}
      <div className="flex-1 min-h-[460px] overflow-hidden rounded-xl border border-[#DCE1D3] shadow-xs bg-white flex flex-col">
        <EmergencyMap
          requests={requests}
          clusters={clusters}
          teams={t}
          noiseIds={noise.map((r) => r.id)}
          focusRequestId={focusRequestId}
          focusCoords={focusCoords}
        />
      </div>
    </div>
  );
}
