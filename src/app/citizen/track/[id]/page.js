import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { TYPE_LABEL, timeAgo } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Track Rescue Request — ResQFlow",
  description: "Live emergency status and tracking workflow for your flood rescue request.",
};

// Workflow step mapping based on actual database EmergencyRequest status
// Steps:
// 1. Request Submitted (Done when created)
// 2. Under Operator Review (PENDING -> active/done if VERIFIED, ASSIGNED, IN_PROGRESS, RESOLVED)
// 3. Rescue Assigned (ASSIGNED, IN_PROGRESS, RESOLVED)
// 4. Help In Progress (IN_PROGRESS, RESOLVED)
// 5. Request Completed (RESOLVED)
function getTimelineState(status) {
  // Normalize status
  const s = status || "PENDING";

  if (s === "RESOLVED") {
    return { currentStep: 5, statusLabel: "Request Completed", badgeColor: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40" };
  }
  if (s === "IN_PROGRESS") {
    return { currentStep: 4, statusLabel: "Help In Progress", badgeColor: "bg-amber-500/20 text-amber-300 border-amber-500/40" };
  }
  if (s === "ASSIGNED") {
    return { currentStep: 3, statusLabel: "Rescue Assigned", badgeColor: "bg-sky-500/20 text-sky-300 border-sky-500/40" };
  }
  if (s === "VERIFIED") {
    return { currentStep: 2, statusLabel: "Under Operator Review (Verified)", badgeColor: "bg-teal-500/20 text-teal-300 border-teal-500/40" };
  }
  if (s === "NEEDS_REVIEW") {
    return { currentStep: 2, statusLabel: "Needs Additional Review", badgeColor: "bg-rose-500/20 text-rose-300 border-rose-500/40" };
  }
  // Default PENDING: Step 1 completed, Step 2 in progress
  return { currentStep: 1, statusLabel: "Request Submitted (Pending Review)", badgeColor: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40" };
}

export default async function TrackPage({ params }) {
  const { id } = await params;
  let r = null;

  try {
    r = await prisma.emergencyRequest.findUnique({
      where: { id },
      include: {
        assignments: {
          where: { status: "ACTIVE" },
          include: { team: true },
        },
      },
    });
  } catch (e) {
    console.error("Database lookup error:", e);
  }

  // Graceful fallback if not found in database (e.g. invalid ID or demo fallback ID)
  if (!r) {
    return (
      <main className="min-h-screen bg-[#07130C] text-[#F6F7F2] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl border border-[#1E3A2E] bg-[#14261C] p-8 text-center shadow-xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h1 className="mt-4 text-xl font-bold text-white">Emergency Request Not Found</h1>
          <p className="mt-2 text-xs text-[#C7CBB8] leading-relaxed">
            We could not find an active rescue request for ID: <span className="font-mono text-emerald-400">{id}</span>.
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <Link
              href="/citizen/request"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#E05A3A] to-[#C04526] px-5 py-2.5 text-xs font-bold text-white shadow-md hover:from-[#EA6545] hover:to-[#CE4D2C] transition-all"
            >
              Submit a Rescue Request
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-xl border border-[#3E5A3F]/50 bg-[#1E3A2E]/60 px-5 py-2.5 text-xs font-semibold text-[#C7CBB8] hover:text-white hover:bg-[#1E3A2E] transition-colors"
            >
              Return to ResQFlow Home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const { currentStep, statusLabel, badgeColor } = getTimelineState(r.status);
  const activeTeam = r.assignments?.[0]?.team;

  const timelineSteps = [
    {
      num: 1,
      title: "Request Submitted",
      desc: "Emergency beacon registered in the ResQFlow rescue database.",
      time: r.createdAt ? new Date(r.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "Logged",
    },
    {
      num: 2,
      title: "Under Operator Review",
      desc: "Emergency dispatch coordinators review flood depth and urgency factors.",
      time: currentStep >= 2 ? "In Review" : "Queued",
    },
    {
      num: 3,
      title: "Rescue Assigned",
      desc: activeTeam
        ? `Rescue unit ${activeTeam.teamName} (${activeTeam.teamType}) assigned.`
        : "Matching nearest rescue boat or emergency strike team.",
      time: currentStep >= 3 ? "Assigned" : "Pending",
    },
    {
      num: 4,
      title: "Help In Progress",
      desc: "Rescue team navigating water corridor toward your coordinates.",
      time: currentStep >= 4 ? "En Route" : "Pending",
    },
    {
      num: 5,
      title: "Request Completed",
      desc: "Safe evacuation or essential relief delivery confirmed on site.",
      time: currentStep >= 5 ? "Resolved" : "Final Stage",
    },
  ];

  return (
    <div className="min-h-screen bg-[#07130C] text-[#F6F7F2] selection:bg-[#3E5A3F]/40 selection:text-white pb-20">
      {/* Top Header Bar */}
      <header className="border-b border-[#1E3A2E] bg-[#0F1F17]/90 px-4 py-4 sm:px-8 backdrop-blur-md sticky top-0 z-30">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#1E3A2E] to-[#0F1F17] text-white border border-[#3E5A3F]/50 shadow-md group-hover:border-[#6B7F67] transition-colors">
              <svg className="h-5 w-5 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}>
                <circle cx="12" cy="12" r="7" />
                <circle cx="12" cy="12" r="3" />
                <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-base tracking-tight text-[#F6F7F2] leading-none">
                ResQFlow
              </span>
              <span className="text-[10px] text-[#6B7F67] font-mono tracking-wider mt-0.5">
                Connecting Help. Coordinating Rescue.
              </span>
            </div>
          </Link>

          <Link
            href="/"
            className="flex items-center gap-1.5 text-xs font-semibold text-[#C7CBB8] hover:text-white transition-colors py-1.5 px-3 rounded-lg border border-[#1E3A2E] hover:border-[#3E5A3F] hover:bg-[#14291E]"
          >
            <span>← Return Home</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 pt-8 sm:px-6">
        {/* 1. Request Submitted Confirmation Banner */}
        <div className="rounded-2xl border border-emerald-500/40 bg-gradient-to-r from-[#14261C] to-[#102217] p-5 sm:p-6 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-inner">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400">
                  Confirmation Received
                </span>
                <h1 className="text-xl sm:text-2xl font-extrabold text-white">
                  Emergency Request Active
                </h1>
                <p className="mt-1 text-xs text-[#C7CBB8]">
                  Your distress beacon has been recorded and broadcast to active flood response coordinators.
                </p>
              </div>
            </div>

            {/* Live Visual Status Pill */}
            <div className="flex items-center gap-2 self-start sm:self-center">
              <span className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold font-mono ${badgeColor}`}>
                <span className="h-2 w-2 rounded-full bg-current animate-pulse" />
                <span>{statusLabel}</span>
              </span>
            </div>
          </div>
        </div>

        {/* 7. High-Priority Citizen Action Notice (Keep Phone Available) */}
        <div className="mt-5 rounded-xl border border-amber-500/30 bg-[#1E1B10]/80 p-4 text-xs text-amber-200 flex items-start gap-3 shadow-md">
          <svg className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <div className="leading-relaxed">
            <strong className="block text-amber-300 font-bold text-xs uppercase tracking-wide">
              Please Keep Your Phone Available & Charged
            </strong>
            <span>
              Rescue operators or boat navigators may call your number to confirm current water depth or guide you to a rooftop extraction point. Keep battery use minimal and stay in a safe, elevated location.
            </span>
          </div>
        </div>

        {/* Two-Column Grid: Timeline on Left, Request Details on Right */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12 items-start">
          {/* 4. Vertical Progress Timeline (7 Columns) */}
          <div className="lg:col-span-7 rounded-2xl border border-[#1E3A2E] bg-[#14261C]/90 p-6 sm:p-7 shadow-xl backdrop-blur-sm">
            <div className="flex items-center justify-between border-b border-[#1E3A2E] pb-3.5">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#6B7F67]">
                  Operational Workflow
                </span>
                <h2 className="text-base font-bold text-white">Rescue Progress Timeline</h2>
              </div>
              <span className="font-mono text-xs text-emerald-400">
                Step {Math.min(currentStep, 5)} of 5
              </span>
            </div>

            <div className="mt-6 relative">
              {/* Vertical connector line */}
              <div className="absolute left-4 top-4 bottom-4 w-0.5 bg-[#1E3A2E]" aria-hidden="true" />

              <div className="space-y-6">
                {timelineSteps.map((step) => {
                  const isPast = currentStep > step.num;
                  const isCurrent = currentStep === step.num;
                  const isFuture = currentStep < step.num;

                  return (
                    <div key={step.num} className="relative flex items-start gap-4">
                      {/* Step Indicator Dot */}
                      <div
                        className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all shadow-md ${
                          isPast
                            ? "bg-emerald-500 text-white border-2 border-emerald-400"
                            : isCurrent
                            ? "bg-[#E05A3A] text-white border-2 border-white ring-4 ring-[#E05A3A]/20"
                            : "bg-[#0F1F17] text-[#6B7F67] border-2 border-[#1E3A2E]"
                        }`}
                      >
                        {isPast ? (
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                          </svg>
                        ) : isCurrent ? (
                          <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
                        ) : (
                          step.num
                        )}
                      </div>

                      {/* Step Content */}
                      <div
                        className={`flex-1 rounded-xl border p-3.5 transition-all ${
                          isCurrent
                            ? "border-[#3E5A3F] bg-[#1E3A2E]/80 shadow-md"
                            : isPast
                            ? "border-[#1E3A2E]/80 bg-[#0F1F17]/60"
                            : "border-[#1E3A2E]/40 bg-[#0F1F17]/30 opacity-60"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <h3
                            className={`text-sm font-bold ${
                              isCurrent ? "text-white" : isPast ? "text-[#EBECE3]" : "text-[#8A9685]"
                            }`}
                          >
                            {step.title}
                          </h3>
                          <span
                            className={`text-[10px] font-mono font-semibold rounded px-1.5 py-0.5 ${
                              isCurrent
                                ? "bg-[#E05A3A]/20 text-[#FF8D75] border border-[#E05A3A]/30"
                                : isPast
                                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                : "text-[#6B7F67]"
                            }`}
                          >
                            {step.time}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#C7CBB8] leading-relaxed">
                          {step.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 2 & 5. Actual Request ID & Emergency Details (5 Columns) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl border border-[#1E3A2E] bg-[#14261C]/90 p-6 shadow-xl backdrop-blur-sm">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#6B7F67]">
                Beacon Telemetry
              </span>
              <h2 className="text-base font-bold text-white mt-0.5">Emergency Details</h2>

              <div className="mt-4 space-y-3.5 text-xs">
                {/* Request ID */}
                <div className="rounded-xl border border-[#1E3A2E] bg-[#0F1F17] p-3">
                  <span className="text-[10px] uppercase font-mono font-bold text-[#6B7F67] block">
                    Tracking Request ID
                  </span>
                  <span className="font-mono text-xs font-bold text-emerald-400 break-all select-all mt-0.5 block">
                    {r.id}
                  </span>
                </div>

                {/* Emergency Type */}
                <div className="flex items-center justify-between border-b border-[#1E3A2E] pb-2.5">
                  <span className="text-[#8A9685]">Emergency Type:</span>
                  <span className="font-bold text-white bg-[#1E3A2E] px-2 py-0.5 rounded text-xs border border-[#3E5A3F]/50">
                    {TYPE_LABEL[r.emergencyType] || r.emergencyType}
                  </span>
                </div>

                {/* People Count */}
                <div className="flex items-center justify-between border-b border-[#1E3A2E] pb-2.5">
                  <span className="text-[#8A9685]">People Count:</span>
                  <span className="font-bold text-white">
                    {r.peopleAffected} {r.peopleAffected === 1 ? "Person" : "Persons"}
                  </span>
                </div>

                {/* Actual Coordinates & Location */}
                <div className="border-b border-[#1E3A2E] pb-2.5">
                  <span className="text-[#8A9685] block">Submitted Location Pin:</span>
                  <span className="font-mono text-xs text-emerald-300 font-semibold block mt-1">
                    {Number(r.latitude).toFixed(5)}° N, {Number(r.longitude).toFixed(5)}° E
                  </span>
                </div>

                {/* Immediate Danger Status */}
                <div className="flex items-center justify-between border-b border-[#1E3A2E] pb-2.5">
                  <span className="text-[#8A9685]">Water Level Threat:</span>
                  <span className={`font-semibold ${r.immediateDanger ? "text-[#FF8D75]" : "text-emerald-400"}`}>
                    {r.immediateDanger ? "Immediate Danger / High Water" : "Safe from Current"}
                  </span>
                </div>

                {/* Medical / Special Needs */}
                <div className="flex items-center justify-between border-b border-[#1E3A2E] pb-2.5">
                  <span className="text-[#8A9685]">Medical Aid:</span>
                  <span className="font-semibold text-white">
                    {r.medicalNeeded ? "Medical Attention Needed" : "None Declared"}
                  </span>
                </div>

                {/* Description if present */}
                {r.description && (
                  <div className="pt-1">
                    <span className="text-[#8A9685] block text-[11px]">Submitted Notes:</span>
                    <p className="mt-1 rounded-lg bg-[#0F1F17] p-2.5 text-xs text-[#C7CBB8] leading-relaxed border border-[#1E3A2E]">
                      {r.description}
                    </p>
                  </div>
                )}
              </div>

              {/* 6. Submission and Last-Updated Timestamps */}
              <div className="mt-5 pt-4 border-t border-[#1E3A2E] space-y-1 text-[11px] font-mono text-[#8A9685]">
                <div className="flex items-center justify-between">
                  <span>Submitted:</span>
                  <span className="text-[#C7CBB8]">
                    {r.createdAt ? new Date(r.createdAt).toLocaleString([], { dateStyle: "short", timeStyle: "short" }) : "Recent"} ({timeAgo(r.createdAt)})
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Last Updated:</span>
                  <span className="text-emerald-400">
                    {r.updatedAt ? new Date(r.updatedAt).toLocaleString([], { dateStyle: "short", timeStyle: "short" }) : "Recent"} ({timeAgo(r.updatedAt)})
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Share Link Box */}
            <div className="rounded-2xl border border-[#3E5A3F]/40 bg-[#14261C]/90 p-5 shadow-lg text-xs space-y-2.5">
              <span className="text-xs font-bold text-white block">
                Save or Share This Link
              </span>
              <p className="text-[11px] text-[#C7CBB8] leading-relaxed">
                Bookmark this page on your browser to check ongoing rescue status at any time without having to re-submit.
              </p>
              <div className="rounded-lg bg-[#0F1F17] p-2 text-[11px] font-mono text-[#8A9685] break-all border border-[#1E3A2E] select-all">
                /citizen/track/{r.id}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
