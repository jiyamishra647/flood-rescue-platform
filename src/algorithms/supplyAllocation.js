import { calculateResourceRequirements } from "./resourceRequirements.js";

/**
 * Normalizes resource inventory from Prisma records or key-value objects
 * into a standardized inventory map: { foodPacks, drinkingWater, medicalKits, rescueBoats }.
 *
 * @param {Array<Object>|Object} inventory
 * @returns {Object} Normalized available inventory
 */
export function mapInventory(inventory) {
  const normalized = {
    foodPacks: 0,
    drinkingWater: 0,
    medicalKits: 0,
    rescueBoats: 0,
  };

  if (!inventory) return normalized;

  if (Array.isArray(inventory)) {
    for (const item of inventory) {
      const type = (item.resourceType || "").toUpperCase();
      const name = (item.resourceName || "").toLowerCase();
      const avail = Math.max(0, Number(item.availableQuantity) || 0);

      if (type === "FOOD" || name.includes("food")) {
        normalized.foodPacks += avail;
      } else if (type === "WATER" || name.includes("water")) {
        normalized.drinkingWater += avail;
      } else if (type === "MEDICAL" || name.includes("medic")) {
        normalized.medicalKits += avail;
      } else if (type === "BOAT" || name.includes("boat")) {
        normalized.rescueBoats += avail;
      }
    }
  } else if (typeof inventory === "object") {
    normalized.foodPacks = Math.max(0, Number(inventory.foodPacks ?? inventory.FOOD ?? 0) || 0);
    normalized.drinkingWater = Math.max(0, Number(inventory.drinkingWater ?? inventory.WATER ?? 0) || 0);
    normalized.medicalKits = Math.max(0, Number(inventory.medicalKits ?? inventory.MEDICAL ?? 0) || 0);
    normalized.rescueBoats = Math.max(0, Number(inventory.rescueBoats ?? inventory.BOAT ?? 0) || 0);
  }

  return normalized;
}

/**
 * Compares required resources against available inventory for an emergency request.
 *
 * Rules:
 * - Only verified requests (status === "VERIFIED") are eligible for resource allocation.
 * - Suggested allocation is capped at available stock: Math.min(required, available).
 * - Accurately calculates shortages: Math.max(0, required - available).
 * - Identifies fulfillment: FULL, PARTIAL, UNFULFILLED, or NOT_REQUIRED.
 *
 * @param {Object} req - The emergency request (must be verified).
 * @param {Array<Object>|Object} inventory - Current inventory stock.
 * @returns {Object} Allocation evaluation with suggestions, shortages, and eligibility.
 */
