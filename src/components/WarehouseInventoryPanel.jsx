"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

function resourceMeta(type, name = "") {
  const upper = (type || "").toUpperCase();
  const lower = name.toLowerCase();
  if (upper === "WATER" || lower.includes("water")) return { icon: "💧", unit: "Liters", demandKey: "drinkingWater" };
  if (upper === "FOOD" || lower.includes("food")) return { icon: "🥫", unit: "packs", demandKey: "foodPacks" };
  if (upper === "MEDICAL" || lower.includes("medic")) return { icon: "🩹", unit: "kits", demandKey: "medicalKits" };
  if (upper === "BOAT" || lower.includes("boat")) return { icon: "🚤", unit: "boats", demandKey: "rescueBoats" };
  return { icon: "📦", unit: "units", demandKey: null };
}

export default function WarehouseInventoryPanel({ resources = [], queueDemand = {} }) {
  const router = useRouter();
  const [qtyMap, setQtyMap] = useState({});
  const [noteMap, setNoteMap] = useState({});
  const [busyId, setBusyId] = useState(null);
  const [feedback, setFeedback] = useState({}); // { [id]: { type: 'ok' | 'err', msg } }

  async function handleRestock(e, r) {
    e.preventDefault();
    const rawQty = qtyMap[r.id];
    const addQuantity = Number(rawQty);
    if (!Number.isInteger(addQuantity) || addQuantity < 1) {
      setFeedback((prev) => ({
        ...prev,
        [r.id]: { type: "err", msg: "Enter a whole quantity of 1 or more." },
      }));
      return;
    }

    setBusyId(r.id);
    setFeedback((prev) => ({ ...prev, [r.id]: null }));

    try {
      const res = await fetch("/api/resources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: r.id,
          addQuantity,
          notes: noteMap[r.id]?.trim() || `Warehouse restock (+${addQuantity} ${r.resourceName})`,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Restock failed.");

      setQtyMap((prev) => ({ ...prev, [r.id]: "" }));
      setNoteMap((prev) => ({ ...prev, [r.id]: "" }));
      setFeedback((prev) => ({
        ...prev,
        [r.id]: { type: "ok", msg: `Added +${addQuantity} to stock (now ${data.availableQuantity}).` },
      }));
      router.refresh();
    } catch (err) {
      setFeedback((prev) => ({
        ...prev,
        [r.id]: { type: "err", msg: err.message },
      }));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="rounded-xl border border-[#E5E8DD] bg-white p-4 sm:p-5 shadow-2xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xs font-bold text-[#0F1F17] uppercase tracking-wider flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Warehouse Inventory Levels & Restocking
          </h2>
          <p className="text-[11px] text-[#6B7F67] mt-0.5">
            Available stock compared against verified queue demand. Confirming allocations deducts stock automatically.
          </p>
        </div>
        <span className="text-[11px] text-[#6B7F67] font-mono">
          {resources.length} tracked supply lines
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs">
        {resources.map((r) => {
          const meta = resourceMeta(r.resourceType, r.resourceName);
          const pct = r.totalQuantity > 0
            ? Math.min(100, Math.round((r.availableQuantity / r.totalQuantity) * 100))
            : 0;
          const demand = meta.demandKey ? queueDemand[meta.demandKey] || 0 : 0;
          const deficit = Math.max(0, demand - r.availableQuantity);
          const barColor =
            r.availableQuantity === 0 || deficit > 0
              ? "bg-[#E05A3A]"
              : pct < 35
              ? "bg-[#C2673B]"
              : "bg-[#3E5A3F]";
          const fb = feedback[r.id];

          return (
            <div
              key={r.id}
              className={`rounded-xl border p-3.5 flex flex-col justify-between gap-3 ${
                deficit > 0
                  ? "border-[#E05A3A]/40 bg-[#FDF0EC]/30"
                  : "border-[#E5E8DD] bg-[#FAFBF8]"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#0F1F17] flex items-center gap-1.5">
                    <span>{meta.icon}</span>
                    <span>{r.resourceName}</span>
                  </span>
                  <span className="font-mono text-[10px] text-[#6B7F67]">{pct}%</span>
                </div>

                <div className="mt-1.5 flex items-baseline justify-between">
                  <div className="text-lg font-black font-mono text-[#0F1F17]">
                    {r.availableQuantity}{" "}
                    <span className="text-[11px] font-normal text-[#6B7F67]">
                      / {r.totalQuantity} {meta.unit}
                    </span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-2 h-1.5 w-full rounded-full bg-[#E5E8DD] overflow-hidden">
                  <div className={`h-full rounded-full transition-all ${barColor}`} style={{ width: `${pct}%` }} />
                </div>

                {/* Shortage vs Queue Demand */}
                <div className="mt-2 text-[11px] font-mono">
                  {deficit > 0 ? (
                    <span className="font-bold text-[#E05A3A]">
                      Shortage: -{deficit} {meta.unit} ({demand} needed)
                    </span>
                  ) : (
                    <span className="text-[#6B7F67]">
                      Queue need: {demand} {meta.unit}
                    </span>
                  )}
                </div>
              </div>

              {/* Restock Form */}
              <form onSubmit={(e) => handleRestock(e, r)} className="pt-2.5 border-t border-[#E5E8DD]/70 space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min="1"
                    placeholder="+ Qty"
                    aria-label={`Restock quantity for ${r.resourceName}`}
                    value={qtyMap[r.id] ?? ""}
                    onChange={(e) => setQtyMap((prev) => ({ ...prev, [r.id]: e.target.value }))}
                    className="w-20 rounded-lg border border-[#DCE1D3] bg-white px-2 py-1 text-xs font-mono text-[#0F1F17] focus:border-[#3E5A3F] focus:outline-none focus:ring-1 focus:ring-[#3E5A3F]"
                  />
                  <button
                    type="submit"
                    disabled={busyId === r.id}
                    className="flex-1 rounded-lg bg-[#0F1F17] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#1E3A2E] disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    {busyId === r.id ? "Adding..." : "Restock"}
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="Restock note (optional)"
                  aria-label={`Restock note for ${r.resourceName}`}
                  value={noteMap[r.id] ?? ""}
                  onChange={(e) => setNoteMap((prev) => ({ ...prev, [r.id]: e.target.value }))}
                  className="w-full rounded-lg border border-[#DCE1D3] bg-white px-2 py-1 text-[11px] text-[#3D4337] focus:border-[#3E5A3F] focus:outline-none focus:ring-1 focus:ring-[#3E5A3F]"
                />
                {fb && (
                  <p
                    role={fb.type === "err" ? "alert" : "status"}
                    className={`text-[10px] font-medium ${
                      fb.type === "err" ? "text-[#E05A3A]" : "text-[#1E3A2E]"
                    }`}
                  >
                    {fb.msg}
                  </p>
                )}
              </form>
            </div>
          );
        })}
      </div>
    </section>
  );
}
