import type { SampleScenario } from "./types";

function svgToDataUrl(svg: string): string {
  const encoded = Buffer.from(svg.trim(), "utf-8").toString("base64");
  return `data:image/svg+xml;base64,${encoded}`;
}

const SEMI_CHART_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
  <rect width="960" height="540" fill="#0b1120"/>
  <rect x="24" y="24" width="912" height="492" rx="14" fill="#0f172a" stroke="#1e293b" stroke-width="2"/>
  <text x="52" y="68" fill="#f8fafc" font-family="Inter,sans-serif" font-size="22" font-weight="700">Q4 Semiconductor AI Accelerator Revenue vs. Gross Margin &amp; CapEx</text>
  <text x="52" y="94" fill="#94a3b8" font-family="monospace" font-size="13">Quarterly Telemetry (USD Billions) • CoWoS Packaging Ramp &amp; Blackwell Yield Transition</text>
  <!-- Grid -->
  <line x1="80" y1="140" x2="880" y2="140" stroke="#1e293b" stroke-dasharray="4 4"/>
  <line x1="80" y1="220" x2="880" y2="220" stroke="#1e293b" stroke-dasharray="4 4"/>
  <line x1="80" y1="300" x2="880" y2="300" stroke="#1e293b" stroke-dasharray="4 4"/>
  <line x1="80" y1="380" x2="880" y2="380" stroke="#1e293b" stroke-dasharray="4 4"/>
  <line x1="80" y1="440" x2="880" y2="440" stroke="#334155" stroke-width="2"/>
  <!-- Bars: Data Center Revenue -->
  <rect x="130" y="310" width="76" height="130" rx="6" fill="#10b981"/>
  <rect x="280" y="268" width="76" height="172" rx="6" fill="#10b981"/>
  <rect x="430" y="220" width="76" height="220" rx="6" fill="#10b981"/>
  <rect x="580" y="176" width="76" height="264" rx="6" fill="#10b981"/>
  <rect x="730" y="142" width="76" height="298" rx="6" fill="#34d399"/>
  <!-- Bar Labels -->
  <text x="168" y="300" text-anchor="middle" fill="#a7f3d0" font-family="monospace" font-size="13">$22.6B</text>
  <text x="318" y="258" text-anchor="middle" fill="#a7f3d0" font-family="monospace" font-size="13">$26.3B</text>
  <text x="468" y="210" text-anchor="middle" fill="#a7f3d0" font-family="monospace" font-size="13">$30.8B</text>
  <text x="618" y="166" text-anchor="middle" fill="#a7f3d0" font-family="monospace" font-size="13">$35.6B</text>
  <text x="768" y="132" text-anchor="middle" fill="#6ee7b7" font-family="monospace" font-size="14" font-weight="700">$41.2B</text>
  <!-- Margin Line (amber) -->
  <polyline points="168,185 318,178 468,196 618,218 768,244" fill="none" stroke="#f59e0b" stroke-width="4"/>
  <circle cx="168" cy="185" r="6" fill="#fbbf24"/>
  <circle cx="318" cy="178" r="6" fill="#fbbf24"/>
  <circle cx="468" cy="196" r="6" fill="#fbbf24"/>
  <circle cx="618" cy="218" r="6" fill="#fbbf24"/>
  <circle cx="768" cy="244" r="7" fill="#ef4444" stroke="#fef3c7" stroke-width="2"/>
  <text x="168" y="170" text-anchor="middle" fill="#fcd34d" font-family="monospace" font-size="12">76.0%</text>
  <text x="318" y="163" text-anchor="middle" fill="#fcd34d" font-family="monospace" font-size="12">76.8%</text>
  <text x="468" y="182" text-anchor="middle" fill="#fcd34d" font-family="monospace" font-size="12">75.1%</text>
  <text x="618" y="204" text-anchor="middle" fill="#fcd34d" font-family="monospace" font-size="12">73.4%</text>
  <text x="768" y="268" text-anchor="middle" fill="#fca5a5" font-family="monospace" font-size="13" font-weight="700">71.2% (-220 bps)</text>
  <!-- X Axis -->
  <text x="168" y="468" text-anchor="middle" fill="#94a3b8" font-family="monospace" font-size="13">Q4 FY25</text>
  <text x="318" y="468" text-anchor="middle" fill="#94a3b8" font-family="monospace" font-size="13">Q1 FY26</text>
  <text x="468" y="468" text-anchor="middle" fill="#94a3b8" font-family="monospace" font-size="13">Q2 FY26</text>
  <text x="618" y="468" text-anchor="middle" fill="#94a3b8" font-family="monospace" font-size="13">Q3 FY26</text>
  <text x="768" y="468" text-anchor="middle" fill="#f8fafc" font-family="monospace" font-size="13" font-weight="700">Q4 FY26</text>
  <!-- Legend -->
  <rect x="60" y="486" width="14" height="14" rx="3" fill="#10b981"/>
  <text x="82" y="498" fill="#cbd5e1" font-family="Inter,sans-serif" font-size="12">Data Center Revenue ($B)</text>
  <line x1="270" y1="493" x2="298" y2="493" stroke="#f59e0b" stroke-width="4"/>
  <text x="306" y="498" fill="#cbd5e1" font-family="Inter,sans-serif" font-size="12">Non-GAAP Gross Margin (%)</text>
  <text x="540" y="498" fill="#f87171" font-family="monospace" font-size="12">ALERT: HBM3e + Liquid Cooling Rack Ramp</text>
