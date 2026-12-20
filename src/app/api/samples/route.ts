import { NextResponse } from "next/server";
import { SAMPLE_SCENARIOS } from "@/lib/samples";

export async function GET() {
  return NextResponse.json({
    count: SAMPLE_SCENARIOS.length,
    samples: SAMPLE_SCENARIOS,
  });
}
