# AlphaLens AI — Multimodal Financial & Technical Intelligence Workbench

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Next.js 15](https://img.shields.io/badge/Next.js-15-black.svg)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19-61dafb.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178c6.svg)](https://www.typescriptlang.org/)

**Live Demo (Vercel):** [https://alphalens-ai-liard.vercel.app](https://alphalens-ai-liard.vercel.app)  
**GitHub Repository:** [https://github.com/IronCodeTrade/alphalens-ai](https://github.com/IronCodeTrade/alphalens-ai)

**AlphaLens AI** is a multimodal financial, FinOps, and macro intelligence workbench built for the **Nebius AI Builder Hackathon**. Analysts and engineers drop in any chart, telemetry dashboard, or report screenshot alongside raw notes, and AlphaLens AI executes a transparent 4-stage pipeline:

1. **Multimodal Vision & Structured Reasoning** — Directly calls **Nebius Token Factory** (`https://api.tokenfactory.nebius.com/v1/chat/completions`) with **NVIDIA Nemotron 3.5 Super VL** (`nvidia/nemotron-3.5-super-vl-120b-a12b`) to extract visual KPIs, anomalies, bull/bear catalysts, and prioritized risks with live token & USD cost telemetry.
2. **Live Web Verification** — Cross-checks every hypothesis against authoritative filings and documentation using **Tavily** (`/search`, `/extract`, and `/research`).
3. **Executive Synthesis & Risk Matrix** — Produces a structured institutional brief with confidence scoring and concrete mitigations.
4. **Human-in-the-Loop (HITL) Operational Dispatch** — Stages **Composio v3** actions for **GitHub Issues**, **Slack Alerts**, and **Notion Briefs** behind a strict Preview-Before-Execute approval gate.

---

## Live Interactive Sandbox & Zero-Config Judge Mode

AlphaLens AI ships with **Interactive Sandbox Mode** enabled automatically when API keys are not configured, plus **3 built-in high-resolution multimodal scenarios** (Semiconductor Q4 Earnings, H100 GPU Cluster FinOps, and Cross-Asset Macro Liquidity) and **custom image upload** so judges can verify the complete end-to-end UX immediately. Adding `NEBIUS_API_KEY`, `TAVILY_API_KEY`, and `COMPOSIO_API_KEY` seamlessly activates Live API mode with zero code changes.

---

## Architecture

```mermaid
flowchart LR
    U[Analyst / Engineer<br/>Chart Image + Notes] --> UI[AlphaLens AI Workbench<br/>Next.js 15 + React 19]
    UI --> S1[Stage 1: Vision & Reasoning<br/>NVIDIA Nemotron 3.5 Super VL<br/>Direct Nebius Token Factory API]
    S1 --> S2[Stage 2: Live Web Grounding<br/>Tavily /search + /extract + /research]
    S2 --> S3[Stage 3: Composio v3 HITL Gatekeeper<br/>Preview-Before-Execute Queue]
    S3 -->|Human Approves| G[GitHub Issue]
    S3 -->|Human Approves| S[Slack Alert]
    S3 -->|Human Approves| N[Notion Brief]
```

---

## Hackathon Track Alignment

| Track | Integration in AlphaLens AI |
| :--- | :--- |
| **Grand Prize (Nebius AI Builder)** | Direct OpenAI-compatible integration with `https://api.tokenfactory.nebius.com/v1/chat/completions` (no third-party routers), live latency/token/USD telemetry, production Next.js 15 deployment on Vercel. |
| **NVIDIA Track** | Uses `nvidia/nemotron-3.5-super-vl-120b-a12b` for multimodal vision extraction over financial charts, GPU FinOps telemetry, and macro regime diagrams with strict JSON structured outputs. |
| **Tavily Track** | Chains Tavily `/search` (advanced depth), `/extract` (full-page extraction), and optional `/research` synthesis with deduplicated source attribution. |
| **Composio Track** | Uses Composio v3 REST execution for `GITHUB_CREATE_AN_ISSUE`, `SLACK_SENDS_A_MESSAGE_TO_A_SLACK_CHANNEL`, and `NOTION_CREATE_NOTION_PAGE` with human approval before every external write. |

---

## Quick Start (Local Development)

```bash
git clone https://github.com/IronCodeTrade/alphalens-ai.git
cd alphalens-ai
npm install
cp .env.example .env.local
# Optional: add NEBIUS_API_KEY, TAVILY_API_KEY, COMPOSIO_API_KEY for Live Mode
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Verification & Tests

```bash
npm run typecheck   # TypeScript strict check (tsc --noEmit)
npm test            # 12 Vitest unit & pipeline integration tests
npm run build       # Production Next.js 15 build
```

## License

MIT — see [LICENSE](LICENSE).
