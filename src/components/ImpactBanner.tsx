import type { ImpactEstimate } from "../lib/types";

function formatUsd(n: number): string {
  if (Math.abs(n) >= 1_000_000_000) return `$${(n / 1_000_000_000).toFixed(2)}B`;
  if (Math.abs(n) >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  return `$${n.toLocaleString()}`;
}

export function ImpactBanner({ impact }: { impact: ImpactEstimate }) {
  return (
    <div
      style={{
        background: "var(--bg-panel-raised)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-md)",
        padding: "14px 18px",
        display: "flex",
        gap: 28,
        flexWrap: "wrap",
        alignItems: "center",
      }}
    >
      <div style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "var(--text-dim)", letterSpacing: 0.5 }}>
        MODELED IMPACT (SEE ASSUMPTIONS)
      </div>
      <Stat label="Stabilization time saved" value={`${impact.daysOfStabilizationSaved}d`} />
      <Stat label="Est. avoided cost / day" value={formatUsd(impact.estimatedDailySavingsUsd)} />
      <Stat label="Est. total avoided cost" value={formatUsd(impact.estimatedTotalSavingsUsd)} accent />
      <Stat label="SPR cover baseline" value={`${impact.sprCoverDaysBaseline}d`} />
      <details style={{ marginLeft: "auto", fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-muted)" }}>
        <summary style={{ cursor: "pointer", color: "var(--accent)" }}>assumptions</summary>
        <ul style={{ margin: "8px 0 0", paddingLeft: 16, maxWidth: 420 }}>
          {impact.assumptions.map((a, i) => (
            <li key={i} style={{ marginBottom: 4 }}>
              {a}
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div>
      <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-dim)" }}>{label}</div>
      <div
        style={{
          fontFamily: "var(--font-display)",
          fontWeight: 700,
          fontSize: 19,
          color: accent ? "var(--risk-stable)" : "var(--text-primary)",
        }}
      >
        {value}
      </div>
    </div>
  );
}
