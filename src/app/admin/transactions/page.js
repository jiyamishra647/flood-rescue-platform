import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { STATUS_LABEL, TYPE_LABEL, timeAgo } from "@/lib/utils";

export const dynamic = "force-dynamic";

function buildDateThreshold(dateFilter) {
  if (!dateFilter || dateFilter === "all") return null;
  const now = new Date();
  if (dateFilter === "today") {
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }
  if (dateFilter === "week") {
    return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  }
  if (dateFilter === "month") {
    return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  }
  return null;
}

export default async function HistoryAndReportsPage({ searchParams }) {
  const sp = await searchParams;
  const category = (sp?.category || "ALL").toUpperCase();
  const resourceType = (sp?.resourceType || "ALL").toUpperCase();
  const transactionType = (sp?.transactionType || "ALL").toUpperCase();
  const dateFilter = sp?.date || "all";
  const search = sp?.search?.trim() || "";

  const dateGte = buildDateThreshold(dateFilter);

  // 1. ResourceTransaction filter
  const txWhere = {};
  if (resourceType !== "ALL") txWhere.resourceType = resourceType;
  if (transactionType !== "ALL") txWhere.transactionType = transactionType;
  if (dateGte) txWhere.createdAt = { gte: dateGte };
  if (search) {
    txWhere.OR = [
      { citizenName: { contains: search, mode: "insensitive" } },
      { resourceName: { contains: search, mode: "insensitive" } },
      { notes: { contains: search, mode: "insensitive" } },
      { requestId: { contains: search, mode: "insensitive" } },
      { performedBy: { contains: search, mode: "insensitive" } },
    ];
  }

  // 2. Dispatch (Assignment) filter
  const dispatchWhere = {};
  if (dateGte) dispatchWhere.assignedAt = { gte: dateGte };
  if (search) {
    dispatchWhere.OR = [
      { requestId: { contains: search, mode: "insensitive" } },
      { overrideReason: { contains: search, mode: "insensitive" } },
      { notes: { contains: search, mode: "insensitive" } },
      { team: { teamName: { contains: search, mode: "insensitive" } } },
      { request: { citizenName: { contains: search, mode: "insensitive" } } },
    ];
  }

  // 3. Allocation history filter
  const allocWhere = {};
  if (dateGte) allocWhere.updatedAt = { gte: dateGte };
  if (search) {
    allocWhere.OR = [
      { requestId: { contains: search, mode: "insensitive" } },
      { reviewedBy: { contains: search, mode: "insensitive" } },
      { notes: { contains: search, mode: "insensitive" } },
      { request: { citizenName: { contains: search, mode: "insensitive" } } },
    ];
  }

  // 4. Request history filter
  const reqWhere = {};
  if (dateGte) reqWhere.createdAt = { gte: dateGte };
  if (search) {
    reqWhere.OR = [
      { id: { contains: search, mode: "insensitive" } },
      { citizenName: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
    ];
  }

  const transactions = await prisma.resourceTransaction.findMany({
    where: txWhere,
    orderBy: { createdAt: "desc" },
    take: 200,
    include: {
      request: {
        select: { id: true, citizenName: true, emergencyType: true, status: true, peopleAffected: true },
      },
    },
  });

  const dispatches = await prisma.assignment.findMany({
    where: dispatchWhere,
    orderBy: { assignedAt: "desc" },
    take: 100,
    include: {
      team: { select: { id: true, teamName: true, teamType: true, capacity: true } },
      request: { select: { id: true, citizenName: true, emergencyType: true, status: true, peopleAffected: true } },
    },
  });

  const allocations = await prisma.resourceAllocation.findMany({
    where: allocWhere,
    orderBy: { updatedAt: "desc" },
    take: 100,
    include: {
      request: { select: { id: true, citizenName: true, emergencyType: true, peopleAffected: true } },
    },
  });

  const requests = await prisma.emergencyRequest.findMany({
    where: reqWhere,
    orderBy: { updatedAt: "desc" },
    take: 100,
  });

  const allReqCount = requests.length;
  const resolvedReqCount = requests.filter((r) => r.status === "RESOLVED").length;
  const allDispatchCount = dispatches.length;
  const activeDispatchCount = dispatches.filter((d) => d.status === "ACTIVE").length;
  const confirmedAllocCount = allocations.filter((a) => a.status === "CONFIRMED").length;
  const rejectedAllocCount = allocations.filter((a) => a.status === "REJECTED").length;
  const allTxCount = transactions.length;
  const restockCount = transactions.filter((t) => t.transactionType === "RESTOCK").length;

  const totalDeductedUnits = transactions
    .filter((t) => t.quantityDelta < 0)
    .reduce((sum, t) => sum + Math.abs(t.quantityDelta), 0);

  const showTransactions = category === "ALL" || category === "TRANSACTIONS";
  const showDispatches = category === "ALL" || category === "DISPATCH";
  const showAllocations = category === "ALL" || category === "ALLOCATIONS";
  const showRequests = category === "ALL" || category === "REQUESTS";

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

  function categoryHref(nextCat) {
    const qs = new URLSearchParams();
    if (nextCat !== "ALL") qs.set("category", nextCat);
    if (resourceType !== "ALL") qs.set("resourceType", resourceType);
    if (transactionType !== "ALL") qs.set("transactionType", transactionType);
    if (dateFilter !== "all") qs.set("date", dateFilter);
    if (search) qs.set("search", search);
    const q = qs.toString();
    return q ? `/admin/transactions?${q}` : "/admin/transactions";
  }

  return (
    <div className="space-y-6 transition-opacity duration-300">
      <header className="border-b border-[#E5E8DD] pb-3">
        <h1 className="text-2xl font-bold tracking-tight text-[#0F1F17]">
          History & Reports
        </h1>
        <p className="text-xs text-[#6B7F67] mt-0.5">
          Audit logs for emergency requests, rescue team dispatches, resource allocations, stock deductions, and restocking
        </p>
      </header>

      {/* Summary Report Cards */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        <div className="rounded-xl border border-[#E5E8DD] bg-white p-4 shadow-2xs">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#6B7F67]">
            Requests Logged
          </span>
          <dd className="mt-1.5 text-2xl font-black text-[#0F1F17]">{allReqCount}</dd>
          <dt className="text-xs text-[#3D4337] mt-0.5">{resolvedReqCount} Resolved</dt>
        </div>

        <div className="rounded-xl border border-[#E5E8DD] bg-white p-4 shadow-2xs">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#1E3A2E]">
            Team Dispatches
          </span>
          <dd className="mt-1.5 text-2xl font-black text-[#1E3A2E]">{allDispatchCount}</dd>
          <dt className="text-xs text-[#3D4337] mt-0.5">{activeDispatchCount} Active Missions</dt>
        </div>

        <div className="rounded-xl border border-[#E5E8DD] bg-white p-4 shadow-2xs">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#3E5A3F]">
            Supply Allocations
          </span>
          <dd className="mt-1.5 text-2xl font-black text-[#3E5A3F]">{confirmedAllocCount}</dd>
          <dt className="text-xs text-[#3D4337] mt-0.5">{rejectedAllocCount} Rejected Decisions</dt>
        </div>

        <div className="rounded-xl border border-[#E5E8DD] bg-white p-4 shadow-2xs">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#E05A3A]">
            Inventory Ledger
          </span>
          <dd className="mt-1.5 text-2xl font-black text-[#E05A3A]">{allTxCount}</dd>
          <dt className="text-xs text-[#3D4337] mt-0.5">
            {restockCount} Restocks · {totalDeductedUnits} Deducted
          </dt>
        </div>
      </div>

      {/* Category Switcher Tabs */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        {[
          { key: "ALL", label: "All Activity" },
          { key: "TRANSACTIONS", label: `Resource Transactions (${transactions.length})` },
          { key: "DISPATCH", label: `Dispatch History (${dispatches.length})` },
          { key: "ALLOCATIONS", label: `Allocation Decisions (${allocations.length})` },
          { key: "REQUESTS", label: `Request History (${requests.length})` },
        ].map((tab) => (
          <Link
            key={tab.key}
            href={categoryHref(tab.key)}
            className={`rounded-full px-3.5 py-1.5 font-semibold border transition-colors ${
              category === tab.key
                ? "bg-[#0F1F17] text-white border-[#0F1F17]"
                : "bg-white text-[#3D4337] border-[#DCE1D3] hover:bg-[#FAFBF8]"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {/* Search & Filters Toolbar */}
      <form className="flex flex-wrap items-center gap-3 text-xs bg-white p-3.5 rounded-xl border border-[#E5E8DD] shadow-2xs">
        <input type="hidden" name="category" value={category} />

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

        <label className="flex items-center text-[#3D4337] font-medium">
          Tx Type:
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

        <input
          type="text"
          name="search"
          placeholder="Search citizen, request ID, team, admin..."
          defaultValue={search}
          className="rounded-lg border border-[#DCE1D3] bg-[#FAFBF8] px-3 py-1.5 text-xs text-[#0F1F17] placeholder-[#6B7F67] focus:border-[#3E5A3F] focus:outline-none focus:ring-1 focus:ring-[#3E5A3F] w-56 sm:w-64"
        />

        <button
          type="submit"
          className="rounded-lg bg-[#0F1F17] px-4 py-1.5 font-semibold text-white shadow-2xs transition-all duration-150 hover:bg-[#1E3A2E] cursor-pointer"
        >
          Apply Filters
        </button>

        {(category !== "ALL" || resourceType !== "ALL" || transactionType !== "ALL" || dateFilter !== "all" || search) && (
          <Link
            href="/admin/transactions"
            className="text-xs text-[#6B7F67] hover:text-[#0F1F17] underline underline-offset-2 ml-1"
          >
            Reset
          </Link>
        )}
      </form>

      {/* 1. Resource Transactions, Stock Deductions & Restocking Ledger */}
      {showTransactions && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold text-[#0F1F17] uppercase tracking-wider flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#3E5A3F]" />
              Resource Transactions (Deductions & Restocking)
            </h2>
            <span className="text-[11px] font-mono text-[#6B7F67]">
              {transactions.length} matching records
            </span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#E5E8DD] bg-white shadow-2xs">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E5E8DD] bg-[#FAFBF8] text-[11px] font-semibold text-[#6B7F67] uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Resource</th>
                  <th className="px-4 py-3 text-right">Delta</th>
                  <th className="px-4 py-3">Stock Impact</th>
                  <th className="px-4 py-3">Request ID / Citizen</th>
                  <th className="px-4 py-3">Admin</th>
                  <th className="px-4 py-3">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F6F7F2]">
                {transactions.map((t) => {
                  const isDeduction = t.quantityDelta < 0;
                  const formattedDelta = isDeduction ? `${t.quantityDelta}` : `+${t.quantityDelta}`;

                  return (
                    <tr key={t.id} className="hover:bg-[#FAFBF8] transition-colors align-top text-xs">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="font-semibold text-[#0F1F17]">{timeAgo(t.createdAt)}</div>
                        <div className="text-[10px] font-mono text-[#6B7F67]">
                          {new Date(t.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} ·{" "}
                          {new Date(t.createdAt).toLocaleDateString([], { month: "short", day: "numeric" })}
                        </div>
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap">
                        {t.transactionType === "ALLOCATION" ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF0EC] px-2.5 py-0.5 text-[11px] font-semibold text-[#E05A3A] border border-[#E05A3A]/25">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#E05A3A]" />
                            Allocation
                          </span>
                        ) : t.transactionType === "RESTOCK" ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF1EC] px-2.5 py-0.5 text-[11px] font-semibold text-[#1E3A2E] border border-[#3E5A3F]/25">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                            Restock
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#FAFBF8] px-2.5 py-0.5 text-[11px] font-semibold text-[#3D4337] border border-[#DCE1D3]">
                            Adjustment
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3 font-semibold text-[#0F1F17] whitespace-nowrap">
                        <span className="mr-1.5">{resourceIcon(t.resourceType)}</span>
                        {t.resourceName}
                      </td>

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

                      <td className="px-4 py-3">
                        {t.citizenName || t.requestId ? (
                          <div>
                            <div className="font-semibold text-[#0F1F17]">{t.citizenName || "Citizen"}</div>
                            {t.requestId && (
                              <div className="text-[10px] font-mono text-[#6B7F67] select-all">{t.requestId}</div>
                            )}
                          </div>
                        ) : (
                          <span className="text-[#6B7F67] italic">Warehouse Direct</span>
                        )}
                      </td>

                      <td className="px-4 py-3 font-medium text-[#3D4337] whitespace-nowrap">
                        {t.performedBy}
                      </td>

                      <td className="px-4 py-3 text-[#3D4337] max-w-xs truncate" title={t.notes || ""}>
                        {t.notes || <span className="text-[#DCE1D3]">-</span>}
                      </td>
                    </tr>
                  );
                })}
                {!transactions.length && (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-[#6B7F67]">
                      No resource transaction records matching current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 2. Dispatch History Table */}
      {showDispatches && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold text-[#0F1F17] uppercase tracking-wider flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#1E3A2E]" />
              Team Dispatch History
            </h2>
            <span className="text-[11px] font-mono text-[#6B7F67]">
              {dispatches.length} dispatch events
            </span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#E5E8DD] bg-white shadow-2xs">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E5E8DD] bg-[#FAFBF8] text-[11px] font-semibold text-[#6B7F67] uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Rescue Team</th>
                  <th className="px-4 py-3">Request ID / Citizen</th>
                  <th className="px-4 py-3">Assignment Status</th>
                  <th className="px-4 py-3">Request Status</th>
                  <th className="px-4 py-3">Admin Override / Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F6F7F2]">
                {dispatches.map((d) => (
                  <tr key={d.id} className="hover:bg-[#FAFBF8] transition-colors align-top">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="font-semibold text-[#0F1F17]">{timeAgo(d.assignedAt)}</div>
                      <div className="text-[10px] font-mono text-[#6B7F67]">
                        {new Date(d.assignedAt).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="font-semibold text-[#0F1F17]">{d.team?.teamName}</div>
                      <div className="text-[10px] font-mono text-[#6B7F67]">
                        {d.team?.teamType} · cap. {d.team?.capacity}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#0F1F17]">{d.request?.citizenName}</div>
                      <div className="text-[10px] font-mono text-[#6B7F67] select-all">{d.requestId}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold border ${
                          d.status === "COMPLETED"
                            ? "bg-emerald-50 text-emerald-900 border-emerald-300"
                            : d.status === "CANCELLED"
                            ? "bg-[#FDF0EC] text-[#E05A3A] border-[#E05A3A]/30"
                            : "bg-[#EAF1EC] text-[#1E3A2E] border-[#3E5A3F]/20"
                        }`}
                      >
                        {d.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-[#3D4337]">
                      {STATUS_LABEL[d.request?.status] || d.request?.status}
                    </td>
                    <td className="px-4 py-3 text-[#3D4337] italic max-w-xs">
                      {d.overrideReason || d.notes || <span className="text-[#DCE1D3] not-italic">—</span>}
                    </td>
                  </tr>
                ))}
                {!dispatches.length && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-[#6B7F67]">
                      No dispatch records matching current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 3. Allocation Decisions History */}
      {showAllocations && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold text-[#0F1F17] uppercase tracking-wider flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#C2673B]" />
              Allocation Decisions Report
            </h2>
            <span className="text-[11px] font-mono text-[#6B7F67]">
              {allocations.length} allocation decisions
            </span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#E5E8DD] bg-white shadow-2xs">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E5E8DD] bg-[#FAFBF8] text-[11px] font-semibold text-[#6B7F67] uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3">Updated</th>
                  <th className="px-4 py-3">Request ID / Citizen</th>
                  <th className="px-4 py-3">Allocated Items</th>
                  <th className="px-4 py-3">Decision & Fulfillment</th>
                  <th className="px-4 py-3">Reviewed By</th>
                  <th className="px-4 py-3">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F6F7F2]">
                {allocations.map((a) => (
                  <tr key={a.id} className="hover:bg-[#FAFBF8] transition-colors align-top">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="font-semibold text-[#0F1F17]">{timeAgo(a.updatedAt)}</div>
                      <div className="text-[10px] font-mono text-[#6B7F67]">
                        {new Date(a.updatedAt).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#0F1F17]">
                        {a.request?.citizenName || "Citizen"}
                      </div>
                      <div className="text-[10px] font-mono text-[#6B7F67] select-all">{a.requestId}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap font-mono text-[11px] text-[#3D4337]">
                      💧 {a.drinkingWater}L · 🥫 {a.foodPacks}p · 🩹 {a.medicalKits} · 🚤 {a.rescueBoats}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold border ${
                          a.status === "CONFIRMED"
                            ? "bg-[#EAF1EC] text-[#1E3A2E] border-[#3E5A3F]/30"
                            : "bg-[#FDF0EC] text-[#E05A3A] border-[#E05A3A]/30"
                        }`}
                      >
                        {a.status} ({a.fulfillment})
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-[#3D4337] whitespace-nowrap">
                      {a.reviewedBy || "operator"}
                    </td>
                    <td className="px-4 py-3 text-[#3D4337] italic max-w-xs">
                      {a.notes || <span className="text-[#DCE1D3] not-italic">—</span>}
                    </td>
                  </tr>
                ))}
                {!allocations.length && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-[#6B7F67]">
                      No allocation decision records matching current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 4. Emergency Request Activity Log */}
      {showRequests && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold text-[#0F1F17] uppercase tracking-wider flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#0F1F17]" />
              Emergency Request History
            </h2>
            <span className="text-[11px] font-mono text-[#6B7F67]">
              {requests.length} requests shown
            </span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#E5E8DD] bg-white shadow-2xs">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E5E8DD] bg-[#FAFBF8] text-[11px] font-semibold text-[#6B7F67] uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3">Submitted / Updated</th>
                  <th className="px-4 py-3">Request ID</th>
                  <th className="px-4 py-3">Citizen</th>
                  <th className="px-4 py-3">Emergency</th>
                  <th className="px-4 py-3">People</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F6F7F2]">
                {requests.map((r) => (
                  <tr key={r.id} className="hover:bg-[#FAFBF8] transition-colors align-top">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="font-semibold text-[#0F1F17]">
                        Created {timeAgo(r.createdAt)}
                      </div>
                      <div className="text-[10px] font-mono text-[#6B7F67]">
                        Updated {new Date(r.updatedAt).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-[#3D4337] select-all">
                      {r.id}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#0F1F17]">
                      {r.citizenName}
                    </td>
                    <td className="px-4 py-3 text-[#3D4337]">
                      {TYPE_LABEL[r.emergencyType] || r.emergencyType}
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-[#0F1F17]">
                      {r.peopleAffected}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="inline-block rounded-full bg-[#FAFBF8] border border-[#DCE1D3] px-2.5 py-0.5 text-[10px] font-semibold text-[#1E3A2E]">
                        {STATUS_LABEL[r.status] || r.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {!requests.length && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-[#6B7F67]">
                      No request history records matching current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
