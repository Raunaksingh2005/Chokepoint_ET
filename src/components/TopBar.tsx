import { useEffect, useState } from "react";

interface Props {
  overallRiskIndex: number | null;
  newsSource: "live" | "fallback" | "mixed" | null;
  activeScenarioLabel: string | null;
}

export function TopBar({ overallRiskIndex, newsSource, activeScenarioLabel }: Props) {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const level = overallRiskIndex == null ? null : overallRiskIndex >= 65 ? "critical" : overallRiskIndex >= 40 ? "elevated" : "stable";

  return (
    <header
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "14px 24px",
        borderBottom: "1px solid var(--border)",
        background: "var(--bg-panel)",
        flexWrap: "wrap",
        gap: 12,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 7,
            background: "linear-gradient(135deg, var(--accent), #2c5fc4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "var(--font-display)",
            fontWeight: 700,
            fontSize: 15,
            color: "#fff",
            flexShrink: 0,
          }}
        >
          C
        </div>
        <div>
          <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 18, letterSpacing: 0.3 }}>
            CHOKEPOINT
          </div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-dim)", letterSpacing: 0.5 }}>
            ENERGY CORRIDOR INTELLIGENCE · INDIA
          </div>
        </div>
      </div>

      {activeScenarioLabel && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "6px 12px",
            borderRadius: 20,
            background: "var(--risk-critical-bg)",
            border: "1px solid var(--risk-critical)",
            animation: "slide-in 0.3s ease",
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: "50%",
              background: "var(--risk-critical)",
              animation: "blink-dot 1s infinite",
            }}
          />
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--risk-critical)", fontWeight: 600 }}>
            SIMULATING: {activeScenarioLabel.toUpperCase()}
          </span>
        </div>
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: newsSource === "live" ? "var(--risk-stable)" : newsSource === "mixed" ? "var(--risk-elevated)" : "var(--text-dim)",
            }}
          />
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-muted)" }}>
            {newsSource === "live" ? "LIVE FEED" : newsSource === "mixed" ? "PARTIAL LIVE FEED" : "REFERENCE FEED"}
          </span>
        </div>

        {overallRiskIndex != null && (
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-dim)" }}>GLOBAL RISK INDEX</span>
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontWeight: 600,
                fontSize: 15,
                color: level === "critical" ? "var(--risk-critical)" : level === "elevated" ? "var(--risk-elevated)" : "var(--risk-stable)",
              }}
            >
              {overallRiskIndex}
            </span>
          </div>
        )}

        <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text-dim)" }}>
          {now.toLocaleTimeString("en-IN", { hour12: false })} IST
        </div>
      </div>
    </header>
  );
}
