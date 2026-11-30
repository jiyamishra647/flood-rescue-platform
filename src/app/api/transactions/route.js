import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const resourceType = searchParams.get("resourceType")?.toUpperCase();
    const transactionType = searchParams.get("transactionType")?.toUpperCase();
    const date = searchParams.get("date");
    const requestId = searchParams.get("requestId");
    const search = searchParams.get("search")?.trim();

    const where = {};

    if (resourceType && resourceType !== "ALL") {
      where.resourceType = resourceType;
    }

    if (transactionType && transactionType !== "ALL") {
      where.transactionType = transactionType;
    }

    if (requestId) {
      where.requestId = requestId;
    }

    if (date) {
      const now = new Date();
      if (date === "today") {
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        where.createdAt = { gte: startOfDay };
      } else if (date === "week") {
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        where.createdAt = { gte: sevenDaysAgo };
      } else if (date === "month") {
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        where.createdAt = { gte: thirtyDaysAgo };
      } else if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        const start = new Date(`${date}T00:00:00.000Z`);
        const end = new Date(`${date}T23:59:59.999Z`);
        where.createdAt = { gte: start, lte: end };
      }
    }

    if (search) {
      where.OR = [
        { citizenName: { contains: search, mode: "insensitive" } },
        { resourceName: { contains: search, mode: "insensitive" } },
        { notes: { contains: search, mode: "insensitive" } },
        { requestId: { contains: search, mode: "insensitive" } },
        { performedBy: { contains: search, mode: "insensitive" } },
      ];
    }

    const transactions = await prisma.resourceTransaction.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        request: {
          select: {
            id: true,
            citizenName: true,
            emergencyType: true,
            status: true,
            peopleAffected: true,
          },
        },
        resource: {
          select: {
            id: true,
            resourceName: true,
            resourceType: true,
            availableQuantity: true,
            totalQuantity: true,
          },
        },
      },
    });

    // Summary calculations
    const stats = {
      totalTransactions: transactions.length,
      allocationCount: transactions.filter((t) => t.transactionType === "ALLOCATION").length,
      restockCount: transactions.filter((t) => t.transactionType === "RESTOCK").length,
      totalUnitsDeducted: transactions
        .filter((t) => t.quantityDelta < 0)
        .reduce((sum, t) => sum + Math.abs(t.quantityDelta), 0),
      totalUnitsRestocked: transactions
        .filter((t) => t.quantityDelta > 0)
        .reduce((sum, t) => sum + t.quantityDelta, 0),
    };

    return NextResponse.json({
      transactions,
      stats,
    });
  } catch (err) {
    console.error("Error fetching resource transactions:", err);
    return NextResponse.json({ error: "Failed to load transaction history." }, { status: 500 });
  }
}
