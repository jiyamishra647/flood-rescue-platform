import test from "node:test";
import assert from "node:assert/strict";
import {
  checkStockSufficiency,
  calculateNewStock,
  canDeductAllocation,
} from "./inventoryDeduction.js";
import { confirmAllocationAndDeductInventory } from "../services/inventoryService.js";

test("inventoryUpdate: successful stock deduction calculates accurate remaining quantities", () => {
  const initialInventory = {
    foodPacks: 300,
    drinkingWater: 1000,
    medicalKits: 40,
    rescueBoats: 6,
  };

  const toDeduct = {
    foodPacks: 15,
    drinkingWater: 45,
    medicalKits: 3,
    rescueBoats: 2,
  };

  const updated = calculateNewStock(initialInventory, toDeduct);
  assert.equal(updated.foodPacks, 285);
  assert.equal(updated.drinkingWater, 955);
  assert.equal(updated.medicalKits, 37);
  assert.equal(updated.rescueBoats, 4);
});

test("inventoryUpdate: insufficient stock prevents deduction and never allows negative inventory", () => {
  const limitedInventory = {
    foodPacks: 5,
    drinkingWater: 20,
    medicalKits: 1,
    rescueBoats: 0,
  };

  // Attempt to deduct 10 food packs and 1 boat when only 5 food and 0 boats exist
  const excessiveDeduct = {
    foodPacks: 10,
    drinkingWater: 15,
    medicalKits: 1,
    rescueBoats: 1,
  };

  const check = checkStockSufficiency(excessiveDeduct, limitedInventory);
  assert.equal(check.sufficient, false);
  assert.equal(check.deficits.foodPacks, 5);
  assert.equal(check.deficits.rescueBoats, 1);
  assert.ok(check.errors.length >= 2);

  assert.throws(
    () => calculateNewStock(limitedInventory, excessiveDeduct),
    /Inventory deduction failed/
  );
});

test("inventoryUpdate: duplicate confirmation prevention guards against repeat deductions", () => {
  const verifiedRequest = {
    id: "req-verified-01",
    status: "VERIFIED",
  };

  // Case A: First time confirmation (not yet deducted)
  const freshAllocation = {
    id: "alloc-01",
    status: "SUGGESTED",
    isDeducted: false,
  };
  const firstCheck = canDeductAllocation(verifiedRequest, freshAllocation);
  assert.equal(firstCheck.canDeduct, true);

  // Case B: Repeat confirmation / page refresh (already deducted)
  const alreadyDeducted = {
    id: "alloc-01",
    status: "CONFIRMED",
    isDeducted: true,
    deductedAt: new Date(),
  };
  const duplicateCheck = canDeductAllocation(verifiedRequest, alreadyDeducted);
  assert.equal(duplicateCheck.canDeduct, false);
  assert.equal(duplicateCheck.isDuplicate, true);
  assert.match(duplicateCheck.error, /Duplicate deduction prevented/);
});

test("inventoryUpdate: transactional rollback on failed transaction preserves inventory", async () => {
  // Mock in-memory transaction database to simulate Prisma rollback behavior
  const mockDb = {
    resources: [
      { id: "res-water", resourceType: "WATER", resourceName: "Water (litres)", availableQuantity: 50 },
      { id: "res-food", resourceType: "FOOD", resourceName: "Food packs", availableQuantity: 20 },
      { id: "res-med", resourceType: "MEDICAL", resourceName: "Medical kits", availableQuantity: 2 },
      { id: "res-boat", resourceType: "BOAT", resourceName: "Rescue boats", availableQuantity: 1 },
    ],
    allocations: new Map(),
    requests: [
      {
        id: "req-tx-test",
        status: "VERIFIED",
        peopleAffected: 4,
        emergencyType: "FOOD_WATER",
        medicalNeeded: false,
        specialNeeds: false,
        resourceAllocation: null,
      },
    ],
  };

  // Create a transactional mock client
  const mockPrisma = {
    async $transaction(fn) {
      // Snapshot state for rollback simulation
      const snapshot = JSON.stringify(mockDb.resources);
      const tx = {
        emergencyRequest: {
          findUnique: async ({ where }) => mockDb.requests.find((r) => r.id === where.id),
        },
        resource: {
          findMany: async () => JSON.parse(JSON.stringify(mockDb.resources)),
          update: async ({ where, data }) => {
            const item = mockDb.resources.find((r) => r.id === where.id);
            if (item && data.availableQuantity?.decrement) {
              item.availableQuantity -= data.availableQuantity.decrement;
            }
            return item;
          },
        },
        resourceAllocation: {
          upsert: async ({ create }) => {
            mockDb.allocations.set(create.requestId, create);
            return create;
          },
        },
        resourceTransaction: {
          create: async ({ data }) => data,
        },
      };

      try {
        return await fn(tx);
      } catch (err) {
        // Rollback snapshot on failure
        mockDb.resources = JSON.parse(snapshot);
        throw err;
      }
    },
  };

  // Attempt 1: Successful deduction via transaction
  const successResult = await confirmAllocationAndDeductInventory({
    requestId: "req-tx-test",
    quantities: { foodPacks: 10, drinkingWater: 30, medicalKits: 1, rescueBoats: 0 },
    prismaClient: mockPrisma,
  });

  assert.equal(successResult.status, "CONFIRMED");
  assert.equal(successResult.isDeducted, true);
  // Verify inventory was deducted
  const waterRes = mockDb.resources.find((r) => r.resourceType === "WATER");
  const foodRes = mockDb.resources.find((r) => r.resourceType === "FOOD");
  assert.equal(waterRes.availableQuantity, 20); // 50 - 30 = 20
  assert.equal(foodRes.availableQuantity, 10);  // 20 - 10 = 10

  // Update request record with the confirmed allocation
  mockDb.requests[0].resourceAllocation = successResult;

  // Attempt 2: Duplicate deduction attempt must fail with DUPLICATE_DEDUCTION
  await assert.rejects(
    async () => {
      await confirmAllocationAndDeductInventory({
        requestId: "req-tx-test",
        quantities: { foodPacks: 10, drinkingWater: 30, medicalKits: 1, rescueBoats: 0 },
        prismaClient: mockPrisma,
      });
    },
    (err) => err.code === "DUPLICATE_DEDUCTION"
  );
  // Assert stock did not change on duplicate attempt
  assert.equal(waterRes.availableQuantity, 20);
  assert.equal(foodRes.availableQuantity, 10);

  // Attempt 3: Insufficient stock transaction failure rolls back cleanly
  const request2 = {
    id: "req-tx-fail",
    status: "VERIFIED",
    peopleAffected: 5,
    emergencyType: "EVACUATION",
    medicalNeeded: false,
    specialNeeds: false,
    resourceAllocation: null,
  };
  mockDb.requests.push(request2);

  // Try to deduct 50 food packs when only 10 remain
  await assert.rejects(
    async () => {
      await confirmAllocationAndDeductInventory({
        requestId: "req-tx-fail",
        quantities: { foodPacks: 50, drinkingWater: 10, medicalKits: 0, rescueBoats: 0 },
        prismaClient: mockPrisma,
      });
    },
    (err) => err.code === "INSUFFICIENT_STOCK"
  );

  // Assert rollback preserved all resources exactly as they were
  assert.equal(foodRes.availableQuantity, 10);
  assert.equal(waterRes.availableQuantity, 20);
  assert.equal(mockDb.allocations.has("req-tx-fail"), false);
});
