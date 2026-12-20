"use client";

import React, { useState, useRef } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  ExternalLink,
  FileSearch,
  GitPullRequest,
  Globe,
  Image as ImageIcon,
  Layers,
  Loader2,
  MessageSquare,
  NotebookPen,
  Play,
  ShieldCheck,
  Sparkles,
  Upload,
  Zap,
} from "lucide-react";
import type {
  ActionExecutionResult,
  AnalyzeResponse,
  IntegrationStatus,
  SampleScenario,
  StagedComposioAction,
} from "@/lib/types";

interface Props {
  initialSamples: SampleScenario[];
  integrations: IntegrationStatus;
}

type ResultTab = "brief" | "grounding" | "actions" | "trace";

function ModeBadge({ label, mode }: { label: string; mode: "live" | "sandbox" }) {
  const isLive = mode === "live";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
        isLive
          ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
          : "border-cyan-500/30 bg-cyan-500/10 text-cyan-200"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${isLive ? "bg-emerald-400" : "bg-cyan-400"}`}
      />
      <span>{label}:</span>
      <span className="font-mono uppercase tracking-wider text-[10px]">
        {isLive ? "Live" : "Sandbox"}
      </span>
    </span>
  );
}

export default function AlphaLensWorkspace({ initialSamples, integrations }: Props) {
  const [selectedSampleId, setSelectedSampleId] = useState<string>(initialSamples[0]?.id || "");
  const [prompt, setPrompt] = useState<string>(initialSamples[0]?.prompt || "");
  const [contextExcerpt, setContextExcerpt] = useState<string>(
    initialSamples[0]?.contextExcerpt || ""
  );
  const [imageDataUrl, setImageDataUrl] = useState<string>(initialSamples[0]?.imageDataUrl || "");
  const [imageLabel, setImageLabel] = useState<string>(initialSamples[0]?.imageLabel || "");
  const [enableDeepResearch, setEnableDeepResearch] = useState<boolean>(true);

  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [result, setResult] = useState<AnalyzeResponse | null>(null);
  const [activeTab, setActiveTab] = useState<ResultTab>("brief");

  const [executingActionId, setExecutingActionId] = useState<string | null>(null);
  const [actionReceipts, setActionReceipts] = useState<Record<string, ActionExecutionResult>>({});

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  function selectSample(sample: SampleScenario) {
    setSelectedSampleId(sample.id);
    setPrompt(sample.prompt);
    setContextExcerpt(sample.contextExcerpt);
    setImageDataUrl(sample.imageDataUrl);
    setImageLabel(sample.imageLabel);
    setErrorMsg("");
  }

  function handleFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 6 * 1024 * 1024) {
      setErrorMsg("Image must be under 6 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      setSelectedSampleId("custom");
      setImageDataUrl(dataUrl);
      setImageLabel(file.name);
      setErrorMsg("");
    };
    reader.readAsDataURL(file);
  }

  async function runAnalysis() {
    if (!prompt.trim()) {
      setErrorMsg("Please enter an analyst question or select a sample scenario.");
      return;
    }
    setIsRunning(true);
    setErrorMsg("");
    setActionReceipts({});
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sampleId: selectedSampleId === "custom" ? undefined : selectedSampleId,
          prompt,
          contextExcerpt,
          imageDataUrl: imageDataUrl || undefined,
          imageLabel: imageLabel || undefined,
          enableDeepResearch,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Analysis request failed.");
      }
      setResult(data as AnalyzeResponse);
      setActiveTab("brief");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Unexpected error.");
    } finally {
      setIsRunning(false);
    }
  }

  async function approveAndExecute(action: StagedComposioAction) {
    setExecutingActionId(action.id);
    try {
      const res = await fetch("/api/actions/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actionId: action.id,
          toolkit: action.toolkit,
          toolSlug: action.toolSlug,
          payload: action.payloadPreview,
        }),
      });
      const data = (await res.json()) as ActionExecutionResult;
      if (res.ok) {
        setActionReceipts((prev) => ({ ...prev, [action.id]: data }));
      }
    } finally {
      setExecutingActionId(null);
    }
  }

  return (
    <div className="min-h-screen bg-[#060911] text-slate-100">
      {/* Top Header */}
      <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-[#060911]/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 text-slate-950 shadow-lg shadow-emerald-500/20">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold tracking-tight text-white">AlphaLens AI</h1>
                <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
                  Nebius AI Builder
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Multimodal Financial &amp; Technical Intelligence Workbench
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ModeBadge label="Nebius Nemotron VL" mode={integrations.nebius.mode} />
            <ModeBadge label="Tavily Grounding" mode={integrations.tavily.mode} />
            <ModeBadge label="Composio v3" mode={integrations.composio.mode} />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-6">
        {/* Track Highlights Banner */}
        <section className="mb-6 grid gap-3 rounded-2xl border border-slate-800/90 bg-slate-900/50 p-4 md:grid-cols-4">
          <div className="flex items-start gap-2.5">
            <Cpu className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <div>
              <p className="text-xs font-semibold text-white">Nebius Token Factory</p>
              <p className="text-[11px] text-slate-400">
                Direct OpenAI-compatible API — zero third-party router hops, live token &amp; USD telemetry.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <ImageIcon className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
            <div>
              <p className="text-xs font-semibold text-white">NVIDIA Nemotron 3.5 Super VL</p>
              <p className="text-[11px] text-slate-400">
                Multimodal chart, telemetry &amp; document vision with structured JSON reasoning.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Globe className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
            <div>
              <p className="text-xs font-semibold text-white">Tavily Search + Extract + Research</p>
              <p className="text-[11px] text-slate-400">
                Verifies every extracted claim against live authoritative filings and docs.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <div>
              <p className="text-xs font-semibold text-white">Composio v3 HITL Gatekeeper</p>
              <p className="text-[11px] text-slate-400">
                Preview-before-execute dispatch to GitHub Issues, Slack Alerts &amp; Notion Briefs.
              </p>
            </div>
          </div>
        </section>

        {/* Main 2-Column Workbench */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* LEFT: Inputs & Samples */}
          <section className="space-y-5 lg:col-span-5">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white">1. Multimodal Demo Scenarios</h2>
                <span className="font-mono text-[11px] text-slate-400">One-Click Sandbox</span>
              </div>
              <div className="space-y-2.5">
                {initialSamples.map((sample) => {
                  const active = selectedSampleId === sample.id;
                  return (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => selectSample(sample)}
                      className={`w-full rounded-xl border p-3 text-left transition ${
                        active
                          ? "border-emerald-500/60 bg-emerald-500/10 shadow-sm shadow-emerald-500/10"
                          : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded bg-slate-800/90 px-2 py-0.5 font-mono text-[10px] text-cyan-300">
                          {sample.category}
                        </span>
                        {active && (
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                            Selected
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-sm font-semibold text-white">{sample.title}</p>
                      <p className="mt-0.5 text-xs text-slate-400">{sample.subtitle}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Visual Artifact Preview + Custom Upload */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white">2. Visual Artifact &amp; Context</h2>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-emerald-500/50 hover:text-white"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Upload Image
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>

              {imageDataUrl ? (
                <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imageDataUrl}
                    alt={imageLabel || "Selected chart artifact"}
                    className="max-h-56 w-full object-contain bg-[#0b1120]"
                  />
                  <div className="flex items-center justify-between border-t border-slate-800 px-3 py-1.5 text-[11px] text-slate-400">
                    <span className="truncate font-mono">{imageLabel}</span>
                    <span className="text-emerald-400">Vision Ready</span>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-700 p-6 text-center text-xs text-slate-400">
                  Upload any PNG, JPEG, WebP, or SVG chart/dashboard for multimodal analysis.
                </div>
              )}

              <div className="mt-4 space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Analyst Question / Directive
                  </label>
                  <textarea
                    rows={3}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Ask AlphaLens AI to inspect the chart, verify claims, and draft deliverables..."
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Supporting Document / Log Excerpt (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={contextExcerpt}
                    onChange={(e) => setContextExcerpt(e.target.value)}
                    placeholder="Paste earnings commentary, SRE log snippet, or macro note..."
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <label className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs text-slate-300">
                  <span>Enable Tavily /research deep synthesis</span>
                  <input
                    type="checkbox"
                    checked={enableDeepResearch}
                    onChange={(e) => setEnableDeepResearch(e.target.checked)}
                    className="h-4 w-4 accent-emerald-500"
                  />
                </label>

                {errorMsg && (
                  <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                    {errorMsg}
                  </div>
                )}

                <button
                  type="button"
                  onClick={runAnalysis}
                  disabled={isRunning}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-4 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:brightness-110 disabled:opacity-60"
                >
                  {isRunning ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Running 4-Stage Multimodal Pipeline...
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 fill-current" />
                      Run Multimodal Intelligence Pipeline
                    </>
                  )}
                </button>
              </div>
            </div>
          </section>

          {/* RIGHT: Output Workbench */}
          <section className="lg:col-span-7">
            {!result ? (
              <div className="flex h-full min-h-[540px] flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/40 p-8 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                  <FileSearch className="h-7 w-7" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-white">
                  Ready for Multimodal Visual Reasoning
                </h3>
                <p className="mt-2 max-w-md text-sm text-slate-400">
                  Select one of the 3 built-in institutional scenarios or upload your own financial
                  chart, telemetry dashboard, or report screenshot, then click{" "}
                  <span className="font-semibold text-emerald-300">
                    Run Multimodal Intelligence Pipeline
                  </span>
                  .
                </p>
                <div className="mt-6 grid w-full max-w-lg grid-cols-3 gap-3 text-left">
                  <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                    <p className="font-mono text-[10px] text-emerald-400">STAGE 1</p>
                    <p className="mt-1 text-xs font-semibold text-white">Nemotron 3.5 VL</p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Extracts chart KPIs, trends &amp; risks
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                    <p className="font-mono text-[10px] text-sky-400">STAGE 2</p>
                    <p className="mt-1 text-xs font-semibold text-white">Tavily Grounding</p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Live /search, /extract &amp; /research
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                    <p className="font-mono text-[10px] text-amber-400">STAGE 3</p>
                    <p className="mt-1 text-xs font-semibold text-white">Composio HITL</p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      GitHub, Slack &amp; Notion approvals
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
                {/* Telemetry Strip */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[11px] text-emerald-300">
                        {Math.round(result.vision.confidenceScore * 100)}% Confidence
                      </span>
                      <span className="rounded-full bg-slate-800 px-2.5 py-0.5 font-mono text-[11px] text-slate-300">
                        Mode: {result.overallMode.toUpperCase()}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500">{result.runId}</span>
                    </div>
                    <h3 className="mt-2 text-base font-bold text-white">
                      {result.vision.headline}
                    </h3>
                  </div>
                  <div className="flex items-center gap-4 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-[11px]">
                    <div>
                      <span className="block text-slate-500">LATENCY</span>
                      <span className="text-slate-100">{result.totalLatencyMs} ms</span>
                    </div>
                    <div>
                      <span className="block text-slate-500">TOKENS</span>
                      <span className="text-slate-100">
                        {result.vision.promptTokens + result.vision.completionTokens}
                      </span>
                    </div>
                    <div>
                      <span className="block text-slate-500">EST. COST</span>
                      <span className="text-emerald-400">
                        ${result.vision.estimatedCostUsd.toFixed(4)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Tabs */}
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: "brief", label: "Executive Brief & Vision", icon: Sparkles },
                      {
                        id: "grounding",
                        label: `Tavily Sources (${result.grounding.citations.length})`,
                        icon: Globe,
                      },
                      {
                        id: "actions",
                        label: `Composio HITL (${result.stagedActions.length})`,
                        icon: Zap,
                      },
                      { id: "trace", label: "Pipeline Trace", icon: Layers },
                    ] as const
                  ).map((tab) => {
                    const Icon = tab.icon;
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                          active
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                            : "bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* TAB 1: Brief & Vision */}
                {activeTab === "brief" && (
                  <div className="space-y-4">
                    <p className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 text-sm leading-relaxed text-slate-200">
                      {result.vision.executiveSummary}
                    </p>

                    {/* Extracted KPI Grid */}
                    <div className="grid gap-3 sm:grid-cols-2">
                      {result.vision.extractedMetrics.map((m, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border border-slate-800 bg-slate-950 p-3"
                        >
                          <p className="font-mono text-[11px] uppercase text-slate-400">
                            {m.label}
                          </p>
                          <p className="mt-1 text-xl font-bold text-white">{m.value}</p>
                          <p
                            className={`mt-0.5 text-xs ${
                              m.signal === "positive"
                                ? "text-emerald-400"
                                : m.signal === "negative"
                                  ? "text-rose-400"
                                  : m.signal === "warning"
                                    ? "text-amber-400"
                                    : "text-slate-400"
                            }`}
                          >
                            {m.delta}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Visual Findings */}
                    <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                      <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-300">
                        <Activity className="h-3.5 w-3.5" />
                        Multimodal Visual Findings (NVIDIA Nemotron 3.5 Super VL)
                      </h4>
                      <ul className="space-y-1.5 text-xs text-slate-300">
                        {result.vision.visualFindings.map((item, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Bull vs Bear */}
                    <div className="grid gap-3 md:grid-cols-2">
                      <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3.5">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                          Bull / Upside Catalysts
                        </h4>
                        <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                          {result.vision.bullCase.map((b, i) => (
                            <li key={i}>• {b}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-3.5">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-rose-300">
                          Bear / Downside Risks
                        </h4>
                        <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                          {result.vision.bearCase.map((b, i) => (
                            <li key={i}>• {b}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Risk Matrix */}
                    <div className="space-y-2">
                      <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-300">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Priority Risk Controls
                      </h4>
                      {result.vision.risks.map((risk, i) => (
                        <div
                          key={i}
                          className="rounded-xl border border-slate-800 bg-slate-950 p-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-semibold text-white">{risk.title}</p>
                            <span
                              className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold ${
                                risk.severity === "HIGH"
                                  ? "bg-rose-500/20 text-rose-300"
                                  : risk.severity === "MEDIUM"
                                    ? "bg-amber-500/20 text-amber-300"
                                    : "bg-slate-800 text-slate-300"
                              }`}
                            >
                              {risk.severity}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-400">{risk.detail}</p>
                          <p className="mt-1.5 text-xs text-emerald-300">
                            <span className="font-semibold">Mitigation:</span> {risk.mitigation}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* TAB 2: Tavily Grounding */}
                {activeTab === "grounding" && (
                  <div className="space-y-3">
                    <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 p-3.5 text-xs text-sky-100">
                      <p className="font-semibold text-sky-300">Tavily Verification Synthesis</p>
                      <p className="mt-1 leading-relaxed">{result.grounding.synthesisNote}</p>
                    </div>
                    <div className="space-y-2.5">
                      {result.grounding.citations.map((cit) => (
                        <div
                          key={cit.id}
                          className="rounded-xl border border-slate-800 bg-slate-950 p-3.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <a
                              href={cit.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-sm font-semibold text-sky-300 hover:underline"
                            >
                              {cit.title}
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                            <div className="flex items-center gap-1.5 font-mono text-[10px]">
                              <span className="rounded bg-slate-800 px-2 py-0.5 text-cyan-300">
                                /{cit.endpoint}
                              </span>
                              <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-emerald-300">
                                Score {cit.score}
                              </span>
                            </div>
                          </div>
                          <p className="mt-1.5 text-xs text-slate-300">{cit.snippet}</p>
                          <p className="mt-2 text-[11px] text-emerald-400">
                            ✓ {cit.verifiedClaim}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* TAB 3: Composio v3 HITL */}
                {activeTab === "actions" && (
                  <div className="space-y-3">
                    <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-100">
                      <span className="font-semibold text-amber-300">
                        Human-in-the-Loop Safety Gate:
                      </span>{" "}
                      No external write occurs automatically. Review each payload preview below and
                      explicitly approve before dispatching via Composio v3.
                    </div>

                    {result.stagedActions.map((act) => {
                      const receipt = actionReceipts[act.id];
                      const busy = executingActionId === act.id;
                      const Icon =
                        act.toolkit === "github"
                          ? GitPullRequest
                          : act.toolkit === "slack"
                            ? MessageSquare
                            : NotebookPen;

                      return (
                        <div
                          key={act.id}
                          className="rounded-xl border border-slate-800 bg-slate-950 p-4"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="flex items-start gap-2.5">
                              <div className="rounded-lg bg-slate-800 p-2 text-emerald-300">
                                <Icon className="h-4 w-4" />
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-white">{act.title}</p>
                                <p className="font-mono text-[11px] text-slate-400">
                                  {act.toolSlug} → {act.target}
                                </p>
                              </div>
                            </div>

                            {receipt ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                {receipt.status === "executed" ? "Executed Live" : "Simulated OK"}
                              </span>
                            ) : (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => approveAndExecute(act)}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
                              >
                                {busy ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <ArrowUpRight className="h-3.5 w-3.5" />
                                )}
                                Approve &amp; Dispatch
                              </button>
                            )}
                          </div>

                          <p className="mt-2 text-xs text-slate-400">{act.rationale}</p>

                          <pre className="mt-3 max-h-40 overflow-auto rounded-lg border border-slate-800 bg-[#060911] p-2.5 font-mono text-[11px] text-slate-300 whitespace-pre-wrap">
                            {JSON.stringify(act.payloadPreview, null, 2)}
                          </pre>

                          {receipt && (
                            <div className="mt-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
                              <p>{receipt.message}</p>
                              <p className="mt-0.5 font-mono text-[10px] text-emerald-300/80">
                                Ref: {receipt.externalRef} • {receipt.executedAt}
                              </p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* TAB 4: Pipeline Trace */}
                {activeTab === "trace" && (
                  <div className="space-y-3">
                    {result.traces.map((t) => (
                      <div
                        key={t.stage}
                        className="flex items-start justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950 p-3.5"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                              STAGE {t.stage}
                            </span>
                            <p className="text-xs font-semibold text-white">{t.name}</p>
                          </div>
                          <p className="mt-1 font-mono text-[11px] text-cyan-300">{t.provider}</p>
                          <p className="mt-1 text-xs text-slate-400">{t.summary}</p>
                        </div>
                        <div className="text-right font-mono text-[11px]">
                          <span className="block text-slate-200">{t.latencyMs} ms</span>
                          <span className="uppercase text-slate-500">{t.mode}</span>
                        </div>
                      </div>
                    ))}
                    <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 font-mono text-[11px] text-slate-400">
                      Endpoint: {result.vision.endpoint} • Model: {result.vision.model}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
