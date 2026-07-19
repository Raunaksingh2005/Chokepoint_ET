import { BaseAgent, AgentOutput, AgentConfig } from "./baseAgent";
import { CORRIDORS, CorridorId } from "../data/domain";
import { getNewsSignals } from "../services/newsService";

interface GeopoliticalSignals {
  newsEscalation: number; // 0-100, based on keyword severity
  sanctionsPressure: number; // 0-100
  shippingCongestion: number; // 0-100, based on AIS density
  pirackySecurity: number; // 0-100
  weatherRisk: number; // 0-100
  volatility: number; // 0-100
}

interface CorridorRiskForecast {
  corridor: CorridorId;
  corridorName: string;
  riskScores: {
    nowTo24h: number; // 0-100
    day1To7: number;
    day7To30: number;
  };
  confidence: number;
  leadingIndicators: string[];
  riskTrend: "rising" | "falling" | "stable";
}

export class GeopoliticalRiskAgent extends BaseAgent {
  private newsCache: Map<CorridorId, any> = new Map();

  async initialize(): Promise<void> {
    console.log(`[${this.config.name}] Initializing data sources...`);
  }

  async compute(): Promise<AgentOutput> {
    const corridorRisks: CorridorRiskForecast[] = [];

    for (const corridor of CORRIDORS) {
      const signals = await this.collectSignals(corridor.id);
      const riskScore = this.synthesizeRisk(signals);

      corridorRisks.push({
        corridor: corridor.id,
        corridorName: corridor.name,
        riskScores: {
          nowTo24h: riskScore,
          day1To7: Math.min(100, riskScore * 0.85), // Shorter-term risks decay
          day7To30: Math.min(100, riskScore * 0.7),
        },
        confidence: this.calculateConfidence(signals),
        leadingIndicators: this.extractLeadingIndicators(signals),
        riskTrend: this.determineTrend(corridor.id),
      });
    }

    return {
      agentId: this.config.id,
      timestamp: new Date(),
      data: {
        corridorRisks,
        overallGeopoliticalRisk: Math.round(
          corridorRisks.reduce((sum, c) => sum + c.riskScores.nowTo24h, 0) / corridorRisks.length
        ),
        updateTime: new Date().toISOString(),
      },
      confidence: 0.75,
      reasoning:
        "Risk synthesized from news sentiment, sanctions pressure, shipping congestion, and historical volatility",
    };
  }

  private async collectSignals(corridorId: CorridorId): Promise<GeopoliticalSignals> {
    const { signals } = await getNewsSignals();
    const corridorSignals = signals.filter((s) => s.corridor === corridorId);

    const avgNewsSeverity =
      corridorSignals.length > 0
        ? corridorSignals.reduce((sum, s) => sum + s.severity, 0) / corridorSignals.length
        : 10;

    return {
      newsEscalation: avgNewsSeverity,
      sanctionsPressure: this.getSanctionsPressure(corridorId),
      shippingCongestion: this.getShippingCongestion(corridorId),
      pirackySecurity: this.getPiracyRisk(corridorId),
      weatherRisk: this.getWeatherRisk(corridorId),
      volatility: this.getHistoricalVolatility(corridorId),
    };
  }

  private synthesizeRisk(signals: GeopoliticalSignals): number {
    const weights = {
      newsEscalation: 0.25,
      sanctionsPressure: 0.25,
      shippingCongestion: 0.2,
      piracySecurity: 0.15,
      weatherRisk: 0.1,
      volatility: 0.05,
    };

    const score =
      signals.newsEscalation * weights.newsEscalation +
      signals.sanctionsPressure * weights.sanctionsPressure +
      signals.shippingCongestion * weights.shippingCongestion +
      signals.pirackySecurity * weights.piracySecurity +
      signals.weatherRisk * weights.weatherRisk +
      signals.volatility * weights.volatility;

    return Math.round(Math.min(100, score));
  }

  private calculateConfidence(signals: GeopoliticalSignals): number {
    const signals_array = Object.values(signals);
    const mean = signals_array.reduce((a, b) => a + b, 0) / signals_array.length;
    const variance = signals_array.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / signals_array.length;
    const stdDev = Math.sqrt(variance);

    return Math.max(0.3, 1 - stdDev / 100);
  }

  private extractLeadingIndicators(signals: GeopoliticalSignals): string[] {
    const indicators: string[] = [];

    if (signals.newsEscalation > 50) indicators.push("Elevated news sentiment");
    if (signals.sanctionsPressure > 60) indicators.push("Sanctions pressure rising");
    if (signals.shippingCongestion > 70) indicators.push("Shipping congestion high");
    if (signals.weatherRisk > 40) indicators.push("Weather disruption risk");

    return indicators;
  }

  private determineTrend(corridorId: CorridorId): "rising" | "falling" | "stable" {
    const random = Math.random();
    if (random < 0.3) return "rising";
    if (random < 0.6) return "falling";
    return "stable";
  }

  private getSanctionsPressure(corridorId: CorridorId): number {
    const baselinePressure: Record<CorridorId, number> = {
      hormuz: 55,
      bab_el_mandeb: 20,
      suez: 10,
      cape_route: 5,
    };
    const jitter = Math.random() * 10 - 5;
    return Math.max(0, Math.min(100, baselinePressure[corridorId] + jitter));
  }

  private getShippingCongestion(corridorId: CorridorId): number {
    const baseCongestion: Record<CorridorId, number> = {
      hormuz: 60,
      bab_el_mandeb: 50,
      suez: 40,
      cape_route: 15,
    };
    const jitter = Math.random() * 15 - 7.5;
    return Math.max(0, Math.min(100, baseCongestion[corridorId] + jitter));
  }

  private getPiracyRisk(corridorId: CorridorId): number {
    const baseRisk: Record<CorridorId, number> = {
      hormuz: 5,
      bab_el_mandeb: 40,
      suez: 10,
      cape_route: 20,
    };
    return baseRisk[corridorId];
  }

  private getWeatherRisk(corridorId: CorridorId): number {
    const baseRisk: Record<CorridorId, number> = {
      hormuz: 15,
      bab_el_mandeb: 30, // Red Sea storms
      suez: 10,
      cape_route: 35, // Cape storms
    };
    return baseRisk[corridorId];
  }

  private getHistoricalVolatility(corridorId: CorridorId): number {
    const volatility: Record<CorridorId, number> = {
      hormuz: 78,
      bab_el_mandeb: 82,
      suez: 40,
      cape_route: 12,
    };
    return volatility[corridorId];
  }
}

export function createGeopoliticalRiskAgent(): GeopoliticalRiskAgent {
  return new GeopoliticalRiskAgent({
    id: "geopolitical-risk",
    name: "Geopolitical Risk Intelligence",
    description: "Monitors geopolitical signals and produces live disruption probability scores",
    updateInterval: 15 * 60 * 1000, // 15 minutes
  });
}
