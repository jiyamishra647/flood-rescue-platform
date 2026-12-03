"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { STATUS_LABEL, TYPE_LABEL, timeAgo } from "@/lib/utils";

export default function DispatchTrackerTable({ assignments = [], availableTeams = [] }) {
  const router = useRouter();
  const [reassigningId, setReassigningId] = useState(null);
  const [targetTeamId, setTargetTeamId] = useState("");
  const [overrideReason, setOverrideReason] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  async function updateDispatchStatus(assignmentId, requestStatus) {
    setBusyId(assignmentId);
    setErrorMsg("");
    try {
      const res = await fetch("/api/assignments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assignmentId,
          action: "UPDATE_STATUS",
          requestStatus,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Failed to update dispatch status.");
      router.refresh();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function submitReassign(e, assignmentId) {
    e.preventDefault();
    if (!targetTeamId) {
      setErrorMsg("Select an available team to reassign.");
      return;
    }
    setBusyId(assignmentId);
    setErrorMsg("");
    try {
      const res = await fetch("/api/assignments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assignmentId,
          action: "REASSIGN",
          newTeamId: targetTeamId,
          overrideReason: overrideReason.trim() || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Reassignment failed.");
      setReassigningId(null);
      setTargetTeamId("");
      setOverrideReason("");
      router.refresh();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setBusyId(null);
    }
  }

  function startReassign(a) {
    setErrorMsg("");
    setReassigningId(a.id);
    setTargetTeamId(availableTeams[0]?.id || "");
    setOverrideReason("");
  }

  return (
    <section className="space-y-3 pt-2">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-bold text-[#0F1F17] uppercase tracking-wider flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#1E3A2E]" />
          Active & Recent Dispatches
        </h2>
        <span className="text-[11px] font-mono text-[#6B7F67]">
          {assignments.length} recent dispatches
        </span>
      </div>

      {errorMsg && (
        <div role="alert" className="rounded-lg border border-[#E05A3A]/30 bg-[#FDF0EC] px-3.5 py-2 text-xs text-[#E05A3A] font-medium">
          {errorMsg}
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-[#E5E8DD] bg-white shadow-2xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E5E8DD] bg-[#FAFBF8] text-[11px] font-semibold text-[#6B7F67] uppercase tracking-wider">
            <tr>
              <th className="px-3.5 py-3">Dispatched</th>
              <th className="px-3.5 py-3">Rescue Team</th>
              <th className="px-3.5 py-3">Citizen & Emergency</th>
              <th className="px-3.5 py-3">People</th>
              <th className="px-3.5 py-3">Dispatch Status</th>
              <th className="px-3.5 py-3">Notes</th>
              <th className="px-3.5 py-3">Controls</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F6F7F2]">
            {assignments.map((a) => {
              const isActive = a.status === "ACTIVE";
              const isBusy = busyId === a.id;
              const isReassigning = reassigningId === a.id;

              return (
                <tr key={a.id} className="hover:bg-[#FAFBF8] transition-colors align-top">
                  <td className="px-3.5 py-3 font-mono text-[#6B7F67] whitespace-nowrap">
                    {timeAgo(a.assignedAt)}
                  </td>
                  <td className="px-3.5 py-3 whitespace-nowrap">
                    <div className="font-semibold text-[#0F1F17]">{a.teamName}</div>
                    <div className="text-[11px] text-[#6B7F67] font-mono">
                      {a.teamType} · cap. {a.teamCapacity}
                    </div>
                  </td>
                  <td className="px-3.5 py-3">
                    <div className="font-semibold text-[#0F1F17]">{a.citizenName}</div>
                    <div className="text-[11px] text-[#6B7F67]">
                      {TYPE_LABEL[a.emergencyType] || a.emergencyType}
                    </div>
                  </td>
                  <td className="px-3.5 py-3 font-mono font-bold text-[#0F1F17]">
                    {a.peopleAffected}
                  </td>
                  <td className="px-3.5 py-3 whitespace-nowrap">
                    <div className="flex flex-col items-start gap-1">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold border ${
                          a.status === "COMPLETED"
                            ? "bg-emerald-50 text-emerald-900 border-emerald-300"
                            : a.status === "CANCELLED"
                            ? "bg-[#FDF0EC] text-[#E05A3A] border-[#E05A3A]/30"
                            : "bg-[#EAF1EC] text-[#1E3A2E] border-[#3E5A3F]/20"
                        }`}
                      >
                        {a.status}
                      </span>
                      {isActive && (
                        <span className="text-[10px] font-mono text-[#3D4337]">
                          {STATUS_LABEL[a.requestStatus] || a.requestStatus}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-3.5 py-3 text-[#3D4337] italic max-w-xs">
                    {a.overrideReason || a.notes || <span className="text-[#DCE1D3] not-italic">—</span>}
                  </td>
                  <td className="px-3.5 py-3 whitespace-nowrap">
                    {isActive ? (
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {a.requestStatus === "ASSIGNED" && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => updateDispatchStatus(a.id, "IN_PROGRESS")}
                              className="rounded-md bg-[#3E5A3F] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#1E3A2E] disabled:opacity-50 cursor-pointer"
                            >
                              En Route
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => updateDispatchStatus(a.id, "RESOLVED")}
                            className="rounded-md border border-[#3E5A3F]/30 bg-[#EAF1EC] px-2.5 py-1 text-[11px] font-semibold text-[#1E3A2E] hover:bg-[#DCE7DF] disabled:opacity-50 cursor-pointer"
                          >
                            Complete
                          </button>
                          {availableTeams.length > 0 && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => (isReassigning ? setReassigningId(null) : startReassign(a))}
                              className="rounded-md border border-[#DCE1D3] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#3D4337] hover:bg-[#FAFBF8] disabled:opacity-50 cursor-pointer"
                            >
                              {isReassigning ? "Close" : "Reassign"}
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => updateDispatchStatus(a.id, "CANCELLED")}
                            className="rounded-md border border-[#E05A3A]/30 bg-[#FDF0EC] px-2 py-1 text-[11px] font-semibold text-[#E05A3A] hover:bg-[#FADFD7] disabled:opacity-50 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>

                        {isReassigning && (
                          <form
                            onSubmit={(e) => submitReassign(e, a.id)}
                            className="mt-2 rounded-lg border border-[#DCE1D3] bg-[#FAFBF8] p-2.5 space-y-2"
                          >
                            <select
                              value={targetTeamId}
                              onChange={(e) => setTargetTeamId(e.target.value)}
                              className="w-full rounded border border-[#DCE1D3] bg-white px-2 py-1 text-[11px] text-[#0F1F17]"
                            >
                              {availableTeams.map((t) => (
                                <option key={t.id} value={t.id}>
                                  {t.teamName} ({t.teamType}, cap. {t.capacity})
                                </option>
                              ))}
                            </select>
                            <input
                              type="text"
                              value={overrideReason}
                              onChange={(e) => setOverrideReason(e.target.value)}
                              placeholder="Reason for reassignment (optional)"
                              className="w-full rounded border border-[#DCE1D3] bg-white px-2 py-1 text-[11px] text-[#0F1F17]"
                            />
                            <button
                              type="submit"
                              disabled={isBusy}
                              className="rounded bg-[#0F1F17] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#1E3A2E] cursor-pointer"
                            >
                              {isBusy ? "Reassigning..." : "Confirm Reassign"}
                            </button>
                          </form>
                        )}
                      </div>
                    ) : (
                      <span className="text-[11px] text-[#6B7F67]">Closed</span>
                    )}
                  </td>
                </tr>
              );
            })}
            {!assignments.length && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-[#6B7F67]">
                  No field dispatches have been confirmed yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
