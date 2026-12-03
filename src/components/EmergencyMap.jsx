"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { MapContainer, TileLayer, CircleMarker, Circle, Popup, Tooltip, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { PRIORITY_STYLE, STATUS_LABEL, TYPE_LABEL, MAP_DEFAULT } from "@/lib/utils";

function FocusController({ targetCoords, zoom = 15 }) {
  const map = useMap();
  useEffect(() => {
    if (targetCoords && Number.isFinite(targetCoords[0]) && Number.isFinite(targetCoords[1])) {
      map.setView(targetCoords, zoom, { animate: true });
    }
  }, [targetCoords, zoom, map]);
  return null;
}

/**
 * requests: serialised requests with priority/priorityScore. clusters: from computeClusters.
 * Colour is never the only signal: every marker has a text popup + tooltip, and the
 * filter/legend lists the labels.
 */
export default function EmergencyMap({
  requests,
  clusters = [],
  teams = [],
  noiseIds = [],
  focusRequestId = null,
  focusCoords = null,
  selectedClusterId = null,
  onSelectCluster = null,
  clearFocusHref = "/admin/map",
  onClearFocus = null,
}) {
  const [hidden, setHidden] = useState(new Set());
  const focusedMarkerRef = useRef(null);
  const noise = useMemo(() => new Set(noiseIds), [noiseIds]);
  const toggle = (k) => setHidden((h) => { const n = new Set(h); n.has(k) ? n.delete(k) : n.add(k); return n; });

  const focusedRequest = useMemo(
    () => (focusRequestId ? requests.find((r) => r.id === focusRequestId) || null : null),
    [focusRequestId, requests]
  );

  const selectedCluster = useMemo(
    () => (selectedClusterId ? clusters.find((c) => c.id === selectedClusterId) || null : null),
    [selectedClusterId, clusters]
  );

  const targetCoords = useMemo(() => {
    if (focusedRequest) return [focusedRequest.latitude, focusedRequest.longitude];
    if (focusCoords && focusCoords.length === 2) return focusCoords;
    return null;
  }, [focusedRequest, focusCoords]);

  const cameraCoords = useMemo(() => {
    if (targetCoords) return { coords: targetCoords, zoom: 15 };
    if (selectedCluster) return { coords: [selectedCluster.center.lat, selectedCluster.center.lng], zoom: 13 };
    return null;
  }, [targetCoords, selectedCluster]);

  useEffect(() => {
    if (focusedRequest && focusedMarkerRef.current) {
      const timer = setTimeout(() => {
        try {
          focusedMarkerRef.current?.openPopup();
        } catch {
          // Ignore if map/layer not ready yet
        }
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [focusedRequest]);

  const shown = requests.filter((r) => !hidden.has(r.status === "RESOLVED" ? "RESOLVED" : r.priority));
  const center = targetCoords
    ? targetCoords
    : requests.length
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
            <span className="inline-block h-2.5 w-2.5 border-2 border-[#0F1F17] bg-white rounded-xs" aria-hidden /> Rescue Teams ({teams.length})
          </span>
          <span className="flex items-center gap-1.5 text-[#3D4337]">
            <span className="inline-block h-2.5 w-2.5 rounded-full border-2 border-dashed border-[#1E3A2E] bg-[#1E3A2E]/20" aria-hidden /> Hotspots ({clusters.length})
          </span>
        </div>

        <div className="flex items-center gap-3 ml-auto">
          {focusedRequest && (
            <span className="inline-flex items-center gap-2 rounded-full border border-[#E05A3A]/40 bg-[#FDF0EC] px-2.5 py-0.5 text-[11px] font-semibold text-[#E05A3A]">
              <span>Focused: {focusedRequest.citizenName || focusedRequest.id}</span>
              {onClearFocus ? (
                <button
                  type="button"
                  onClick={onClearFocus}
                  className="text-[#0F1F17] underline hover:no-underline cursor-pointer"
                >
                  Clear
                </button>
              ) : (
                <Link href={clearFocusHref} className="text-[#0F1F17] underline hover:no-underline">
                  Clear
                </Link>
              )}
            </span>
          )}
          <span className="text-[11px] font-mono text-[#6B7F67]">
            {shown.length} of {requests.length} visible beacons
          </span>
        </div>
      </fieldset>

      {/* Leaflet Map */}
      <MapContainer center={center} zoom={targetCoords ? 15 : 11} className="min-h-0 flex-1 z-0" scrollWheelZoom>
        <FocusController targetCoords={cameraCoords?.coords} zoom={cameraCoords?.zoom || 15} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {targetCoords && (
          <Circle
            center={targetCoords}
            radius={220}
            pathOptions={{ color: "#E05A3A", weight: 2.5, dashArray: "5 5", fillColor: "#E05A3A", fillOpacity: 0.16 }}
          />
        )}
        {clusters.map((c) => {
          const isSelected = selectedClusterId === c.id;
          return (
            <Circle
              key={c.id}
              center={[c.center.lat, c.center.lng]}
              radius={Math.max(c.radiusKm, 0.2) * 1000 + 150}
              pathOptions={{
                color: isSelected ? "#E05A3A" : "#1E3A2E",
                dashArray: isSelected ? undefined : "6 6",
                weight: isSelected ? 3 : 2,
                fillColor: isSelected ? "#E05A3A" : "#1E3A2E",
                fillOpacity: isSelected ? 0.18 : 0.11,
              }}
              eventHandlers={
                onSelectCluster
                  ? {
                      click: () => onSelectCluster(c.id),
                    }
                  : undefined
              }
            >
              <Tooltip direction="top" sticky>
                Sector {c.id}: {c.count} calls, {c.people} people{onSelectCluster ? " (click to inspect)" : ""}
              </Tooltip>
            </Circle>
          );
        })}
        {shown.map((r) => {
          const resolved = r.status === "RESOLVED";
          const isFocused = focusedRequest?.id === r.id;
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
              ref={isFocused ? focusedMarkerRef : undefined}
              center={[r.latitude, r.longitude]}
              radius={isFocused ? 14 : r.priority === "CRITICAL" && !resolved ? 11 : 8}
              pathOptions={{
                color: isFocused ? "#0F1F17" : "#fff",
                weight: isFocused ? 3.5 : 2,
                fillColor: color,
                fillOpacity: 1,
              }}
            >
              <Tooltip>
                {r.citizenName ? `${r.citizenName} · ` : ""}
                {resolved ? "Resolved" : PRIORITY_STYLE[r.priority].label}
                {noise.has(r.id) ? " · isolated" : ""}
              </Tooltip>
              <Popup>
                <div className="text-xs p-0.5">
                  {r.citizenName && <div className="font-bold text-[#0F1F17]">{r.citizenName}</div>}
                  <div className="font-semibold text-[#1E3A2E]">{TYPE_LABEL[r.emergencyType]}</div>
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
            pathOptions={{
              color: t.available ? "#0F1F17" : "#C2673B",
              weight: 3,
              fillColor: t.available ? "#fff" : "#FFF3ED",
              fillOpacity: 1,
            }}
          >
            <Tooltip>
              {t.teamName} ({t.available ? "Available" : "Assigned / Busy"})
            </Tooltip>
            <Popup>
              <div className="text-xs p-0.5">
                <div className="font-bold text-[#0F1F17]">{t.teamName}</div>
                <div className="text-[#3D4337] mt-0.5">{t.teamType} · Capacity: {t.capacity}</div>
                <div className="mt-1 font-semibold text-[11px]">
                  {t.available ? (
                    <span className="text-[#1E3A2E]">Available for Dispatch</span>
                  ) : (
                    <span className="text-[#C2673B]">Assigned / Busy</span>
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
