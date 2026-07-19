import type { StateResponse, ScenarioMeta } from "./types";

const BASE = import.meta.env.VITE_API_BASE || "http://localhost:8787";

export async function fetchState(): Promise<StateResponse> {
  const res = await fetch(`${BASE}/api/state`);
  if (!res.ok) throw new Error("Failed to fetch state");
  return res.json();
}

export async function fetchScenarios(): Promise<{ scenarios: ScenarioMeta[] }> {
  const res = await fetch(`${BASE}/api/scenarios`);
  if (!res.ok) throw new Error("Failed to fetch scenarios");
  return res.json();
}

export async function triggerScenario(id: string): Promise<{ ok: boolean; message: string }> {
  const res = await fetch(`${BASE}/api/scenarios/${id}/trigger`, { method: "POST" });
  return res.json();
}

export async function clearScenario(): Promise<{ ok: boolean }> {
  const res = await fetch(`${BASE}/api/scenarios/clear`, { method: "POST" });
  return res.json();
}

export async function fetchBrief(): Promise<{ text: string; generatedBy: "claude" | "template" }> {
  const res = await fetch(`${BASE}/api/brief`);
  if (!res.ok) throw new Error("Failed to fetch brief");
  return res.json();
}

export async function fetchReasoning(
  supplierId: string
): Promise<{ text: string; generatedBy: "claude" | "template" }> {
  const res = await fetch(`${BASE}/api/recommendations/${supplierId}/reasoning`);
  if (!res.ok) throw new Error("Failed to fetch reasoning");
  return res.json();
}
