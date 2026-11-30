import { dbscan, haversineKm } from "@/algorithms/dbscan";
import { aggregateResourceRequirements } from "@/algorithms/resourceRequirements";

/**
 * Group requests into demand clusters. Noise (isolated) requests are returned
 * separately and must still be shown — an isolated request can be urgent.
 * A cluster shows where requests are concentrated; it does not prove flooding.
 */
export function computeClusters(requests, { epsKm = 1, minPts = 3 } = {}) {
  const pts = requests.map((r) => ({ lat: r.latitude, lng: r.longitude }));
  const labels = dbscan(pts, { epsKm, minPts });
  const groups = new Map();
  const noise = [];
  labels.forEach((l, i) => {
    if (l === -1) noise.push(requests[i]);
    else (groups.get(l) ?? groups.set(l, []).get(l)).push(requests[i]);
  });
  const clusters = [...groups.entries()].map(([id, rs]) => {
    const center = {
      lat: rs.reduce((s, r) => s + r.latitude, 0) / rs.length,
      lng: rs.reduce((s, r) => s + r.longitude, 0) / rs.length,
    };
    const radiusKm = Math.max(0.1, ...rs.map((r) => haversineKm(center, { lat: r.latitude, lng: r.longitude })));
    const byPriority = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0 };
    rs.forEach((r) => byPriority[r.priority]++);
    return {
      id: `C${id + 1}`, count: rs.length,
      people: rs.reduce((s, r) => s + r.peopleAffected, 0),
      byPriority, center, radiusKm: Math.round(radiusKm * 100) / 100,
      requestIds: rs.map((r) => r.id),
      resourceRequirements: aggregateResourceRequirements(rs),
    };
  });
  clusters.sort((a, b) => b.people - a.people);
  return { clusters, noise, params: { epsKm, minPts }, computedAt: new Date().toISOString() };
}

export function parseParams(sp) {
  const eps = Number(sp?.eps), minPts = Number(sp?.minPts);
  return {
    epsKm: Number.isFinite(eps) && eps > 0 && eps <= 50 ? eps : 1,
    minPts: Number.isInteger(minPts) && minPts >= 2 && minPts <= 50 ? minPts : 3,
  };
}
