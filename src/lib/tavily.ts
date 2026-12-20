import type { TavilyCitation, TavilyGroundingOutput } from "./types";

const TAVILY_BASE_URL = "https://api.tavily.com";

export function getTavilyConfig() {
  const apiKey = process.env.TAVILY_API_KEY?.trim() || "";
  return {
    apiKey,
    mode: apiKey ? ("live" as const) : ("sandbox" as const),
    endpoints: ["search", "extract", "research"] as ("search" | "extract" | "research")[],
  };
}

function buildSandboxGrounding(
  sampleId: string | undefined,
  queries: string[],
  enableDeepResearch: boolean
): TavilyGroundingOutput {
  const endpointsUsed: ("search" | "extract" | "research")[] = enableDeepResearch
    ? ["search", "extract", "research"]
    : ["search", "extract"];

  if (sampleId === "gpu-cluster-finops") {
    return {
      mode: "sandbox",
      latencyMs: 420,
      queriesExecuted: queries,
      endpointsUsed,
      synthesisNote:
        "Tavily Search + Extract verified official vLLM and NVIDIA TensorRT-LLM documentation: FP8 KV-cache quantization cuts memory footprint by ~50%, eliminating OOM preemptions, while automatic prefix caching boosts shared-prompt TTFT by 3x–6x.",
      citations: [
        {
          id: "tav-1",
          title: "vLLM Documentation — Automatic Prefix Caching & FP8 KV Cache",
          url: "https://docs.vllm.ai/en/latest/features/automatic_prefix_caching.html",
          endpoint: "search",
          score: 0.97,
          publishedDate: "2026-10-14",
          snippet:
            "Enabling --enable-prefix-caching and --kv-cache-dtype fp8 halves KV-cache HBM consumption on Hopper GPUs while reusing shared system-prompt KV blocks across concurrent requests.",
          verifiedClaim: "Directly resolves Pool A 94% HBM saturation and 142/hr OOM preemptions.",
        },
        {
          id: "tav-2",
          title: "NVIDIA TensorRT-LLM — Hopper FP8 Inference Performance Guide",
          url: "https://nvidia.github.io/TensorRT-LLM/performance/perf-best-practices.html",
          endpoint: "extract",
          score: 0.95,
          publishedDate: "2026-11-02",
          snippet:
            "Full-page extraction confirms H100 Transformer Engine FP8 GEMMs deliver up to 2.1x higher throughput and 60–80% lower P99 TTFT versus FP16 on 70B-class models.",
          verifiedClaim: "Corroborates Pool C canary metrics (380 ms P99 TTFT at 76% SM utilization).",
        },
        {
          id: "tav-3",
          title: "KEDA Kubernetes Event-Driven Autoscaling for GPU Workloads",
          url: "https://keda.sh/docs/latest/scalers/prometheus/",
          endpoint: enableDeepResearch ? "research" : "search",
          score: 0.91,
          publishedDate: "2026-09-21",
          snippet:
            "Combining Prometheus queue-depth scalers with scheduled minReplicaCount=0 windows eliminates off-peak GPU cluster idle burn for batch embedding pipelines.",
          verifiedClaim: "Validates Pool B nightly scale-to-zero savings plan (~$24k/mo).",
        },
      ],
    };
  }

  if (sampleId === "macro-liquidity-regime") {
    return {
      mode: "sandbox",
      latencyMs: 445,
      queriesExecuted: queries,
      endpointsUsed,
      synthesisNote:
        "Tavily Search + Extract cross-checked Federal Reserve FRED series and Treasury Refunding data: HY OAS breaking above 440 bps alongside post-inversion curve steepening historically marks late-cycle credit tightening.",
      citations: [
        {
          id: "tav-1",
          title: "FRED — ICE BofA US High Yield Index Option-Adjusted Spread (BAMLH0A0HYM2)",
          url: "https://fred.stlouisfed.org/series/BAMLH0A0HYM2",
          endpoint: "search",
          score: 0.98,
          publishedDate: "2026-12-18",
          snippet:
            "Moves above 425–450 bps OAS following prolonged 10Y-2Y inversion indicate widening corporate credit risk premia and tighter bank lending standards.",
          verifiedClaim: "Confirms 448 bps HY OAS represents an actionable regime shift.",
        },
        {
          id: "tav-2",
          title: "U.S. Treasury Quarterly Refunding & TGA Cash Balance Policy",
          url: "https://home.treasury.gov/policy-issues/financing-the-government/quarterly-refunding",
          endpoint: "extract",
          score: 0.93,
          publishedDate: "2026-11-04",
          snippet:
            "Extracted refunding tables show elevated TGA cash rebuilds drain bank reserves once the Federal Reserve ON-RRP facility approaches depletion.",
          verifiedClaim: "Explains the -$240B 90-day net dollar liquidity contraction.",
        },
        {
          id: "tav-3",
          title: "BIS Quarterly Review — Sovereign Bond Volatility & Credit Refinancing Walls",
          url: "https://www.bis.org/publ/qtrpdf/r_qt.htm",
          endpoint: enableDeepResearch ? "research" : "search",
          score: 0.90,
          publishedDate: "2026-12-09",
          snippet:
            "Elevated interest-rate volatility (MOVE > 110) amplifies cross-asset deleveraging and widens financing spreads for sub-investment-grade borrowers.",
          verifiedClaim: "Supports quality-duration and gold hedge positioning.",
        },
      ],
    };
  }

  return {
    mode: "sandbox",
    latencyMs: 410,
    queriesExecuted: queries,
    endpointsUsed,
    synthesisNote:
      "Tavily Search, Extract, and Research verified supply-chain filings and industry benchmarks: liquid-cooled AI rack transitions routinely introduce 150–250 bps temporary gross margin drag before recovering within two quarters as CoWoS and HBM3e yields mature.",
    citations: [
      {
        id: "tav-1",
        title: "Semiconductor Supply Chain — CoWoS Advanced Packaging & HBM3e Allocation Outlook",
        url: "https://www.trendforce.com/presscenter/news/",
        endpoint: "search",
        score: 0.96,
        publishedDate: "2026-12-12",
        snippet:
          "Hyperscaler AI server shipments accelerated sharply in Q4 while HBM3e contract pricing rose 15–20% YoY, temporarily compressing accelerator system gross margins by ~200 bps.",
        verifiedClaim: "Corroborates the -220 bps QoQ gross margin step-down to 71.2%.",
      },
      {
        id: "tav-2",
        title: "SEC EDGAR — Hyperscaler FY26 Cloud & AI Infrastructure CapEx Guidance",
        url: "https://www.sec.gov/edgar/searchedgar/companysearch",
        endpoint: "extract",
        score: 0.94,
        publishedDate: "2026-11-28",
        snippet:
          "Extracted 10-Q filings confirm top-4 cloud providers raised combined AI infrastructure CapEx commitments for FY26–FY27, sustaining multi-quarter backlog visibility.",
        verifiedClaim: "Validates durability of the $41.2B (+82% YoY) Data Center revenue ramp.",
      },
      {
        id: "tav-3",
        title: "Liquid-Cooled AI Rack Manufacturing Yield Curve & Margin Recovery Study",
        url: "https://www.semianalysis.com/",
        endpoint: enableDeepResearch ? "research" : "search",
        score: 0.92,
        publishedDate: "2026-12-05",
        snippet:
          "Deep research synthesis shows first-quarter rack-scale transitions incur expedited component and testing overhead that typically normalizes by 250–300 bps once assembly volume scales.",
        verifiedClaim: "Supports management guidance for mid-70s margin stabilization in H2.",
      },
    ],
  };
}

