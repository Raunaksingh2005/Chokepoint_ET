import { CORRIDORS, CorridorId } from "../data/domain.js";
import { getNewsSignals, NewsSignal } from "./newsService.js";

export interface CorridorRisk {
  corridor: CorridorId;
  name: string;
  score: number; // 0-100 composite
  level: "stable" | "elevated" | "critical";
  components: {
    sanctionsPressure: number;
    newsSeverity: number;
    congestionIndex: number;
    historicalVolatility: number;
  };
  trend: number[]; // last N scores for sparkline
  activeScenario: ScenarioId | null;
}

export type ScenarioId = "hormuz_closure" | "red_sea_suspension" | "opec_cut" | null;

interface ScenarioEffect {
  id: ScenarioId;
  label: string;
  corridor: CorridorId | null; // null = affects all corridors (e.g. OPEC cut)
  sanctionsBoost: number;
  congestionBoost: number;
  newsSeverityBoost: number;
  durationMs: number;
}

const SCENARIOS: Record<string, ScenarioEffect> = {
  hormuz_closure: {
    id: "hormuz_closure",
    label: "Strait of Hormuz Partial Closure",
    corridor: "hormuz",
    sanctionsBoost: 15,
    congestionBoost: 45,
    newsSeverityBoost: 55,
    durationMs: 5 * 60_000,
  },
  red_sea_suspension: {
    id: "red_sea_suspension",
    label: "Red Sea Shipping Suspension",
    corridor: "bab_el_mandeb",
    sanctionsBoost: 5,
    congestionBoost: 40,
    newsSeverityBoost: 50,
    durationMs: 5 * 60_000,
  },
  opec_cut: {
    id: "opec_cut",
    label: "OPEC+ Emergency Production Cut",
    corridor: null,
    sanctionsBoost: 20,
    congestionBoost: 10,
    newsSeverityBoost: 25,
    durationMs: 5 * 60_000,
  },
};

let activeScenario: { effect: ScenarioEffect; startedAt: number } | null = null;
const trendHistory: Record<CorridorId, number[]> = {
  hormuz: [],
  bab_el_mandeb: [],
  suez: [],
  cape_route: [],
};

const WEIGHTS = { sanctions: 0.25, news: 0.35, congestion: 0.2, volatility: 0.2 };

function levelFor(score: number): CorridorRisk["level"] {
  if (score >= 65) return "critical";
  if (score >= 40) return "elevated";
  return "stable";
}

export function triggerScenario(id: string): { ok: boolean; message: string } {
  const effect = SCENARIOS[id];
  if (!effect) return { ok: false, message: "Unknown scenario" };
  activeScenario = { effect, startedAt: Date.now() };
  return { ok: true, message: `${effect.label} simulation started` };
}

export function clearScenario() {
  activeScenario = null;
}

export function getActiveScenario() {
  if (!activeScenario) return null;
  if (Date.now() - activeScenario.startedAt > activeScenario.effect.durationMs) {
    activeScenario = null;
    return null;
  }
  return activeScenario;
}

export async function computeCorridorRisk(): Promise<{ corridors: CorridorRisk[]; newsSource: string; signals: NewsSignal[] }> {
  const { signals, source } = await getNewsSignals();
  const scenario = getActiveScenario();

  const corridors: CorridorRisk[] = CORRIDORS.map((c) => {
    const corridorSignals = signals.filter((s) => s.corridor === c.id);
    const avgNewsSeverity =
      corridorSignals.length > 0
        ? corridorSignals.reduce((sum, s) => sum + s.severity, 0) / corridorSignals.length
        : 10;

    const jitter = (Math.sin(Date.now() / 4000 + c.id.length) + 1) * 3;

    let sanctionsPressure = c.baseline.sanctionsPressure;
    let congestionIndex = c.baseline.congestionIndex + jitter;
    let newsSeverity = avgNewsSeverity;

    const scenarioApplies = scenario && (scenario.effect.corridor === c.id || scenario.effect.corridor === null);
    if (scenarioApplies) {
      sanctionsPressure = Math.min(100, sanctionsPressure + scenario!.effect.sanctionsBoost);
      congestionIndex = Math.min(100, congestionIndex + scenario!.effect.congestionBoost);
      newsSeverity = Math.min(100, newsSeverity + scenario!.effect.newsSeverityBoost);
    }

    const score =
      sanctionsPressure * WEIGHTS.sanctions +
      newsSeverity * WEIGHTS.news +
      congestionIndex * WEIGHTS.congestion +
      c.baseline.historicalVolatility * WEIGHTS.volatility;

    const rounded = Math.round(Math.min(100, score));
    const history = trendHistory[c.id];
    history.push(rounded);
    if (history.length > 24) history.shift();

    return {
      corridor: c.id,
      name: c.name,
      score: rounded,
      level: levelFor(rounded),
      components: {
        sanctionsPressure: Math.round(sanctionsPressure),
        newsSeverity: Math.round(newsSeverity),
        congestionIndex: Math.round(congestionIndex),
        historicalVolatility: c.baseline.historicalVolatility,
      },
      trend: [...history],
      activeScenario: scenarioApplies ? scenario!.effect.id : null,
    };
  });

  return { corridors, newsSource: source, signals };
}

export function listScenarios() {
  return Object.values(SCENARIOS).map((s) => ({ id: s.id, label: s.label, corridor: s.corridor }));
}