</svg>
`;

const GPU_FINOPS_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
  <rect width="960" height="540" fill="#090d16"/>
  <rect x="24" y="24" width="912" height="492" rx="14" fill="#0f172a" stroke="#1e293b" stroke-width="2"/>
  <text x="52" y="68" fill="#f8fafc" font-family="Inter,sans-serif" font-size="22" font-weight="700">Enterprise H100/B200 Inference Cluster — Utilization &amp; KV-Cache Telemetry</text>
  <text x="52" y="94" fill="#94a3b8" font-family="monospace" font-size="13">us-east-prod-ai-01 • 64x H100 80GB SXM5 • Monthly Run-Rate: $198,400/mo</text>
  <!-- KPI Cards -->
  <rect x="52" y="116" width="200" height="84" rx="10" fill="#111c33" stroke="#1e293b"/>
  <text x="68" y="142" fill="#94a3b8" font-family="monospace" font-size="11">AVG SM UTILIZATION</text>
  <text x="68" y="178" fill="#f59e0b" font-family="monospace" font-size="28" font-weight="700">34.2%</text>
  <rect x="272" y="116" width="200" height="84" rx="10" fill="#111c33" stroke="#1e293b"/>
  <text x="288" y="142" fill="#94a3b8" font-family="monospace" font-size="11">HBM MEMORY ALLOC</text>
  <text x="288" y="178" fill="#ef4444" font-family="monospace" font-size="28" font-weight="700">91.8%</text>
  <rect x="492" y="116" width="200" height="84" rx="10" fill="#111c33" stroke="#1e293b"/>
  <text x="508" y="142" fill="#94a3b8" font-family="monospace" font-size="11">P99 TTFT LATENCY</text>
  <text x="508" y="178" fill="#f87171" font-family="monospace" font-size="28" font-weight="700">2,410 ms</text>
  <rect x="712" y="116" width="196" height="84" rx="10" fill="#111c33" stroke="#1e293b"/>
  <text x="728" y="142" fill="#94a3b8" font-family="monospace" font-size="11">IDLE GPU WASTE</text>
  <text x="728" y="178" fill="#38bdf8" font-family="monospace" font-size="26" font-weight="700">$68.5k/mo</text>
  <!-- Heatmap / Bar Breakdown -->
  <text x="52" y="236" fill="#cbd5e1" font-family="Inter,sans-serif" font-size="14" font-weight="600">Node Group Compute vs. Memory Bottleneck Profile</text>
  <rect x="52" y="256" width="856" height="44" rx="8" fill="#1e293b"/>
  <rect x="52" y="256" width="780" height="44" rx="8" fill="#ef4444" opacity="0.8"/>
  <text x="68" y="283" fill="#ffffff" font-family="monospace" font-size="13" font-weight="700">Pool A (vLLM FP16 — No Prefix Caching): HBM 94% | Compute 29% | OOM Preemptions: 142/hr</text>
  <rect x="52" y="316" width="856" height="44" rx="8" fill="#1e293b"/>
  <rect x="52" y="316" width="540" height="44" rx="8" fill="#f59e0b" opacity="0.8"/>
  <text x="68" y="343" fill="#ffffff" font-family="monospace" font-size="13" font-weight="700">Pool B (Batch Embeddings — Static Pods): HBM 62% | Compute 41% | Off-Peak Idle: 11 hrs/day</text>
  <rect x="52" y="376" width="856" height="44" rx="8" fill="#1e293b"/>
  <rect x="52" y="376" width="320" height="44" rx="8" fill="#10b981" opacity="0.85"/>
  <text x="68" y="403" fill="#ffffff" font-family="monospace" font-size="13" font-weight="700">Pool C (FP8 TensorRT-LLM Canary): HBM 38% | Compute 76% | P99 TTFT: 380 ms</text>
  <text x="52" y="466" fill="#38bdf8" font-family="monospace" font-size="13">DIAGNOSIS: Memory-bound KV-cache fragmentation on Pool A + unscaled nightly replicas on Pool B.</text>
</svg>
`;

