"use client";
import { useMemo, useState } from "react";
import { MapContainer, TileLayer, CircleMarker, Circle, Popup, Tooltip } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { PRIORITY_STYLE, RESOLVED_COLOR, STATUS_LABEL, TYPE_LABEL, MAP_DEFAULT } from "@/lib/utils";

/**
 * requests: serialised requests with priority/priorityScore. clusters: from computeClusters.
 * Colour is never the only signal: every marker has a text popup + tooltip, and the
 * filter/legend lists the labels.
 */
export default function EmergencyMap({ requests, clusters = [], teams = [], noiseIds = [] }) {
  const [hidden, setHidden] = useState(new Set());
  const noise = useMemo(() => new Set(noiseIds), [noiseIds]);
  const toggle = (k) => setHidden((h) => { const n = new Set(h); n.has(k) ? n.delete(k) : n.add(k); return n; });

  const shown = requests.filter((r) => !hidden.has(r.status === "RESOLVED" ? "RESOLVED" : r.priority));
  const center = requests.length
    ? [requests.reduce((s, r) => s + r.latitude, 0) / requests.length, requests.reduce((s, r) => s + r.longitude, 0) / requests.length]
    : MAP_DEFAULT;

  const legend = [
    ["CRITICAL", "Critical Distress", "#E05A3A"],
    ["HIGH", "High Priority", "#C2673B"],
    ["MEDIUM", "Medium Priority", "#8A7234"],
    ["LOW", "Low Priority", "#6B7F67"],
    ["RESOLVED", "Resolved", "#285A36"],
  ];

  return (
    <div className="flex h-full flex-col">
      {/* Tactical Map Control Bar */}
      <fieldset className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 border-b border-[#E5E8DD] bg-[#FAFBF8] px-4 py-2.5 text-xs">
        <legend className="sr-only">Map Filter and Legend</legend>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          {legend.map(([k, label, color]) => (
            <label key={k} className="flex cursor-pointer items-center gap-1.5 text-[#3D4337] font-medium hover:text-[#0F1F17]">
              <input
                type="checkbox"
                checked={!hidden.has(k)}
                onChange={() => toggle(k)}
                className="rounded border-[#DCE1D3] text-[#3E5A3F] focus:ring-[#3E5A3F]"
              />
              <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: color }} aria-hidden />
              <span>{label}</span>
            </label>
          ))}
          <span className="text-[#DCE1D3]">|</span>
          <span className="flex items-center gap-1.5 text-[#3D4337]">
            <span className="inline-block h-2.5 w-2.5 border-2 border-[#0F1F17] bg-white rounded-xs" aria-hidden /> Rescue Units ({teams.length})
          </span>
          <span className="flex items-center gap-1.5 text-[#3D4337]">
            <span className="inline-block h-2.5 w-2.5 rounded-full border-2 border-dashed border-[#1E3A2E] bg-[#1E3A2E]/20" aria-hidden /> Hotspot Sector ({clusters.length})
          </span>
        </div>

        <div className="text-[11px] font-mono text-[#6B7F67] ml-auto">
          {shown.length} of {requests.length} visible beacons
        </div>
      </fieldset>

      {/* Leaflet Map */}
      <MapContainer center={center} zoom={11} className="min-h-0 flex-1 z-0" scrollWheelZoom>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {clusters.map((c) => (
          <Circle
            key={c.id}
            center={[c.center.lat, c.center.lng]}
            radius={Math.max(c.radiusKm, 0.2) * 1000 + 150}
            pathOptions={{ color: "#1E3A2E", dashArray: "6 6", weight: 2, fillOpacity: 0.12 }}
          >
            <Tooltip direction="top" sticky>
              Sector {c.id}: {c.count} distress calls, {c.people} people
            </Tooltip>
          </Circle>
        ))}
        {shown.map((r) => {
          const resolved = r.status === "RESOLVED";
          const color = resolved
            ? "#285A36"
            : r.priority === "CRITICAL"
            ? "#E05A3A"
            : r.priority === "HIGH"
            ? "#C2673B"
            : r.priority === "MEDIUM"
            ? "#8A7234"
            : "#6B7F67";

          return (
            <CircleMarker
              key={r.id}
              center={[r.latitude, r.longitude]}
              radius={r.priority === "CRITICAL" && !resolved ? 11 : 8}
              pathOptions={{ color: "#fff", weight: 2, fillColor: color, fillOpacity: 0.95 }}
            >
              <Tooltip>
                {resolved ? "Resolved" : PRIORITY_STYLE[r.priority].label}
                {noise.has(r.id) ? " · isolated" : ""}
              </Tooltip>
              <Popup>
                <div className="text-xs p-0.5">
                  <div className="font-bold text-[#0F1F17]">{TYPE_LABEL[r.emergencyType]}</div>
                  <div className="text-[#3D4337] mt-0.5">{r.peopleAffected} people affected</div>
                  <div className="font-mono text-[11px] text-[#6B7F67] mt-1">
                    Priority: {resolved ? "Resolved" : `${PRIORITY_STYLE[r.priority].label} (${r.priorityScore}/100)`}
                  </div>
                  <div className="text-[11px] font-semibold text-[#1E3A2E]">
                    Status: {STATUS_LABEL[r.status]}
                  </div>
                  {r.isDemo && <div className="text-[10px] text-amber-700 italic mt-0.5">Simulated data</div>}
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
        {teams.map((t) => (
          <CircleMarker
            key={t.id}
            center={[t.latitude, t.longitude]}
            radius={8}
            pathOptions={{ color: "#0F1F17", weight: 3, fillColor: "#fff", fillOpacity: 1 }}
          >
            <Tooltip>{t.teamName}</Tooltip>
            <Popup>
              <div className="text-xs p-0.5">
                <div className="font-bold text-[#0F1F17]">{t.teamName}</div>
                <div className="text-[#3D4337] mt-0.5">{t.teamType} · Payload Capacity: {t.capacity}</div>
                <div className="mt-1 font-semibold text-[11px]">
                  {t.available ? (
                    <span className="text-[#1E3A2E]">Ready for Deployment</span>
                  ) : (
                    <span className="text-amber-700">Currently Deployed</span>
                  )}
                </div>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
