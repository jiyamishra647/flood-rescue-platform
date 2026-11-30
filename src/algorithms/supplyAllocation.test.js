import test from "node:test";
import assert from "node:assert/strict";
import {
  mapInventory,
  calculateSupplyAllocation,
  validateAllocationInput,
} from "./supplyAllocation.js";

test("supplyAllocation: mapInventory normalizes database resources array", () => {
  const dbResources = [
    { resourceName: "Food packs", resourceType: "FOOD", availableQuantity: 150 },
    { resourceName: "Water (litres)", resourceType: "WATER", availableQuantity: 500 },
    { resourceName: "Medical kits", resourceType: "MEDICAL", availableQuantity: 25 },
    { resourceName: "Rescue boats", resourceType: "BOAT", availableQuantity: 8 },
  ];

  const mapped = mapInventory(dbResources);
  assert.equal(mapped.foodPacks, 150);
  assert.equal(mapped.drinkingWater, 500);
  assert.equal(mapped.medicalKits, 25);
  assert.equal(mapped.rescueBoats, 8);
});

test("supplyAllocation: only allows allocation for verified emergency requests", () => {
  const pendingReq = {
    id: "req-p1",
    status: "PENDING",
    emergencyType: "EVACUATION",
    peopleAffected: 4,
  };
  const inventory = { foodPacks: 100, drinkingWater: 100, medicalKits: 10, rescueBoats: 5 };

  const res = calculateSupplyAllocation(pendingReq, inventory);
  assert.equal(res.isEligible, false);
  assert.match(res.ineligibilityReason, /Only VERIFIED requests/);
  assert.equal(res.suggested.foodPacks, 0);
  assert.equal(res.suggested.drinkingWater, 0);
});

test("supplyAllocation: full allocation when stock is abundant", () => {
  const verifiedReq = {
    id: "req-v1",
    status: "VERIFIED",
    emergencyType: "FOOD_WATER",
    peopleAffected: 3,
    medicalNeeded: false,
    specialNeeds: false,
  };
  // Req requires: water 12L (3*4), food 6 packs (3*2), medical 0, boat 0
  const inventory = { foodPacks: 100, drinkingWater: 100, medicalKits: 10, rescueBoats: 5 };

  const res = calculateSupplyAllocation(verifiedReq, inventory);
  assert.equal(res.isEligible, true);
  assert.equal(res.hasShortage, false);
  assert.equal(res.fulfillment, "FULL");
  assert.equal(res.required.drinkingWater, 12);
  assert.equal(res.suggested.drinkingWater, 12);
  assert.equal(res.shortages.drinkingWater, 0);
  assert.equal(res.required.foodPacks, 6);
  assert.equal(res.suggested.foodPacks, 6);
  assert.equal(res.shortages.foodPacks, 0);
});

test("supplyAllocation: identifies shortages and caps suggested allocation when stock is insufficient", () => {
  const verifiedReq = {
    id: "req-v2",
    status: "VERIFIED",
    emergencyType: "TRAPPED",
    peopleAffected: 6,
    medicalNeeded: true,
    specialNeeds: true,
    immediateDanger: true,
  };
  // Requirements:
  // Water: 6 * (4 + 1) = 30L
  // Food: 6 * 2 + ceil(6 * 0.5) = 12 + 3 = 15 packs
  // Medical: ceil(6/4) + 1 = 2 + 1 = 3 kits
  // Boats: ceil(6/3) = 2 boats
  const limitedInventory = {
    foodPacks: 10,       // Required 15 -> Shortage 5
    drinkingWater: 20,   // Required 30 -> Shortage 10
    medicalKits: 1,      // Required 3 -> Shortage 2
    rescueBoats: 1,      // Required 2 -> Shortage 1
  };

  const res = calculateSupplyAllocation(verifiedReq, limitedInventory);
  assert.equal(res.isEligible, true);
  assert.equal(res.hasShortage, true);
  assert.equal(res.fulfillment, "PARTIAL");

  // Suggested amounts are strictly capped at available stock
  assert.equal(res.suggested.foodPacks, 10);
  assert.equal(res.shortages.foodPacks, 5);

  assert.equal(res.suggested.drinkingWater, 20);
  assert.equal(res.shortages.drinkingWater, 10);

  assert.equal(res.suggested.medicalKits, 1);
  assert.equal(res.shortages.medicalKits, 2);

  assert.equal(res.suggested.rescueBoats, 1);
  assert.equal(res.shortages.rescueBoats, 1);

  assert.match(res.summary, /Deficit detected/);
});

test("supplyAllocation: flags UNFULFILLED when zero stock is available", () => {
  const verifiedReq = {
    id: "req-v3",
    status: "VERIFIED",
    emergencyType: "EVACUATION",
    peopleAffected: 4,
  };
  const zeroInventory = { foodPacks: 0, drinkingWater: 0, medicalKits: 0, rescueBoats: 0 };

  const res = calculateSupplyAllocation(verifiedReq, zeroInventory);
  assert.equal(res.isEligible, true);
  assert.equal(res.hasShortage, true);
  assert.equal(res.fulfillment, "UNFULFILLED");
  assert.equal(res.suggested.foodPacks, 0);
  assert.equal(res.suggested.drinkingWater, 0);
  assert.ok(res.shortages.foodPacks > 0);
});

test("supplyAllocation: validateAllocationInput prevents allocating more than available stock", () => {
  const inventory = { foodPacks: 20, drinkingWater: 50, medicalKits: 5, rescueBoats: 2 };

  // Attempt to allocate 60L water when only 50L is available
  const invalid = validateAllocationInput(
    { foodPacks: 10, drinkingWater: 60, medicalKits: 2, rescueBoats: 1 },
    inventory
  );
  assert.equal(invalid.valid, false);
  assert.match(invalid.error, /Cannot allocate 60 of drinkingWater/);

  // Valid allocation
  const valid = validateAllocationInput(
    { foodPacks: 15, drinkingWater: 40, medicalKits: 3, rescueBoats: 2 },
    inventory
  );
  assert.equal(valid.valid, true);
  assert.equal(valid.sanitized.drinkingWater, 40);
});
