import type { CorridorRisk } from "../lib/types";
import { CORRIDORS } from "../lib/corridorData";

interface CorridorsMapProps {
  corridors: CorridorRisk[];
}

export function CorridorsMap({ corridors }: CorridorsMapProps) {
  const riskByCorridorId = new Map(corridors.map((c) => [c.corridor, c]));

  const projectPoint = (lat: number, lng: number) => {
    const centerLat = 0;
    const centerLng = 50;
    const scale = 2.5;
    const x = ((lng - centerLng) * Math.cos((centerLat * Math.PI) / 180)) * scale + 300;
    const y = (centerLat - lat) * scale + 200;
    return { x, y };
  };

  const getColorForRisk = (score: number) => {
    if (score >= 65) return "#dc2626"; // critical
    if (score >= 40) return "#f59e0b"; // elevated
    return "#10b981"; // stable
  };

  return (
    <div
      style={{
        background: "var(--bg-secondary)",
        border: "1px solid var(--border-color)",
        borderRadius: "var(--radius-md)",
        padding: "16px",
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}
    >
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: 11,
          color: "var(--text-muted)",
          letterSpacing: 0.5,
        }}
      >
        MARITIME CORRIDOR MAP
      </div>

      <svg
        width="100%"
        height="280"
        viewBox="0 0 600 400"
        style={{ border: "1px solid var(--border-color)", borderRadius: "4px", background: "#0a1428" }}
      >
        {/* Ocean background and simple landmass indicators */}
        <rect width="600" height="400" fill="#0a1428" />

        {/* Corridor routes as curves */}
        {CORRIDORS.map((corridor) => {
          const id = corridor.id as CorridorRisk['corridor'];
          const riskData = riskByCorridorId.get(id);
          if (!riskData) return null;

          const color = getColorForRisk(riskData.score);
          const strokeWidth = riskData.level === "critical" ? 3 : riskData.level === "elevated" ? 2 : 1;

          const points = corridor.coordinates.map((p) => projectPoint(p.lat, p.lng));
          if (points.length < 2) return null;

          let pathD = `M ${points[0].x} ${points[0].y}`;
          for (let i = 1; i < points.length; i++) {
            pathD += ` L ${points[i].x} ${points[i].y}`;
          }

          return (
            <g key={corridor.id}>
              {/* Animated pulse for critical corridors */}
              {riskData.level === "critical" && (
                <path
                  d={pathD}
                  stroke={color}
                  strokeWidth={strokeWidth + 2}
                  fill="none"
                  opacity="0.3"
                  style={{
                    animation: "pulse 2s ease-in-out infinite",
                  }}
                />
              )}
              {/* Main corridor line */}
              <path d={pathD} stroke={color} strokeWidth={strokeWidth} fill="none" strokeLinecap="round" />

              {/* End markers */}
              {points.map((point, idx) => (
                <circle
                  key={`${corridor.id}-${idx}`}
                  cx={point.x}
                  cy={point.y}
                  r={idx === 0 ? 4 : 3}
                  fill={color}
                  opacity={0.7}
                />
              ))}
            </g>
          );
        })}

        {/* India marker */}
        <circle cx="330" cy="280" r="6" fill="#3b82f6" opacity="0.8" />
        <text x="330" y="305" textAnchor="middle" fontSize="10" fill="#9ca3af" fontFamily="monospace">
          INDIA
        </text>

        {/* Risk legend */}
        <g>
          <rect x="10" y="10" width="12" height="12" fill="#10b981" />
          <text x="30" y="20" fontSize="9" fill="#9ca3af" fontFamily="monospace">
            Stable
          </text>

          <rect x="120" y="10" width="12" height="12" fill="#f59e0b" />
          <text x="140" y="20" fontSize="9" fill="#9ca3af" fontFamily="monospace">
            Elevated
          </text>

          <rect x="240" y="10" width="12" height="12" fill="#dc2626" />
          <text x="260" y="20" fontSize="9" fill="#9ca3af" fontFamily="monospace">
            Critical
          </text>
        </g>
      </svg>

      {/* Corridor legend below */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, fontSize: 12 }}>
        {CORRIDORS.map((corridor) => {
          const id = corridor.id as CorridorRisk['corridor'];
          const riskData = riskByCorridorId.get(id);
          if (!riskData) return null;
          return (
            <div key={corridor.id} style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: getColorForRisk(riskData.score),
                }}
              />
              <div>
                <div style={{ fontSize: 11, color: "var(--text-primary)", fontWeight: 500 }}>{corridor.name}</div>
                <div style={{ fontSize: 9, color: "var(--text-muted)" }}>Score: {riskData.score}</div>
              </div>
            </div>
          );
        })}
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.3; stroke-width: 2; }
          50% { opacity: 0.6; stroke-width: 3; }
        }
      `}</style>
    </div>
  );
}
