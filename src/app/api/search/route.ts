/**
 * POST /api/search
 *
 * Semantic similarity search against the Supabase vector store.
 * Accepts an embedding vector and returns related articles.
 *
 * skills optimize --dir api
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { similaritySearch } from "@/supabase_integration/vectorStore";
import { checkRateLimit, getClientIp } from "@/utils/rateLimit";
import { logger } from "@/utils/logger";

const RequestSchema = z.object({
  embedding: z.array(z.number()).length(1536),
  limit: z.number().int().min(1).max(20).optional().default(5),
  threshold: z.number().min(0).max(1).optional().default(0.5),
});

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`search:${ip}`, 60);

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
    logger.info("[API /search] Similarity search", {
      limit: parsed.data.limit,
      threshold: parsed.data.threshold,
    });

    const results = await similaritySearch({
      embedding: parsed.data.embedding,
      limit: parsed.data.limit,
      threshold: parsed.data.threshold,
    });

    return NextResponse.json({ success: true, results });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Search failed.";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
