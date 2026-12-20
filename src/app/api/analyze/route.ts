import { NextResponse } from "next/server";
import { runAlphaLensPipeline } from "@/lib/pipeline";
import type { AnalyzeRequest } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<AnalyzeRequest>;
    if (!body.prompt && !body.sampleId) {
      return NextResponse.json(
        { error: "Provide either a sampleId or a non-empty prompt." },
        { status: 400 }
      );
    }

    const result = await runAlphaLensPipeline({
      sampleId: body.sampleId,
      prompt: body.prompt || "",
      contextExcerpt: body.contextExcerpt,
      imageDataUrl: body.imageDataUrl,
      imageLabel: body.imageLabel,
      enableDeepResearch: body.enableDeepResearch ?? true,
    });

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Analysis failed." },
      { status: 500 }
    );
  }
}
