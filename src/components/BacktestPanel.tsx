import { useState } from "react";
import { ChevronRight } from "lucide-react";

interface HistoricalEvent {
  id: string;
  name: string;
  date: string;
  description: string;
  impactedCorridor: string;
  riskSpike: number;
  durationDays: number;
}

const HISTORICAL_EVENTS: HistoricalEvent[] = [
  {
    id: "jan-2025-red-sea",
    name: "Jan 2025: Red Sea Escalation",
    date: "Jan 2025",
    description: "Houthi attacks on commercial shipping intensified, disrupting major trade routes.",
    impactedCorridor: "bab_el_mandeb",
    riskSpike: 65,
    durationDays: 18,
  },
  {
    id: "apr-2024-hormuz",
    name: "Apr 2024: Hormuz Tensions",
    date: "Apr 2024",
    description: "Regional military escalation led to shipping insurance premiums doubling.",
    impactedCorridor: "hormuz",
    riskSpike: 58,
    durationDays: 14,
  },
  {
    id: "mar-2023-suez-block",
    name: "Mar 2023: Suez Congestion",
    date: "Mar 2023",
    description: "Ever Given incident anniversary spike; multiple vessels queued.",
    impactedCorridor: "suez",
    riskSpike: 42,
    durationDays: 7,
  },
];

interface BacktestPanelProps {
  onReplayScenario?: (corridorId: string) => void;
}

export function BacktestPanel({ onReplayScenario }: BacktestPanelProps) {
  const [selectedEvent, setSelectedEvent] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div
      style={{
        background: "var(--bg-secondary)",
        border: "1px solid var(--border-color)",
        borderRadius: "var(--radius-md)",
        padding: "12px 16px",
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}
    >
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        style={{
          background: "transparent",
          border: "none",
          color: "var(--accent)",
          fontFamily: "var(--font-mono)",
          fontSize: 10,
          letterSpacing: 0.5,
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: 6,
          padding: 0,
        }}
      >
        <ChevronRight size={14} style={{ transform: isExpanded ? "rotate(90deg)" : "rotate(0deg)", transition: "transform 0.2s" }} />
        HISTORICAL BACKTESTS
      </button>

      {isExpanded && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {HISTORICAL_EVENTS.map((event) => (
            <div
              key={event.id}
              onClick={() => setSelectedEvent(selectedEvent === event.id ? null : event.id)}
              style={{
                background: selectedEvent === event.id ? "rgba(139, 92, 246, 0.1)" : "rgba(139, 92, 246, 0.05)",
                border: `1px solid ${selectedEvent === event.id ? "var(--accent)" : "var(--border-color)"}`,
                borderRadius: "4px",
                padding: "8px 10px",
                cursor: "pointer",
                transition: "all 0.2s",
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 500, color: "var(--text-primary)" }}>{event.name}</div>
              <div style={{ fontSize: 9, color: "var(--text-muted)", marginTop: 4 }}>{event.description}</div>

              {selectedEvent === event.id && (
                <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 6 }}>
                  <div style={{ fontSize: 9, color: "var(--text-dim)" }}>
                    <div>
                      <strong>Risk Spike:</strong> +{event.riskSpike} points
                    </div>
                    <div>
                      <strong>Duration:</strong> ~{event.durationDays} days
                    </div>
                    <div>
                      <strong>Corridor:</strong> {event.impactedCorridor}
                    </div>
                  </div>

                  <button
                    onClick={() => onReplayScenario?.(event.impactedCorridor)}
                    style={{
                      background: "var(--accent)",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      padding: "6px 10px",
                      fontSize: 10,
                      fontFamily: "var(--font-mono)",
                      cursor: "pointer",
                      fontWeight: 500,
                    }}
                  >
                    → Replay Scenario
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {!isExpanded && (
        <div style={{ fontSize: 9, color: "var(--text-muted)" }}>
          {HISTORICAL_EVENTS.length} past events available for backtest analysis
        </div>
      )}
    </div>
  );
}
