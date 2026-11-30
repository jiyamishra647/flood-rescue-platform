import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withPriority } from "@/algorithms/priority";
import { withResourceRequirements } from "@/algorithms/resourceRequirements";
import { STATUS_LABEL } from "@/lib/utils";

export async function GET(_req, { params }) {
  const { id } = await params;
  const r = await prisma.emergencyRequest.findUnique({
    where: { id },
    include: { assignments: { include: { team: true } }, resourceAllocation: true },
  });
  if (!r) return NextResponse.json({ error: "Not found." }, { status: 404 });
  return NextResponse.json(withResourceRequirements(withPriority(r)));
}

// Update status. Resolving a request releases its team(s) in the same transaction.
export async function PATCH(req, { params }) {
  const { id } = await params;
  const { status } = await req.json().catch(() => ({}));
  if (!(status in STATUS_LABEL)) return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  try {
    const updated = await prisma.$transaction(async (tx) => {
      const r = await tx.emergencyRequest.update({ where: { id }, data: { status } });
      if (status === "RESOLVED") {
        const active = await tx.assignment.findMany({ where: { requestId: id, status: "ACTIVE" } });
        await tx.assignment.updateMany({ where: { requestId: id, status: "ACTIVE" }, data: { status: "COMPLETED" } });
        await tx.rescueTeam.updateMany({ where: { id: { in: active.map((a) => a.teamId) } }, data: { available: true } });
      }
      return r;
    });
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Request not found." }, { status: 404 });
  }
}
