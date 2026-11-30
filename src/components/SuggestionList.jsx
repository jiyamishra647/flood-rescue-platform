"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { PRIORITY_STYLE, TYPE_LABEL } from "@/lib/utils";

/** Each row is a suggestion. Nothing is saved until the operator confirms. */
export default function SuggestionList({ rows, teams }) {
  const router = useRouter();
  const [state, setState] = useState({}); // per-row {teamId, reason, error, busy}
  const get = (r) => state[r.requestId] ?? { teamId: r.teamId, reason: "" };
  const set = (r, patch) => setState((s) => ({ ...s, [r.requestId]: { ...get(r), ...patch } }));

  async function confirm(r) {
    const cur = get(r);
    const overridden = cur.teamId !== r.teamId;
    if (overridden && !cur.reason.trim()) return set(r, { error: "Give a reason for choosing a different team." });
    set(r, { busy: true, error: "" });
    const res = await fetch("/api/assignments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        requestId: r.requestId,
        teamId: cur.teamId,
        overrideReason: overridden ? cur.reason : undefined,
      }),
    });
    if (!res.ok) return set(r, { busy: false, error: (await res.json()).error });
    router.refresh();
  }

  if (!rows.length) {
    return (
      <div className="rounded-xl border border-[#E5E8DD] bg-white p-6 text-[#3D4337] shadow-2xs">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EAF1EC] text-[#1E3A2E] shrink-0 font-bold">
            ⚓
          </div>
          <div>
            <h3 className="font-bold text-[#0F1F17] text-sm">No Pending Dispatch Suggestions</h3>
            <p className="text-xs text-[#6B7F67] mt-1 max-w-xl leading-relaxed">
              Dispatch suggestions appear automatically when citizen requests are set to <strong>Verified</strong> and at least one compatible rescue strike team or boat is available.
            </p>
            <div className="mt-3.5 flex items-center gap-3">
              <a
                href="/admin/requests?status=PENDING"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F1F17] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1E3A2E] transition-colors"
              >
                Review Pending Requests →
              </a>
              <a
                href="/admin/map"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE1D3] px-3.5 py-1.5 text-xs font-semibold text-[#3D4337] hover:bg-[#FAFBF8] transition-colors"
              >
                View Tactical Map
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <ul className="grid gap-4">
      {rows.map((r) => {
        const cur = get(r);
        const overridden = cur.teamId !== r.teamId;
        const busy = cur.busy;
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
          <li
            key={r.requestId}
            className="rounded-xl border border-[#E5E8DD] bg-white p-5 shadow-2xs transition-all duration-200 ease-out hover:border-[#DCE1D3] hover:shadow-xs"
          >
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span
                className="rounded-full px-2.5 py-0.5 text-xs font-bold border"
                style={{
                  background: priorityBg,
                  color: priorityColor,
                  borderColor: `${priorityColor}30`,
                }}
              >
                {PRIORITY_STYLE[r.priority].label} · {r.priorityScore}
              </span>
              <span className="font-bold text-[#0F1F17] text-sm">
                {TYPE_LABEL[r.emergencyType]}, {r.peopleAffected} {r.peopleAffected === 1 ? "person" : "people"}
              </span>
              <span className="text-xs text-[#6B7F67]">
                {r.reason}
                {r.partial ? " (partial payload match)" : ""}; ~{r.distanceKm} km straight-line distance
              </span>
            </div>

            <ul className="mt-2.5 text-xs text-[#3D4337]">
              {Object.entries(r.priorityParts)
                .filter(([, v]) => v > 0)
                .map(([k, v]) => (
                  <li key={k} className="inline-block pr-4">
                    <span className="text-[#6B7F67]">▪</span> {k}: <strong className="text-[#0F1F17]">+{Math.round(v)}</strong>
                  </li>
                ))}
            </ul>

            <div className="mt-4 flex flex-wrap items-end gap-3 pt-3.5 border-t border-[#F6F7F2]">
              <label className="text-xs font-medium text-[#3D4337]">
                <span>Select Strike Team:</span>
                <select
                  value={cur.teamId}
                  onChange={(e) => set(r, { teamId: e.target.value })}
                  className="ml-2 rounded-lg border border-[#DCE1D3] bg-[#FAFBF8] px-2.5 py-1.5 text-xs text-[#0F1F17] shadow-2xs focus:border-[#3E5A3F] focus:outline-none focus:ring-1 focus:ring-[#3E5A3F] transition-all"
                >
                  {teams.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.teamName} ({t.teamType}, cap. {t.capacity})
                      {t.id === r.teamId ? " — closest match" : ""}
                    </option>
                  ))}
                </select>
              </label>

              {overridden && (
                <label className="text-xs font-medium text-[#3D4337] flex-1 min-w-[220px]">
                  <span>Override Reason:</span>
                  <input
                    value={cur.reason}
                    onChange={(e) => set(r, { reason: e.target.value })}
                    placeholder="e.g. specialized medical gear, local river knowledge"
                    required
                    className="ml-2 w-full max-w-sm rounded-lg border border-[#DCE1D3] bg-[#FAFBF8] px-2.5 py-1.5 text-xs text-[#0F1F17] shadow-2xs focus:border-[#3E5A3F] focus:outline-none focus:ring-1 focus:ring-[#3E5A3F] transition-all"
                  />
                </label>
              )}

              <button
                type="button"
                onClick={() => confirm(r)}
                disabled={busy}
                title="Authorize and dispatch this rescue team"
                className="rounded-lg bg-[#3E5A3F] px-4 py-1.5 text-xs font-semibold text-white shadow-2xs transition-all duration-150 hover:bg-[#1E3A2E] active:scale-[0.98] disabled:opacity-50"
              >
                {busy ? "Dispatching…" : "Confirm Dispatch"}
              </button>
            </div>

            {cur.error && (
              <p role="alert" className="mt-2 text-xs font-medium text-[#E05A3A]">
                {cur.error}
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
