import { prisma } from "../lib/prisma.js";
import { canDeductAllocation, checkStockSufficiency } from "../algorithms/inventoryDeduction.js";
import { mapInventory } from "../algorithms/supplyAllocation.js";
import { calculateResourceRequirements } from "../algorithms/resourceRequirements.js";

/**
 * Atomically confirms an allocation and deducts the quantities from warehouse inventory.
 *
 * Guaranteed properties:
 * 1. Transactional atomicity: all resource stock decrements and allocation update happen together.
 * 2. If any resource has insufficient stock, or if anything fails, the entire transaction rolls back.
 * 3. Never allows inventory to become negative.
 * 4. Strictly prevents duplicate deductions if clicked multiple times or refreshed.
 * 5. Rejections or unconfirmed reviews never touch stock.
 *
 * @param {Object} params
 * @param {string} params.requestId - The emergency request ID.
 * @param {Object} params.quantities - { foodPacks, drinkingWater, medicalKits, rescueBoats }
 * @param {string} [params.reviewedBy="operator"] - The reviewer username.
 * @param {string} [params.notes] - Operational notes.
 * @param {Object} [params.prismaClient=prisma] - Prisma client or transaction instance.
 * @returns {Promise<Object>} The confirmed and deducted allocation.
 */
export async function confirmAllocationAndDeductInventory({
  requestId,
  quantities,
  reviewedBy = "operator",
  notes = null,
  prismaClient = prisma,
}) {
  return await prismaClient.$transaction(async (tx) => {
    // 1. Fetch request with existing allocation inside transaction
    const request = await tx.emergencyRequest.findUnique({
      where: { id: requestId },
      include: { resourceAllocation: true },
    });

    // 2. Validate eligibility and prevent duplicate deductions
    const check = canDeductAllocation(request);
    if (!check.canDeduct) {
      const err = new Error(check.error);
      if (check.isDuplicate) err.code = "DUPLICATE_DEDUCTION";
      throw err;
    }

    // 3. Fetch current resources for update
    const resources = await tx.resource.findMany();
    const inventory = mapInventory(resources);

    // 4. Validate that stock is sufficient (never allow negative inventory)
    const stockCheck = checkStockSufficiency(quantities, inventory);
    if (!stockCheck.sufficient) {
      const err = new Error(`Cannot confirm allocation: ${stockCheck.errors.join("; ")}`);
      err.code = "INSUFFICIENT_STOCK";
      err.deficits = stockCheck.deficits;
      throw err;
    }

    const foodDeduct = Math.max(0, Number(quantities?.foodPacks) || 0);
    const waterDeduct = Math.max(0, Number(quantities?.drinkingWater) || 0);
    const medDeduct = Math.max(0, Number(quantities?.medicalKits) || 0);
    const boatDeduct = Math.max(0, Number(quantities?.rescueBoats) || 0);

    // 5. Decrement inventory for each allocated resource
    const foodRes = resources.find(
      (r) => r.resourceType === "FOOD" || r.resourceName.toLowerCase().includes("food")
    );
    const waterRes = resources.find(
      (r) => r.resourceType === "WATER" || r.resourceName.toLowerCase().includes("water")
    );
    const medRes = resources.find(
      (r) => r.resourceType === "MEDICAL" || r.resourceName.toLowerCase().includes("medic")
    );
    const boatRes = resources.find(
      (r) => r.resourceType === "BOAT" || r.resourceName.toLowerCase().includes("boat")
    );

    if (foodDeduct > 0 && foodRes) {
      await tx.resource.update({
        where: { id: foodRes.id },
        data: { availableQuantity: { decrement: foodDeduct } },
      });
    }

    if (waterDeduct > 0 && waterRes) {
      await tx.resource.update({
        where: { id: waterRes.id },
        data: { availableQuantity: { decrement: waterDeduct } },
      });
    }

    if (medDeduct > 0 && medRes) {
      await tx.resource.update({
        where: { id: medRes.id },
        data: { availableQuantity: { decrement: medDeduct } },
      });
    }

    if (boatDeduct > 0 && boatRes) {
      await tx.resource.update({
        where: { id: boatRes.id },
        data: { availableQuantity: { decrement: boatDeduct } },
      });
    }

    // 5b. Record ResourceTransaction for each deducted resource within the same transaction
    const deductions = [
      { res: foodRes, qty: foodDeduct, name: "Food packs", type: "FOOD" },
      { res: waterRes, qty: waterDeduct, name: "Water (litres)", type: "WATER" },
      { res: medRes, qty: medDeduct, name: "Medical kits", type: "MEDICAL" },
      { res: boatRes, qty: boatDeduct, name: "Rescue boats", type: "BOAT" },
    ];

    for (const d of deductions) {
      if (d.qty > 0 && d.res) {
        await tx.resourceTransaction.create({
          data: {
            resourceId: d.res.id,
            resourceName: d.res.resourceName || d.name,
            resourceType: d.res.resourceType || d.type,
            transactionType: "ALLOCATION",
            quantityDelta: -d.qty,
            previousBalance: d.res.availableQuantity,
            newBalance: d.res.availableQuantity - d.qty,
            requestId: request.id,
            citizenName: request.citizenName,
            performedBy: reviewedBy || "operator",
            notes: notes || `Relief dispatch for request ${request.id}`,
          },
        });
      }
    }

    // 6. Calculate fulfillment status & shortages against required baseline
    const requirements = calculateResourceRequirements(request);
    const shortages = {
      foodPacks: Math.max(0, requirements.foodPacks - foodDeduct),
      drinkingWater: Math.max(0, requirements.drinkingWater - waterDeduct),
      medicalKits: Math.max(0, requirements.medicalKits - medDeduct),
      rescueBoats: Math.max(0, requirements.rescueBoats - boatDeduct),
    };
    const hasShortage = Object.values(shortages).some((s) => s > 0);
    const totalAllocated = foodDeduct + waterDeduct + medDeduct + boatDeduct;
    const totalRequired =
      requirements.foodPacks +
      requirements.drinkingWater +
      requirements.medicalKits +
      requirements.rescueBoats;

    let fulfillment = "FULL";
    if (totalRequired === 0) fulfillment = "NOT_REQUIRED";
    else if (totalAllocated === 0) fulfillment = "UNFULFILLED";
    else if (hasShortage) fulfillment = "PARTIAL";

    const shortageDetails = JSON.stringify({
      required: requirements,
      allocated: {
        foodPacks: foodDeduct,
        drinkingWater: waterDeduct,
        medicalKits: medDeduct,
        rescueBoats: boatDeduct,
      },
      shortages,
    });

    // 7. Upsert ResourceAllocation record as CONFIRMED & isDeducted = true
    const allocation = await tx.resourceAllocation.upsert({
      where: { requestId },
      create: {
        requestId,
        foodPacks: foodDeduct,
        drinkingWater: waterDeduct,
        medicalKits: medDeduct,
        rescueBoats: boatDeduct,
        status: "CONFIRMED",
        fulfillment,
        hasShortage,
        shortageDetails,
        isDeducted: true,
        deductedAt: new Date(),
        reviewedBy: reviewedBy || "operator",
        notes: notes || null,
      },
      update: {
        foodPacks: foodDeduct,
        drinkingWater: waterDeduct,
        medicalKits: medDeduct,
        rescueBoats: boatDeduct,
        status: "CONFIRMED",
        fulfillment,
        hasShortage,
        shortageDetails,
        isDeducted: true,
        deductedAt: new Date(),
        reviewedBy: reviewedBy || "operator",
        notes: notes || null,
      },
    });

    return allocation;
  });
}
