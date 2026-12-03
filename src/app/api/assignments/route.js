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

// Manage an active dispatch: confirm en route, complete, cancel, or reassign atomically.
export async function PATCH(req) {
  const { assignmentId, action, newTeamId, overrideReason, notes, requestStatus } = await req.json().catch(() => ({}));
  if (!assignmentId || !action) {
    return NextResponse.json({ error: "assignmentId and action are required." }, { status: 400 });
  }

  try {
    if (action === "REASSIGN") {
      if (!newTeamId) {
        return NextResponse.json({ error: "newTeamId is required for reassignment." }, { status: 400 });
      }
      const nextAssignment = await prisma.$transaction(async (tx) => {
        const current = await tx.assignment.findUnique({ where: { id: assignmentId } });
        if (!current || current.status !== "ACTIVE") {
          throw new Error("Only active dispatches can be reassigned.");
        }
        if (current.teamId === newTeamId) {
          throw new Error("Please select a different team to reassign.");
        }

        const claimed = await tx.rescueTeam.updateMany({
          where: { id: newTeamId, available: true },
          data: { available: false },
        });
        if (claimed.count !== 1) {
          throw new Error("Selected rescue team is no longer available.");
        }

        await tx.rescueTeam.update({
          where: { id: current.teamId },
          data: { available: true },
        });

        await tx.assignment.update({
          where: { id: current.id },
          data: {
            status: "CANCELLED",
            notes: notes?.slice(0, 500) || "Reassigned to another rescue team",
          },
        });

        return tx.assignment.create({
          data: {
            requestId: current.requestId,
            teamId: newTeamId,
            status: "ACTIVE",
            overrideReason: overrideReason?.slice(0, 500) || null,
            notes: notes?.slice(0, 500) || "Reassigned from previous unit",
          },
        });
      });

      return NextResponse.json(nextAssignment);
    }

    if (action === "UPDATE_STATUS") {
      if (!["IN_PROGRESS", "RESOLVED", "CANCELLED"].includes(requestStatus)) {
        return NextResponse.json({ error: "Invalid dispatch status update." }, { status: 400 });
      }

      const updated = await prisma.$transaction(async (tx) => {
        const current = await tx.assignment.findUnique({ where: { id: assignmentId } });
        if (!current || current.status !== "ACTIVE") {
          throw new Error("Only active dispatches can be updated.");
        }

        if (requestStatus === "IN_PROGRESS") {
          await tx.emergencyRequest.update({
            where: { id: current.requestId },
            data: { status: "IN_PROGRESS" },
          });
          return tx.assignment.findUnique({ where: { id: assignmentId } });
        }

        if (requestStatus === "RESOLVED") {
          await tx.emergencyRequest.update({
            where: { id: current.requestId },
            data: { status: "RESOLVED" },
          });
          await tx.rescueTeam.update({
            where: { id: current.teamId },
            data: { available: true },
          });
          return tx.assignment.update({
            where: { id: assignmentId },
            data: { status: "COMPLETED" },
          });
        }

        // CANCELLED dispatch returns request to VERIFIED and frees the team
        await tx.emergencyRequest.update({
          where: { id: current.requestId },
          data: { status: "VERIFIED" },
        });
        await tx.rescueTeam.update({
          where: { id: current.teamId },
          data: { available: true },
        });
        return tx.assignment.update({
          where: { id: assignmentId },
          data: {
            status: "CANCELLED",
            notes: notes?.slice(0, 500) || "Dispatch cancelled by operator",
          },
        });
      });

      return NextResponse.json(updated);
    }

    return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 409 });
  }
}
