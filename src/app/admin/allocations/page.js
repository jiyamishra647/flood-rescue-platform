import { prisma } from "@/lib/prisma";
import { listRequests } from "@/services/requestService";
import { mapInventory, calculateSupplyAllocation } from "@/algorithms/supplyAllocation";
import ResourceAllocationReview from "@/components/ResourceAllocationReview";
import { TYPE_LABEL, timeAgo } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function Allocations() {
  const [allRequests, resources, allocations] = await Promise.all([
    listRequests(),
    prisma.resource.findMany({ orderBy: { resourceName: "asc" } }),
    prisma.resourceAllocation.findMany({
      orderBy: { updatedAt: "desc" },
      include: { request: true },
    }),
  ]);

  const inventory = mapInventory(resources);
  const verifiedRequests = allRequests.filter((r) => r.status === "VERIFIED");

  // Enrich each verified request with allocation evaluation
  const evaluatedRequests = verifiedRequests.map((r) => {
    const evaluation = calculateSupplyAllocation(r, inventory);
    return {
      ...r,
      allocationEvaluation: evaluation,
    };
  });

  const confirmedCount = allocations.filter((a) => a.status === "CONFIRMED").length;
  const rejectedCount = allocations.filter((a) => a.status === "REJECTED").length;
  const shortageCount = evaluatedRequests.filter((r) => r.allocationEvaluation.hasShortage).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="border-b border-[#E5E8DD] pb-3">
        <h1 className="text-2xl font-bold tracking-tight text-[#0F1F17]">
          Relief Supply Allocation
        </h1>
        <p className="text-xs text-[#6B7F67] mt-0.5">
          Triage, verify inventory headroom, and authorize relief supplies (water, food, medical kits, rescue boats)
        </p>
      </header>

      {/* Overview Stat Badges */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        <div className="rounded-xl border border-[#E5E8DD] bg-white p-4 shadow-2xs">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#6B7F67]">
            Eligible Queue
          </span>
          <dd className="mt-1.5 text-2xl font-black text-[#0F1F17]">
            {verifiedRequests.length}
          </dd>
          <dt className="text-xs text-[#3D4337] mt-0.5">Verified Requests</dt>
        </div>

        <div className="rounded-xl border border-[#E5E8DD] bg-white p-4 shadow-2xs">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#1E3A2E]">
            Authorized
          </span>
          <dd className="mt-1.5 text-2xl font-black text-[#1E3A2E]">
            {confirmedCount}
          </dd>
          <dt className="text-xs text-[#3D4337] mt-0.5">Confirmed Allocations</dt>
        </div>

        <div className="rounded-xl border border-[#E5E8DD] bg-white p-4 shadow-2xs">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#C2673B]">
            Stock Deficits
          </span>
          <dd className="mt-1.5 text-2xl font-black text-[#C2673B]">
            {shortageCount}
          </dd>
          <dt className="text-xs text-[#3D4337] mt-0.5">Requests with Shortages</dt>
        </div>

        <div className="rounded-xl border border-[#E5E8DD] bg-white p-4 shadow-2xs">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#E05A3A]">
            Declined
          </span>
          <dd className="mt-1.5 text-2xl font-black text-[#E05A3A]">
            {rejectedCount}
          </dd>
          <dt className="text-xs text-[#3D4337] mt-0.5">Rejected Allocations</dt>
        </div>
      </div>

      {/* Live Warehouse Inventory Strip */}
      <div className="rounded-xl border border-[#E5E8DD] bg-white p-4 shadow-2xs">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-bold text-[#0F1F17] uppercase tracking-wider flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
            Live Warehouse Inventory Headroom
          </span>
          <span className="text-[11px] text-[#6B7F67] font-mono">
            Auto-deducted atomically upon confirmation
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="rounded-lg bg-[#FAFBF8] border border-[#E5E8DD] p-2.5">
            <div className="text-[#3D4337] font-medium flex items-center gap-1.5">
              <span>💧</span> Drinking Water
            </div>
            <div className="text-base font-bold font-mono text-[#0F1F17] mt-1">
              {inventory.drinkingWater} <span className="text-[11px] font-normal text-[#6B7F67]">Liters</span>
            </div>
          </div>
          <div className="rounded-lg bg-[#FAFBF8] border border-[#E5E8DD] p-2.5">
            <div className="text-[#3D4337] font-medium flex items-center gap-1.5">
              <span>🥫</span> Food Packs
            </div>
            <div className="text-base font-bold font-mono text-[#0F1F17] mt-1">
              {inventory.foodPacks} <span className="text-[11px] font-normal text-[#6B7F67]">packs</span>
            </div>
          </div>
          <div className="rounded-lg bg-[#FAFBF8] border border-[#E5E8DD] p-2.5">
            <div className="text-[#3D4337] font-medium flex items-center gap-1.5">
              <span>🩹</span> Medical Kits
            </div>
            <div className="text-base font-bold font-mono text-[#0F1F17] mt-1">
              {inventory.medicalKits} <span className="text-[11px] font-normal text-[#6B7F67]">kits</span>
            </div>
          </div>
          <div className="rounded-lg bg-[#FAFBF8] border border-[#E5E8DD] p-2.5">
            <div className="text-[#3D4337] font-medium flex items-center gap-1.5">
              <span>🚤</span> Rescue Boats
            </div>
            <div className="text-base font-bold font-mono text-[#0F1F17] mt-1">
              {inventory.rescueBoats} <span className="text-[11px] font-normal text-[#6B7F67]">boats</span>
            </div>
          </div>
        </div>
      </div>

      {/* Review & Triage Section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-[#0F1F17] uppercase tracking-wider flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#3E5A3F]"></span>
            Supply Triage & Authorization
          </h2>
          <span className="text-[11px] font-mono text-[#6B7F67]">
            {verifiedRequests.length} verified requests
          </span>
        </div>

        <ResourceAllocationReview requests={evaluatedRequests} inventory={inventory} />
      </section>

      {/* Confirmed Allocations Table */}
      {allocations.length > 0 && (
        <section className="space-y-3 pt-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold text-[#0F1F17] uppercase tracking-wider flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#1E3A2E]"></span>
              Recent Allocation Decisions & Audit Trail
            </h2>
            <span className="text-[11px] font-mono text-[#6B7F67]">
              {allocations.length} total recorded
            </span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#E5E8DD] bg-white shadow-2xs">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E5E8DD] bg-[#FAFBF8] text-[11px] font-semibold text-[#6B7F67] uppercase tracking-wider">
                <tr>
                  <th className="px-3.5 py-3">Date</th>
                  <th className="px-3.5 py-3">Citizen Request</th>
                  <th className="px-3.5 py-3">Allocated Items</th>
                  <th className="px-3.5 py-3">Decision</th>
                  <th className="px-3.5 py-3">Operator Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F6F7F2]">
                {allocations.map((a) => (
                  <tr key={a.id} className="hover:bg-[#FAFBF8] transition-colors">
                    <td className="px-3.5 py-3 whitespace-nowrap text-[#6B7F67] font-mono">
                      {timeAgo(a.updatedAt)}
                    </td>
                    <td className="px-3.5 py-3">
                      <div className="font-semibold text-[#0F1F17]">
                        {a.request ? a.request.citizenName : "Request"}
                      </div>
                      <div className="text-[11px] text-[#6B7F67]">
                        {a.request ? TYPE_LABEL[a.request.emergencyType] : a.requestId}
                      </div>
                    </td>
                    <td className="px-3.5 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-2 font-mono text-[11px] text-[#3D4337]">
                        <span>💧 {a.drinkingWater}L</span>
                        <span>🥫 {a.foodPacks}p</span>
                        <span>🩹 {a.medicalKits}</span>
                        <span>🚤 {a.rescueBoats}</span>
                      </div>
                    </td>
                    <td className="px-3.5 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold border ${
                          a.status === "CONFIRMED"
                            ? "bg-[#EAF1EC] text-[#1E3A2E] border-[#3E5A3F]/30"
                            : "bg-[#FDF0EC] text-[#E05A3A] border-[#E05A3A]/30"
                        }`}
                      >
                        {a.status}
                      </span>
                    </td>
                    <td className="px-3.5 py-3 text-[#3D4337] italic">
                      {a.notes || <span className="text-[#DCE1D3] not-italic">—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
