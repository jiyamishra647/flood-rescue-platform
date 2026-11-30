import { NextResponse } from "next/server";
import { listRequests } from "@/services/requestService";
import { computeClusters, parseParams } from "@/services/clusterService";

// GET /api/clusters?eps=1&minPts=3  (eps in km)
export async function GET(req) {
  const sp = Object.fromEntries(new URL(req.url).searchParams);
  const requests = await listRequests({ activeOnly: true });
  const { clusters, noise, params, computedAt } = computeClusters(requests, parseParams(sp));
  return NextResponse.json({ clusters, noiseRequestIds: noise.map((r) => r.id), params, computedAt });
}
