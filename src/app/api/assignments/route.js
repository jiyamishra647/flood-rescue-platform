import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { listRequests } from "@/services/requestService";
import { suggestAssignments } from "@/algorithms/allocation";

// Suggestions only — nothing is saved until an operator confirms via POST.
export async function GET() {
  const [requests, teams] = await Promise.all([listRequests(), prisma.rescueTeam.findMany()]);
  return NextResponse.json(suggestAssignments(requests.filter((r) => r.status === "VERIFIED"), teams));
}

// Operator-confirmed assignment. Atomic: team is claimed only if still free,
// and the request must still be VERIFIED. `overrideReason` is recorded if given.
export async function POST(req) {
  const { requestId, teamId, overrideReason, notes } = await req.json().catch(() => ({}));
  if (!requestId || !teamId) return NextResponse.json({ error: "requestId and teamId are required." }, { status: 400 });
  try {
    const a = await prisma.$transaction(async (tx) => {
      const claimed = await tx.rescueTeam.updateMany({ where: { id: teamId, available: true }, data: { available: false } });
      if (claimed.count !== 1) throw new Error("That team is no longer available.");
      const moved = await tx.emergencyRequest.updateMany({ where: { id: requestId, status: "VERIFIED" }, data: { status: "ASSIGNED" } });
      if (moved.count !== 1) throw new Error("Only verified requests can be assigned.");
      return tx.assignment.create({
        data: { requestId, teamId, overrideReason: overrideReason?.slice(0, 500) || null, notes: notes?.slice(0, 500) || null },
      });
    });
    return NextResponse.json(a, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 409 });
  }
}
