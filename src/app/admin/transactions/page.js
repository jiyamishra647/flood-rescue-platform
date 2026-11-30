import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { timeAgo, TYPE_LABEL } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function TransactionHistory({ searchParams }) {
  const sp = await searchParams;
  const resourceType = (sp?.resourceType || "ALL").toUpperCase();
  const transactionType = (sp?.transactionType || "ALL").toUpperCase();
  const dateFilter = sp?.date || "all";
  const search = sp?.search?.trim() || "";

  const where = {};

  if (resourceType !== "ALL") {
    where.resourceType = resourceType;
  }

  if (transactionType !== "ALL") {
    where.transactionType = transactionType;
  }

  if (dateFilter !== "all") {
    const now = new Date();
    if (dateFilter === "today") {
      const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      where.createdAt = { gte: startOfDay };
    } else if (dateFilter === "week") {
      const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      where.createdAt = { gte: sevenDaysAgo };
    } else if (dateFilter === "month") {
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      where.createdAt = { gte: thirtyDaysAgo };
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

  const [transactions, allCount, allocationCount, restockCount] = await Promise.all([
    prisma.resourceTransaction.findMany({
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
      },
    }),
    prisma.resourceTransaction.count(),
    prisma.resourceTransaction.count({ where: { transactionType: "ALLOCATION" } }),
    prisma.resourceTransaction.count({ where: { transactionType: "RESTOCK" } }),
  ]);

  const totalDeductedUnits = transactions
    .filter((t) => t.quantityDelta < 0)
    .reduce((sum, t) => sum + Math.abs(t.quantityDelta), 0);

  const resourceIcon = (type) => {
    switch (type) {
      case "WATER":
        return "💧";
      case "FOOD":
        return "🥫";
      case "MEDICAL":
        return "🩹";
      case "BOAT":
        return "🚤";
      default:
        return "📦";
    }
  };

  return (
    <div className="space-y-6 transition-opacity duration-300">
      <header className="border-b border-[#E5E8DD] pb-3">
        <h1 className="text-2xl font-bold tracking-tight text-[#0F1F17]">
          Resource Transaction History
        </h1>
        <p className="text-xs text-[#6B7F67] mt-0.5">
          Immutable audit ledger of confirmed relief supply deductions, warehouse restocks, and inventory calibrations
        </p>
      </header>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        <div className="rounded-xl border border-[#E5E8DD] bg-white p-4 shadow-2xs">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#6B7F67]">
            Total Ledger Entries
          </span>
          <dd className="mt-1.5 text-2xl font-black text-[#0F1F17]">{allCount}</dd>
          <dt className="text-xs text-[#3D4337] mt-0.5">All Transactions</dt>
        </div>

        <div className="rounded-xl border border-[#E5E8DD] bg-white p-4 shadow-2xs">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#E05A3A]">
            Supply Deductions
          </span>
          <dd className="mt-1.5 text-2xl font-black text-[#E05A3A]">{allocationCount}</dd>
          <dt className="text-xs text-[#3D4337] mt-0.5">Allocations Dispatched</dt>
        </div>

        <div className="rounded-xl border border-[#E5E8DD] bg-white p-4 shadow-2xs">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#1E3A2E]">
            Warehouse Restocks
          </span>
          <dd className="mt-1.5 text-2xl font-black text-[#1E3A2E]">{restockCount}</dd>
          <dt className="text-xs text-[#3D4337] mt-0.5">Inbound Shipments</dt>
        </div>

        <div className="rounded-xl border border-[#E5E8DD] bg-white p-4 shadow-2xs">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#3E5A3F]">
            Units Deducted
          </span>
          <dd className="mt-1.5 text-2xl font-black text-[#3E5A3F]">{totalDeductedUnits}</dd>
          <dt className="text-xs text-[#3D4337] mt-0.5">Total Filtered Output</dt>
        </div>
      </div>

      {/* Filter Toolbar */}
      <form className="flex flex-wrap items-center gap-3 text-xs bg-white p-3.5 rounded-xl border border-[#E5E8DD] shadow-2xs">
        {/* Resource Type */}
        <label className="flex items-center text-[#3D4337] font-medium">
          Resource:
          <select
            name="resourceType"
            defaultValue={resourceType}
            className="ml-2 rounded-lg border border-[#DCE1D3] bg-[#FAFBF8] px-2.5 py-1.5 text-xs text-[#0F1F17] focus:border-[#3E5A3F] focus:outline-none focus:ring-1 focus:ring-[#3E5A3F]"
          >
            <option value="ALL">All Resources</option>
            <option value="WATER">💧 Water</option>
            <option value="FOOD">🥫 Food Packs</option>
            <option value="MEDICAL">🩹 Medical Kits</option>
            <option value="BOAT">🚤 Rescue Boats</option>
          </select>
        </label>

        {/* Transaction Type */}
        <label className="flex items-center text-[#3D4337] font-medium">
          Type:
          <select
            name="transactionType"
            defaultValue={transactionType}
            className="ml-2 rounded-lg border border-[#DCE1D3] bg-[#FAFBF8] px-2.5 py-1.5 text-xs text-[#0F1F17] focus:border-[#3E5A3F] focus:outline-none focus:ring-1 focus:ring-[#3E5A3F]"
          >
            <option value="ALL">All Types</option>
            <option value="ALLOCATION">Allocation (Deduction)</option>
            <option value="RESTOCK">Restock (Inbound)</option>
            <option value="ADJUSTMENT">Adjustment</option>
          </select>
        </label>

        {/* Date Filter */}
        <label className="flex items-center text-[#3D4337] font-medium">
          Period:
          <select
            name="date"
            defaultValue={dateFilter}
            className="ml-2 rounded-lg border border-[#DCE1D3] bg-[#FAFBF8] px-2.5 py-1.5 text-xs text-[#0F1F17] focus:border-[#3E5A3F] focus:outline-none focus:ring-1 focus:ring-[#3E5A3F]"
          >
            <option value="all">All Time</option>
            <option value="today">Today</option>
            <option value="week">Past 7 Days</option>
            <option value="month">Past 30 Days</option>
          </select>
        </label>

        {/* Search */}
        <div className="flex items-center">
          <input
            type="text"
            name="search"
            placeholder="Search citizen, request, notes..."
            defaultValue={search}
            className="rounded-lg border border-[#DCE1D3] bg-[#FAFBF8] px-3 py-1.5 text-xs text-[#0F1F17] placeholder-[#6B7F67] focus:border-[#3E5A3F] focus:outline-none focus:ring-1 focus:ring-[#3E5A3F] w-48 sm:w-60"
          />
        </div>

        <button
          type="submit"
          className="rounded-lg bg-[#0F1F17] px-4 py-1.5 font-semibold text-white shadow-2xs transition-all duration-150 hover:bg-[#1E3A2E] active:scale-[0.98]"
        >
          Apply Filters
        </button>

        {(resourceType !== "ALL" || transactionType !== "ALL" || dateFilter !== "all" || search) && (
          <Link
            href="/admin/transactions"
            className="text-xs text-[#6B7F67] hover:text-[#0F1F17] underline underline-offset-2 ml-1"
          >
            Reset
          </Link>
        )}

        <span className="text-[#6B7F67] ml-auto font-mono text-[11px]">
          {transactions.length} record{transactions.length === 1 ? "" : "s"} found
        </span>
      </form>

      {/* Transaction Records Table */}
      <div className="overflow-x-auto rounded-xl border border-[#E5E8DD] bg-white shadow-2xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E5E8DD] bg-[#FAFBF8] text-[11px] font-semibold text-[#6B7F67] uppercase tracking-wider">
            <tr>
              <th className="px-4 py-3">Timestamp</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Resource</th>
              <th className="px-4 py-3 text-right">Quantity Delta</th>
              <th className="px-4 py-3">Stock Impact</th>
              <th className="px-4 py-3">Citizen / Request</th>
              <th className="px-4 py-3">Operator</th>
              <th className="px-4 py-3">Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F6F7F2]">
            {transactions.map((t) => {
              const isDeduction = t.quantityDelta < 0;
              const formattedDelta = isDeduction
                ? `${t.quantityDelta}`
                : `+${t.quantityDelta}`;

              return (
                <tr key={t.id} className="hover:bg-[#FAFBF8] transition-colors align-top text-xs">
                  {/* Timestamp */}
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="font-semibold text-[#0F1F17]">{timeAgo(t.createdAt)}</div>
                    <div className="text-[10px] font-mono text-[#6B7F67]">
                      {new Date(t.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} ·{" "}
                      {new Date(t.createdAt).toLocaleDateString([], { month: "short", day: "numeric" })}
                    </div>
                  </td>

                  {/* Transaction Type */}
                  <td className="px-4 py-3 whitespace-nowrap">
                    {t.transactionType === "ALLOCATION" ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF0EC] px-2.5 py-0.5 text-[11px] font-semibold text-[#E05A3A] border border-[#E05A3A]/25">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#E05A3A]"></span>
                        Allocation
                      </span>
                    ) : t.transactionType === "RESTOCK" ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF1EC] px-2.5 py-0.5 text-[11px] font-semibold text-[#1E3A2E] border border-[#3E5A3F]/25">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-600"></span>
                        Restock
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FAFBF8] px-2.5 py-0.5 text-[11px] font-semibold text-[#3D4337] border border-[#DCE1D3]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#6B7F67]"></span>
                        Adjustment
                      </span>
                    )}
                  </td>

                  {/* Resource */}
                  <td className="px-4 py-3 font-semibold text-[#0F1F17] whitespace-nowrap">
                    <span className="mr-1.5">{resourceIcon(t.resourceType)}</span>
                    {t.resourceName}
                  </td>

                  {/* Quantity Change */}
                  <td className="px-4 py-3 text-right whitespace-nowrap font-mono font-bold">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded text-xs border ${
                        isDeduction
                          ? "bg-[#FDF0EC] text-[#E05A3A] border-[#E05A3A]/30 font-black"
                          : "bg-[#EAF1EC] text-[#1E3A2E] border-[#3E5A3F]/30 font-black"
                      }`}
                    >
                      {formattedDelta}
                    </span>
                  </td>

                  {/* Stock Impact */}
                  <td className="px-4 py-3 whitespace-nowrap font-mono text-[#3D4337]">
                    {t.previousBalance !== null && t.newBalance !== null ? (
                      <span>
                        <span className="text-[#6B7F67]">{t.previousBalance}</span>
                        <span className="mx-1.5 text-[#DCE1D3]">→</span>
                        <strong className="text-[#0F1F17]">{t.newBalance}</strong>
                      </span>
                    ) : (
                      <span className="text-[#DCE1D3]">-</span>
                    )}
                  </td>

                  {/* Citizen / Request */}
                  <td className="px-4 py-3">
                    {t.citizenName || t.requestId ? (
                      <div>
                        <div className="font-semibold text-[#0F1F17]">
                          {t.citizenName || "Citizen"}
                        </div>
                        {t.request && (
                          <div className="text-[11px] text-[#6B7F67]">
                            {TYPE_LABEL[t.request.emergencyType]} · {t.request.peopleAffected} pers.
                          </div>
                        )}
                        {t.requestId && (
                          <div className="text-[10px] font-mono text-[#6B7F67]">
                            ID: {t.requestId.slice(0, 10)}...
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className="text-[#6B7F67] italic">Warehouse / Direct</span>
                    )}
                  </td>

                  {/* Operator */}
                  <td className="px-4 py-3 font-medium text-[#3D4337] whitespace-nowrap">
                    {t.performedBy}
                  </td>

                  {/* Notes */}
                  <td className="px-4 py-3 text-[#3D4337] max-w-xs truncate" title={t.notes || ""}>
                    {t.notes || <span className="text-[#DCE1D3]">-</span>}
                  </td>
                </tr>
              );
            })}

            {!transactions.length && (
              <tr>
                <td colSpan={8} className="px-4 py-12 text-center text-[#6B7F67]">
                  <p className="font-bold text-[#0F1F17]">No transaction records found.</p>
                  <p className="text-xs text-[#6B7F67] mt-1">
                    Confirmed resource allocations and warehouse restocking events will appear here in chronological order.
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
