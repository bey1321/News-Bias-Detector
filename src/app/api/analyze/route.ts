/**
 * POST /api/analyze
 *
 * Main analysis endpoint. Accepts a URL or raw article text and returns
 * a full BiasReport.
 *
 * skills optimize --dir api
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { runAnalysisPipeline } from "@/ai_pipeline";
import { checkRateLimit, getClientIp } from "@/utils/rateLimit";
import { logger } from "@/utils/logger";

// ------ Request Validation ------

const UrlInputSchema = z.object({
  mode: z.literal("url"),
  url: z.string().url("Please provide a valid URL."),
});

const TextInputSchema = z.object({
  mode: z.literal("text"),
  rawText: z.string().min(100, "Article text must be at least 100 characters.").max(50000),
});

const AnalyzeRequestSchema = z.discriminatedUnion("mode", [
  UrlInputSchema,
  TextInputSchema,
]);

// ------ Handler ------

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rateLimitResult = checkRateLimit(ip);

  if (!rateLimitResult.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: `Rate limit exceeded. Try again after ${new Date(rateLimitResult.resetAt).toISOString()}.`,
      },
      {
        status: 429,
        headers: {
          "X-RateLimit-Remaining": "0",
          "X-RateLimit-Reset": String(rateLimitResult.resetAt),
          "Retry-After": String(Math.ceil((rateLimitResult.resetAt - Date.now()) / 1000)),
        },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid JSON body." },
      { status: 400 }
    );
  }

  const parsed = AnalyzeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: parsed.error.errors[0]?.message ?? "Invalid request.",
      },
      { status: 400 }
    );
  }

  try {
    logger.info("[API /analyze] Starting pipeline", { ip, mode: parsed.data.mode });

    const report = await runAnalysisPipeline(parsed.data);

    return NextResponse.json(
      { success: true, report },
      {
        status: 200,
        headers: {
          "X-RateLimit-Remaining": String(rateLimitResult.remaining),
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "An unexpected error occurred.";
    logger.error("[API /analyze] Pipeline failed", { error: message, ip });

    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
