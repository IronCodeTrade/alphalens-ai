import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AlphaLens AI — Multimodal Financial & Technical Intelligence Workbench",
  description:
    "Built for the Nebius AI Builder Hackathon: NVIDIA Nemotron 3.5 Super VL on Nebius Token Factory + Tavily Web Grounding + Composio v3 HITL Actions.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen antialiased bg-[#060911] text-slate-100 selection:bg-emerald-500/30">
        {children}
      </body>
    </html>
  );
}
