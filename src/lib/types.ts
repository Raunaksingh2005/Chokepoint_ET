export type CorridorId = "hormuz" | "bab_el_mandeb" | "suez" | "cape_route";
export type RiskLevel = "stable" | "elevated" | "critical";

export interface CorridorRisk {
  corridor: CorridorId;
  name: string;
  score: number;
  level: RiskLevel;
  components: {
    sanctionsPressure: number;
    newsSeverity: number;
    congestionIndex: number;
    historicalVolatility: number;
  };
  trend: number[];
  activeScenario: string | null;
}

export interface NewsSignal {
  id: string;
  corridor: CorridorId;
  headline: string;
  source: string;
  url: string;
  publishedAt: string;
  severity: number;
  live: boolean;
}

export interface ProcurementRecommendation {
  supplierId: string;
  name: string;
  country: string;
  grade: string;
  corridor: string;
  score: number;
  corridorRiskExposure: number;
  priceDifferentialUsd: number;
  tankerAvailabilityIndex: number;
  destPortCongestionIndex: number;
  refineryGradeCompatibility: number;
  transitDays: number;
  rankChange: "up" | "down" | "same";
}

export interface ImpactEstimate {
  overallRiskIndex: number;
  daysOfStabilizationSaved: number;
  estimatedDailySavingsUsd: number;
  estimatedTotalSavingsUsd: number;
  sprCoverDaysBaseline: number;
  assumptions: string[];
}

export interface StateResponse {
  corridors: CorridorRisk[];
  newsSource: "live" | "fallback" | "mixed";
  signals: NewsSignal[];
  recommendations: ProcurementRecommendation[];
  impact: ImpactEstimate;
  updatedAt: string;
}

export interface ScenarioMeta {
  id: string;
  label: string;
  corridor: CorridorId | null;
}