const MACRO_LIQUIDITY_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
  <rect width="960" height="540" fill="#0b1120"/>
  <rect x="24" y="24" width="912" height="492" rx="14" fill="#0f172a" stroke="#1e293b" stroke-width="2"/>
  <text x="52" y="68" fill="#f8fafc" font-family="Inter,sans-serif" font-size="22" font-weight="700">Cross-Asset Macro Regime — 10Y-2Y Yield Curve vs. HY Credit Spreads</text>
  <text x="52" y="94" fill="#94a3b8" font-family="monospace" font-size="13">Global Dollar Liquidity Index • Treasury General Account (TGA) &amp; ON-RRP Runoff</text>
  <line x1="80" y1="270" x2="880" y2="270" stroke="#475569" stroke-width="1.5" stroke-dasharray="6 4"/>
  <text x="88" y="262" fill="#94a3b8" font-family="monospace" font-size="11">0 bps (Curve Inversion Line)</text>
  <!-- 10Y-2Y curve (cyan) -->
  <polyline points="90,360 200,340 310,310 420,285 530,255 640,218 750,188 860,164" fill="none" stroke="#38bdf8" stroke-width="4"/>
  <!-- HY OAS Spread (rose) -->
  <polyline points="90,320 200,315 310,325 420,312 530,295 640,260 750,215 860,192" fill="none" stroke="#f43f5e" stroke-width="3.5"/>
  <!-- Highlight Zone -->
  <rect x="620" y="130" width="250" height="290" rx="10" fill="#f43f5e" opacity="0.10" stroke="#f43f5e" stroke-dasharray="5 5"/>
  <text x="745" y="154" text-anchor="middle" fill="#fda4af" font-family="monospace" font-size="12" font-weight="700">BEAR-STEEPENING INFLECTION</text>
  <text x="860" y="150" text-anchor="end" fill="#7dd3fc" font-family="monospace" font-size="13" font-weight="700">10Y-2Y: +54 bps</text>
  <text x="860" y="216" text-anchor="end" fill="#fda4af" font-family="monospace" font-size="13" font-weight="700">US HY OAS: 448 bps (+112 bps)</text>
  <!-- Footer Metrics -->
  <rect x="52" y="438" width="270" height="54" rx="8" fill="#1e293b"/>
  <text x="68" y="460" fill="#94a3b8" font-family="monospace" font-size="11">NET DOLLAR LIQUIDITY (90D)</text>
  <text x="68" y="481" fill="#f87171" font-family="monospace" font-size="15" font-weight="700">-$240B Contraction</text>
  <rect x="342" y="438" width="270" height="54" rx="8" fill="#1e293b"/>
  <text x="358" y="460" fill="#94a3b8" font-family="monospace" font-size="11">MOVE BOND VOLATILITY</text>
  <text x="358" y="481" fill="#fbbf24" font-family="monospace" font-size="15" font-weight="700">118.4 (Elevated)</text>
  <rect x="632" y="438" width="276" height="54" rx="8" fill="#1e293b"/>
  <text x="648" y="460" fill="#94a3b8" font-family="monospace" font-size="11">REGIME SIGNAL</text>
  <text x="648" y="481" fill="#34d399" font-family="monospace" font-size="15" font-weight="700">Quality Duration + Gold Hedge</text>
