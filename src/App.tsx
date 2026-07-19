import { useEffect, useState, useCallback } from "react";
import "./theme.css";
import { usePolling } from "./hooks/usePolling";
import { fetchState, fetchBrief } from "./lib/api";
import { exportPolicyBrief } from "./lib/pdfExport";
import { TopBar } from "./components/TopBar";
import { ScenarioControls } from "./components/ScenarioControls";
import { CorridorCard } from "./components/CorridorCard";
import { SignalFeed } from "./components/SignalFeed";
import { RecommendationsPanel } from "./components/RecommendationsPanel";
import { ImpactBanner } from "./components/ImpactBanner";
import { InteractiveMap } from "./components/InteractiveMap";
import { AnalyticsDashboard } from "./components/AnalyticsDashboard";
import { PriceTicker } from "./components/PriceTicker";
import { BacktestPanel } from "./components/BacktestPanel";
import { Download, Map, BarChart3 } from "lucide-react";

export default function App() {
  const { data, error, loading } = usePolling(fetchState, 4000);
  const [brief, setBrief] = useState<{ text: string; generatedBy: string } | null>(null);
  const [briefLoading, setBriefLoading] = useState(false);
  const [pollKey, setPollKey] = useState(0);
  const [activeTab, setActiveTab] = useState<"dashboard" | "map" | "analytics">("dashboard");

  const loadBrief = useCallback(() => {
    setBriefLoading(true);
    fetchBrief()
      .then(setBrief)
      .catch(() => setBrief({ text: "Situation brief unavailable.", generatedBy: "template" }))
      .finally(() => setBriefLoading(false));
  }, []);

  useEffect(() => {
    loadBrief();
    const t = setInterval(loadBrief, 20000);
    return () => clearInterval(t);
  }, [loadBrief, pollKey]);

  const activeScenario = data?.corridors.find((c) => c.activeScenario)?.activeScenario ?? null;
  const activeScenarioLabel = activeScenario ? scenarioLabelFor(activeScenario) : null;

  const handleExportBrief = () => {
    if (data && brief) {
      exportPolicyBrief(
        data.corridors,
        data.recommendations,
        data.impact,
        brief.text
      );
    }
  };

  if (loading && !data) {
    return (
      <div style={{ display: "flex", height: "100vh", alignItems: "center", justifyContent: "center", fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 24, fontWeight: 600, marginBottom: 8 }}>CHOKEPOINT</div>
          <div>Initializing corridor intelligence…</div>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div style={{ display: "flex", height: "100vh", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 12, fontFamily: "var(--font-mono)", color: "var(--risk-critical)", padding: 24, textAlign: "center" }}>
        <div>Could not reach the backend API.</div>
        <div style={{ color: "var(--text-dim)", fontSize: 12 }}>Make sure the server is running on port 8787 (npm run server).</div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
      <TopBar
        overallRiskIndex={data.impact.overallRiskIndex}
        newsSource={data.newsSource}
        activeScenarioLabel={activeScenarioLabel}
      />
      <ScenarioControls activeId={activeScenario} onChange={() => setPollKey((k) => k + 1)} />

      {/* Tab Navigation */}
      <div
        style={{
          padding: "0 20px",
          borderBottom: "1px solid var(--border)",
          display: "flex",
          gap: 16,
          background: "var(--bg-base)",
        }}
      >
        {[
          { id: "dashboard", label: "Dashboard", icon: BarChart3 },
          { id: "map", label: "Map", icon: Map },
          { id: "analytics", label: "Analytics", icon: BarChart3 },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            style={{
              background: "transparent",
              border: "none",
              color: activeTab === tab.id ? "var(--accent)" : "var(--text-muted)",
              fontFamily: "var(--font-mono)",
              fontSize: 11,
              letterSpacing: 0.5,
              padding: "12px 0",
              borderBottom: activeTab === tab.id ? "2px solid var(--accent)" : "2px solid transparent",
              cursor: "pointer",
              transition: "all 0.2s",
              display: "flex",
              gap: 6,
              alignItems: "center",
            }}
          >
            <tab.icon size={14} />
            {tab.label.toUpperCase()}
          </button>
        ))}
      </div>

      <div style={{ padding: "16px 20px", overflowY: "auto", flex: 1, display: "flex", flexDirection: "column", gap: 16 }}>
        {/* Dashboard Tab */}
        {activeTab === "dashboard" && (
          <>
            {brief && (
              <div style={{ display: "flex", gap: 12 }}>
                <div
                  style={{
                    background: "var(--accent-bg)",
                    border: "1px solid var(--accent)",
                    borderRadius: "var(--radius-md)",
                    padding: "12px 16px",
                    fontSize: 13.5,
                    lineHeight: 1.5,
                    flex: 1,
                  }}
                >
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--accent)", marginBottom: 6, letterSpacing: 0.5 }}>
                    SITUATION BRIEF {briefLoading ? "· updating…" : brief.generatedBy === "claude" ? "· CLAUDE" : ""}
                  </div>
                  {brief.text}
                </div>
                <button
                  onClick={handleExportBrief}
                  style={{
                    background: "var(--accent)",
                    color: "white",
                    border: "none",
                    borderRadius: "var(--radius-md)",
                    padding: "12px 16px",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    fontFamily: "var(--font-mono)",
                    fontSize: 11,
                    fontWeight: 500,
                  }}
                >
                  <Download size={14} />
                  PDF BRIEF
                </button>
              </div>
            )}

            <ImpactBanner impact={data.impact} />
            <PriceTicker />

            <div style={{ display: "flex", gap: 16 }}>
              <div style={{ flex: 1 }}>
                <BacktestPanel onReplayScenario={() => setPollKey((k) => k + 1)} />
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
                gap: 14,
              }}
            >
              {data.corridors.map((c) => (
                <CorridorCard key={c.corridor} corridor={c} />
              ))}
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 16,
                flex: 1,
                minHeight: 420,
              }}
            >
              <SignalFeed signals={data.signals} />
              <RecommendationsPanel recommendations={data.recommendations} />
            </div>
          </>
        )}

        {/* Map Tab */}
        {activeTab === "map" && (
          <InteractiveMap corridors={data.corridors} />
        )}

        {/* Analytics Tab */}
        {activeTab === "analytics" && (
          <AnalyticsDashboard corridors={data.corridors} />
        )}
      </div>
    </div>
  );
}

function scenarioLabelFor(id: string): string {
  const map: Record<string, string> = {
    hormuz_closure: "Strait of Hormuz Partial Closure",
    red_sea_suspension: "Red Sea Shipping Suspension",
    opec_cut: "OPEC+ Emergency Production Cut",
  };
  return map[id] ?? id;
}
