import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateResourceRequirements,
  aggregateResourceRequirements,
  withResourceRequirements,
  RESOURCE_STANDARDS,
} from "./resourceRequirements.js";

test("resourceRequirements: handles empty or missing input gracefully", () => {
  const res = calculateResourceRequirements(null);
  assert.equal(res.foodPacks, 0);
  assert.equal(res.drinkingWater, 0);
  assert.equal(res.medicalKits, 0);
  assert.equal(res.rescueBoats, 0);
  assert.equal(res.breakdown.rescueBoats.needed, false);
});

test("resourceRequirements: standard evacuation with no medical/special needs", () => {
  const req = {
    peopleAffected: 5,
    emergencyType: "EVACUATION",
    medicalNeeded: false,
    specialNeeds: false,
    immediateDanger: false,
  };

  const res = calculateResourceRequirements(req);
  // Water: 5 people * 3 L = 15 L
  assert.equal(res.drinkingWater, 15);
  // Food: 5 people * 1 pack = 5 packs
  assert.equal(res.foodPacks, 5);
  // Medical: no medical or special needs = 0 kits
  assert.equal(res.medicalKits, 0);
  // Boats: 5 people / 5 capacity = 1 boat
  assert.equal(res.rescueBoats, 1);
  assert.equal(res.breakdown.rescueBoats.needed, true);
});

test("resourceRequirements: medical emergency scales kits and provides extra for special needs", () => {
  const req = {
    peopleAffected: 8,
    emergencyType: "MEDICAL",
    medicalNeeded: true,
    specialNeeds: true,
    immediateDanger: false,
  };

  const res = calculateResourceRequirements(req);
  // Water: 8 people * (3 + 1 extra for special needs) = 32 L
  assert.equal(res.drinkingWater, 32);
  // Food: 8 base + ceil(8 * 0.5) = 8 + 4 = 12 packs
  assert.equal(res.foodPacks, 12);
  // Medical kits: ceil(8 / 4) = 2 base kits + 1 extra specialNeeds = 3 kits
  assert.equal(res.medicalKits, 3);
  // Boats: not trapped, not evacuation, not in immediate water danger = 0 boats
  assert.equal(res.rescueBoats, 0);
});

test("resourceRequirements: trapped request with special needs reduces boat capacity and raises rations", () => {
  const req = {
    peopleAffected: 4,
    emergencyType: "TRAPPED",
    medicalNeeded: false,
    specialNeeds: true,
    immediateDanger: true,
  };

  const res = calculateResourceRequirements(req);
  // Water: 4 people * (4 trapped + 1 special needs) = 20 L
  assert.equal(res.drinkingWater, 20);
  // Food: 4 * 2 (urgent) + ceil(4 * 0.5) = 8 + 2 = 10 packs
  assert.equal(res.foodPacks, 10);
  // Medical: preventative first aid kit for special needs / danger = 1 kit
  assert.equal(res.medicalKits, 1);
  // Boats: capacity reduced to 3 for special needs; ceil(4 / 3) = 2 boats
  assert.equal(res.rescueBoats, 2);
  assert.equal(res.breakdown.rescueBoats.capacity, 3);
});

test("resourceRequirements: food and water request calculates urgent hydration & nourishment", () => {
  const req = {
    peopleAffected: 3,
    emergencyType: "FOOD_WATER",
    medicalNeeded: false,
    specialNeeds: false,
    immediateDanger: false,
  };

  const res = calculateResourceRequirements(req);
  // Water: 3 people * 4 L = 12 L
  assert.equal(res.drinkingWater, 12);
  // Food: 3 people * 2 packs = 6 packs
  assert.equal(res.foodPacks, 6);
  // Medical: 0 kits
  assert.equal(res.medicalKits, 0);
  // Boats: 0 boats
  assert.equal(res.rescueBoats, 0);
});

test("resourceRequirements: aggregateResourceRequirements accurately sums a cluster", () => {
  const reqs = [
    { peopleAffected: 2, emergencyType: "FOOD_WATER", medicalNeeded: false, specialNeeds: false },
    { peopleAffected: 5, emergencyType: "EVACUATION", medicalNeeded: false, specialNeeds: false },
    { peopleAffected: 3, emergencyType: "MEDICAL", medicalNeeded: true, specialNeeds: true },
  ];

  const totals = aggregateResourceRequirements(reqs);
  assert.equal(totals.totalRequests, 3);
  assert.equal(totals.totalPeople, 10);

  // Req 1: water 8, food 4, med 0, boat 0
  // Req 2: water 15, food 5, med 0, boat 1
  // Req 3: water 12, food 5, med 2, boat 0
  assert.equal(totals.drinkingWater, 8 + 15 + 12); // 35 L
  assert.equal(totals.foodPacks, 4 + 5 + 5);        // 14 packs
  assert.equal(totals.medicalKits, 0 + 0 + 2);      // 2 kits
  assert.equal(totals.rescueBoats, 0 + 1 + 0);      // 1 boat
});

test("resourceRequirements: withResourceRequirements attaches data without mutating other fields", () => {
  const req = {
    id: "req-123",
    citizenName: "Jane Doe",
    peopleAffected: 4,
    emergencyType: "TRAPPED",
  };

  const enriched = withResourceRequirements(req);
  assert.equal(enriched.id, "req-123");
  assert.equal(enriched.citizenName, "Jane Doe");
  assert.ok(enriched.resourceRequirements);
  assert.equal(typeof enriched.resourceRequirements.foodPacks, "number");
  assert.equal(typeof enriched.resourceRequirements.drinkingWater, "number");
  assert.equal(typeof enriched.resourceRequirements.medicalKits, "number");
  assert.equal(typeof enriched.resourceRequirements.rescueBoats, "number");
});
