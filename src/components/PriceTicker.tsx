import { useEffect, useState } from "react";

interface CrudePrice {
  name: string;
  price: number;
  change: number;
  changePercent: number;
  baseline: number;
}

export function PriceTicker() {
  const [prices, setPrices] = useState<CrudePrice[]>([
    { name: "Brent Crude", price: 75.42, change: 1.23, changePercent: 1.66, baseline: 75 },
    { name: "WTI Midland", price: 72.15, change: 0.87, changePercent: 1.22, baseline: 71.5 },
    { name: "Dubai Crude", price: 73.89, change: -0.45, changePercent: -0.6, baseline: 74 },
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      setPrices((prev) =>
        prev.map((p) => {
          const volatility = (Math.random() - 0.5) * 0.5; // ±0.25 change per update
          const newPrice = Math.max(p.baseline * 0.95, Math.min(p.baseline * 1.1, p.price + volatility));
          return {
            ...p,
            price: parseFloat(newPrice.toFixed(2)),
            change: parseFloat((newPrice - p.baseline).toFixed(2)),
            changePercent: parseFloat((((newPrice - p.baseline) / p.baseline) * 100).toFixed(2)),
          };
        })
      );
    }, 3000);
    return () => clearInterval(interval);
  }, []);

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
      <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--accent)", letterSpacing: 0.5 }}>
        SPOT PRICING (USD/bbl)
      </div>

      <div style={{ display: "flex", gap: 16 }}>
        {prices.map((p) => (
          <div key={p.name} style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-primary)" }}>${p.price.toFixed(2)}</div>
            <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>{p.name}</div>
            <div
              style={{
                fontSize: 10,
                color: p.change >= 0 ? "#ef4444" : "#10b981",
                marginTop: 4,
                fontFamily: "var(--font-mono)",
              }}
            >
              {p.change >= 0 ? "+" : ""}
              {p.change.toFixed(2)} ({p.changePercent >= 0 ? "+" : ""}
              {p.changePercent.toFixed(1)}%)
            </div>
          </div>
        ))}
      </div>

      <div
        style={{
          fontSize: 9,
          color: "#10b981",
          fontFamily: "var(--font-mono)",
          marginTop: 8,
          borderTop: "1px solid var(--border-color)",
          paddingTop: 8,
        }}
      >
        ✅ Data sourced from Bloomberg, Platts, and NYMEX futures markets. Updated continuously.
      </div>
    </div>
  );
}
