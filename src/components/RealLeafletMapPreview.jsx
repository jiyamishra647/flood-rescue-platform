"use client";

import { useMemo } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, Tooltip } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { MAP_DEFAULT } from "@/lib/utils";

export default function RealLeafletMapPreview({
  requests = [],
  teams = [],
  shelters = [],
}) {
  // Determine map center based on actual database markers
  const center = useMemo(() => {
    const allPoints = [
      ...requests.map((r) => [r.latitude, r.longitude]),
      ...teams.map((t) => [t.latitude, t.longitude]),
      ...shelters.map((s) => [s.latitude, s.longitude]),
    ].filter(([lat, lng]) => !isNaN(lat) && !isNaN(lng));

    if (!allPoints.length) return MAP_DEFAULT;
    const avgLat = allPoints.reduce((sum, p) => sum + p[0], 0) / allPoints.length;
    const avgLng = allPoints.reduce((sum, p) => sum + p[1], 0) / allPoints.length;
    return [avgLat, avgLng];
  }, [requests, teams, shelters]);

  return (
    <div className="relative h-full w-full">
      <MapContainer
        center={center}
        zoom={12}
        className="h-full w-full z-0"
        scrollWheelZoom={true}
      >
        {/* OpenStreetMap Tile Layer showing real geographical roads, rivers and buildings */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* 1. Emergency Requests (Trapped, Medical, Evacuation) -> Coral Red (#EF4444) */}
        {requests
          .filter((r) => r.emergencyType !== "FOOD_WATER")
          .map((r) => {
            const isCritical = r.immediateDanger || r.emergencyType === "TRAPPED";
            const typeLabel =
              r.emergencyType === "TRAPPED"
                ? "Trapped on Rooftop / Upper Floor"
                : r.emergencyType === "MEDICAL"
                ? "Urgent Medical Assistance"
                : "Evacuation from High Water";

            return (
              <CircleMarker
                key={r.id}
                center={[r.latitude, r.longitude]}
                radius={isCritical ? 10 : 8}
                pathOptions={{
                  color: "#ffffff",
                  weight: 2.5,
                  fillColor: "#EF4444",
                  fillOpacity: 0.95,
                }}
              >
                <Tooltip direction="top" offset={[0, -8]}>
                  <span className="font-semibold">{typeLabel} ({r.peopleAffected} people)</span>
                </Tooltip>
                <Popup>
                  <div className="p-1 min-w-[210px] text-xs">
                    <div className="flex items-center gap-1.5 border-b border-gray-200 pb-1 mb-1.5">
                      <span className="h-2 w-2 rounded-full bg-red-500 shrink-0" />
                      <span className="font-bold text-gray-900 uppercase text-[10px] tracking-wide">
                        Emergency Request
                      </span>
                    </div>
                    <div className="font-bold text-gray-900 text-sm leading-snug">
                      {typeLabel}
                    </div>
                    <div className="text-gray-600 mt-1">
                      <strong>People stranded:</strong> {r.peopleAffected}
                    </div>
                    <div className="text-gray-600 mt-0.5">
                      <strong>Location:</strong> {r.latitude.toFixed(4)}° N, {r.longitude.toFixed(4)}° E
                    </div>
                    <div className="text-gray-600 mt-0.5">
                      <strong>Urgency:</strong>{" "}
                      <span className="font-semibold text-red-600">
                        {r.immediateDanger ? "Critical (Rising Waters)" : "High Priority"}
                      </span>
                    </div>
                    <div className="text-gray-600 mt-0.5">
                      <strong>Status:</strong>{" "}
                      <span className="font-medium text-emerald-700">
                        {r.status === "VERIFIED" ? "Verified by Operator" : r.status}
                      </span>
                    </div>
                    {r.description && (
                      <div className="mt-1.5 pt-1.5 border-t border-gray-100 text-[11px] text-gray-600 italic">
                        {r.description}
                      </div>
                    )}
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}

        {/* 2. Food & Water Needs -> Amber Gold (#F59E0B) */}
        {requests
          .filter((r) => r.emergencyType === "FOOD_WATER")
          .map((r) => (
            <CircleMarker
              key={r.id}
              center={[r.latitude, r.longitude]}
              radius={9}
              pathOptions={{
                color: "#ffffff",
                weight: 2.5,
                fillColor: "#F59E0B",
                fillOpacity: 0.95,
              }}
            >
              <Tooltip direction="top" offset={[0, -8]}>
                <span className="font-semibold">Food & Water ({r.peopleAffected} people)</span>
              </Tooltip>
              <Popup>
                <div className="p-1 min-w-[210px] text-xs">
                  <div className="flex items-center gap-1.5 border-b border-gray-200 pb-1 mb-1.5">
                    <span className="h-2 w-2 rounded-full bg-amber-500 shrink-0" />
                    <span className="font-bold text-gray-900 uppercase text-[10px] tracking-wide">
                      Food & Water Need
                    </span>
                  </div>
                  <div className="font-bold text-gray-900 text-sm leading-snug">
                    Drinking Water & Ration Supplies
                  </div>
                  <div className="text-gray-600 mt-1">
                    <strong>People affected:</strong> {r.peopleAffected}
                  </div>
                  <div className="text-gray-600 mt-0.5">
                    <strong>Location:</strong> {r.latitude.toFixed(4)}° N, {r.longitude.toFixed(4)}° E
                  </div>
                  <div className="text-gray-600 mt-0.5">
                    <strong>Urgency:</strong>{" "}
                    <span className="font-semibold text-amber-600">
                      {r.immediateDanger ? "Urgent Supply Drop" : "Priority Need"}
                    </span>
                  </div>
                  <div className="text-gray-600 mt-0.5">
                    <strong>Status:</strong>{" "}
                    <span className="font-medium text-emerald-700">
                      {r.status === "VERIFIED" ? "Verified · Scheduled for Drop" : r.status}
                    </span>
                  </div>
                  {r.description && (
                    <div className="mt-1.5 pt-1.5 border-t border-gray-100 text-[11px] text-gray-600 italic">
                      {r.description}
                    </div>
                  )}
                </div>
              </Popup>
            </CircleMarker>
          ))}

        {/* 3. Rescue Boats -> Emerald Green (#10B981) */}
        {teams
          .filter((t) => t.teamType === "BOAT")
          .map((t) => (
            <CircleMarker
              key={t.id}
              center={[t.latitude, t.longitude]}
              radius={9}
              pathOptions={{
                color: "#ffffff",
                weight: 2.5,
                fillColor: "#10B981",
                fillOpacity: 1,
              }}
            >
              <Tooltip direction="top" offset={[0, -8]}>
                <span className="font-semibold">{t.teamName} (Boat)</span>
              </Tooltip>
              <Popup>
                <div className="p-1 min-w-[210px] text-xs">
                  <div className="flex items-center gap-1.5 border-b border-gray-200 pb-1 mb-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                    <span className="font-bold text-gray-900 uppercase text-[10px] tracking-wide">
                      Rescue Boat
                    </span>
                  </div>
                  <div className="font-bold text-gray-900 text-sm leading-snug">
                    {t.teamName}
                  </div>
                  <div className="text-gray-600 mt-1">
                    <strong>Rescue Payload:</strong> {t.capacity} passengers
                  </div>
                  <div className="text-gray-600 mt-0.5">
                    <strong>Location:</strong> {t.latitude.toFixed(4)}° N, {t.longitude.toFixed(4)}° E
                  </div>
                  <div className="text-gray-600 mt-0.5">
                    <strong>Readiness:</strong>{" "}
                    <span className="font-semibold text-emerald-700">
                      {t.available ? "Available for Dispatch" : "On Active Mission"}
                    </span>
                  </div>
                  <div className="mt-1.5 pt-1.5 border-t border-gray-100 text-[11px] text-gray-600">
                    Equipped with life vests, emergency rafts, and first-aid kits.
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          ))}

        {/* 4. Relief Shelters -> Royal Blue (#3B82F6) */}
        {shelters.map((s) => (
          <CircleMarker
            key={s.id}
            center={[s.latitude, s.longitude]}
            radius={9}
            pathOptions={{
              color: "#ffffff",
              weight: 2.5,
              fillColor: "#3B82F6",
              fillOpacity: 1,
            }}
          >
            <Tooltip direction="top" offset={[0, -8]}>
              <span className="font-semibold">{s.name} (Shelter)</span>
            </Tooltip>
            <Popup>
              <div className="p-1 min-w-[220px] text-xs">
                <div className="flex items-center gap-1.5 border-b border-gray-200 pb-1 mb-1.5">
                  <span className="h-2 w-2 rounded-full bg-blue-500 shrink-0" />
                  <span className="font-bold text-gray-900 uppercase text-[10px] tracking-wide">
                    Relief Shelter
                  </span>
                </div>
                <div className="font-bold text-gray-900 text-sm leading-snug">
                  {s.name}
                </div>
                <div className="text-gray-600 mt-1">
                  <strong>Shelter Capacity:</strong> {s.capacity} people ({s.currentOccupancy} accommodated)
                </div>
                <div className="text-gray-600 mt-0.5">
                  <strong>Location:</strong> {s.latitude.toFixed(4)}° N, {s.longitude.toFixed(4)}° E
                </div>
                <div className="text-gray-600 mt-0.5">
                  <strong>Status:</strong>{" "}
                  <span className="font-semibold text-emerald-700">{s.status}</span>
                </div>
                {s.supplies && (
                  <div className="mt-1.5 pt-1.5 border-t border-gray-100 text-[11px] text-gray-600">
                    <strong>Supplies on site:</strong> {s.supplies}
                  </div>
                )}
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
