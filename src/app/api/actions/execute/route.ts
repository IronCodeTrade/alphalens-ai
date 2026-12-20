import { NextResponse } from "next/server";
import { executeComposioAction } from "@/lib/composio";
import type { ComposioToolkit } from "@/lib/types";

const ALLOWED_TOOLKITS: ComposioToolkit[] = ["github", "slack", "notion"];

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      actionId?: string;
      toolkit?: ComposioToolkit;
      toolSlug?: string;
      payload?: Record<string, string>;
    };

    if (
      !body.actionId ||
      !body.toolkit ||
      !ALLOWED_TOOLKITS.includes(body.toolkit) ||
      !body.toolSlug ||
      !body.payload
    ) {
      return NextResponse.json(
        { error: "Invalid Composio action execution payload." },
        { status: 400 }
      );
    }

    const result = await executeComposioAction({
      actionId: body.actionId,
      toolkit: body.toolkit,
      toolSlug: body.toolSlug,
      payload: body.payload,
    });

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Action execution failed." },
      { status: 500 }
    );
  }
}
