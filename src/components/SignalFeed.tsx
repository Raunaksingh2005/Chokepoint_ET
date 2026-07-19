import type { NewsSignal } from "../lib/types";

function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function severityColor(sev: number): string {
  if (sev >= 60) return "var(--risk-critical)";
  if (sev >= 30) return "var(--risk-elevated)";
  return "var(--risk-stable)";
}

export function SignalFeed({ signals }: { signals: NewsSignal[] }) {
  const sorted = [...signals].sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  return (
    <div
      style={{
        background: "var(--bg-inset)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-md)",
        display: "flex",
        flexDirection: "column",
        height: "100%",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          padding: "10px 14px",
          borderBottom: "1px solid var(--border)",
          fontFamily: "var(--font-mono)",
          fontSize: 11,
          color: "var(--text-dim)",
          letterSpacing: 0.5,
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        <span>SIGNAL FEED</span>
        <span>{signals.length} ACTIVE</span>
      </div>
      <div style={{ overflowY: "auto", flex: 1, padding: "6px 0" }}>
        {sorted.map((s) => (
          <a
            key={s.id}
            href={s.url}
            target="_blank"
            rel="noreferrer"
            style={{
              display: "block",
              padding: "9px 14px",
              borderBottom: "1px solid var(--border)",
              textDecoration: "none",
              color: "inherit",
              animation: "slide-in 0.3s ease",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: severityColor(s.severity),
                  flexShrink: 0,
                }}
              />
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-dim)" }}>
                {timeAgo(s.publishedAt)} · {s.source} {s.live ? "· LIVE" : "· REF"}
              </span>
            </div>
            <div style={{ fontSize: 13, lineHeight: 1.4, color: "var(--text-primary)" }}>{s.headline}</div>
          </a>
        ))}
      </div>
    </div>
  );
}
