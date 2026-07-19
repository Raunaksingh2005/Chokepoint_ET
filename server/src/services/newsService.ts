import { CORRIDORS, CorridorId } from "../data/domain.js";

export interface NewsSignal {
  id: string;
  corridor: CorridorId;
  headline: string;
  source: string;
  url: string;
  publishedAt: string;
  severity: number; // 0-100, derived from keyword scoring
  live: boolean; // true if pulled from GDELT, false if fallback
}

const SEVERITY_KEYWORDS: { term: string; weight: number }[] = [
  { term: "attack", weight: 35 },
  { term: "strike", weight: 30 },
  { term: "sanction", weight: 25 },
  { term: "seize", weight: 30 },
  { term: "seized", weight: 30 },
  { term: "explosion", weight: 35 },
  { term: "blockade", weight: 40 },
  { term: "closure", weight: 35 },
  { term: "closed", weight: 30 },
  { term: "tension", weight: 15 },
  { term: "military", weight: 20 },
  { term: "missile", weight: 35 },
  { term: "drone", weight: 25 },
  { term: "disrupt", weight: 25 },
  { term: "halt", weight: 25 },
  { term: "warning", weight: 12 },
];

function scoreSeverity(headline: string): number {
  const lower = headline.toLowerCase();
  let score = 8; // baseline: any relevant hit carries some weight
  for (const { term, weight } of SEVERITY_KEYWORDS) {
    if (lower.includes(term)) score += weight;
  }
  return Math.min(100, score);
}

const FALLBACK_SIGNALS: Omit<NewsSignal, "id" | "live">[] = [
  {
    corridor: "hormuz",
    headline: "US tightens sanctions enforcement on Iranian crude exports, targeting shadow fleet tankers",
    source: "Reuters (reference)",
    url: "https://www.reuters.com",
    publishedAt: new Date(Date.now() - 3 * 3600_000).toISOString(),
    severity: scoreSeverity("sanctions enforcement Iranian crude shadow fleet"),
  },
  {
    corridor: "hormuz",
    headline: "Maritime security firms report elevated tension signals in the Persian Gulf shipping lanes",
    source: "Lloyd's List (reference)",
    url: "https://lloydslist.com",
    publishedAt: new Date(Date.now() - 7 * 3600_000).toISOString(),
    severity: scoreSeverity("tension Persian Gulf shipping lanes"),
  },
  {
    corridor: "bab_el_mandeb",
    headline: "Houthi forces claim drone strike near Red Sea shipping corridor, tankers reroute",
    source: "Maritime Bulletin (reference)",
    url: "https://maritimebulletin.net",
    publishedAt: new Date(Date.now() - 5 * 3600_000).toISOString(),
    severity: scoreSeverity("drone strike Red Sea tankers reroute"),
  },
  {
    corridor: "suez",
    headline: "Suez Canal Authority reports normal transit volumes, no disruption to schedules",
    source: "Suez Canal Authority (reference)",
    url: "https://www.suezcanal.gov.eg",
    publishedAt: new Date(Date.now() - 12 * 3600_000).toISOString(),
    severity: scoreSeverity("normal transit volumes"),
  },
  {
    corridor: "cape_route",
    headline: "Cape of Good Hope route sees higher tanker traffic as shippers avoid Red Sea risk",
    source: "TradeWinds (reference)",
    url: "https://www.tradewindsnews.com",
    publishedAt: new Date(Date.now() - 20 * 3600_000).toISOString(),
    severity: scoreSeverity("higher tanker traffic avoid Red Sea risk"),
  },
];

let cache: { at: number; signals: NewsSignal[] } | null = null;
const CACHE_MS = 90_000;

async function fetchGdeltForCorridor(corridor: CorridorId): Promise<NewsSignal[]> {
  const meta = CORRIDORS.find((c) => c.id === corridor)!;
  const query = encodeURIComponent(meta.newsQueryTerms.join(" OR "));
  const url = `https://api.gdeltproject.org/api/v2/doc/doc?query=${query}&mode=ArtList&maxrecords=6&format=json&sort=DateDesc`;

  const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
  if (!res.ok) throw new Error(`GDELT ${res.status}`);
  const data = (await res.json()) as { articles?: any[] };
  if (!data.articles || data.articles.length === 0) throw new Error("empty");

  return data.articles.slice(0, 5).map((a, i) => ({
    id: `${corridor}-${a.url ?? i}`,
    corridor,
    headline: a.title ?? "Untitled",
    source: a.domain ?? "unknown",
    url: a.url ?? "#",
    publishedAt: a.seendate ?? new Date().toISOString(),
    severity: scoreSeverity(a.title ?? ""),
    live: true,
  }));
}

export async function getNewsSignals(): Promise<{ signals: NewsSignal[]; source: "live" | "fallback" | "mixed" }> {
  if (cache && Date.now() - cache.at < CACHE_MS) {
    const anyLive = cache.signals.some((s) => s.live);
    return { signals: cache.signals, source: anyLive ? (cache.signals.every((s) => s.live) ? "live" : "mixed") : "fallback" };
  }

  const results: NewsSignal[] = [];
  let liveCount = 0;

  const fetchPromises = CORRIDORS.map(async (corridor) => {
    try {
      const live = await fetchGdeltForCorridor(corridor.id);
      if (live.length > 0) {
        return { live, fallback: null };
      }
      throw new Error("no live results");
    } catch {
      const fallback = FALLBACK_SIGNALS.filter((s) => s.corridor === corridor.id).map((s, i) => ({
        ...s,
        id: `${corridor.id}-fallback-${i}`,
        live: false,
      }));
      return { live: null, fallback };
    }
  });

  const outcomes = await Promise.all(fetchPromises);

  for (const outcome of outcomes) {
    if (outcome.live) {
      results.push(...outcome.live);
      liveCount++;
    } else if (outcome.fallback) {
      results.push(...outcome.fallback);
    }
  }

  cache = { at: Date.now(), signals: results };
  const source = liveCount === 0 ? "fallback" : liveCount === CORRIDORS.length ? "live" : "mixed";
  return { signals: results, source };
}
