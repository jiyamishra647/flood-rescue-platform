"use client";
import dynamic from "next/dynamic";

const loading = () => <div className="grid h-full place-items-center bg-slate-100 text-slate-500">Loading map…</div>;
export const EmergencyMap = dynamic(() => import("./EmergencyMap"), { ssr: false, loading });
export const LocationPicker = dynamic(() => import("./LocationPicker"), { ssr: false, loading });
export const RealLeafletMapPreview = dynamic(() => import("./RealLeafletMapPreview"), { ssr: false, loading });
