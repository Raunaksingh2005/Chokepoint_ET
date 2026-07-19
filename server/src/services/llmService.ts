import { CorridorRisk } from "./riskEngine.js";
import { ProcurementRecommendation } from "./procurementEngine.js";
import { NewsSignal } from "./newsService.js";

const API_KEY = process.env.ANTHROPIC_API_KEY;
const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-5";

async function callClaude(prompt: string, maxTokens = 400): Promise<string | null> {
  if (!API_KEY) return null;
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: maxTokens,
        messages: [{ role: "user", content: prompt }],
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as any;
    const text = data.content?.find((c: any) => c.type === "text")?.text;
    return text ?? null;
  } catch {
    return null;
  }
}

export async function generateSituationBrief(
  corridors: CorridorRisk[],
  signals: NewsSignal[]
): Promise<{ text: string; generatedBy: "claude" | "template" }> {
  const critical = corridors.filter((c) => c.level === "critical");
  const elevated = corridors.filter((c) => c.level === "elevated");
  const topSignals = [...signals].sort((a, b) => b.severity - a.severity).slice(0, 4);

  const prompt = `You are a supply chain risk analyst writing a 3-sentence situation brief for a refinery procurement team in India. Be concrete and decisive, no hedging language, no markdown formatting.

Corridor risk scores (0-100, higher = worse): ${corridors.map((c) => `${c.name}: ${c.score} (${c.level})`).join(", ")}

Recent signals: ${topSignals.map((s) => s.headline).join(" | ")}

Write the brief now.`;

  const claudeText = await callClaude(prompt, 220);
  if (claudeText) return { text: claudeText.trim(), generatedBy: "claude" };

  let text: string;
  if (critical.length > 0) {
    text = `${critical.map((c) => c.name).join(" and ")} ${critical.length > 1 ? "are" : "is"} at critical risk levels (${critical
      .map((c) => c.score)
      .join(", ")}/100). Immediate procurement rerouting is recommended toward lower-exposure corridors. Monitor developments closely over the next 24-48 hours.`;
  } else if (elevated.length > 0) {
    text = `${elevated.map((c) => c.name).join(" and ")} showing elevated risk signals (${elevated
      .map((c) => c.score)
      .join(", ")}/100), though not yet at critical thresholds. Procurement teams should begin evaluating alternative routes as a precaution. No immediate rerouting action required.`;
  } else {
    text = `All monitored corridors are within stable risk bands. Current procurement mix remains optimal. Continue passive monitoring of sanctions and shipping signal feeds.`;
  }
  return { text, generatedBy: "template" };
}

export async function generateRecommendationReasoning(
  rec: ProcurementRecommendation,
  corridorName: string
): Promise<{ text: string; generatedBy: "claude" | "template" }> {
  const prompt = `You are a crude oil procurement analyst. In exactly 1 sentence (under 30 words), explain why ${rec.name} (${rec.grade} from ${rec.country}, via ${corridorName}) is or isn't a good procurement choice right now given: corridor risk exposure ${rec.corridorRiskExposure}/100, price differential ${rec.priceDifferentialUsd >= 0 ? "+" : ""}${rec.priceDifferentialUsd} USD/bbl vs Brent, tanker availability ${rec.tankerAvailabilityIndex}/100, refinery compatibility ${rec.refineryGradeCompatibility}/100. No markdown, no preamble.`;

  const claudeText = await callClaude(prompt, 80);
  if (claudeText) return { text: claudeText.trim(), generatedBy: "claude" };

  const riskWord = rec.corridorRiskExposure >= 65 ? "high" : rec.corridorRiskExposure >= 40 ? "moderate" : "low";
  const priceWord = rec.priceDifferentialUsd < 0 ? "at a discount to Brent" : "at a premium to Brent";
  const text = `${riskWord === "low" ? "Favorable" : riskWord === "moderate" ? "Workable" : "Risky"} pick: ${riskWord} corridor risk exposure (${rec.corridorRiskExposure}/100), priced ${priceWord}, tanker availability at ${rec.tankerAvailabilityIndex}/100.`;
  return { text, generatedBy: "template" };
}
