"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import RequestActions from "@/components/RequestActions";
import { parseRequestDescription } from "@/lib/requestDetails";
import { PRIORITY_STYLE, STATUS_LABEL, TYPE_LABEL } from "@/lib/utils";

const PRIORITY_BADGE_COLORS = {
  CRITICAL: { bg: "#FDF0EC", text: "#E05A3A" },
  HIGH: { bg: "#FFF3ED", text: "#C2673B" },
  MEDIUM: { bg: "#FEFCE8", text: "#8A7234" },
  LOW: { bg: "#F1F5F2", text: "#55685B" },
};

const STATUS_BADGE_COLORS = {
  PENDING: "bg-[#FFF3ED] text-[#C2673B] border-[#C2673B]/30",
  VERIFIED: "bg-[#EAF1EC] text-[#1E3A2E] border-[#3E5A3F]/30",
  ASSIGNED: "bg-[#EEF5F7] text-[#1D4E5F] border-[#1D4E5F]/30",
  IN_PROGRESS: "bg-[#FEFCE8] text-[#8A7234] border-[#8A7234]/30",
  RESOLVED: "bg-emerald-50 text-emerald-900 border-emerald-300",
  NEEDS_REVIEW: "bg-[#FDF0EC] text-[#E05A3A] border-[#E05A3A]/30",
};

