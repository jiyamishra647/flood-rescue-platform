"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { LocationPicker } from "./MapLoader";

const EMERGENCY_TYPES = [
  {
    id: "TRAPPED",
    title: "Trapped",
    description: "Stuck on roof, upper floor, or surrounded by deep water",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    ),
  },
  {
    id: "MEDICAL",
    title: "Medical Help",
    description: "Urgent medical crisis, serious injury, oxygen, or medication",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    id: "EVACUATION",
    title: "Evacuation",
    description: "Need rescue boat or amphibious transport to reach safe shelter",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <circle cx="12" cy="12" r="9" strokeWidth={2} />
        <circle cx="12" cy="12" r="3" strokeWidth={2} />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v3m0 12v3M3 12h3m12 0h3" />
      </svg>
    ),
  },
  {
    id: "FOOD_WATER",
    title: "Food & Water",
    description: "Stranded without potable drinking water or emergency food rations",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
      </svg>
    ),
  },
  {
    id: "OTHER",
    title: "Other Need",
    description: "Specialized flood crisis, animal rescue, or communication outage",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
];

export default function RequestForm() {
  const router = useRouter();

  // Multi-step management: 1 = Personal Details, 2 = Location, 3 = Emergency Details
  const [currentStep, setCurrentStep] = useState(1);
  const [direction, setDirection] = useState(1); // 1 = forward, -1 = backward

  // Step 1: Personal Details
  const [citizenName, setCitizenName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [address, setAddress] = useState("");

  // Step 2: Location
  const [loc, setLoc] = useState(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsMsg, setGpsMsg] = useState("");

  // Step 3: Emergency Situation Details
  const [selectedType, setSelectedType] = useState("");
  const [peopleCount, setPeopleCount] = useState(1);
  const [immediateDanger, setImmediateDanger] = useState(false);
  const [medicalNeeded, setMedicalNeeded] = useState(false);
  const [specialNeeds, setSpecialNeeds] = useState(false);
  const [description, setDescription] = useState("");

  // Feedback states
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);

  // GPS Geolocation trigger
  function useGps() {
    if (!navigator.geolocation) {
      return setGpsMsg("Geolocation is not supported by your browser. Please tap your location directly on the map.");
    }

    setGpsLoading(true);
    setGpsMsg("Acquiring GPS satellite fix...");

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsLoading(false);
        const nextLoc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setLoc(nextLoc);
        setGpsMsg("GPS coordinate locked successfully. Tap the map if you need to refine the pin.");
        setError("");
      },
      (err) => {
        setGpsLoading(false);
        if (err.code === 1) {
          setGpsMsg("Location permission was denied. Tap anywhere on the map to set your pin.");
        } else {
          setGpsMsg("Unable to determine GPS location. Tap directly on the map to set your pin.");
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  }

  // Navigation handlers with per-step validation
  function goToStep(targetStep) {
    setError("");

    // Validate Step 1 before proceeding to Step 2 or 3
    if (currentStep === 1 && targetStep > 1) {
      if (!citizenName.trim() || citizenName.trim().length < 2) {
        setError("Please enter your full name (minimum 2 characters).");
        return;
      }
      const cleanPhone = contactPhone.trim();
      if (!cleanPhone || cleanPhone.length < 6 || !/^[0-9+()\-\s]{6,30}$/.test(cleanPhone)) {
        setError("Please enter a valid phone number (at least 6 digits) so rescue coordinators can call you.");
        return;
      }
      if (!address.trim() || address.trim().length < 3) {
        setError("Please provide your complete address or nearest landmark.");
        return;
      }
    }

    // Validate Step 2 before proceeding to Step 3
    if (currentStep === 2 && targetStep > 2) {
      if (!loc) {
        setError("Please pin your location on the map or click 'Use My Current Location'.");
        return;
      }
    }

    setDirection(targetStep > currentStep ? 1 : -1);
    setCurrentStep(targetStep);
    window.scrollTo({ top: 120, behavior: "smooth" });
  }

  // Final Form Submission
  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    // Final integrity checks
    if (!citizenName.trim() || citizenName.trim().length < 2) {
      setError("Please enter your full name.");
      goToStep(1);
      return;
    }

    if (!contactPhone.trim() || contactPhone.trim().length < 6) {
      setError("Please enter a valid phone number.");
      goToStep(1);
      return;
    }

    if (!address.trim()) {
      setError("Please provide your address or landmark.");
      goToStep(1);
      return;
    }

    if (!loc) {
      setError("Please pin your location on the map.");
      goToStep(2);
      return;
    }

    if (!selectedType) {
      setError("Please select the primary emergency assistance type you need.");
      return;
    }

    setBusy(true);

    try {
      // Combine address and optional additional details into the description field
      const combinedDescription = [
        address.trim() ? `Address: ${address.trim()}` : "",
        description.trim() ? `Details: ${description.trim()}` : "",
      ]
        .filter(Boolean)
        .join("\n\n");

      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          citizenName: citizenName.trim(),
          contactPhone: contactPhone.trim(),
          emergencyType: selectedType,
          peopleAffected: Number(peopleCount),
          immediateDanger,
          medicalNeeded,
          specialNeeds,
          description: combinedDescription.slice(0, 1000),
          latitude: loc.lat,
          longitude: loc.lng,
        }),
      });

      setBusy(false);

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.error || "Could not submit rescue request. Please try again.");
        return;
      }

      const body = await res.json();
      setSuccess(true);

      // Smoothly navigate to citizen tracking screen
      setTimeout(() => {
        router.push(`/citizen/track/${body.id}`);
      }, 700);
    } catch {
      setBusy(false);
      setError("Network connection issue. Please check your signal and try again.");
    }
  }

  // Step animation variants
  const stepVariants = {
    enter: (dir) => ({
      x: dir > 0 ? 30 : -30,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
      transition: { duration: 0.28, ease: "easeOut" },
    },
    exit: (dir) => ({
      x: dir > 0 ? -30 : 30,
      opacity: 0,
      transition: { duration: 0.2, ease: "easeIn" },
    }),
  };

  return (
    <div className="space-y-6">
      {/* 1. ANIMATED 3-STEP PROGRESS INDICATOR */}
      <nav aria-label="Rescue Request Steps" className="rounded-2xl border border-[#2A4434]/80 bg-[#0F1F17]/90 p-4 sm:p-5 shadow-2xl backdrop-blur-xl">
        <div className="relative">
          {/* Background Track Line */}
          <div className="absolute top-5 left-8 right-8 h-1 bg-[#1A3324] -z-0 rounded-full hidden sm:block" />

          {/* Active Fill Line */}
          <div
            className="absolute top-5 left-8 h-1 bg-gradient-to-r from-[#3E5A3F] to-emerald-400 -z-0 rounded-full transition-all duration-400 ease-out hidden sm:block"
            style={{
              width: currentStep === 1 ? "0%" : currentStep === 2 ? "50%" : "calc(100% - 4rem)",
            }}
          />

          {/* Step Badges */}
          <div className="grid grid-cols-3 gap-2 relative z-10">
            {/* Step 1 Pill */}
            <button
              type="button"
              onClick={() => goToStep(1)}
              className="flex flex-col sm:items-center text-left sm:text-center group cursor-pointer"
            >
              <div
                className={`flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-xl text-xs font-bold transition-all duration-200 ${
                  currentStep === 1
                    ? "bg-[#3E5A3F] text-white shadow-lg shadow-emerald-950/60 ring-4 ring-emerald-500/20 border border-emerald-400/50"
                    : currentStep > 1
                    ? "bg-[#1E3A2E] text-emerald-400 border border-emerald-500/40"
                    : "bg-[#14261C] text-[#6B7F67] border border-[#223B2B]"
                }`}
              >
                {currentStep > 1 ? (
                  <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                ) : (
                  "01"
                )}
              </div>
              <div className="mt-2">
                <span className={`block text-xs font-bold ${currentStep === 1 ? "text-white" : currentStep > 1 ? "text-emerald-300" : "text-[#8A9685]"}`}>
                  Personal Details
                </span>
                <span className="hidden sm:block text-[11px] text-[#6B7F67] font-mono mt-0.5">
                  Name & Address
                </span>
              </div>
            </button>

            {/* Step 2 Pill */}
            <button
              type="button"
              onClick={() => goToStep(2)}
              className="flex flex-col sm:items-center text-left sm:text-center group cursor-pointer"
            >
              <div
                className={`flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-xl text-xs font-bold transition-all duration-200 ${
                  currentStep === 2
                    ? "bg-[#3E5A3F] text-white shadow-lg shadow-emerald-950/60 ring-4 ring-emerald-500/20 border border-emerald-400/50"
                    : currentStep > 2
                    ? "bg-[#1E3A2E] text-emerald-400 border border-emerald-500/40"
                    : "bg-[#14261C] text-[#6B7F67] border border-[#223B2B]"
                }`}
              >
                {currentStep > 2 ? (
                  <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                ) : (
                  "02"
                )}
              </div>
              <div className="mt-2">
                <span className={`block text-xs font-bold ${currentStep === 2 ? "text-white" : currentStep > 2 ? "text-emerald-300" : "text-[#8A9685]"}`}>
                  Pin Location
                </span>
                <span className="hidden sm:block text-[11px] text-[#6B7F67] font-mono mt-0.5">
                  GPS & Map Pin
                </span>
              </div>
            </button>

            {/* Step 3 Pill */}
            <button
              type="button"
              onClick={() => goToStep(3)}
              className="flex flex-col sm:items-center text-left sm:text-center group cursor-pointer"
            >
              <div
                className={`flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-xl text-xs font-bold transition-all duration-200 ${
                  currentStep === 3
                    ? "bg-[#3E5A3F] text-white shadow-lg shadow-emerald-950/60 ring-4 ring-emerald-500/20 border border-emerald-400/50"
                    : "bg-[#14261C] text-[#6B7F67] border border-[#223B2B]"
                }`}
              >
                03
              </div>
              <div className="mt-2">
                <span className={`block text-xs font-bold ${currentStep === 3 ? "text-white" : "text-[#8A9685]"}`}>
                  Emergency Status
                </span>
                <span className="hidden sm:block text-[11px] text-[#6B7F67] font-mono mt-0.5">
                  Urgency & Needs
                </span>
              </div>
            </button>
          </div>
        </div>
      </nav>

      {/* ERROR ALERT BANNER */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-500/40 bg-[#250F0D] p-4 text-xs sm:text-sm text-red-200 shadow-lg"
          >
            <svg className="h-5 w-5 shrink-0 text-red-400 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="flex-1">
              <strong className="font-bold text-red-300">Action Required: </strong>
              <span>{error}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SUCCESS CONFIRMATION BANNER */}
      <AnimatePresence>
        {success && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-3 rounded-xl border border-emerald-500/50 bg-[#0C2216] p-5 text-sm text-emerald-200 shadow-xl"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 shrink-0">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <strong className="block font-bold text-base text-white">Rescue Request Successfully Registered!</strong>
              <span className="text-xs text-emerald-300/90 mt-0.5 block">
                Your coordinates are now logged in the dispatch queue. Redirecting to your live tracking screen...
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. MULTI-STEP SLIDING FORM CONTAINER */}
      <form onSubmit={handleSubmit} className="relative">
        <AnimatePresence mode="wait" custom={direction}>
          {/* ================= STEP 1: PERSONAL DETAILS ================= */}
          {currentStep === 1 && (
            <motion.section
              key="step1"
              custom={direction}
              variants={stepVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="rounded-2xl border border-[#2A4434]/80 bg-[#0F1F17]/90 p-6 sm:p-8 shadow-2xl backdrop-blur-xl space-y-6"
            >
              {/* Header */}
              <div className="flex items-center gap-3 border-b border-[#1E3A2E] pb-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1E3A2E] text-emerald-400 border border-[#3E5A3F]/50 shadow-inner">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <div>
                  <div className="text-[11px] font-mono text-[#6B7F67] uppercase tracking-wider">Step 1 of 3</div>
                  <h2 className="text-xl font-bold text-[#F6F7F2]">Personal & Contact Details</h2>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-[#C7CBB8] leading-relaxed">
                Provide your contact information so rescue coordinators and boat pilots can confirm your situation and call you during approach.
              </p>

              <div className="grid gap-6 sm:grid-cols-2">
                {/* Full Name */}
                <div>
                  <label htmlFor="citizenName" className="block text-xs font-bold text-[#EBECE3] uppercase tracking-wider mb-2">
                    Full Name <span className="text-[#FF8D75]">*</span>
                  </label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#6B7F67]">
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <input
                      id="citizenName"
                      name="citizenName"
                      type="text"
                      required
                      maxLength={80}
                      autoComplete="name"
                      value={citizenName}
                      onChange={(e) => { setCitizenName(e.target.value); setError(""); }}
                      placeholder="e.g. Gurpreet Singh"
                      className="h-12 w-full rounded-xl border border-[#2B4335] bg-[#0A1610] pl-10 pr-4 text-sm text-[#F6F7F2] placeholder-[#6B7F67] transition-all focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/20"
                    />
                  </div>
                </div>

                {/* Phone Number */}
                <div>
                  <label htmlFor="contactPhone" className="block text-xs font-bold text-[#EBECE3] uppercase tracking-wider mb-2">
                    Phone Number <span className="text-[#FF8D75]">*</span>
                  </label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#6B7F67]">
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                    </div>
                    <input
                      id="contactPhone"
                      name="contactPhone"
                      type="tel"
                      required
                      autoComplete="tel"
                      value={contactPhone}
                      onChange={(e) => { setContactPhone(e.target.value); setError(""); }}
                      placeholder="e.g. 98765 43210"
                      className="h-12 w-full rounded-xl border border-[#2B4335] bg-[#0A1610] pl-10 pr-4 text-sm text-[#F6F7F2] placeholder-[#6B7F67] transition-all focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/20"
                    />
                  </div>
                </div>
              </div>

              {/* Complete Address */}
              <div>
                <label htmlFor="address" className="block text-xs font-bold text-[#EBECE3] uppercase tracking-wider mb-2">
                  Complete Address & Landmark <span className="text-[#FF8D75]">*</span>
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute top-3.5 left-3.5 text-[#6B7F67]">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                  <textarea
                    id="address"
                    name="address"
                    required
                    rows={3}
                    maxLength={300}
                    value={address}
                    onChange={(e) => { setAddress(e.target.value); setError(""); }}
                    placeholder="e.g. House #142, Street 4, Near Shiva Temple, Water Tank Road, Sector 8"
                    className="w-full rounded-xl border border-[#2B4335] bg-[#0A1610] pl-10 pr-4 py-3 text-sm text-[#F6F7F2] placeholder-[#6B7F67] transition-all focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/20"
                  />
                </div>
                <p className="mt-1.5 text-xs text-[#8A9685]">
                  Specify house/flat number, road name, nearby school, water tank, temple, or visible building.
                </p>
              </div>

              {/* Action Toolbar */}
              <div className="flex items-center justify-end pt-4 border-t border-[#1E3A2E]">
                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#3E5A3F] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-950/60 hover:bg-[#2A4434] transition-all duration-150 active:scale-[0.98]"
                >
                  <span>Continue to Location</span>
                  <svg className="h-4 w-4 text-emerald-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </button>
              </div>
            </motion.section>
          )}

          {/* ================= STEP 2: LOCATION & MAP ================= */}
          {currentStep === 2 && (
            <motion.section
              key="step2"
              custom={direction}
              variants={stepVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="rounded-2xl border border-[#2A4434]/80 bg-[#0F1F17]/90 p-6 sm:p-8 shadow-2xl backdrop-blur-xl space-y-6"
            >
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1E3A2E] pb-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1E3A2E] text-emerald-400 border border-[#3E5A3F]/50 shadow-inner">
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[11px] font-mono text-[#6B7F67] uppercase tracking-wider">Step 2 of 3</div>
                    <h2 className="text-xl font-bold text-[#F6F7F2]">Geospatial Pinpoint Location</h2>
                  </div>
                </div>

                {/* Status Badge */}
                <div>
                  {loc ? (
                    <span className="inline-flex items-center gap-2 rounded-full bg-[#EAF1EC]/15 px-3 py-1 text-xs font-semibold text-emerald-300 border border-emerald-500/30">
                      <span className="h-2 w-2 rounded-full bg-emerald-400" />
                      <span>Pin Locked ({loc.lat.toFixed(4)}°, {loc.lng.toFixed(4)}°)</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-2 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300 border border-amber-500/30">
                      <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
                      <span>Map Pin Required</span>
                    </span>
                  )}
                </div>
              </div>

              {/* GPS Button & Helper */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={useGps}
                  disabled={gpsLoading}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#1E3A2E] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white border border-[#3E5A3F] transition-all hover:bg-[#2A4E38] hover:border-emerald-400 disabled:opacity-60 shadow-xs"
                >
                  {gpsLoading ? (
                    <svg className="h-4 w-4 animate-spin text-emerald-400" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                  ) : (
                    <svg className="h-4 w-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <circle cx="12" cy="12" r="3" strokeWidth={2} />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 2v3M12 19v3M2 12h3M19 12h3" />
                    </svg>
                  )}
                  <span>Use My Current Location</span>
                </button>

                <span className="text-xs text-[#8A9685] flex-1 sm:text-right">
                  {gpsMsg || "Tap directly on the map to drop or drag your exact rescue pin."}
                </span>
              </div>

              {/* Map Viewport Container */}
              <div className="h-80 sm:h-96 w-full overflow-hidden rounded-xl border border-[#2B4335] bg-[#0A1610] shadow-inner relative">
                <LocationPicker value={loc} onPick={(p) => { setLoc(p); setError(""); }} />
              </div>

              {/* Coordinates info footer */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#8A9685]">
                <div>
                  {loc ? (
                    <span className="font-mono text-[#C7CBB8]">
                      Selected Target: <strong className="text-emerald-300 font-bold">{loc.lat.toFixed(5)}° N</strong>, <strong className="text-emerald-300 font-bold">{loc.lng.toFixed(5)}° E</strong>
                    </span>
                  ) : (
                    <span>Tip: Zoom in to your house, roof, or road intersection and tap to set your pin.</span>
                  )}
                </div>
                <span className="text-[11px] text-[#6B7F67]">Click anywhere on map to reposition</span>
              </div>

              {/* Action Toolbar */}
              <div className="flex items-center justify-between pt-4 border-t border-[#1E3A2E]">
                <button
                  type="button"
                  onClick={() => goToStep(1)}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#2B4335] bg-[#14261C] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#C7CBB8] hover:bg-[#1E3A2E] hover:text-white transition-all"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                  <span>Back to Personal Details</span>
                </button>

                <button
                  type="button"
                  onClick={() => goToStep(3)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#3E5A3F] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-950/60 hover:bg-[#2A4434] transition-all duration-150 active:scale-[0.98]"
                >
                  <span>Continue to Emergency Status</span>
                  <svg className="h-4 w-4 text-emerald-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </button>
              </div>
            </motion.section>
          )}

          {/* ================= STEP 3: EMERGENCY DETAILS & SUBMISSION ================= */}
          {currentStep === 3 && (
            <motion.section
              key="step3"
              custom={direction}
              variants={stepVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="rounded-2xl border border-[#2A4434]/80 bg-[#0F1F17]/90 p-6 sm:p-8 shadow-2xl backdrop-blur-xl space-y-6"
            >
              {/* Header */}
              <div className="flex items-center gap-3 border-b border-[#1E3A2E] pb-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1E3A2E] text-[#FF8D75] border border-[#FF6B4A]/30 shadow-inner">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <div>
                  <div className="text-[11px] font-mono text-[#6B7F67] uppercase tracking-wider">Step 3 of 3</div>
                  <h2 className="text-xl font-bold text-[#F6F7F2]">Emergency Needs & Triage Status</h2>
                </div>
              </div>

              {/* Emergency Type Selector Cards */}
              <div>
                <label className="block text-xs font-bold text-[#EBECE3] uppercase tracking-wider mb-3">
                  What kind of help is required immediately? <span className="text-[#FF8D75]">*</span>
                </label>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {EMERGENCY_TYPES.map((type) => {
                    const isSelected = selectedType === type.id;
                    return (
                      <button
                        type="button"
                        key={type.id}
                        onClick={() => { setSelectedType(type.id); setError(""); }}
                        className={`flex flex-col justify-between rounded-xl p-4 text-left transition-all border ${
                          isSelected
                            ? "border-emerald-400 bg-[#1E3A2E] shadow-md shadow-emerald-950/40 ring-2 ring-emerald-500/30"
                            : "border-[#223B2B] bg-[#0A1610] hover:border-[#3E5A3F] hover:bg-[#14261C]"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className={isSelected ? "text-emerald-300" : "text-[#6B7F67]"}>
                            {type.icon}
                          </div>
                          {isSelected && (
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white text-xs font-bold">
                              ✓
                            </span>
                          )}
                        </div>
                        <div className="mt-3">
                          <div className="font-bold text-sm text-[#F6F7F2]">{type.title}</div>
                          <div className="mt-1 text-xs text-[#8A9685] leading-snug">{type.description}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Number of People */}
              <div className="pt-2">
                <label htmlFor="peopleAffected" className="block text-xs font-bold text-[#EBECE3] uppercase tracking-wider mb-1">
                  Total Number of Stranded Persons <span className="text-[#FF8D75]">*</span>
                </label>
                <p className="text-xs text-[#8A9685] mb-3">
                  Helps dispatch algorithm match boat and raft payload capacities.
                </p>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setPeopleCount((p) => Math.max(1, p - 1))}
                    className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#2B4335] bg-[#14261C] text-lg font-bold text-[#F6F7F2] hover:bg-[#1E3A2E] transition-colors"
                  >
                    -
                  </button>
                  <input
                    id="peopleAffected"
                    name="peopleAffected"
                    type="number"
                    min={1}
                    max={500}
                    required
                    value={peopleCount}
                    onChange={(e) => setPeopleCount(Math.max(1, Number(e.target.value)))}
                    className="h-12 w-28 rounded-xl border border-[#2B4335] bg-[#0A1610] text-center text-lg font-bold font-mono text-[#F6F7F2] focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/20"
                  />
                  <button
                    type="button"
                    onClick={() => setPeopleCount((p) => Math.min(500, p + 1))}
                    className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#2B4335] bg-[#14261C] text-lg font-bold text-[#F6F7F2] hover:bg-[#1E3A2E] transition-colors"
                  >
                    +
                  </button>
                  <span className="text-xs text-[#8A9685] font-mono">persons needing rescue</span>
                </div>
              </div>

              {/* Urgency Factor Checkboxes */}
              <div className="pt-2">
                <span className="block text-xs font-bold text-[#EBECE3] uppercase tracking-wider mb-3">
                  Urgency Multipliers (Check all that apply)
                </span>

                <div className="space-y-3">
                  {/* Immediate Danger */}
                  <label className="flex items-start gap-3 rounded-xl border border-[#223B2B] bg-[#0A1610] p-4 cursor-pointer hover:border-[#3E5A3F] transition-colors">
                    <input
                      type="checkbox"
                      name="immediateDanger"
                      checked={immediateDanger}
                      onChange={(e) => setImmediateDanger(e.target.checked)}
                      className="mt-1 h-5 w-5 rounded border-[#2B4335] text-emerald-500 focus:ring-emerald-400 bg-[#07130C]"
                    />
                    <div className="flex-1">
                      <span className="block text-sm font-bold text-[#F6F7F2] flex items-center gap-2">
                        <span>Immediate structural or rising water danger</span>
                        <span className="rounded bg-[#2E1410] text-[#FF8D75] border border-[#FF6B4A]/30 px-1.5 py-0.2 text-[10px] font-mono">CRITICAL</span>
                      </span>
                      <span className="block text-xs text-[#8A9685] mt-0.5">
                        Water entering the floor, fast current, or risk of structural collapse.
                      </span>
                    </div>
                  </label>

                  {/* Medical Needed */}
                  <label className="flex items-start gap-3 rounded-xl border border-[#223B2B] bg-[#0A1610] p-4 cursor-pointer hover:border-[#3E5A3F] transition-colors">
                    <input
                      type="checkbox"
                      name="medicalNeeded"
                      checked={medicalNeeded}
                      onChange={(e) => setMedicalNeeded(e.target.checked)}
                      className="mt-1 h-5 w-5 rounded border-[#2B4335] text-emerald-500 focus:ring-emerald-400 bg-[#07130C]"
                    />
                    <div className="flex-1">
                      <span className="block text-sm font-bold text-[#F6F7F2]">
                        Critical medical attention required
                      </span>
                      <span className="block text-xs text-[#8A9685] mt-0.5">
                        Someone is injured, requires oxygen, insulin, dialysis, or ongoing emergency care.
                      </span>
                    </div>
                  </label>

                  {/* Special Needs */}
                  <label className="flex items-start gap-3 rounded-xl border border-[#223B2B] bg-[#0A1610] p-4 cursor-pointer hover:border-[#3E5A3F] transition-colors">
                    <input
                      type="checkbox"
                      name="specialNeeds"
                      checked={specialNeeds}
                      onChange={(e) => setSpecialNeeds(e.target.checked)}
                      className="mt-1 h-5 w-5 rounded border-[#2B4335] text-emerald-500 focus:ring-emerald-400 bg-[#07130C]"
                    />
                    <div className="flex-1">
                      <span className="block text-sm font-bold text-[#F6F7F2]">
                        Infants, elderly, or individuals with mobility limitations
                      </span>
                      <span className="block text-xs text-[#8A9685] mt-0.5">
                        Persons unable to walk through water, swim, or climb ladders without specialized assistance.
                      </span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Additional Information Textarea */}
              <div className="pt-2">
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="description" className="block text-xs font-bold text-[#EBECE3] uppercase tracking-wider">
                    Additional Landmarks & Status Notes
                  </label>
                  <span className="text-[11px] font-mono text-[#6B7F67]">{description.length} / 1000</span>
                </div>
                <textarea
                  id="description"
                  name="description"
                  rows={3}
                  maxLength={1000}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Yellow two-storey house near the water tower. Waving a red cloth on the terrace. Water is roughly 5 feet high on the street."
                  className="w-full rounded-xl border border-[#2B4335] bg-[#0A1610] p-3.5 text-sm text-[#F6F7F2] placeholder-[#6B7F67] transition-all focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/20"
                />
              </div>

              {/* Brief Review Pill of Step 1 & 2 */}
              <div className="rounded-xl border border-[#223B2B] bg-[#0A1610] p-3 text-xs text-[#8A9685] flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[#C7CBB8] font-semibold">{citizenName || "Citizen"}</span> ·{" "}
                  <span className="font-mono">{contactPhone || "No Phone"}</span> ·{" "}
                  <span>{address ? `${address.slice(0, 30)}...` : "Address set"}</span>
                </div>
                <div className="font-mono text-emerald-400">
                  {loc ? `GPS: ${loc.lat.toFixed(4)}°, ${loc.lng.toFixed(4)}°` : "No GPS"}
                </div>
              </div>

              {/* Action Toolbar */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-[#1E3A2E]">
                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#2B4335] bg-[#14261C] px-5 py-3 text-xs sm:text-sm font-semibold text-[#C7CBB8] hover:bg-[#1E3A2E] hover:text-white transition-all"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                  <span>Back to Location</span>
                </button>

                <button
                  type="submit"
                  disabled={busy || success}
                  className="group relative flex h-13 sm:h-14 items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-[#FF6B4A] to-[#E04D27] px-8 text-base font-bold text-white shadow-xl shadow-[#FF6B4A]/25 transition-all hover:from-[#F05A36] hover:to-[#D5441E] hover:shadow-[#FF6B4A]/35 active:scale-[0.99] disabled:opacity-60 disabled:pointer-events-none"
                >
                  {busy ? (
                    <>
                      <svg className="h-5 w-5 animate-spin text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                      </svg>
                      <span>Transmitting Request...</span>
                    </>
                  ) : (
                    <>
                      <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                      <span>Submit Rescue Request</span>
                    </>
                  )}
                </button>
              </div>

              <p className="text-center text-xs text-[#6B7F67]">
                Your distress coordinates and urgency markers will be immediately routed to the command cluster.
              </p>
            </motion.section>
          )}
        </AnimatePresence>
      </form>
    </div>
  );
}
