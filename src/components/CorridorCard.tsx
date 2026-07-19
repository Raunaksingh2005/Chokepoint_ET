import { LineChart, Line, ResponsiveContainer, YAxis } from "recharts";
import type { CorridorRisk } from "../lib/types";

const LEVEL_COLOR: Record<string, string> = {
  stable: "var(--risk-stable)",
  elevated: "var(--risk-elevated)",
  critical: "var(--risk-critical)",
};
const LEVEL_BG: Record<string, string> = {
  stable: "var(--risk-stable-bg)",
  elevated: "var(--risk-elevated-bg)",
  critical: "var(--risk-critical-bg)",
};

export function CorridorCard({ corridor }: { corridor: CorridorRisk }) {
  const color = LEVEL_COLOR[corridor.level];
  const bg = LEVEL_BG[corridor.level];
  const chartData = corridor.trend.map((v, i) => ({ i, v }));

  return (
    <div
      style={{
        background: "var(--bg-panel-raised)",
        border: `1px solid ${corridor.level === "critical" ? "var(--risk-critical)" : "var(--border)"}`,
        borderRadius: "var(--radius-md)",
        padding: 16,
        position: "relative",
        overflow: "hidden",
        animation: corridor.level === "critical" ? "pulse-critical 1.8s infinite" : "none",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
        <div>
          <div style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 15 }}>{corridor.name}</div>
          {corridor.activeScenario && (
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--risk-critical)", marginTop: 3 }}>
              ⚠ SCENARIO ACTIVE
            </div>
          )}
        </div>
        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontWeight: 700,
            fontSize: 22,
            color,
          }}
        >
          {corridor.score}
        </div>
      </div>

      <div
        style={{
          display: "inline-block",
          fontFamily: "var(--font-mono)",
          fontSize: 10,
          fontWeight: 600,
          letterSpacing: 0.5,
          padding: "2px 8px",
          borderRadius: 3,
          background: bg,
          color,
          marginBottom: 12,
          textTransform: "uppercase",
        }}
      >
        {corridor.level}
      </div>

      <div style={{ height: 36, margin: "0 -4px 12px" }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <YAxis domain={[0, 100]} hide />
            <Line type="monotone" dataKey="v" stroke={color} strokeWidth={2} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px 12px", fontFamily: "var(--font-mono)", fontSize: 11 }}>
        <Metric label="Sanctions" value={corridor.components.sanctionsPressure} />
        <Metric label="News signal" value={corridor.components.newsSeverity} />
        <Metric label="Congestion" value={corridor.components.congestionIndex} />
        <Metric label="Volatility" value={corridor.components.historicalVolatility} />
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", color: "var(--text-muted)" }}>
      <span>{label}</span>
      <span style={{ color: "var(--text-primary)" }}>{value}</span>
    </div>
  );
}
