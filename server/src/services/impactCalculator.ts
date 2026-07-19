import { CorridorRisk } from "./riskEngine.js";
import { AVG_DAILY_IMPORT_BARRELS, SPR_COVER_DAYS_BASELINE } from "../data/domain.js";

const MCKINSEY_STABILIZATION_GAP_DAYS = 47;
const CRISIS_PRICE_PREMIUM_PCT = 8; // documented reference point from the brief
const ASSUMED_BRENT_BASELINE_USD = 75; // stated assumption, editable

export interface ImpactEstimate {
  overallRiskIndex: number;
  daysOfStabilizationSaved: number;
  estimatedDailySavingsUsd: number;
  estimatedTotalSavingsUsd: number;
  sprCoverDaysBaseline: number;
  assumptions: string[];
}

export function computeImpact(corridors: CorridorRisk[]): ImpactEstimate {
  const overallRiskIndex = Math.round(
    corridors.reduce((sum, c) => sum + c.score, 0) / corridors.length
  );

  const captureFraction = Math.min(1, overallRiskIndex / 100);
  const daysOfStabilizationSaved = Math.round(MCKINSEY_STABILIZATION_GAP_DAYS * captureFraction * 0.6 * 10) / 10;

  const priceImpactUsdPerBarrel = (ASSUMED_BRENT_BASELINE_USD * CRISIS_PRICE_PREMIUM_PCT) / 100;
  const estimatedDailySavingsUsd = Math.round(priceImpactUsdPerBarrel * AVG_DAILY_IMPORT_BARRELS);
  const estimatedTotalSavingsUsd = Math.round(estimatedDailySavingsUsd * daysOfStabilizationSaved);

  return {
    overallRiskIndex,
    daysOfStabilizationSaved,
    estimatedDailySavingsUsd,
    estimatedTotalSavingsUsd,
    sprCoverDaysBaseline: SPR_COVER_DAYS_BASELINE,
    assumptions: [
      `McKinsey: economies without automated rerouting stabilise ${MCKINSEY_STABILIZATION_GAP_DAYS} days slower on average.`,
      `Assumes this system captures 60% of that gap, scaled by current overall risk index (${overallRiskIndex}/100).`,
      `Price impact assumes an ${CRISIS_PRICE_PREMIUM_PCT}% crisis premium on a $${ASSUMED_BRENT_BASELINE_USD}/bbl Brent baseline, applied to ~${(AVG_DAILY_IMPORT_BARRELS / 1_000_000).toFixed(1)}M bbl/day of Indian crude imports.`,
      `SPR cover baseline: ${SPR_COVER_DAYS_BASELINE} days of national consumption (stated in brief).`,
    ],
  };
}
