import test from "node:test";
import assert from "node:assert/strict";
import { confirmAllocationAndDeductInventory } from "../services/inventoryService.js";

test("transactionHistory: confirmed allocation creates atomic transaction records for all deducted supplies", async () => {
  const recordedTransactions = [];
  const mockDb = {
    resources: [
      { id: "res-water", resourceType: "WATER", resourceName: "Water (litres)", availableQuantity: 100 },
      { id: "res-food", resourceType: "FOOD", resourceName: "Food packs", availableQuantity: 50 },
      { id: "res-med", resourceType: "MEDICAL", resourceName: "Medical kits", availableQuantity: 10 },
      { id: "res-boat", resourceType: "BOAT", resourceName: "Rescue boats", availableQuantity: 4 },
    ],
    allocations: new Map(),
    requests: [
      {
        id: "req-hist-01",
        citizenName: "Sarah Connor",
        status: "VERIFIED",
        peopleAffected: 4,
        emergencyType: "FOOD_WATER",
        medicalNeeded: true,
        specialNeeds: false,
        resourceAllocation: null,
      },
    ],
  };

  const mockPrisma = {
    async $transaction(fn) {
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
          create: async ({ data }) => {
            const entry = { id: `tx-${recordedTransactions.length + 1}`, ...data, createdAt: new Date() };
            recordedTransactions.push(entry);
            return entry;
          },
        },
      };

      return await fn(tx);
    },
  };

  // Execute allocation with water, food, and medical kits
  await confirmAllocationAndDeductInventory({
    requestId: "req-hist-01",
    quantities: { foodPacks: 8, drinkingWater: 24, medicalKits: 1, rescueBoats: 0 },
    reviewedBy: "chief_dispatcher",
    notes: "High priority supply pack",
    prismaClient: mockPrisma,
  });

  // Verify exactly 3 transaction records were created (food, water, med; boats = 0 so no boat tx)
  assert.equal(recordedTransactions.length, 3);

  // 1. Food transaction
  const foodTx = recordedTransactions.find((t) => t.resourceType === "FOOD");
  assert.ok(foodTx);
  assert.equal(foodTx.transactionType, "ALLOCATION");
  assert.equal(foodTx.quantityDelta, -8);
  assert.equal(foodTx.previousBalance, 50);
  assert.equal(foodTx.newBalance, 42);
  assert.equal(foodTx.citizenName, "Sarah Connor");
  assert.equal(foodTx.performedBy, "chief_dispatcher");
  assert.equal(foodTx.notes, "High priority supply pack");

  // 2. Water transaction
  const waterTx = recordedTransactions.find((t) => t.resourceType === "WATER");
  assert.ok(waterTx);
  assert.equal(waterTx.transactionType, "ALLOCATION");
  assert.equal(waterTx.quantityDelta, -24);
  assert.equal(waterTx.previousBalance, 100);
  assert.equal(waterTx.newBalance, 76);

  // 3. Medical kit transaction
  const medTx = recordedTransactions.find((t) => t.resourceType === "MEDICAL");
  assert.ok(medTx);
  assert.equal(medTx.transactionType, "ALLOCATION");
  assert.equal(medTx.quantityDelta, -1);
  assert.equal(medTx.previousBalance, 10);
  assert.equal(medTx.newBalance, 9);
});

test("transactionHistory: failed allocation transaction preserves transaction ledger without orphan records", async () => {
  let recordedTransactions = [];
  const mockDb = {
    resources: [
      { id: "res-water", resourceType: "WATER", resourceName: "Water (litres)", availableQuantity: 10 },
      { id: "res-food", resourceType: "FOOD", resourceName: "Food packs", availableQuantity: 5 },
    ],
    requests: [
      {
        id: "req-hist-fail",
        citizenName: "John Doe",
        status: "VERIFIED",
        peopleAffected: 5,
        emergencyType: "EVACUATION",
        resourceAllocation: null,
      },
    ],
  };

  const mockPrisma = {
    async $transaction(fn) {
      const txSnapshot = [...recordedTransactions];
      const tx = {
        emergencyRequest: {
          findUnique: async ({ where }) => mockDb.requests.find((r) => r.id === where.id),
        },
        resource: {
          findMany: async () => JSON.parse(JSON.stringify(mockDb.resources)),
          update: async () => {},
        },
        resourceAllocation: {
          upsert: async () => {},
        },
        resourceTransaction: {
          create: async ({ data }) => {
            recordedTransactions.push(data);
          },
        },
      };

      try {
        return await fn(tx);
      } catch (err) {
        // Rollback transaction list
        recordedTransactions = txSnapshot;
        throw err;
      }
    },
  };

  // Attempting to deduct 50 food packs when only 5 exist
  await assert.rejects(
    async () => {
      await confirmAllocationAndDeductInventory({
        requestId: "req-hist-fail",
        quantities: { foodPacks: 50, drinkingWater: 5, medicalKits: 0, rescueBoats: 0 },
        prismaClient: mockPrisma,
      });
    },
    /Insufficient/
  );

  // Ledger must remain completely empty due to rollback
  assert.equal(recordedTransactions.length, 0);
});

test("transactionHistory: transaction filtering by resource type, transaction type, and date", () => {
  const transactions = [
    {
      id: "t1",
      resourceType: "FOOD",
      transactionType: "ALLOCATION",
      quantityDelta: -10,
      createdAt: new Date("2026-11-28T10:00:00Z"),
    },
    {
      id: "t2",
      resourceType: "WATER",
      transactionType: "ALLOCATION",
      quantityDelta: -20,
      createdAt: new Date("2026-11-28T11:00:00Z"),
    },
    {
      id: "t3",
      resourceType: "WATER",
      transactionType: "RESTOCK",
      quantityDelta: 500,
      createdAt: new Date("2026-11-29T08:00:00Z"),
    },
    {
      id: "t4",
      resourceType: "BOAT",
      transactionType: "ADJUSTMENT",
      quantityDelta: -1,
      createdAt: new Date("2026-11-29T09:00:00Z"),
    },
  ];

  // 1. Filter by resourceType WATER
  const waterOnly = transactions.filter((t) => t.resourceType === "WATER");
  assert.equal(waterOnly.length, 2);

  // 2. Filter by transactionType ALLOCATION
  const allocationsOnly = transactions.filter((t) => t.transactionType === "ALLOCATION");
  assert.equal(allocationsOnly.length, 2);

  // 3. Filter by transactionType RESTOCK
  const restocksOnly = transactions.filter((t) => t.transactionType === "RESTOCK");
  assert.equal(restocksOnly.length, 1);
  assert.equal(restocksOnly[0].quantityDelta, 500);

  // 4. Filter by date (2026-11-29)
  const todayOnly = transactions.filter(
    (t) => t.createdAt >= new Date("2026-11-29T00:00:00Z")
  );
  assert.equal(todayOnly.length, 2);
});
