import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { TrendingUp, AlertTriangle, CheckCircle } from "lucide-react";
import type { CorridorRisk } from "../lib/types";

interface AnalyticsDashboardProps {
  corridors: CorridorRisk[];
}

export function AnalyticsDashboard({ corridors }: AnalyticsDashboardProps) {
  const avgRisk = Math.round(corridors.reduce((sum, c) => sum + c.score, 0) / corridors.length);
  const criticalCount = corridors.filter((c) => c.level === "critical").length;
  const elevatedCount = corridors.filter((c) => c.level === "elevated").length;
  const stableCount = corridors.filter((c) => c.level === "stable").length;

  const riskDistribution = [
    { name: "Stable", value: stableCount, color: "#10b981" },
    { name: "Elevated", value: elevatedCount, color: "#f59e0b" },
    { name: "Critical", value: criticalCount, color: "#dc2626" },
  ];

  const historicalData = Array.from({ length: 24 }).map((_, i) => {
    const avg = corridors.reduce(
      (sum, c) => sum + (c.trend[i] ?? corridors.reduce((s, cc) => s + cc.score, 0) / corridors.length),
      0
    ) / corridors.length;
    return { time: `${i}h`, risk: Math.round(avg) };
  });


  return (
    <div
      style={{
        background: "var(--bg-secondary)",
        border: "1px solid var(--border-color)",
        borderRadius: "var(--radius-md)",
        padding: "16px",
        display: "flex",
        flexDirection: "column",
        gap: 20,
      }}
    >
      {/* Header */}
      <div>
        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: 11,
            color: "var(--accent)",
            letterSpacing: 0.5,
            marginBottom: 12,
          }}
        >
          RISK ANALYTICS DASHBOARD
        </div>

        {/* Key Metrics Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
            gap: 12,
          }}
        >
          {/* Average Risk */}
          <div
            style={{
              background: "rgba(139, 92, 246, 0.1)",
              border: "1px solid rgba(139, 92, 246, 0.2)",
              borderRadius: "8px",
              padding: "12px",
            }}
          >
            <div
              style={{
                fontSize: 10,
                color: "var(--text-muted)",
                fontFamily: "var(--font-mono)",
                marginBottom: 6,
              }}
            >
              AVG RISK
            </div>
            <div style={{ fontSize: 24, fontWeight: 600, color: "var(--accent)" }}>{avgRisk}</div>
            <div style={{ fontSize: 9, color: "var(--text-dim)", marginTop: 4 }}>
              {avgRisk >= 65 ? "Critical" : avgRisk >= 40 ? "Elevated" : "Stable"}
            </div>
          </div>

          {/* Stable */}
          <div
            style={{
              background: "rgba(16, 185, 129, 0.1)",
              border: "1px solid rgba(16, 185, 129, 0.2)",
              borderRadius: "8px",
              padding: "12px",
            }}
          >
            <div
              style={{
                fontSize: 10,
                color: "var(--text-muted)",
                fontFamily: "var(--font-mono)",
                marginBottom: 6,
              }}
            >
              STABLE
            </div>
            <div style={{ fontSize: 20, fontWeight: 600, color: "#10b981" }}>{stableCount}/4</div>
            <CheckCircle size={14} style={{ marginTop: 4, color: "#10b981" }} />
          </div>

          {/* Elevated */}
          <div
            style={{
              background: "rgba(245, 158, 11, 0.1)",
              border: "1px solid rgba(245, 158, 11, 0.2)",
              borderRadius: "8px",
              padding: "12px",
            }}
          >
            <div
              style={{
                fontSize: 10,
                color: "var(--text-muted)",
                fontFamily: "var(--font-mono)",
                marginBottom: 6,
              }}
            >
              ELEVATED
            </div>
            <div style={{ fontSize: 20, fontWeight: 600, color: "#f59e0b" }}>{elevatedCount}/4</div>
            <AlertTriangle size={14} style={{ marginTop: 4, color: "#f59e0b" }} />
          </div>

          {/* Critical */}
          <div
            style={{
              background: "rgba(220, 38, 38, 0.1)",
              border: "1px solid rgba(220, 38, 38, 0.2)",
              borderRadius: "8px",
              padding: "12px",
            }}
          >
            <div
              style={{
                fontSize: 10,
                color: "var(--text-muted)",
                fontFamily: "var(--font-mono)",
                marginBottom: 6,
              }}
            >
              CRITICAL
            </div>
            <div style={{ fontSize: 20, fontWeight: 600, color: "#dc2626" }}>{criticalCount}/4</div>
            <TrendingUp size={14} style={{ marginTop: 4, color: "#dc2626" }} />
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {/* Risk Distribution Pie */}
        <div>
          <div style={{ fontSize: 10, color: "var(--text-muted)", marginBottom: 12, fontFamily: "var(--font-mono)" }}>
            RISK DISTRIBUTION
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={riskDistribution} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={2} dataKey="value">
                {riskDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `${value} corridor${value !== 1 ? "s" : ""}`} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* 24-Hour Risk Trend */}
        <div>
          <div style={{ fontSize: 10, color: "var(--text-muted)", marginBottom: 12, fontFamily: "var(--font-mono)" }}>
            24H TREND
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={historicalData}>
              <defs>
                <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="time" tick={{ fontSize: 10 }} stroke="var(--text-muted)" />
              <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} stroke="var(--text-muted)" />
              <Tooltip
                contentStyle={{
                  background: "var(--bg-primary)",
                  border: "1px solid var(--border-color)",
                  borderRadius: "4px",
                }}
              />
              <Area type="monotone" dataKey="risk" stroke="#8b5cf6" fill="url(#colorRisk)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Corridor Component Breakdown */}
      <div>
        <div style={{ fontSize: 10, color: "var(--text-muted)", marginBottom: 12, fontFamily: "var(--font-mono)" }}>
          COMPONENT ANALYSIS
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {corridors.map((corridor) => (
            <div
              key={corridor.corridor}
              style={{
                background: "rgba(139, 92, 246, 0.05)",
                border: "1px solid var(--border-color)",
                borderRadius: "6px",
                padding: "10px",
                fontSize: 11,
              }}
            >
              <div style={{ fontWeight: 500, color: "var(--text-primary)", marginBottom: 6 }}>
                {corridor.name}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 9, color: "var(--text-muted)" }}>
                  <span>Sanctions</span>
                  <span style={{ color: "var(--accent)" }}>{corridor.components.sanctionsPressure}%</span>
                </div>
                <div
                  style={{
                    width: "100%",
                    height: 4,
                    background: "rgba(0,0,0,0.3)",
                    borderRadius: 2,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${corridor.components.sanctionsPressure}%`,
                      height: "100%",
                      background: "#f59e0b",
                    }}
                  />
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 9, color: "var(--text-muted)" }}>
                  <span>News Severity</span>
                  <span style={{ color: "var(--accent)" }}>{corridor.components.newsSeverity}%</span>
                </div>
                <div
                  style={{
                    width: "100%",
                    height: 4,
                    background: "rgba(0,0,0,0.3)",
                    borderRadius: 2,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${corridor.components.newsSeverity}%`,
                      height: "100%",
                      background: "#ef4444",
                    }}
                  />
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 9, color: "var(--text-muted)" }}>
                  <span>Congestion</span>
                  <span style={{ color: "var(--accent)" }}>{corridor.components.congestionIndex}%</span>
                </div>
                <div
                  style={{
                    width: "100%",
                    height: 4,
                    background: "rgba(0,0,0,0.3)",
                    borderRadius: 2,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${corridor.components.congestionIndex}%`,
                      height: "100%",
                      background: "#3b82f6",
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
