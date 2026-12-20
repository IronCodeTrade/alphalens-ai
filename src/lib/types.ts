export type IntegrationMode = "live" | "sandbox";

export interface IntegrationStatus {
  nebius: {
    mode: IntegrationMode;
    baseUrl: string;
    model: string;
  };
  tavily: {
    mode: IntegrationMode;
    endpoints: ("search" | "extract" | "research")[];
  };
  composio: {
    mode: IntegrationMode;
    toolkits: ("github" | "slack" | "notion")[];
  };
}

export interface SampleScenario {
  id: string;
  title: string;
  category: "Financial Earnings" | "AI Infrastructure FinOps" | "Macro & Liquidity";
  subtitle: string;
  prompt: string;
  contextExcerpt: string;
  imageDataUrl: string;
  imageLabel: string;
  tags: string[];
}

export interface VisualMetric {
  label: string;
  value: string;
  delta: string;
  signal: "positive" | "negative" | "neutral" | "warning";
}

export interface RiskItem {
  title: string;
  severity: "HIGH" | "MEDIUM" | "LOW";
  detail: string;
  mitigation: string;
}

export interface NebiusVisionOutput {
  mode: IntegrationMode;
  model: string;
  endpoint: string;
  latencyMs: number;
  promptTokens: number;
  completionTokens: number;
  estimatedCostUsd: number;
  headline: string;
  executiveSummary: string;
  confidenceScore: number;
  visualFindings: string[];
  extractedMetrics: VisualMetric[];
  bullCase: string[];
  bearCase: string[];
  risks: RiskItem[];
  recommendedQueries: string[];
  nextActions: string[];
}

export interface TavilyCitation {
  id: string;
  title: string;
  url: string;
  endpoint: "search" | "extract" | "research";
  score: number;
  publishedDate?: string;
  snippet: string;
  verifiedClaim: string;
}

export interface TavilyGroundingOutput {
  mode: IntegrationMode;
  latencyMs: number;
  queriesExecuted: string[];
  endpointsUsed: ("search" | "extract" | "research")[];
  synthesisNote: string;
  citations: TavilyCitation[];
}

export type ComposioToolkit = "github" | "slack" | "notion";

export interface StagedComposioAction {
  id: string;
  toolkit: ComposioToolkit;
  toolSlug: string;
  title: string;
  target: string;
  status: "staged" | "executed" | "simulated" | "failed";
  payloadPreview: Record<string, string>;
  rationale: string;
}

export interface ActionExecutionResult {
  actionId: string;
  toolkit: ComposioToolkit;
  toolSlug: string;
  mode: IntegrationMode;
  status: "executed" | "simulated" | "failed";
  executedAt: string;
  externalRef: string;
  message: string;
}

export interface PipelineStageTrace {
  stage: number;
  name: string;
  provider: string;
  mode: IntegrationMode;
  latencyMs: number;
  summary: string;
}

export interface AnalyzeRequest {
  sampleId?: string;
  prompt: string;
  contextExcerpt?: string;
  imageDataUrl?: string;
  imageLabel?: string;
  enableDeepResearch?: boolean;
}

export interface AnalyzeResponse {
  runId: string;
  createdAt: string;
  overallMode: "live" | "hybrid" | "sandbox";
  inputSummary: {
    title: string;
    prompt: string;
    hasImage: boolean;
    imageLabel: string;
  };
  vision: NebiusVisionOutput;
  grounding: TavilyGroundingOutput;
  stagedActions: StagedComposioAction[];
  traces: PipelineStageTrace[];
  totalLatencyMs: number;
}
