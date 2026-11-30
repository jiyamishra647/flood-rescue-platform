import { mapInventory } from "./supplyAllocation.js";

/**
 * Checks whether current inventory is sufficient for the requested deduction,
 * guaranteeing that no resource inventory will become negative.
 *
 * @param {Object} quantities - { foodPacks, drinkingWater, medicalKits, rescueBoats }
 * @param {Array<Object>|Object} inventory - Current stock
 * @returns {Object} { sufficient: boolean, deficits: Object, errors: string[] }
 */
export function checkStockSufficiency(quantities, inventory) {
  const available = mapInventory(inventory);
  const deficits = {};
  const errors = [];

  const food = Math.max(0, Number(quantities?.foodPacks) || 0);
  const water = Math.max(0, Number(quantities?.drinkingWater) || 0);
  const med = Math.max(0, Number(quantities?.medicalKits) || 0);
  const boat = Math.max(0, Number(quantities?.rescueBoats) || 0);

  if (food > available.foodPacks) {
    deficits.foodPacks = food - available.foodPacks;
    errors.push(`Insufficient food packs: requested ${food}, only ${available.foodPacks} in stock.`);
  }

  if (water > available.drinkingWater) {
    deficits.drinkingWater = water - available.drinkingWater;
    errors.push(`Insufficient drinking water: requested ${water}L, only ${available.drinkingWater}L in stock.`);
  }

  if (med > available.medicalKits) {
    deficits.medicalKits = med - available.medicalKits;
    errors.push(`Insufficient medical kits: requested ${med}, only ${available.medicalKits} in stock.`);
  }

  if (boat > available.rescueBoats) {
    deficits.rescueBoats = boat - available.rescueBoats;
    errors.push(`Insufficient rescue boats: requested ${boat}, only ${available.rescueBoats} in stock.`);
  }

  return {
    sufficient: errors.length === 0,
    deficits,
    errors,
  };
}

/**
 * Computes remaining stock after deduction, throwing an error if any stock would become negative.
 *
 * @param {Array<Object>|Object} inventory - Current stock
 * @param {Object} quantities - Quantities to deduct
 * @returns {Object} Updated inventory map
 */
export function calculateNewStock(inventory, quantities) {
  const current = mapInventory(inventory);
  const check = checkStockSufficiency(quantities, current);

  if (!check.sufficient) {
    throw new Error(`Inventory deduction failed: ${check.errors.join("; ")}`);
  }

  const food = Math.max(0, Number(quantities?.foodPacks) || 0);
  const water = Math.max(0, Number(quantities?.drinkingWater) || 0);
  const med = Math.max(0, Number(quantities?.medicalKits) || 0);
  const boat = Math.max(0, Number(quantities?.rescueBoats) || 0);

  return {
    foodPacks: current.foodPacks - food,
    drinkingWater: current.drinkingWater - water,
    medicalKits: current.medicalKits - med,
    rescueBoats: current.rescueBoats - boat,
  };
}

/**
 * Validates eligibility for inventory deduction:
 * - Request must be VERIFIED.
 * - Allocation must not have already been deducted (duplicate prevention).
 *
 * @param {Object} request - Emergency request
 * @param {Object} [allocation] - Existing resource allocation
 * @returns {Object} { canDeduct: boolean, error?: string, isDuplicate?: boolean }
 */
export function canDeductAllocation(request, allocation) {
  if (!request) {
    return { canDeduct: false, error: "Emergency request not found." };
  }

  if (request.status !== "VERIFIED") {
    return {
      canDeduct: false,
      error: `Cannot deduct inventory for request with status "${request.status}". Only VERIFIED requests are eligible for inventory deduction.`,
    };
  }

  const existing = allocation || request.resourceAllocation;
  if (existing?.isDeducted) {
    return {
      canDeduct: false,
      isDuplicate: true,
      error: `Duplicate deduction prevented: Inventory for request ${request.id} has already been deducted.`,
    };
  }

  return { canDeduct: true };
}
