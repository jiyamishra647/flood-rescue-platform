"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { STATUS_LABEL } from "@/lib/utils";

export default function RequestActions({ id, status }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function change(next) {
    if (next === status) return;
    setBusy(true);
    setError("");
    setSuccess(false);
    try {
      const res = await fetch(`/api/requests/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.error || "Update failed.");
        setBusy(false);
        return;
      }
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2500);
      router.refresh();
    } catch {
      setError("Network error updating status.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative">
      <div className="flex items-center gap-1.5">
        <select
          aria-label="Change request status"
          title="Select new status (e.g. Verified to allow dispatch)"
          value={status}
          disabled={busy}
          onChange={(e) => change(e.target.value)}
          className={`rounded-lg border px-2.5 py-1 text-xs shadow-2xs focus:border-[#3E5A3F] focus:outline-none focus:ring-1 focus:ring-[#3E5A3F] transition-all hover:border-[#6B7F67] disabled:opacity-50 cursor-pointer ${
            status === "VERIFIED"
              ? "border-[#3E5A3F]/40 bg-[#EAF1EC] font-semibold text-[#1E3A2E]"
              : status === "PENDING"
              ? "border-[#C2673B]/40 bg-[#FFF3ED] text-[#C2673B]"
              : status === "RESOLVED"
              ? "border-emerald-300 bg-emerald-50 text-emerald-900"
              : "border-[#DCE1D3] bg-[#FAFBF8] text-[#0F1F17]"
          }`}
        >
          {Object.entries(STATUS_LABEL).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        {busy && (
          <span className="text-[10px] text-[#6B7F67] font-mono animate-pulse">
            Saving...
          </span>
        )}
        {success && (
          <span className="text-[10px] font-semibold text-[#1E3A2E] animate-fade-in">
            Saved ✓
          </span>
        )}
      </div>
      {error && <p role="alert" className="mt-1 text-[11px] text-[#E05A3A] font-medium">{error}</p>}
    </div>
  );
}
