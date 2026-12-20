import type {
  ActionExecutionResult,
  ComposioToolkit,
  NebiusVisionOutput,
  StagedComposioAction,
  TavilyGroundingOutput,
} from "./types";

const COMPOSIO_V3_BASE = "https://backend.composio.dev/api/v3";

export function getComposioConfig() {
  const apiKey = process.env.COMPOSIO_API_KEY?.trim() || "";
  return {
    apiKey,
    userId: process.env.COMPOSIO_USER_ID?.trim() || "default",
    githubRepo: process.env.COMPOSIO_GITHUB_REPO?.trim() || "IronCodeTrade/alphalens-ai",
    slackChannel: process.env.COMPOSIO_SLACK_CHANNEL?.trim() || "#research-alerts",
    notionParentPageId: process.env.COMPOSIO_NOTION_PARENT_PAGE_ID?.trim() || "workspace-research-hub",
    mode: apiKey ? ("live" as const) : ("sandbox" as const),
    toolkits: ["github", "slack", "notion"] as ComposioToolkit[],
  };
}

export function stageComposioActions(
  vision: NebiusVisionOutput,
  grounding: TavilyGroundingOutput
): StagedComposioAction[] {
  const cfg = getComposioConfig();
  const topCitations = grounding.citations
    .slice(0, 3)
    .map((c) => `- [${c.title}](${c.url}) (${c.endpoint})`)
    .join("\n");

  const topRisks = vision.risks
    .slice(0, 2)
    .map((r) => `- [${r.severity}] ${r.title}: ${r.mitigation}`)
    .join("\n");

  return [
    {
      id: "act-github-issue",
      toolkit: "github",
      toolSlug: "GITHUB_CREATE_AN_ISSUE",
      title: "Create GitHub Research & Action Issue",
      target: cfg.githubRepo,
      status: "staged",
      rationale: "Tracks verified findings, risk mitigations, and follow-up tasks in engineering/research repo.",
      payloadPreview: {
        repository: cfg.githubRepo,
        title: `[AlphaLens AI] ${vision.headline.slice(0, 88)}`,
        body: `## Executive Summary\n${vision.executiveSummary}\n\n## Priority Risks\n${topRisks}\n\n## Verified Tavily Sources\n${topCitations}`,
      },
    },
    {
      id: "act-slack-alert",
      toolkit: "slack",
      toolSlug: "SLACK_SENDS_A_MESSAGE_TO_A_SLACK_CHANNEL",
      title: "Post Executive Alert to Slack",
      target: cfg.slackChannel,
      status: "staged",
      rationale: "Delivers concise multimodal brief and top risk signal to the team channel after human review.",
      payloadPreview: {
        channel: cfg.slackChannel,
        text: `*AlphaLens AI Brief* (${Math.round(vision.confidenceScore * 100)}% conf) — ${vision.headline}\n• ${vision.nextActions[0] || "Review full multimodal analysis"}\n• Verified against ${grounding.citations.length} Tavily sources.`,
      },
    },
    {
      id: "act-notion-brief",
      toolkit: "notion",
      toolSlug: "NOTION_CREATE_NOTION_PAGE",
      title: "Archive Institutional Brief in Notion",
      target: cfg.notionParentPageId,
      status: "staged",
      rationale: "Persists structured multimodal extraction, bull/bear thesis, and citations into Notion knowledge base.",
      payloadPreview: {
        parent_page_id: cfg.notionParentPageId,
        title: `AlphaLens Brief: ${vision.headline.slice(0, 72)}`,
        content: `Executive Summary: ${vision.executiveSummary}\n\nBull Case: ${vision.bullCase.join(" | ")}\nBear Case: ${vision.bearCase.join(" | ")}`,
      },
    },
  ];
}

export async function executeComposioAction(input: {
  actionId: string;
  toolkit: ComposioToolkit;
  toolSlug: string;
  payload: Record<string, string>;
}): Promise<ActionExecutionResult> {
  const cfg = getComposioConfig();
  const executedAt = new Date().toISOString();

  if (cfg.mode === "sandbox") {
    return {
      actionId: input.actionId,
      toolkit: input.toolkit,
      toolSlug: input.toolSlug,
      mode: "sandbox",
      status: "simulated",
      executedAt,
      externalRef: `sandbox://composio-v3/${input.toolkit}/${input.actionId}-${Date.now().toString(36)}`,
      message: `Human-approved ${input.toolSlug} validated and simulated cleanly in Interactive Sandbox Mode. Add COMPOSIO_API_KEY to dispatch live via Composio v3.`,
    };
  }

  try {
    const res = await fetch(`${COMPOSIO_V3_BASE}/tools/execute/${encodeURIComponent(input.toolSlug)}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": cfg.apiKey,
      },
      body: JSON.stringify({
        user_id: cfg.userId,
        arguments: input.payload,
      }),
    });

    if (!res.ok) {
      throw new Error(`Composio v3 HTTP ${res.status}`);
    }

    const data = (await res.json()) as { log_id?: string; data?: { html_url?: string; url?: string } };
    return {
      actionId: input.actionId,
      toolkit: input.toolkit,
      toolSlug: input.toolSlug,
      mode: "live",
      status: "executed",
      executedAt,
      externalRef: data.data?.html_url || data.data?.url || data.log_id || `composio://${input.toolSlug}`,
      message: `Executed ${input.toolSlug} live via Composio v3 API.`,
    };
  } catch (err) {
    return {
      actionId: input.actionId,
      toolkit: input.toolkit,
      toolSlug: input.toolSlug,
      mode: "live",
      status: "failed",
      executedAt,
      externalRef: "error",
      message: err instanceof Error ? err.message : "Composio v3 execution error",
    };
  }
}
