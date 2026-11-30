import { haversineKm } from "./dbscan.js";

// Which team types can respond to which emergency type.
export const TEAM_COMPAT = {
  TRAPPED: ["BOAT", "RESCUE"],
  MEDICAL: ["AMBULANCE", "RESCUE"],
  EVACUATION: ["BOAT", "RESCUE"],
  FOOD_WATER: ["SUPPLY", "BOAT"],
  OTHER: ["BOAT", "AMBULANCE", "RESCUE", "SUPPLY"],
};

/**
 * Greedy suggestions: highest-priority request first, nearest compatible free team,
 * preferring teams whose capacity covers everyone. Never double-books a team.
 * Suggestions are NOT saved — an operator must confirm each one.
 * `requests` must already carry priorityScore (see withPriority).
 */
export function suggestAssignments(requests, teams) {
  const free = new Map(teams.filter((t) => t.available).map((t) => [t.id, t]));
  const ordered = [...requests].sort((a, b) => b.priorityScore - a.priorityScore);
  const out = [];
  for (const r of ordered) {
    const compatible = [...free.values()].filter((t) =>
      (TEAM_COMPAT[r.emergencyType] ?? TEAM_COMPAT.OTHER).includes(t.teamType));
    if (!compatible.length) continue;
    const here = { lat: r.latitude, lng: r.longitude };
    const dist = (t) => haversineKm(here, { lat: t.latitude, lng: t.longitude });
    const fits = compatible.filter((t) => t.capacity >= r.peopleAffected);
    const team = fits.length
      ? fits.sort((a, b) => dist(a) - dist(b))[0]
      : compatible.sort((a, b) => b.capacity - a.capacity || dist(a) - dist(b))[0];
    free.delete(team.id);
    out.push({
      requestId: r.id,
      teamId: team.id,
      distanceKm: Math.round(dist(team) * 10) / 10, // straight-line estimate, not travel time
      partial: team.capacity < r.peopleAffected,
      reason: fits.length
        ? "Nearest compatible team with enough capacity"
        : "No single team has enough capacity, so more teams will be needed",
    });
  }
  return out;
}