</svg>
`;

export const SAMPLE_SCENARIOS: SampleScenario[] = [
  {
    id: "semiconductor-q4-margins",
    title: "Q4 Semiconductor AI Revenue vs. Margin Compression",
    category: "Financial Earnings",
    subtitle: "Vision extraction of revenue acceleration vs. 220 bps gross margin drop during next-gen rack ramp.",
    prompt:
      "Analyze this Q4 earnings chart and guidance note. Quantify the revenue-vs-margin divergence, verify supply-chain and HBM3e packaging drivers via live web research, and prepare an investment committee brief plus GitHub/Slack/Notion follow-ups.",
    contextExcerpt:
      "Management commentary: Data Center revenue reached $41.2B (+82% YoY) driven by hyperscaler AI cluster deployments. Non-GAAP gross margin stepped down to 71.2% (-220 bps QoQ) due to initial liquid-cooled rack ramp costs and HBM3e substrate allocation. Management expects margins to stabilize in mid-70s by H2.",
    imageDataUrl: svgToDataUrl(SEMI_CHART_SVG),
    imageLabel: "q4-semiconductor-margin-chart.svg",
    tags: ["Earnings Vision", "NVIDIA Nemotron VL", "Tavily Research", "Equity IC Brief"],
  },
  {
    id: "gpu-cluster-finops",
    title: "H100 Inference Cluster Utilization & KV-Cache Bottleneck",
    category: "AI Infrastructure FinOps",
    subtitle: "Multimodal FinOps audit identifying $68.5k/mo GPU waste caused by FP16 KV-cache fragmentation.",
    prompt:
      "Inspect this H100 inference cluster telemetry dashboard. Diagnose why SM compute utilization is stuck at 34.2% while HBM is at 91.8%, verify FP8 + prefix caching best practices on live docs, and stage an engineering optimization plan.",
    contextExcerpt:
      "SRE note: Pool A runs 32x H100 serving 70B-parameter models in FP16 with default paged attention and no automatic prefix caching. Pool B keeps 16x H100 warm 24/7 for batch embeddings that only peak between 09:00 and 20:00 UTC.",
    imageDataUrl: svgToDataUrl(GPU_FINOPS_SVG),
    imageLabel: "h100-finops-telemetry.svg",
    tags: ["FinOps Vision", "vLLM / TensorRT-LLM", "Cost Optimization", "SRE Action"],
  },
  {
    id: "macro-liquidity-regime",
    title: "Yield Curve Bear-Steepening & HY Credit Spread Inflection",
    category: "Macro & Liquidity",
    subtitle: "Cross-asset regime detection combining 10Y-2Y un-inversion, HY OAS widening, and -$240B liquidity drain.",
    prompt:
      "Evaluate this macro liquidity and yield-curve regime chart. Explain the significance of 10Y-2Y reaching +54 bps alongside HY OAS widening to 448 bps, verify recent Treasury issuance and credit stress indicators via Tavily, and output actionable portfolio risk controls.",
    contextExcerpt:
      "Macro desk log: Treasury General Account rebuild and near-zero ON-RRP buffer have drained ~$240B in net dollar liquidity over 90 days while MOVE volatility rose to 118.4. High-yield refinancing wall accelerates over the next 4 quarters.",
    imageDataUrl: svgToDataUrl(MACRO_LIQUIDITY_SVG),
    imageLabel: "macro-yield-credit-regime.svg",
    tags: ["Macro Vision", "Credit Spreads", "Risk Regime", "Institutional Brief"],
  },
];

export function getSampleById(id?: string): SampleScenario | undefined {
  if (!id) return undefined;
  return SAMPLE_SCENARIOS.find((s) => s.id === id);
}
