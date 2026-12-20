import { getComposioConfig, stageComposioActions } from "./composio";
import { getNebiusConfig, runNebiusVision } from "./nebius";
import { getSampleById } from "./samples";
import { getTavilyConfig, runTavilyGrounding } from "./tavily";
import type {
  AnalyzeRequest,
  AnalyzeResponse,
  IntegrationStatus,
  PipelineStageTrace,
} from "./types";

export function getIntegrationStatus(): IntegrationStatus {
  const nebius = getNebiusConfig();
  const tavily = getTavilyConfig();
  const composio = getComposioConfig();
  return {
    nebius: {
      mode: nebius.mode,
      baseUrl: nebius.baseUrl,
      model: nebius.model,
    },
    tavily: {
      mode: tavily.mode,
      endpoints: tavily.endpoints,
    },
    composio: {
      mode: composio.mode,
      toolkits: composio.toolkits,
    },
  };
}

export async function runAlphaLensPipeline(req: AnalyzeRequest): Promise<AnalyzeResponse> {
  const startedAt = Date.now();
  const sample = getSampleById(req.sampleId);
  const prompt = (req.prompt || sample?.prompt || "").trim();

  if (!prompt) {
    throw new Error("Prompt is required for analysis.");
  }

  const contextExcerpt = req.contextExcerpt?.trim() || sample?.contextExcerpt || "";
  const imageDataUrl = req.imageDataUrl || sample?.imageDataUrl;
  const imageLabel = req.imageLabel || sample?.imageLabel || (imageDataUrl ? "uploaded-visual" : "none");
  const title = sample?.title || "Custom Multimodal Analysis";
  const enableDeepResearch = req.enableDeepResearch ?? true;

  // Stage 1: Nebius Token Factory + NVIDIA Nemotron 3.5 Super VL
  const vision = await runNebiusVision({
    sampleId: sample?.id,
    prompt,
    contextExcerpt,
    imageDataUrl,
  });

  // Stage 2: Tavily Search / Extract / Research Grounding
  const grounding = await runTavilyGrounding({
    sampleId: sample?.id,
    queries: vision.recommendedQueries.length > 0 ? vision.recommendedQueries : [prompt.slice(0, 120)],
    enableDeepResearch,
  });

  // Stage 3 & 4: Executive Synthesis + Composio v3 HITL Action Staging
  const stage3Start = Date.now();
  const stagedActions = stageComposioActions(vision, grounding);
  const stage3Ms = Math.max(18, Date.now() - stage3Start);

  const modes = [vision.mode, grounding.mode, getComposioConfig().mode];
  const liveCount = modes.filter((m) => m === "live").length;
  const overallMode = liveCount === modes.length ? "live" : liveCount > 0 ? "hybrid" : "sandbox";

  const traces: PipelineStageTrace[] = [
    {
      stage: 1,
      name: "Multimodal Vision & Reasoning",
      provider: `Nebius Token Factory (${vision.model})`,
      mode: vision.mode,
      latencyMs: vision.latencyMs,
      summary: `Extracted ${vision.extractedMetrics.length} KPIs, ${vision.visualFindings.length} visual findings, and ${vision.risks.length} risk factors.`,
    },
    {
      stage: 2,
      name: "Live Web Verification",
      provider: `Tavily (${grounding.endpointsUsed.map((e) => `/${e}`).join(", ")})`,
      mode: grounding.mode,
      latencyMs: grounding.latencyMs,
      summary: `Grounded claims across ${grounding.citations.length} deduplicated web sources.`,
    },
    {
      stage: 3,
      name: "Composio v3 HITL Staging",
      provider: "Composio v3 (GitHub, Slack, Notion)",
      mode: getComposioConfig().mode,
      latencyMs: stage3Ms,
      summary: `Staged ${stagedActions.length} human-approval actions with strict preview-before-execute safety.`,
    },
  ];

  return {
    runId: `al-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
    overallMode,
    inputSummary: {
      title,
      prompt,
      hasImage: Boolean(imageDataUrl),
      imageLabel,
    },
    vision,
    grounding,
    stagedActions,
    traces,
    totalLatencyMs: Date.now() - startedAt,
  };
}