export default function RequestsTable({ requests }) {
  const [selectedRequest, setSelectedRequest] = useState(null);

  useEffect(() => {
    if (!selectedRequest) return;
    function onKeyDown(e) {
      if (e.key === "Escape") setSelectedRequest(null);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedRequest]);

  const parsedDetails = selectedRequest
    ? parseRequestDescription(selectedRequest.description)
    : { writtenAddress: "", emergencyDescription: "" };

  return (
    <>
      <div className="overflow-x-auto rounded-xl border border-[#E5E8DD] bg-white shadow-2xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E5E8DD] bg-[#FAFBF8] text-[11px] font-semibold text-[#6B7F67] uppercase tracking-wider">
            <tr>
              <th
                className="px-3.5 py-3"
                title="Risk score computed from water depth, medical urgency, and wait time"
              >
                Priority
              </th>
              <th className="px-3.5 py-3">Emergency</th>
              <th className="px-3.5 py-3">Citizen</th>
              <th className="px-3.5 py-3">People</th>
              <th className="px-3.5 py-3">Action</th>
              <th className="px-3.5 py-3">Citizen Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F6F7F2]">
            {requests.map((r) => {
              const colors = PRIORITY_BADGE_COLORS[r.priority] || PRIORITY_BADGE_COLORS.LOW;

              return (
                <tr key={r.id} className="hover:bg-[#FAFBF8] transition-colors align-middle">
                  {/* Priority */}
                  <td className="px-3.5 py-3 whitespace-nowrap">
                    <span
                      className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold border"
                      style={{
                        background: colors.bg,
                        color: colors.text,
                        borderColor: `${colors.text}35`,
                      }}
                      title={`Priority Score: ${r.priorityScore}`}
                    >
                      {PRIORITY_STYLE[r.priority]?.label || r.priority} · {r.priorityScore}
                    </span>
                  </td>

                  {/* Emergency */}
                  <td className="px-3.5 py-3 whitespace-nowrap">
                    <span className="font-semibold text-[#0F1F17]">
                      {TYPE_LABEL[r.emergencyType] || r.emergencyType}
                    </span>
                  </td>

                  {/* Citizen */}
                  <td className="px-3.5 py-3 whitespace-nowrap font-semibold text-[#0F1F17]">
                    {r.citizenName}
                  </td>

                  {/* People */}
                  <td className="px-3.5 py-3 font-mono font-bold text-[#0F1F17]">
                    {r.peopleAffected}
                  </td>

                  {/* Action (Existing Status Action + Allocate Workflow) */}
                  <td className="px-3.5 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <RequestActions id={r.id} status={r.status} />

                      {r.resourceAllocation?.status === "CONFIRMED" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF1EC] px-2.5 py-0.5 text-[10px] font-semibold text-[#1E3A2E] border border-[#3E5A3F]/30 whitespace-nowrap">
                          Allocated ✓
                        </span>
                      ) : r.resourceAllocation?.status === "REJECTED" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF0EC] px-2.5 py-0.5 text-[10px] font-semibold text-[#E05A3A] border border-[#E05A3A]/30 whitespace-nowrap">
                          Rejected
                        </span>
                      ) : r.status === "VERIFIED" ? (
                        <Link
                          href="/admin/allocations"
                          className="inline-flex items-center gap-1 rounded-full bg-[#FFF3ED] hover:bg-[#FFE6DA] px-2.5 py-0.5 text-[10px] font-semibold text-[#C2673B] border border-[#C2673B]/30 transition-colors whitespace-nowrap"
                        >
                          Allocate →
                        </Link>
                      ) : null}
                    </div>
                  </td>

                  {/* Citizen Details */}
                  <td className="px-3.5 py-3 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setSelectedRequest(r)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE1D3] bg-[#FAFBF8] px-3 py-1.5 text-xs font-semibold text-[#1E3A2E] hover:bg-[#EAF1EC] hover:border-[#3E5A3F]/40 transition-colors cursor-pointer shadow-2xs"
                    >
                      <svg
                        className="h-3.5 w-3.5 text-[#3E5A3F]"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                        />
                      </svg>
                      <span>View Details</span>
                    </button>
                  </td>
                </tr>
              );
            })}
            {!requests.length && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[#6B7F67]">
                  No distress requests matching the selected filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Centered Citizen Details Modal */}
      {selectedRequest && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="citizen-details-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1F17]/55 p-4 backdrop-blur-xs"
          onClick={() => setSelectedRequest(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[#DCE1D3] bg-white shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 border-b border-[#E5E8DD] bg-[#FAFBF8] px-6 py-4">
              <div>
                <h2
                  id="citizen-details-modal-title"
                  className="text-base font-bold text-[#0F1F17]"
                >
                  Citizen Details
                </h2>
                <p className="mt-0.5 font-mono text-[11px] text-[#6B7F67]">
                  Request ID: <span className="text-[#0F1F17] font-semibold select-all">{selectedRequest.id}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-[#6B7F67] hover:bg-[#EBECE3] hover:text-[#0F1F17] transition-colors cursor-pointer"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Body */}
            <div className="px-6 py-5 space-y-4 text-xs">
              {/* Priority & Status Row */}
              <div className="flex flex-wrap items-center gap-2 pb-3 border-b border-[#F0F2EB]">
                <span
                  className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold border"
                  style={{
                    background: (PRIORITY_BADGE_COLORS[selectedRequest.priority] || PRIORITY_BADGE_COLORS.LOW).bg,
                    color: (PRIORITY_BADGE_COLORS[selectedRequest.priority] || PRIORITY_BADGE_COLORS.LOW).text,
                    borderColor: `${(PRIORITY_BADGE_COLORS[selectedRequest.priority] || PRIORITY_BADGE_COLORS.LOW).text}35`,
                  }}
                >
                  Priority: {PRIORITY_STYLE[selectedRequest.priority]?.label || selectedRequest.priority} ({selectedRequest.priorityScore})
                </span>
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                    STATUS_BADGE_COLORS[selectedRequest.status] || "bg-[#FAFBF8] text-[#3D4337] border-[#DCE1D3]"
                  }`}
                >
                  Status: {STATUS_LABEL[selectedRequest.status] || selectedRequest.status}
                </span>
              </div>

              {/* Name & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-[#E5E8DD] bg-[#FAFBF8] p-3">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-[#6B7F67]">
                    Citizen Name
                  </div>
                  <div className="mt-1 text-sm font-bold text-[#0F1F17]">
                    {selectedRequest.citizenName}
                  </div>
                </div>

                <div className="rounded-xl border border-[#E5E8DD] bg-[#FAFBF8] p-3">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-[#6B7F67]">
                    Phone Number
                  </div>
                  <div className="mt-1 text-sm font-mono font-bold text-[#1E3A2E]">
                    <a
                      href={`tel:${selectedRequest.contactPhone}`}
                      className="hover:underline"
                    >
                      {selectedRequest.contactPhone}
                    </a>
                  </div>
                </div>
              </div>

              {/* Written Address */}
              <div className="rounded-xl border border-[#E5E8DD] bg-[#FAFBF8] p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#6B7F67]">
                    Written Address
                  </span>
                  <span className="font-mono text-[10px] text-[#6B7F67]">
                    GPS: {selectedRequest.latitude.toFixed(5)}, {selectedRequest.longitude.toFixed(5)}
                  </span>
                </div>
                <div className="mt-1 text-xs font-medium text-[#0F1F17] whitespace-pre-line">
                  {parsedDetails.writtenAddress || "No written address provided."}
                </div>
              </div>

              {/* People Affected & Emergency Type */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[#E5E8DD] bg-[#FAFBF8] p-3">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-[#6B7F67]">
                    People Affected
                  </div>
                  <div className="mt-1 text-sm font-mono font-bold text-[#0F1F17]">
                    {selectedRequest.peopleAffected} {selectedRequest.peopleAffected === 1 ? "person" : "people"}
                  </div>
                </div>

                <div className="rounded-xl border border-[#E5E8DD] bg-[#FAFBF8] p-3">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-[#6B7F67]">
                    Emergency Type
                  </div>
                  <div className="mt-1 text-sm font-bold text-[#0F1F17]">
                    {TYPE_LABEL[selectedRequest.emergencyType] || selectedRequest.emergencyType}
                  </div>
                </div>
              </div>

              {/* Emergency Description */}
              <div className="rounded-xl border border-[#E5E8DD] bg-[#FAFBF8] p-3">
                <div className="text-[10px] font-mono uppercase tracking-wider text-[#6B7F67]">
                  Emergency Description
                </div>
                <div className="mt-1 text-xs text-[#3D4337] leading-relaxed whitespace-pre-line">
                  {parsedDetails.emergencyDescription || "No additional emergency description provided."}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2.5 border-t border-[#E5E8DD] bg-[#FAFBF8] px-6 py-3.5">
              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
                className="rounded-lg border border-[#DCE1D3] bg-white px-4 py-2 text-xs font-semibold text-[#3D4337] hover:bg-[#EBECE3] hover:text-[#0F1F17] transition-colors cursor-pointer"
              >
                Close
              </button>

              <Link
                href={`/admin/map?requestId=${encodeURIComponent(selectedRequest.id)}&lat=${selectedRequest.latitude}&lng=${selectedRequest.longitude}`}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F1F17] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E3A2E] shadow-2xs transition-colors"
              >
                <svg className="h-3.5 w-3.5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                <span>View on Live Map</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
