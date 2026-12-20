import { NextResponse } from "next/server";
import { getIntegrationStatus } from "@/lib/pipeline";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "AlphaLens AI",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
    integrations: getIntegrationStatus(),
  });
}