export function calculateSupplyAllocation(req, inventory) {
  const available = mapInventory(inventory);

  if (!req) {
    return {
      isEligible: false,
      ineligibilityReason: "Request not provided.",
      required: { foodPacks: 0, drinkingWater: 0, medicalKits: 0, rescueBoats: 0 },
      available,
      suggested: { foodPacks: 0, drinkingWater: 0, medicalKits: 0, rescueBoats: 0 },
      shortages: { foodPacks: 0, drinkingWater: 0, medicalKits: 0, rescueBoats: 0 },
      hasShortage: false,
      fulfillment: "NOT_REQUIRED",
      summary: "Invalid request.",
    };
  }

  // Strict verification check: only verified requests can receive resource allocations
  if (req.status !== "VERIFIED") {
    return {
      isEligible: false,
      ineligibilityReason: `Request status is ${req.status || "UNKNOWN"}. Only VERIFIED requests are eligible for resource allocation.`,
      required: { foodPacks: 0, drinkingWater: 0, medicalKits: 0, rescueBoats: 0 },
      available,
      suggested: { foodPacks: 0, drinkingWater: 0, medicalKits: 0, rescueBoats: 0 },
      shortages: { foodPacks: 0, drinkingWater: 0, medicalKits: 0, rescueBoats: 0 },
      hasShortage: false,
      fulfillment: "NOT_REQUIRED",
      summary: "Pending verification by rescue operator.",
    };
  }

  const requirements = req.resourceRequirements || calculateResourceRequirements(req);
  const required = {
    foodPacks: Math.max(0, Number(requirements.foodPacks) || 0),
    drinkingWater: Math.max(0, Number(requirements.drinkingWater) || 0),
    medicalKits: Math.max(0, Number(requirements.medicalKits) || 0),
    rescueBoats: Math.max(0, Number(requirements.rescueBoats) || 0),
  };

  // Safe allocation capped strictly at available inventory
  const suggested = {
    foodPacks: Math.min(required.foodPacks, available.foodPacks),
    drinkingWater: Math.min(required.drinkingWater, available.drinkingWater),
    medicalKits: Math.min(required.medicalKits, available.medicalKits),
    rescueBoats: Math.min(required.rescueBoats, available.rescueBoats),
  };

  // Identify shortages where available stock < required
  const shortages = {
    foodPacks: Math.max(0, required.foodPacks - available.foodPacks),
    drinkingWater: Math.max(0, required.drinkingWater - available.drinkingWater),
    medicalKits: Math.max(0, required.medicalKits - available.medicalKits),
    rescueBoats: Math.max(0, required.rescueBoats - available.rescueBoats),
  };

  const hasShortage =
    shortages.foodPacks > 0 ||
    shortages.drinkingWater > 0 ||
    shortages.medicalKits > 0 ||
    shortages.rescueBoats > 0;

  const totalRequired =
    required.foodPacks + required.drinkingWater + required.medicalKits + required.rescueBoats;
  const totalSuggested =
    suggested.foodPacks + suggested.drinkingWater + suggested.medicalKits + suggested.rescueBoats;

  let fulfillment = "FULL";
  if (totalRequired === 0) {
    fulfillment = "NOT_REQUIRED";
  } else if (totalSuggested === 0) {
    fulfillment = "UNFULFILLED";
  } else if (hasShortage) {
    fulfillment = "PARTIAL";
  }

  const shortageItems = [];
  if (shortages.drinkingWater > 0) shortageItems.push(`${shortages.drinkingWater}L water`);
  if (shortages.foodPacks > 0) shortageItems.push(`${shortages.foodPacks} food packs`);
  if (shortages.medicalKits > 0) shortageItems.push(`${shortages.medicalKits} medical kit(s)`);
  if (shortages.rescueBoats > 0) shortageItems.push(`${shortages.rescueBoats} boat(s)`);

  const summary = hasShortage
    ? `Deficit detected: Short of ${shortageItems.join(", ")}.`
    : "Sufficient inventory available for full allocation.";

  return {
    isEligible: true,
    required,
    available,
    suggested,
    shortages,
    hasShortage,
    fulfillment,
    summary,
  };
}

/**
 * Validates operator allocation input to prevent allocating more than available inventory.
 *
 * @param {Object} allocation - Desired allocation quantities.
 * @param {Array<Object>|Object} inventory - Current inventory.
 * @returns {Object} Validation outcome { valid: boolean, error?: string, sanitized?: Object }
 */
export function validateAllocationInput(allocation, inventory) {
  if (!allocation || typeof allocation !== "object") {
    return { valid: false, error: "Allocation details are required." };
  }

  const available = mapInventory(inventory);
  const keys = ["foodPacks", "drinkingWater", "medicalKits", "rescueBoats"];
  const sanitized = {};

  for (const k of keys) {
    const val = Number(allocation[k]);
    if (!Number.isFinite(val) || val < 0) {
      return { valid: false, error: `Invalid quantity for ${k}. Must be a non-negative number.` };
    }
    const intVal = Math.round(val);
    if (intVal > available[k]) {
      return {
        valid: false,
        error: `Cannot allocate ${intVal} of ${k}. Only ${available[k]} currently available in stock.`,
      };
    }
    sanitized[k] = intVal;
  }

  return { valid: true, sanitized };
}
