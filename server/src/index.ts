import "dotenv/config";
import express from "express";
import cors from "cors";
import { computeCorridorRisk, triggerScenario, clearScenario, listScenarios } from "./services/riskEngine.js";
import { rankProcurementOptions } from "./services/procurementEngine.js";
import { generateSituationBrief, generateRecommendationReasoning } from "./services/llmService.js";
import { computeImpact } from "./services/impactCalculator.js";
import { CORRIDORS } from "./data/domain.js";
import { createMultiAgentOrchestrator } from "./agents/orchestrator.js";

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 8787;

const orchestrator = createMultiAgentOrchestrator();
let orchestratorStarted = false;

const ensureOrchestratorRunning = async () => {
  if (!orchestratorStarted) {
    await orchestrator.startAllAgents();
    orchestratorStarted = true;
    console.log("[Server] Multi-agent orchestrator started");
  }
};

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, hasLlmKey: Boolean(process.env.ANTHROPIC_API_KEY) });
});

app.get("/api/agents/status", async (_req, res) => {
  await ensureOrchestratorRunning();
  res.json(orchestrator.getState());
});

app.get("/api/agents/intelligence", async (_req, res) => {
  await ensureOrchestratorRunning();
  res.json(orchestrator.getCombinedIntelligence());
});

app.get("/api/agents/geopolitical-risk", async (_req, res) => {
  await ensureOrchestratorRunning();
  const agent = orchestrator.getAgent("geopolitical-risk");
  if (agent) {
    res.json((agent as any).getState());
  } else {
    res.status(404).json({ error: "Agent not found" });
  }
});

app.get("/api/agents/scenario-forecast", async (_req, res) => {
  await ensureOrchestratorRunning();
  const agent = orchestrator.getAgent("scenario-modeler");
  if (agent) {
    res.json((agent as any).getState());
  } else {
    res.status(404).json({ error: "Agent not found" });
  }
});

app.get("/api/agents/procurement", async (_req, res) => {
  await ensureOrchestratorRunning();
  const agent = orchestrator.getAgent("procurement-orchestrator");
  if (agent) {
    res.json((agent as any).getState());
  } else {
    res.status(404).json({ error: "Agent not found" });
  }
});

app.get("/api/corridors", (_req, res) => {
  res.json({ corridors: CORRIDORS });
});

app.get("/api/scenarios", (_req, res) => {
  res.json({ scenarios: listScenarios() });
});

app.post("/api/scenarios/:id/trigger", async (req, res) => {
  await ensureOrchestratorRunning();
  const result = triggerScenario(req.params.id);
  orchestrator.activateScenario(req.params.id);
  res.json(result);
});

app.post("/api/scenarios/clear", async (_req, res) => {
  await ensureOrchestratorRunning();
  clearScenario();
  orchestrator.clearScenario();
  res.json({ ok: true });
});

app.get("/api/state", async (_req, res) => {
  try {
    const { corridors, newsSource, signals } = await computeCorridorRisk();
    const recommendations = rankProcurementOptions(corridors);
    const impact = computeImpact(corridors);
    res.json({
      corridors,
      newsSource,
      signals: signals.slice(0, 12),
      recommendations,
      impact,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to compute state" });
  }
});

app.get("/api/brief", async (_req, res) => {
  try {
    const { corridors, signals } = await computeCorridorRisk();
    const brief = await generateSituationBrief(corridors, signals);
    res.json(brief);
  } catch {
    res.status(500).json({ error: "Failed to generate brief" });
  }
});

app.get("/api/recommendations/:supplierId/reasoning", async (req, res) => {
  try {
    const { corridors } = await computeCorridorRisk();
    const recs = rankProcurementOptions(corridors);
    const rec = recs.find((r) => r.supplierId === req.params.supplierId);
    if (!rec) return res.status(404).json({ error: "Supplier not found" });
    const corridorName = CORRIDORS.find((c) => c.id === rec.corridor)?.name ?? rec.corridor;
    const reasoning = await generateRecommendationReasoning(rec, corridorName);
    res.json(reasoning);
  } catch {
    res.status(500).json({ error: "Failed to generate reasoning" });
  }
});

app.listen(PORT, () => {
  console.log(`Energy resilience API listening on http://localhost:${PORT}`);
  console.log(`Claude API key detected: ${Boolean(process.env.ANTHROPIC_API_KEY)}`);
});