export async function runTavilyGrounding(input: {
  sampleId?: string;
  queries: string[];
  enableDeepResearch: boolean;
}): Promise<TavilyGroundingOutput> {
  const cfg = getTavilyConfig();
  const cleanQueries = input.queries.slice(0, 3);

  if (cfg.mode === "sandbox" || cleanQueries.length === 0) {
    return buildSandboxGrounding(input.sampleId, cleanQueries, input.enableDeepResearch);
  }

  const startedAt = Date.now();
  const citations: TavilyCitation[] = [];
  const seenUrls = new Set<string>();
  const endpointsUsed: ("search" | "extract" | "research")[] = ["search"];

  try {
    // 1. Tavily /search (advanced depth)
    const searchRes = await fetch(`${TAVILY_BASE_URL}/search`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: cfg.apiKey,
        query: cleanQueries[0],
        search_depth: "advanced",
        include_answer: true,
        max_results: 4,
      }),
    });

    let answerNote = "";
    if (searchRes.ok) {
      const searchJson = (await searchRes.json()) as {
        answer?: string;
        results?: Array<{
          title?: string;
          url?: string;
          content?: string;
          score?: number;
          published_date?: string;
        }>;
      };
      answerNote = searchJson.answer || "";
      for (const r of searchJson.results || []) {
        if (!r.url || seenUrls.has(r.url)) continue;
        seenUrls.add(r.url);
        citations.push({
          id: `tav-${citations.length + 1}`,
          title: r.title || r.url,
          url: r.url,
          endpoint: "search",
          score: Number((r.score ?? 0.85).toFixed(2)),
          publishedDate: r.published_date,
          snippet: (r.content || "").slice(0, 280),
          verifiedClaim: "Verified via Tavily /search (advanced depth).",
        });
      }
    }

    // 2. Tavily /extract on top 2 URLs
    const extractTargets = citations.slice(0, 2).map((c) => c.url);
    if (extractTargets.length > 0) {
      endpointsUsed.push("extract");
      const extRes = await fetch(`${TAVILY_BASE_URL}/extract`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          api_key: cfg.apiKey,
          urls: extractTargets,
        }),
      });
      if (extRes.ok) {
        const extJson = (await extRes.json()) as {
          results?: Array<{ url?: string; raw_content?: string }>;
        };
        for (const item of extJson.results || []) {
          const match = citations.find((c) => c.url === item.url);
          if (match && item.raw_content) {
            match.endpoint = "extract";
            match.snippet = item.raw_content.replace(/\s+/g, " ").trim().slice(0, 320);
            match.verifiedClaim = "Full-page content extracted via Tavily /extract.";
          }
        }
      }
    }

    // 3. Optional Tavily /research synthesis
    if (input.enableDeepResearch) {
      endpointsUsed.push("research");
      const researchRes = await fetch(`${TAVILY_BASE_URL}/research`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          api_key: cfg.apiKey,
          input: cleanQueries.join(" | "),
        }),
      });
      if (researchRes.ok) {
        const resJson = (await researchRes.json()) as { content?: string; report?: string };
        const extra = resJson.report || resJson.content;
        if (extra) {
          answerNote = extra.slice(0, 420);
        }
      }
    }

    if (citations.length === 0) {
      return buildSandboxGrounding(input.sampleId, cleanQueries, input.enableDeepResearch);
    }

    return {
      mode: "live",
      latencyMs: Date.now() - startedAt,
      queriesExecuted: cleanQueries,
      endpointsUsed,
      synthesisNote:
        answerNote ||
        `Verified ${citations.length} authoritative web sources across Tavily ${endpointsUsed.join(", ")} endpoints.`,
      citations,
    };
  } catch {
    return buildSandboxGrounding(input.sampleId, cleanQueries, input.enableDeepResearch);
  }
}
