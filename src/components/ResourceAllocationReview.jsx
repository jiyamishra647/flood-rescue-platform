"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PRIORITY_STYLE, TYPE_LABEL, timeAgo } from "@/lib/utils";

export default function ResourceAllocationReview({ requests = [], inventory = {} }) {
  const router = useRouter();
  const [currentInventory, setCurrentInventory] = useState(inventory);

  useEffect(() => {
    setCurrentInventory(inventory);
  }, [inventory]);
  const [formState, setFormState] = useState({});
  const [loadingMap, setLoadingMap] = useState({});
  const [errorMap, setErrorMap] = useState({});
  const [successMap, setSuccessMap] = useState({});
  const [showRejectNote, setShowRejectNote] = useState({});

  // Initialize or get form values for a request
  function getValues(r) {
    const existing = r.resourceAllocation;
    const evalData = r.allocationEvaluation || {};
    const suggested = evalData.suggested || {};

    if (formState[r.id]) {
      return formState[r.id];
    }

    return {
      foodPacks: existing ? existing.foodPacks : suggested.foodPacks ?? 0,
      drinkingWater: existing ? existing.drinkingWater : suggested.drinkingWater ?? 0,
      medicalKits: existing ? existing.medicalKits : suggested.medicalKits ?? 0,
      rescueBoats: existing ? existing.rescueBoats : suggested.rescueBoats ?? 0,
      notes: existing?.notes || "",
    };
  }

  function updateValue(reqId, field, val) {
    const current = getValues({ id: reqId, allocationEvaluation: {} });
    setFormState((prev) => ({
      ...prev,
      [reqId]: {
        ...current,
        [field]: field === "notes" ? val : Math.max(0, parseInt(val) || 0),
      },
    }));
    setErrorMap((prev) => ({ ...prev, [reqId]: "" }));
  }

  async function handleDecision(r, status) {
    const reqId = r.id;
    const values = getValues(r);

    // Client-side guard against allocating more than available inventory
    if (status === "CONFIRMED") {
      if (values.foodPacks > (currentInventory.foodPacks || 0)) {
        return setErrorMap((prev) => ({
          ...prev,
          [reqId]: `Cannot allocate ${values.foodPacks} food packs. Only ${currentInventory.foodPacks} available in stock.`,
        }));
      }
      if (values.drinkingWater > (currentInventory.drinkingWater || 0)) {
        return setErrorMap((prev) => ({
          ...prev,
          [reqId]: `Cannot allocate ${values.drinkingWater}L water. Only ${currentInventory.drinkingWater}L available in stock.`,
        }));
      }
      if (values.medicalKits > (currentInventory.medicalKits || 0)) {
        return setErrorMap((prev) => ({
          ...prev,
          [reqId]: `Cannot allocate ${values.medicalKits} medical kits. Only ${currentInventory.medicalKits} available in stock.`,
        }));
      }
      if (values.rescueBoats > (currentInventory.rescueBoats || 0)) {
        return setErrorMap((prev) => ({
          ...prev,
          [reqId]: `Cannot allocate ${values.rescueBoats} boats. Only ${currentInventory.rescueBoats} available in stock.`,
        }));
      }
    }

    setLoadingMap((prev) => ({ ...prev, [reqId]: true }));
    setErrorMap((prev) => ({ ...prev, [reqId]: "" }));
    setSuccessMap((prev) => ({ ...prev, [reqId]: "" }));

    try {
      const res = await fetch("/api/allocations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestId: reqId,
          status,
          foodPacks: values.foodPacks,
          drinkingWater: values.drinkingWater,
          medicalKits: values.medicalKits,
          rescueBoats: values.rescueBoats,
          notes: values.notes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit decision.");
      }

      if (data.updatedInventory) {
        setCurrentInventory(data.updatedInventory);
      }

      const deductedItems = [
        values.drinkingWater > 0 && `${values.drinkingWater}L water`,
        values.foodPacks > 0 && `${values.foodPacks} food packs`,
        values.medicalKits > 0 && `${values.medicalKits} med kit(s)`,
        values.rescueBoats > 0 && `${values.rescueBoats} boat(s)`,
      ]
        .filter(Boolean)
        .join(", ");

      setSuccessMap((prev) => ({
        ...prev,
        [reqId]:
          status === "CONFIRMED"
            ? `Allocation confirmed and inventory successfully deducted: ${deductedItems || "no items"}.`
            : "Allocation rejected. Warehouse inventory was not modified.",
      }));
      router.refresh();
    } catch (err) {
      setErrorMap((prev) => ({ ...prev, [reqId]: err.message }));
    } finally {
      setLoadingMap((prev) => ({ ...prev, [reqId]: false }));
    }
  }

  if (!requests.length) {
    return (
      <div className="rounded-xl border border-[#E5E8DD] bg-white p-8 text-center shadow-2xs">
        <p className="font-bold text-[#0F1F17]">No verified emergency requests found.</p>
        <p className="mt-1 text-xs text-[#6B7F67] max-w-md mx-auto">
          Only verified distress requests are eligible for relief supply allocation. Once a request is marked VERIFIED on the Requests page, it will appear here for supply triage.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {requests.map((r) => {
        const reqId = r.id;
        const values = getValues(r);
        const evalData = r.allocationEvaluation || {};
        const required = evalData.required || {};
        const shortages = evalData.shortages || {};
        const hasShortage = evalData.hasShortage;
        const currentAlloc = r.resourceAllocation;
        const isConfirmed = currentAlloc?.status === "CONFIRMED";
        const isRejected = currentAlloc?.status === "REJECTED";
        const isBusy = loadingMap[reqId];

        const priorityBg =
          r.priority === "CRITICAL"
            ? "#FDF0EC"
            : r.priority === "HIGH"
            ? "#FFF3ED"
            : r.priority === "MEDIUM"
            ? "#FEFCE8"
            : "#F1F5F2";
        const priorityColor =
          r.priority === "CRITICAL"
            ? "#E05A3A"
            : r.priority === "HIGH"
            ? "#C2673B"
            : r.priority === "MEDIUM"
            ? "#8A7234"
            : "#55685B";

        return (
          <div
            key={reqId}
            className={`rounded-xl border bg-white p-5 shadow-2xs transition-all duration-200 ${
              isConfirmed
                ? "border-[#3E5A3F]/40 bg-[#EAF1EC]/20"
                : isRejected
                ? "border-[#E05A3A]/40 bg-[#FDF0EC]/20"
                : hasShortage
                ? "border-[#C2673B]/40"
                : "border-[#E5E8DD]"
            }`}
          >
            {/* Top row: Priority, Emergency info & Allocation Status */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F6F7F2] pb-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className="rounded-full px-2.5 py-0.5 text-xs font-bold border"
                  style={{
                    background: priorityBg,
                    color: priorityColor,
                    borderColor: `${priorityColor}30`,
                  }}
                >
                  {PRIORITY_STYLE[r.priority]?.label} · {r.priorityScore}
                </span>

                <span className="font-bold text-[#0F1F17] text-sm">
                  {r.citizenName}
                </span>

                <span className="text-xs text-[#6B7F67]">
                  {TYPE_LABEL[r.emergencyType]} · {r.peopleAffected} {r.peopleAffected === 1 ? "person" : "people"}
                </span>

                <span className="text-[11px] font-mono text-[#6B7F67]">
                  {timeAgo(r.createdAt)}
                </span>
              </div>

              {/* Status Badge */}
              <div>
                {isConfirmed ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF1EC] px-3 py-1 text-xs font-semibold text-[#1E3A2E] border border-[#3E5A3F]/30">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-600"></span>
                    Allocation Confirmed
                  </span>
                ) : isRejected ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF0EC] px-3 py-1 text-xs font-semibold text-[#E05A3A] border border-[#E05A3A]/30">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#E05A3A]"></span>
                    Allocation Rejected
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF3ED] px-3 py-1 text-xs font-semibold text-[#C2673B] border border-[#C2673B]/30">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#C2673B]"></span>
                    Review Pending
                  </span>
                )}
              </div>
            </div>

            {/* Middle Section: Shortage Warning if inventory is insufficient */}
            {hasShortage && !isConfirmed && (
              <div className="mt-3 flex items-start gap-2 rounded-lg bg-[#FFF3ED] p-2.5 text-xs text-[#C2673B] border border-[#C2673B]/30">
                <span className="font-bold">⚠️ Supply Shortage:</span>
                <span>{evalData.summary} Suggested allocation has been capped to current available warehouse stock.</span>
              </div>
            )}

            {/* Resource comparison & allocation inputs */}
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {/* Drinking Water */}
              <div className="rounded-lg border border-[#E5E8DD] bg-[#FAFBF8] p-3">
                <div className="flex items-center justify-between text-xs font-medium text-[#3D4337]">
                  <span className="flex items-center gap-1">💧 Water (L)</span>
                  <span className="text-[10px] text-[#6B7F67] font-mono">Stock: {currentInventory.drinkingWater ?? 0}</span>
                </div>
                <div className="mt-1 flex items-baseline justify-between text-xs text-[#6B7F67]">
                  <span>Req: <strong className="text-[#0F1F17]">{required.drinkingWater ?? 0}</strong></span>
                  {shortages.drinkingWater > 0 && (
                    <span className="text-[#E05A3A] font-bold font-mono text-[11px]">
                      -{shortages.drinkingWater}L
                    </span>
                  )}
                </div>
                <div className="mt-2">
                  <label className="text-[10px] uppercase font-semibold text-[#6B7F67] block mb-1">
                    To Allocate:
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={currentInventory.drinkingWater || 0}
                    value={values.drinkingWater}
                    onChange={(e) => updateValue(reqId, "drinkingWater", e.target.value)}
                    disabled={isConfirmed || isBusy}
                    className="w-full rounded border border-[#DCE1D3] bg-white px-2 py-1 text-xs font-mono font-bold text-[#0F1F17] focus:border-[#3E5A3F] focus:outline-none focus:ring-1 focus:ring-[#3E5A3F] disabled:bg-[#EBECE3] disabled:text-[#6B7F67]"
                  />
                </div>
              </div>

              {/* Food Packs */}
              <div className="rounded-lg border border-[#E5E8DD] bg-[#FAFBF8] p-3">
                <div className="flex items-center justify-between text-xs font-medium text-[#3D4337]">
                  <span className="flex items-center gap-1">🥫 Food Packs</span>
                  <span className="text-[10px] text-[#6B7F67] font-mono">Stock: {currentInventory.foodPacks ?? 0}</span>
                </div>
                <div className="mt-1 flex items-baseline justify-between text-xs text-[#6B7F67]">
                  <span>Req: <strong className="text-[#0F1F17]">{required.foodPacks ?? 0}</strong></span>
                  {shortages.foodPacks > 0 && (
                    <span className="text-[#E05A3A] font-bold font-mono text-[11px]">
                      -{shortages.foodPacks}
                    </span>
                  )}
                </div>
                <div className="mt-2">
                  <label className="text-[10px] uppercase font-semibold text-[#6B7F67] block mb-1">
                    To Allocate:
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={currentInventory.foodPacks || 0}
                    value={values.foodPacks}
                    onChange={(e) => updateValue(reqId, "foodPacks", e.target.value)}
                    disabled={isConfirmed || isBusy}
                    className="w-full rounded border border-[#DCE1D3] bg-white px-2 py-1 text-xs font-mono font-bold text-[#0F1F17] focus:border-[#3E5A3F] focus:outline-none focus:ring-1 focus:ring-[#3E5A3F] disabled:bg-[#EBECE3] disabled:text-[#6B7F67]"
                  />
                </div>
              </div>

              {/* Medical Kits */}
              <div className="rounded-lg border border-[#E5E8DD] bg-[#FAFBF8] p-3">
                <div className="flex items-center justify-between text-xs font-medium text-[#3D4337]">
                  <span className="flex items-center gap-1">🩹 Medical Kits</span>
                  <span className="text-[10px] text-[#6B7F67] font-mono">Stock: {currentInventory.medicalKits ?? 0}</span>
                </div>
                <div className="mt-1 flex items-baseline justify-between text-xs text-[#6B7F67]">
                  <span>Req: <strong className="text-[#0F1F17]">{required.medicalKits ?? 0}</strong></span>
                  {shortages.medicalKits > 0 && (
                    <span className="text-[#E05A3A] font-bold font-mono text-[11px]">
                      -{shortages.medicalKits}
                    </span>
                  )}
                </div>
                <div className="mt-2">
                  <label className="text-[10px] uppercase font-semibold text-[#6B7F67] block mb-1">
                    To Allocate:
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={currentInventory.medicalKits || 0}
                    value={values.medicalKits}
                    onChange={(e) => updateValue(reqId, "medicalKits", e.target.value)}
                    disabled={isConfirmed || isBusy}
                    className="w-full rounded border border-[#DCE1D3] bg-white px-2 py-1 text-xs font-mono font-bold text-[#0F1F17] focus:border-[#3E5A3F] focus:outline-none focus:ring-1 focus:ring-[#3E5A3F] disabled:bg-[#EBECE3] disabled:text-[#6B7F67]"
                  />
                </div>
              </div>

              {/* Rescue Boats */}
              <div className="rounded-lg border border-[#E5E8DD] bg-[#FAFBF8] p-3">
                <div className="flex items-center justify-between text-xs font-medium text-[#3D4337]">
                  <span className="flex items-center gap-1">🚤 Rescue Boats</span>
                  <span className="text-[10px] text-[#6B7F67] font-mono">Stock: {currentInventory.rescueBoats ?? 0}</span>
                </div>
                <div className="mt-1 flex items-baseline justify-between text-xs text-[#6B7F67]">
                  <span>Req: <strong className="text-[#0F1F17]">{required.rescueBoats ?? 0}</strong></span>
                  {shortages.rescueBoats > 0 && (
                    <span className="text-[#E05A3A] font-bold font-mono text-[11px]">
                      -{shortages.rescueBoats}
                    </span>
                  )}
                </div>
                <div className="mt-2">
                  <label className="text-[10px] uppercase font-semibold text-[#6B7F67] block mb-1">
                    To Allocate:
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={currentInventory.rescueBoats || 0}
                    value={values.rescueBoats}
                    onChange={(e) => updateValue(reqId, "rescueBoats", e.target.value)}
                    disabled={isConfirmed || isBusy}
                    className="w-full rounded border border-[#DCE1D3] bg-white px-2 py-1 text-xs font-mono font-bold text-[#0F1F17] focus:border-[#3E5A3F] focus:outline-none focus:ring-1 focus:ring-[#3E5A3F] disabled:bg-[#EBECE3] disabled:text-[#6B7F67]"
                  />
                </div>
              </div>
            </div>

            {/* Error or Success feedback message */}
            {errorMap[reqId] && (
              <div className="mt-3 text-xs text-[#E05A3A] bg-[#FDF0EC] p-2.5 rounded-lg border border-[#E05A3A]/30">
                {errorMap[reqId]}
              </div>
            )}
            {successMap[reqId] && (
              <div className="mt-3 text-xs text-[#1E3A2E] bg-[#EAF1EC] p-2.5 rounded-lg border border-[#3E5A3F]/30">
                {successMap[reqId]}
              </div>
            )}

            {/* Optional operator notes / rejection reason */}
            {showRejectNote[reqId] && (
              <div className="mt-3">
                <label className="text-xs font-medium text-[#3D4337] block mb-1">
                  Reason for Rejection or Operational Notes:
                </label>
                <input
                  type="text"
                  placeholder="e.g. Area unreachable by supply vehicle, supplies dispatched via alternate route..."
                  value={values.notes}
                  onChange={(e) => updateValue(reqId, "notes", e.target.value)}
                  className="w-full rounded-lg border border-[#DCE1D3] bg-white px-3 py-1.5 text-xs text-[#0F1F17] focus:border-[#3E5A3F] focus:outline-none focus:ring-1 focus:ring-[#3E5A3F]"
                />
              </div>
            )}

            {/* Decision Action Buttons */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-3.5 border-t border-[#F6F7F2]">
              <div className="text-xs text-[#6B7F67]">
                {currentAlloc && (
                  <span>
                    Last updated {timeAgo(currentAlloc.updatedAt)} by{" "}
                    <strong>{currentAlloc.reviewedBy || "Operator"}</strong>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {!showRejectNote[reqId] && !isConfirmed && (
                  <button
                    type="button"
                    onClick={() => setShowRejectNote((prev) => ({ ...prev, [reqId]: true }))}
                    className="rounded-lg border border-[#DCE1D3] px-3 py-1.5 text-xs font-medium text-[#3D4337] hover:bg-[#FAFBF8] hover:text-[#0F1F17] transition-colors"
                  >
                    Add Notes / Reject
                  </button>
                )}

                {showRejectNote[reqId] && !isConfirmed && (
                  <button
                    type="button"
                    onClick={() => handleDecision(r, "REJECTED")}
                    disabled={isBusy}
                    className="rounded-lg bg-[#E05A3A] px-3.5 py-1.5 text-xs font-semibold text-white shadow-2xs hover:bg-[#C04526] active:scale-[0.98] transition-all disabled:opacity-50"
                  >
                    {isBusy ? "Rejecting..." : "Confirm Rejection"}
                  </button>
                )}

                {!isConfirmed ? (
                  <button
                    type="button"
                    onClick={() => handleDecision(r, "CONFIRMED")}
                    disabled={isBusy}
                    className="rounded-lg bg-[#3E5A3F] px-4 py-1.5 text-xs font-semibold text-white shadow-2xs hover:bg-[#1E3A2E] active:scale-[0.98] transition-all disabled:opacity-50"
                  >
                    {isBusy ? "Deducting Stock..." : "Confirm Allocation"}
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#EAF1EC] px-3.5 py-1.5 text-xs font-semibold text-[#1E3A2E] border border-[#3E5A3F]/30">
                    <svg className="w-3.5 h-3.5 text-emerald-600" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    Stock Deducted
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
