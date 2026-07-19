import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { CorridorRisk } from "../lib/types";
import { CORRIDORS } from "../lib/corridorData";

interface InteractiveMapProps {
  corridors: CorridorRisk[];
}

const defaultIcon = L.icon({
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  shadowSize: [41, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

export function InteractiveMap({ corridors }: InteractiveMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const markersRef = useRef<Record<string, L.Layer>>({});
  const polylinesRef = useRef<Record<string, L.Polyline>>({});

  const riskByCorridorId = new Map(corridors.map((c) => [c.corridor, c]));

  const getColorForRisk = (score: number): string => {
    if (score >= 65) return "rgba(220, 38, 38, 0.3)"; // red
    if (score >= 40) return "rgba(245, 158, 11, 0.3)"; // amber
    return "rgba(16, 185, 129, 0.3)"; // green
  };

  useEffect(() => {
    if (!mapContainer.current) return;

    if (!map.current) {
      map.current = L.map(mapContainer.current).setView([10, 55], 4);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
        className: "grayscale",
      }).addTo(map.current);

      const style = document.createElement("style");
      style.textContent = `
        .grayscale {
          filter: grayscale(80%) opacity(0.8);
        }
      `;
      document.head.appendChild(style);
    }

    CORRIDORS.forEach((corridor) => {
      const riskData = riskByCorridorId.get(corridor.id as CorridorRisk['corridor']);
      if (!riskData) return;

      const color = getColorForRisk(riskData.score);
      const weight = riskData.level === "critical" ? 4 : riskData.level === "elevated" ? 2.5 : 2;

      if (polylinesRef.current[corridor.id]) {
        map.current?.removeLayer(polylinesRef.current[corridor.id]);
      }

      const latlngs = corridor.coordinates.map((c) => [c.lat, c.lng] as [number, number]);
      const polyline = L.polyline(latlngs, {
        color,
        weight,
        opacity: 0.8,
        dashArray: riskData.level === "critical" ? "5, 5" : undefined,
      }).addTo(map.current!);

      polylinesRef.current[corridor.id] = polyline;

      const startMarker = L.circleMarker([latlngs[0][0], latlngs[0][1]], {
        radius: 8,
        fillColor: color,
        color: color,
        weight: 2,
        opacity: 1,
        fillOpacity: 0.8,
      })
        .bindPopup(
          `<div style="font-family: monospace; font-size: 12px;">
            <strong>${corridor.name}</strong><br/>
            Risk Score: ${riskData.score}/100<br/>
            Level: ${riskData.level.toUpperCase()}<br/>
            <br/>
            Volume Share: ${corridor.indiaVolumeSharePct}%<br/>
            Sanctions: ${riskData.components.sanctionsPressure}/100<br/>
            News: ${riskData.components.newsSeverity}/100<br/>
            Congestion: ${riskData.components.congestionIndex}/100
          </div>`
        )
        .addTo(map.current!);

      markersRef.current[`${corridor.id}-start`] = startMarker;

      const indiaMarker = L.marker([20.5937, 78.9629], {
        icon: L.icon({
          ...defaultIcon.options,
          className: "india-marker",
        }),
      })
        .bindPopup(
          `<div style="font-family: monospace; font-size: 12px;">
            <strong>INDIA</strong><br/>
            88% Import Dependent<br/>
            Receiving Ports: Vadinar, Paradip
          </div>`
        )
        .addTo(map.current!);

      markersRef.current["india"] = indiaMarker;
    });

    const suppliers = [
      { lat: 24.9167, lng: 55.1667, name: "Saudi Arabia", color: "#f59e0b" },
      { lat: 33.3157, lng: 44.3661, name: "Iraq", color: "#10b981" },
      { lat: 23.6345, lng: 54.4214, name: "UAE", color: "#10b981" },
      { lat: 55.7558, lng: 37.6173, name: "Russia", color: "#6b7280" },
      { lat: 29.0759, lng: -95.2453, name: "USA", color: "#3b82f6" },
      { lat: -3.8667, lng: 11.5167, name: "Angola", color: "#8b5cf6" },
      { lat: 9.077, lng: 8.6753, name: "Nigeria", color: "#f59e0b" },
    ];

    suppliers.forEach((supplier) => {
      const marker = L.circleMarker([supplier.lat, supplier.lng], {
        radius: 6,
        fillColor: supplier.color,
        color: supplier.color,
        weight: 1,
        opacity: 0.9,
        fillOpacity: 0.7,
      })
        .bindPopup(
          `<div style="font-family: monospace; font-size: 11px; text-align: center;">
            <strong>${supplier.name}</strong><br/>
            Crude Exporter
          </div>`
        )
        .addTo(map.current!);

      markersRef.current[`supplier-${supplier.name}`] = marker;
    });

    return () => {
      Object.values(markersRef.current).forEach((marker) => {
        if (map.current) map.current.removeLayer(marker);
      });
      Object.values(polylinesRef.current).forEach((polyline) => {
        if (map.current) map.current.removeLayer(polyline);
      });
    };
  }, [riskByCorridorId]);

  useEffect(() => {
    CORRIDORS.forEach((corridor) => {
      const riskData = riskByCorridorId.get(corridor.id as CorridorRisk['corridor']);
      if (!riskData || !polylinesRef.current[corridor.id]) return;

      const color = getColorForRisk(riskData.score);
      const weight = riskData.level === "critical" ? 4 : riskData.level === "elevated" ? 2.5 : 2;

      const polyline = polylinesRef.current[corridor.id];
      polyline.setStyle({
        color,
        weight,
        dashArray: riskData.level === "critical" ? "5, 5" : undefined,
      });
    });
  }, [riskByCorridorId]);

  return (
    <div
      style={{
        background: "var(--bg-secondary)",
        border: "1px solid var(--border-color)",
        borderRadius: "var(--radius-md)",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: 11,
          color: "var(--text-muted)",
          letterSpacing: 0.5,
          padding: "12px 16px",
          borderBottom: "1px solid var(--border-color)",
          background: "var(--bg-primary)",
        }}
      >
        GEOSPATIAL CORRIDOR INTELLIGENCE
      </div>

      <div
        ref={mapContainer}
        style={{
          flex: 1,
          minHeight: 500,
          background: "#1a1a1a",
          position: "relative",
        }}
      />

      {/* Legend */}
      <div
        style={{
          padding: "12px 16px",
          borderTop: "1px solid var(--border-color)",
          background: "var(--bg-primary)",
          fontSize: 11,
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: 12,
        }}
      >
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <div
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              background: "#10b981",
            }}
          />
          <span style={{ color: "var(--text-muted)" }}>Stable (&lt;40)</span>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <div
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              background: "#f59e0b",
            }}
          />
          <span style={{ color: "var(--text-muted)" }}>Elevated (40-65)</span>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <div
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              background: "#dc2626",
            }}
          />
          <span style={{ color: "var(--text-muted)" }}>Critical (&gt;65)</span>
        </div>
      </div>

      <div
        style={{
          padding: "8px 16px",
          fontSize: 9,
          color: "var(--text-dim)",
          background: "var(--bg-primary)",
          borderTop: "1px solid var(--border-color)",
        }}
      >
        Markers: Blue = India receiving ports | Colored circles = supplier nations | Corridor lines = shipping routes (thickness = risk level)
      </div>
    </div>
  );
}
