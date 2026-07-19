import EventEmitter from "events";

export interface AgentConfig {
  id: string;
  name: string;
  description: string;
  updateInterval: number; // milliseconds
}

export interface AgentOutput {
  agentId: string;
  timestamp: Date;
  data: Record<string, any>;
  confidence?: number;
  reasoning?: string;
}

export abstract class BaseAgent extends EventEmitter {
  protected config: AgentConfig;
  protected state: Record<string, any> = {};
  protected updateTimer: NodeJS.Timeout | null = null;

  constructor(config: AgentConfig) {
    super();
    this.config = config;
  }

  abstract initialize(): Promise<void>;

  abstract compute(): Promise<AgentOutput>;

  start(): void {
    console.log(`[${this.config.name}] Starting agent...`);
    this.update();
    this.updateTimer = setInterval(() => this.update(), this.config.updateInterval);
  }

  stop(): void {
    if (this.updateTimer) {
      clearInterval(this.updateTimer);
      this.updateTimer = null;
      console.log(`[${this.config.name}] Stopped agent`);
    }
  }

  private async update(): Promise<void> {
    try {
      const output = await this.compute();
      this.state = output.data;
      this.emit("output", output);
      this.emit(`output:${this.config.id}`, output);
    } catch (error) {
      console.error(`[${this.config.name}] Error:`, error);
      this.emit("error", error);
    }
  }

  getState(): Record<string, any> {
    return { ...this.state };
  }

  async forceUpdate(): Promise<AgentOutput> {
    return this.compute();
  }

  subscribeToAgent(agent: BaseAgent, callback: (output: AgentOutput) => void): void {
    agent.on(`output:${agent.config.id}`, callback);
  }
}
