import { prisma } from "@/lib/prisma";
import { withPriority } from "@/algorithms/priority";
import { withResourceRequirements } from "@/algorithms/resourceRequirements";
import { ACTIVE_STATUSES } from "@/lib/utils";

export async function listRequests({ activeOnly = false } = {}) {
  const rows = await prisma.emergencyRequest.findMany({
    where: activeOnly ? { status: { in: ACTIVE_STATUSES } } : undefined,
    include: { resourceAllocation: true },
    orderBy: { createdAt: "desc" },
  });
  const now = new Date();
  return rows
    .map((r) => withResourceRequirements(withPriority(r, now)))
    .sort((a, b) => b.priorityScore - a.priorityScore);
}
