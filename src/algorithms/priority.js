/**
 * Transparent, configurable priority score (0–100). Decision support only —
 * operators can always override. Weights are exported so the UI can display them.
 */
export const DEFAULT_WEIGHTS = {
  immediateDanger: 35,
  medicalNeeded: 20,
  specialNeeds: 10,
  peopleAffected: 20, // scaled up to `peopleCap` people
  waiting: 15,        // scaled up to `waitingCapHours`
  peopleCap: 10,
  waitingCapHours: 12,
};
export const THRESHOLDS = { CRITICAL: 70, HIGH: 50, MEDIUM: 30 };

export function priorityBreakdown(req, now = new Date(), w = DEFAULT_WEIGHTS) {
  const hours = Math.max(0, (now - new Date(req.createdAt)) / 3.6e6);
  const parts = {
    "Immediate danger": req.immediateDanger ? w.immediateDanger : 0,
    "Medical help needed": req.medicalNeeded ? w.medicalNeeded : 0,
    "Special needs": req.specialNeeds ? w.specialNeeds : 0,
    "People affected": (w.peopleAffected * Math.min(req.peopleAffected, w.peopleCap)) / w.peopleCap,
    "Waiting time": (w.waiting * Math.min(hours, w.waitingCapHours)) / w.waitingCapHours,
  };
  const score = Math.round(Object.values(parts).reduce((a, b) => a + b, 0));
  return { score, parts };
}

export function priorityLevel(score) {
  if (score >= THRESHOLDS.CRITICAL) return "CRITICAL";
  if (score >= THRESHOLDS.HIGH) return "HIGH";
  if (score >= THRESHOLDS.MEDIUM) return "MEDIUM";
  return "LOW";
}

export function withPriority(req, now = new Date()) {
  const { score, parts } = priorityBreakdown(req, now);
  return { ...req, priorityScore: score, priority: priorityLevel(score), priorityParts: parts };
}
