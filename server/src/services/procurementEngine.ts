import { SUPPLIERS, Supplier } from "../data/domain.js";
import { CorridorRisk } from "./riskEngine.js";

export interface ProcurementRecommendation {
  supplierId: string;
  name: string;
  country: string;
  grade: string;
  corridor: string;
  score: number; // 0-100, higher = better choice right now
  corridorRiskExposure: number;
  priceDifferentialUsd: number;
  tankerAvailabilityIndex: number;
  destPortCongestionIndex: number;
  refineryGradeCompatibility: number;
  transitDays: number;
  rankChange: "up" | "down" | "same";
}

const WEIGHTS = { price: 0.25, tanker: 0.15, portCongestion: 0.1, refineryFit: 0.2, corridorRisk: 0.3 };

let lastRanking: Record<string, number> = {};

function normalizePrice(diff: number): number {
  const clamped = Math.max(-8, Math.min(4, diff));
  return ((4 - clamped) / 12) * 100;
}

export function rankProcurementOptions(corridorRisks: CorridorRisk[]): ProcurementRecommendation[] {
  const riskByCorridor = new Map(corridorRisks.map((c) => [c.corridor, c.score]));

  const available = SUPPLIERS.filter((s) => !s.sanctioned);

  const scored = available.map((s: Supplier) => {
    const corridorRiskExposure = riskByCorridor.get(s.corridor) ?? 30;
    const priceScore = normalizePrice(s.priceDifferentialUsd);
    const portScore = 100 - s.destPortCongestionIndex;
    const riskScore = 100 - corridorRiskExposure;

    const score =
      priceScore * WEIGHTS.price +
      s.tankerAvailabilityIndex * WEIGHTS.tanker +
      portScore * WEIGHTS.portCongestion +
      s.refineryGradeCompatibility * WEIGHTS.refineryFit +
      riskScore * WEIGHTS.corridorRisk;

    return {
      supplierId: s.id,
      name: s.name,
      country: s.country,
      grade: s.grade,
      corridor: s.corridor,
      score: Math.round(score),
      corridorRiskExposure,
      priceDifferentialUsd: s.priceDifferentialUsd,
      tankerAvailabilityIndex: s.tankerAvailabilityIndex,
      destPortCongestionIndex: s.destPortCongestionIndex,
      refineryGradeCompatibility: s.refineryGradeCompatibility,
      transitDays: s.transitDays,
    };
  });

  scored.sort((a, b) => b.score - a.score);

  const withRankChange: ProcurementRecommendation[] = scored.map((s, idx) => {
    const prevRank = lastRanking[s.supplierId];
    let rankChange: ProcurementRecommendation["rankChange"] = "same";
    if (prevRank !== undefined) {
      if (idx < prevRank) rankChange = "up";
      else if (idx > prevRank) rankChange = "down";
    }
    return { ...s, rankChange };
  });

  lastRanking = Object.fromEntries(withRankChange.map((s, idx) => [s.supplierId, idx]));

  return withRankChange;
}
