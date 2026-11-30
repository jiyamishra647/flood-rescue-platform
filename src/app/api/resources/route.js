import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  return NextResponse.json(await prisma.resource.findMany({ orderBy: { resourceName: "asc" } }));
}

// Add a new resource line, or restock an existing one by `id` + `addQuantity`.
export async function POST(req) {
  const b = await req.json().catch(() => ({}));
  if (b.id) {
    const add = Number(b.addQuantity);
    if (!Number.isInteger(add) || add < 1) return NextResponse.json({ error: "Invalid quantity." }, { status: 400 });
    const r = await prisma.$transaction(async (tx) => {
      const existing = await tx.resource.findUnique({ where: { id: b.id } });
      const updated = await tx.resource.update({
        where: { id: b.id },
        data: { totalQuantity: { increment: add }, availableQuantity: { increment: add } },
      });
      await tx.resourceTransaction.create({
        data: {
          resourceId: updated.id,
          resourceName: updated.resourceName,
          resourceType: updated.resourceType,
          transactionType: "RESTOCK",
          quantityDelta: add,
          previousBalance: existing ? existing.availableQuantity : null,
          newBalance: updated.availableQuantity,
          performedBy: b.performedBy || "operator",
          notes: b.notes || `Warehouse restocking (+${add} units)`,
        },
      });
      return updated;
    });
    return NextResponse.json(r);
  }
  const total = Number(b.totalQuantity);
  if (!b.resourceName?.trim() || !b.resourceType?.trim() || !Number.isInteger(total) || total < 0)
    return NextResponse.json({ error: "Invalid resource." }, { status: 400 });
  const r = await prisma.resource.create({
    data: { resourceName: b.resourceName.trim(), resourceType: b.resourceType.trim(), totalQuantity: total, availableQuantity: total },
  });
  return NextResponse.json(r, { status: 201 });
}
