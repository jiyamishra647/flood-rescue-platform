"use client";
import { useEffect } from "react";
import { MapContainer, TileLayer, CircleMarker, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { MAP_DEFAULT } from "@/lib/utils";

function ClickHandler({ onPick }) {
  useMapEvents({
    click: (e) => {
      onPick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

function Recenter({ value }) {
  const map = useMap();
  useEffect(() => {
    if (value) {
      map.setView([value.lat, value.lng], Math.max(map.getZoom(), 15), { animate: true });
    }
  }, [value, map]);
  return null;
}

export default function LocationPicker({ value, onPick }) {
  return (
    <div className="relative h-full w-full">
      <MapContainer
        center={value ? [value.lat, value.lng] : MAP_DEFAULT}
        zoom={value ? 15 : 11}
        className="h-full w-full"
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickHandler onPick={onPick} />
        <Recenter value={value} />
        {value && (
          <CircleMarker
            center={[value.lat, value.lng]}
            radius={11}
            pathOptions={{
              color: "#ffffff",
              weight: 3,
              fillColor: "#FF6B4A",
              fillOpacity: 1,
            }}
          />
        )}
      </MapContainer>
    </div>
  );
}
