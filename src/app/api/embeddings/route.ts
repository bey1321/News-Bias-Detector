/**
 * POST /api/embeddings
 *
 * Generate an embedding vector for a given text.
 * Used for client-side semantic search experiments.
 *
 * skills optimize --dir api
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateEmbedding } from "@/ai_pipeline/embeddingGenerator";
import { checkRateLimit, getClientIp } from "@/utils/rateLimit";
import { logger } from "@/utils/logger";

const RequestSchema = z.object({
  text: z.string().min(1).max(10000),
});

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`embed:${ip}`, 30);

  if (!rl.allowed) {
    return NextResponse.json(
      { success: false, error: "Rate limit exceeded." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = RequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: parsed.error.errors[0]?.message },
      { status: 400 }
    );
  }

  try {
    logger.info("[API /embeddings] Generating embedding", { chars: parsed.data.text.length });
    const embedding = await generateEmbedding(parsed.data.text);
    return NextResponse.json({ success: true, embedding });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Embedding generation failed.";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
