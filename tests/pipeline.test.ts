import { describe, expect, it } from "vitest";
import { executeComposioAction, getComposioConfig, stageComposioActions } from "@/lib/composio";
import { getNebiusConfig, runNebiusVision } from "@/lib/nebius";
import { getIntegrationStatus, runAlphaLensPipeline } from "@/lib/pipeline";
import { getSampleById, SAMPLE_SCENARIOS } from "@/lib/samples";
import { getTavilyConfig, runTavilyGrounding } from "@/lib/tavily";

describe("AlphaLens AI — Core Pipeline & Integrations", () => {
  it("exposes 3 built-in multimodal sample scenarios with embedded visual data URLs", () => {
    expect(SAMPLE_SCENARIOS).toHaveLength(3);
    for (const s of SAMPLE_SCENARIOS) {
      expect(s.id).toBeTruthy();
      expect(s.prompt.length).toBeGreaterThan(20);
      expect(s.imageDataUrl.startsWith("data:image/svg+xml;base64,")).toBe(true);
    }
  });

  it("retrieves sample scenario by id and handles unknown ids cleanly", () => {
    expect(getSampleById("gpu-cluster-finops")?.category).toBe("AI Infrastructure FinOps");
    expect(getSampleById("non-existent")).toBeUndefined();
  });

  it("defaults to direct Nebius Token Factory endpoint and NVIDIA Nemotron 3.5 Super VL", () => {
    const cfg = getNebiusConfig();
    expect(cfg.baseUrl).toBe("https://api.tokenfactory.nebius.com/v1");
    expect(cfg.model).toBe("nvidia/nemotron-3.5-super-vl-120b-a12b");
    expect(["live", "sandbox"]).toContain(cfg.mode);
  });

  it("reports integration status for Nebius, Tavily, and Composio v3", () => {
    const status = getIntegrationStatus();
    expect(status.tavily.endpoints).toEqual(["search", "extract", "research"]);
    expect(status.composio.toolkits).toEqual(["github", "slack", "notion"]);
    expect(status.nebius.model).toContain("nemotron");
  });

  it("runs Nebius vision analysis in Interactive Sandbox mode for semiconductor sample", async () => {
    const out = await runNebiusVision({
      sampleId: "semiconductor-q4-margins",
      prompt: "Analyze Q4 revenue vs gross margin compression",
      imageDataUrl: SAMPLE_SCENARIOS[0].imageDataUrl,
    });
    expect(out.endpoint).toBe("https://api.tokenfactory.nebius.com/v1/chat/completions");
    expect(out.extractedMetrics.length).toBeGreaterThanOrEqual(4);
    expect(out.risks.length).toBeGreaterThanOrEqual(2);
    expect(out.estimatedCostUsd).toBeGreaterThan(0);
  });

  it("runs Nebius vision analysis for GPU FinOps sample with $68.5k/mo finding", async () => {
    const out = await runNebiusVision({
      sampleId: "gpu-cluster-finops",
      prompt: "Diagnose H100 cluster utilization",
    });
    expect(out.headline).toContain("$68.5k/mo");
    expect(out.confidenceScore).toBeGreaterThan(0.8);
  });

  it("runs Nebius vision analysis for Macro Liquidity sample", async () => {
    const out = await runNebiusVision({
      sampleId: "macro-liquidity-regime",
      prompt: "Evaluate 10Y-2Y and HY OAS",
    });
    expect(out.headline).toContain("448 bps");
    expect(out.visualFindings.length).toBeGreaterThanOrEqual(3);
  });

  it("supports custom prompt + custom image payload cleanly", async () => {
    const out = await runNebiusVision({
      prompt: "Audit custom Q1 SaaS ARR retention cohort chart",
      imageDataUrl: "data:image/png;base64,iVBORw0KGgo=",
    });
    expect(out.headline).toContain("Multimodal Vision");
    expect(out.extractedMetrics.some((m) => m.value === "Attached")).toBe(true);
  });

  it("runs Tavily grounding across search, extract, and optional research endpoints", async () => {
    const cfg = getTavilyConfig();
    expect(cfg.endpoints).toContain("research");
    const grounding = await runTavilyGrounding({
      sampleId: "semiconductor-q4-margins",
      queries: ["HBM3e gross margin ramp", "TSMC CoWoS capacity"],
      enableDeepResearch: true,
    });
    expect(grounding.endpointsUsed).toEqual(["search", "extract", "research"]);
    expect(grounding.citations.length).toBeGreaterThanOrEqual(3);
  });

  it("stages 3 HITL Composio v3 actions (GitHub, Slack, Notion) and executes safely", async () => {
    const cfg = getComposioConfig();
    expect(cfg.toolkits).toEqual(["github", "slack", "notion"]);
    const vision = await runNebiusVision({
      sampleId: "semiconductor-q4-margins",
      prompt: "Analyze margins",
    });
    const grounding = await runTavilyGrounding({
      sampleId: "semiconductor-q4-margins",
      queries: ["HBM3e"],
      enableDeepResearch: false,
    });
    const actions = stageComposioActions(vision, grounding);
    expect(actions).toHaveLength(3);
    expect(actions.map((a) => a.toolkit)).toEqual(["github", "slack", "notion"]);

    const receipt = await executeComposioAction({
      actionId: actions[0].id,
      toolkit: actions[0].toolkit,
      toolSlug: actions[0].toolSlug,
      payload: actions[0].payloadPreview,
    });
    expect(["executed", "simulated"]).toContain(receipt.status);
    expect(receipt.externalRef).toBeTruthy();
  });

  it("runs the complete end-to-end 4-stage pipeline and returns full trace", async () => {
    const res = await runAlphaLensPipeline({
      sampleId: "gpu-cluster-finops",
      prompt: "Audit H100 FinOps telemetry",
      enableDeepResearch: true,
    });
    expect(res.runId.startsWith("al-")).toBe(true);
    expect(res.traces).toHaveLength(3);
    expect(res.stagedActions).toHaveLength(3);
    expect(res.grounding.citations.length).toBeGreaterThanOrEqual(3);
  });

  it("rejects empty prompt with no sampleId", async () => {
    await expect(runAlphaLensPipeline({ prompt: "   " })).rejects.toThrow(
      "Prompt is required for analysis."
    );
  });
});
