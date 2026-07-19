import { EventEmitter } from "events";
import { BaseAgent, AgentOutput } from "./baseAgent";
import { createGeopoliticalRiskAgent } from "./geopoliticalRiskAgent";
import { createScenarioModelerAgent } from "./scenarioModelerAgent";
import { createProcurementAgent } from "./procurementAgent";

export interface OrchestratorState {
  agents: {
    [key: string]: {
      lastOutput?: AgentOutput;
      lastUpdate: Date;
      status: "running" | "stopped" | "error";
    };
  };
  activeScenario?: string;
  timestamp: Date;
}

export class MultiAgentOrchestrator extends EventEmitter {
  private agents: Map<string, BaseAgent> = new Map();
  private state: OrchestratorState;

  constructor() {
    super();
    this.state = {
      agents: {},
      timestamp: new Date(),
    };
  }

  registerAgent(agent: BaseAgent): void {
    const config = (agent as any).config;
    this.agents.set(config.id, agent);

    this.state.agents[config.id] = {
      lastUpdate: new Date(),
      status: "stopped",
    };

    agent.on("output", (output: AgentOutput) => {
      this.state.agents[config.id].lastOutput = output;
      this.state.agents[config.id].lastUpdate = new Date();
      this.emit("agent:output", { agentId: config.id, output });

      this.handleAgentOutput(config.id, output);
    });

    agent.on("error", (error) => {
      this.state.agents[config.id].status = "error";
      console.error(`[Orchestrator] Agent ${config.id} error:`, error);
      this.emit("agent:error", { agentId: config.id, error });
    });

    console.log(`[Orchestrator] Registered agent: ${config.id}`);
  }

  async startAllAgents(): Promise<void> {
    console.log("[Orchestrator] Starting all agents...");
    for (const agent of this.agents.values()) {
      try {
        await (agent as any).initialize();
        agent.start();
        const config = (agent as any).config;
        this.state.agents[config.id].status = "running";
      } catch (error) {
        console.error("[Orchestrator] Failed to start agent:", error);
      }
    }
  }

  stopAllAgents(): void {
    console.log("[Orchestrator] Stopping all agents...");
    for (const agent of this.agents.values()) {
      agent.stop();
      const config = (agent as any).config;
      this.state.agents[config.id].status = "stopped";
    }
  }

  getAgent(agentId: string): BaseAgent | undefined {
    return this.agents.get(agentId);
  }

  getState(): OrchestratorState {
    return {
      ...this.state,
      timestamp: new Date(),
    };
  }

  activateScenario(scenarioId: string): void {
    console.log(`[Orchestrator] Activating scenario: ${scenarioId}`);
    this.state.activeScenario = scenarioId;

    const scenarioAgent = this.getAgent("scenario-modeler");
    if (scenarioAgent && "activateScenario" in scenarioAgent) {
      (scenarioAgent as any).activateScenario(scenarioId);
    }

    this.emit("scenario:activated", { scenarioId, timestamp: new Date() });
  }

  clearScenario(): void {
    console.log("[Orchestrator] Clearing active scenario");
    this.state.activeScenario = undefined;

    const scenarioAgent = this.getAgent("scenario-modeler");
    if (scenarioAgent && "clearScenario" in scenarioAgent) {
      (scenarioAgent as any).clearScenario();
    }

    this.emit("scenario:cleared", { timestamp: new Date() });
  }

  private handleAgentOutput(agentId: string, output: AgentOutput): void {
    if (agentId === "geopolitical-risk") {
      const riskData = output.data as any;
      if (riskData.overallGeopoliticalRisk > 60) {
        console.log("[Orchestrator] High geopolitical risk detected - triggering procurement optimization");
        this.emit("action:optimize-procurement", { reason: "high-geopolitical-risk" });
      }
    }

    if (this.state.activeScenario && agentId === "scenario-modeler") {
      this.emit("scenario:updated", output.data);
    }
  }

  getCombinedIntelligence(): Record<string, any> {
    const intelligence: Record<string, any> = {};

    for (const [agentId, agent] of this.agents) {
      const state = (agent as any).getState();
      intelligence[agentId] = state;
    }

    return {
      geopoliticalRisk: intelligence["geopolitical-risk"],
      scenarioForecast: intelligence["scenario-modeler"],
      timestamp: new Date(),
    };
  }
}

export function createMultiAgentOrchestrator(): MultiAgentOrchestrator {
  const orchestrator = new MultiAgentOrchestrator();

  orchestrator.registerAgent(createGeopoliticalRiskAgent());
  orchestrator.registerAgent(createScenarioModelerAgent());
  orchestrator.registerAgent(createProcurementAgent());


  return orchestrator;
}
