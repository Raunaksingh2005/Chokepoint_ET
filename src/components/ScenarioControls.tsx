import { useEffect, useState } from "react";
import type { ScenarioMeta } from "../lib/types";
import { fetchScenarios, triggerScenario, clearScenario } from "../lib/api";

export function ScenarioControls({ activeId, onChange }: { activeId: string | null; onChange: () => void }) {
  const [scenarios, setScenarios] = useState<ScenarioMeta[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetchScenarios().then((r) => setScenarios(r.scenarios));
  }, []);

  async function handleTrigger(id: string) {
    setBusy(true);
    await triggerScenario(id);
    setBusy(false);
    onChange();
  }

  async function handleClear() {
    setBusy(true);
    await clearScenario();
    setBusy(false);
    onChange();
  }

  return (
    <div
      style={{
        display: "flex",
        gap: 8,
        alignItems: "center",
        padding: "10px 18px",
        background: "var(--bg-panel)",
        borderBottom: "1px solid var(--border)",
        flexWrap: "wrap",
      }}
    >
      <span style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "var(--text-dim)", marginRight: 4 }}>
        SIMULATE DISRUPTION:
      </span>
      {scenarios.map((s) => (
        <button
          key={s.id}
          disabled={busy}
          onClick={() => handleTrigger(s.id)}
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: 11.5,
            padding: "6px 12px",
            borderRadius: 5,
            border: `1px solid ${activeId === s.id ? "var(--risk-critical)" : "var(--border-bright)"}`,
            background: activeId === s.id ? "var(--risk-critical-bg)" : "transparent",
            color: activeId === s.id ? "var(--risk-critical)" : "var(--text-primary)",
            cursor: busy ? "wait" : "pointer",
          }}
        >
          {s.label}
        </button>
      ))}
      {activeId && (
        <button
          disabled={busy}
          onClick={handleClear}
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: 11.5,
            padding: "6px 12px",
            borderRadius: 5,
            border: "1px solid var(--border-bright)",
            background: "transparent",
            color: "var(--text-muted)",
            cursor: busy ? "wait" : "pointer",
          }}
        >
          Clear simulation
        </button>
      )}
    </div>
  );
}
