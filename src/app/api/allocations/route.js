import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  calculateSupplyAllocation,
  validateAllocationInput,
  mapInventory,
} from "@/algorithms/supplyAllocation";
import { withPriority } from "@/algorithms/priority";
import { withResourceRequirements } from "@/algorithms/resourceRequirements";
import { confirmAllocationAndDeductInventory } from "@/services/inventoryService";

// GET: list allocations or calculate suggestions for verified requests
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const requestId = searchParams.get("requestId");

    const [resources, requests, allocations] = await Promise.all([
      prisma.resource.findMany({ orderBy: { resourceName: "asc" } }),
      requestId
        ? prisma.emergencyRequest.findMany({
            where: { id: requestId },
            include: { resourceAllocation: true },
          })
        : prisma.emergencyRequest.findMany({
            where: { status: "VERIFIED" },
            include: { resourceAllocation: true },
            orderBy: { createdAt: "desc" },
          }),
      prisma.resourceAllocation.findMany({
        orderBy: { createdAt: "desc" },
        include: { request: true },
      }),
    ]);

    const inventory = mapInventory(resources);
    const enriched = requests.map((r) => {
      const withReq = withResourceRequirements(withPriority(r));
      const evaluation = calculateSupplyAllocation(withReq, inventory);
      return {
        ...withReq,
        allocationEvaluation: evaluation,
      };
    });

    return NextResponse.json({
      inventory,
      requests: enriched,
      allocations,
      resources,
    });
  } catch (err) {
    console.error("Error fetching allocations:", err);
    return NextResponse.json({ error: "Failed to load allocation data." }, { status: 500 });
  }
}

// POST: Review and Confirm (with automatic transactional stock deduction) or Reject resource allocation
export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const {
      requestId,
      status,
      foodPacks,
      drinkingWater,
      medicalKits,
      rescueBoats,
      notes,
      reviewedBy,
    } = body;

    if (!requestId) {
      return NextResponse.json({ error: "Emergency Request ID is required." }, { status: 400 });
    }

    if (!["CONFIRMED", "REJECTED"].includes(status)) {
      return NextResponse.json(
        { error: "Invalid status. Must be CONFIRMED or REJECTED." },
        { status: 400 }
      );
    }

    // 1. Fetch request
    const request = await prisma.emergencyRequest.findUnique({
      where: { id: requestId },
      include: { resourceAllocation: true },
    });

    if (!request) {
      return NextResponse.json({ error: "Emergency request not found." }, { status: 404 });
    }

    // 2. Strict verification check: only verified requests can receive resource allocations
    if (request.status !== "VERIFIED") {
      return NextResponse.json(
        {
          error: `Cannot allocate resources for request with status "${request.status}". Only VERIFIED requests are eligible for resource allocation.`,
        },
        { status: 400 }
      );
    }

    // 3. Handle CONFIRMED: Execute atomic database transaction deducting stock
    if (status === "CONFIRMED") {
      // Calculate suggested baseline if values are omitted
      const currentResources = await prisma.resource.findMany();
      const currentInventory = mapInventory(currentResources);
      const enriched = withResourceRequirements(request);
      const evaluation = calculateSupplyAllocation(enriched, currentInventory);

      const quantities = {
        foodPacks: foodPacks !== undefined ? foodPacks : evaluation.suggested.foodPacks,
        drinkingWater:
          drinkingWater !== undefined ? drinkingWater : evaluation.suggested.drinkingWater,
        medicalKits:
          medicalKits !== undefined ? medicalKits : evaluation.suggested.medicalKits,
        rescueBoats:
          rescueBoats !== undefined ? rescueBoats : evaluation.suggested.rescueBoats,
      };

      try {
        const allocation = await confirmAllocationAndDeductInventory({
          requestId,
          quantities,
          reviewedBy: reviewedBy || "operator",
          notes: notes || null,
        });

        const updatedResources = await prisma.resource.findMany({
          orderBy: { resourceName: "asc" },
        });

        return NextResponse.json({
          success: true,
          message: "Resource allocation confirmed and inventory successfully deducted.",
          allocation,
          updatedInventory: mapInventory(updatedResources),
          resources: updatedResources,
        });
      } catch (txErr) {
        if (txErr.code === "DUPLICATE_DEDUCTION") {
          return NextResponse.json(
            { error: txErr.message },
            { status: 409 } // Conflict
          );
        }
        if (txErr.code === "INSUFFICIENT_STOCK") {
          return NextResponse.json(
            { error: txErr.message, deficits: txErr.deficits },
            { status: 400 }
          );
        }
        throw txErr;
      }
    }

    // 4. Handle REJECTED: Do NOT deduct any inventory
    if (request.resourceAllocation?.isDeducted) {
      return NextResponse.json(
        {
          error:
            "This allocation was already confirmed and deducted from inventory. Cannot reject an already-deducted allocation.",
        },
        { status: 409 }
      );
    }

    const requirements = calculateResourceRequirements(request);
    const shortageDetails = JSON.stringify({
      reason: notes || "Allocation rejected by operator.",
      required: requirements,
    });

    const allocation = await prisma.resourceAllocation.upsert({
      where: { requestId },
      create: {
        requestId,
        foodPacks: 0,
        drinkingWater: 0,
        medicalKits: 0,
        rescueBoats: 0,
        status: "REJECTED",
        fulfillment: "UNFULFILLED",
        hasShortage: false,
        shortageDetails,
        isDeducted: false,
        reviewedBy: reviewedBy || "operator",
        notes: notes || null,
      },
      update: {
        foodPacks: 0,
        drinkingWater: 0,
        medicalKits: 0,
        rescueBoats: 0,
        status: "REJECTED",
        fulfillment: "UNFULFILLED",
        hasShortage: false,
        shortageDetails,
        isDeducted: false,
        reviewedBy: reviewedBy || "operator",
        notes: notes || null,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Resource allocation rejected successfully. Inventory was not modified.",
      allocation,
    });
  } catch (err) {
    console.error("Error creating/updating allocation:", err);
    return NextResponse.json(
      { error: err.message || "Failed to process resource allocation." },
      { status: 500 }
    );
  }
}
