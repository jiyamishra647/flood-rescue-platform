export const PRIORITY_STYLE = {
  CRITICAL: { label: "Critical", color: "#b91c1c", bg: "#fee2e2" },
  HIGH: { label: "High", color: "#c2410c", bg: "#ffedd5" },
  MEDIUM: { label: "Medium", color: "#a16207", bg: "#fef9c3" },
  LOW: { label: "Low", color: "#475569", bg: "#e2e8f0" },
};
export const RESOLVED_COLOR = "#15803d";

export const STATUS_LABEL = {
  PENDING: "Pending",
  VERIFIED: "Verified",
  ASSIGNED: "Assigned",
  IN_PROGRESS: "Rescue in progress",
  RESOLVED: "Resolved",
  NEEDS_REVIEW: "Unable to contact / needs review",
};
export const TYPE_LABEL = {
  TRAPPED: "Trapped",
  MEDICAL: "Medical help",
  EVACUATION: "Evacuation",
  FOOD_WATER: "Food and water",
  OTHER: "Other",
};
export const ACTIVE_STATUSES = ["PENDING", "VERIFIED", "ASSIGNED", "IN_PROGRESS", "NEEDS_REVIEW"];

export const timeAgo = (d) => {
  const m = Math.round((Date.now() - new Date(d)) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  return h < 48 ? `${h} h ago` : `${Math.round(h / 24)} d ago`;
};

// Default map centre [lat, lng] — matches the demo seed. Change for your region.
export const MAP_DEFAULT = [31.22, 75.77];
