/**
 * Claim Extractor — extract factual/opinion claims from article text
 *
 * Uses Cohere Command-R to identify and categorise the key claims made in an article.
 * Output is structured and validated with Zod.
 *
 * skills modularize --dir ai_pipeline
 * skills add-tests --dir ai_pipeline
 */

import { CohereClient } from "cohere-ai";
import { z } from "zod";
import { logger } from "@/utils/logger";
import type { ExtractedClaim, ClaimCategory } from "@/types";
import { nanoid } from "@/utils/nanoid";

const cohere = new CohereClient({ token: process.env.COHERE_API_KEY });

// ------ Zod Schema ------

const ClaimSchema = z.object({
  text: z.string().min(5),
  category: z.enum([
    "factual",
    "opinion",
    "prediction",
    "statistic",
    "quote",
    "framing",
  ]),
  confidence: z.number().min(0).max(1),
});

const ExtractedClaimsSchema = z.object({
  claims: z.array(ClaimSchema).max(20),
});

const SYSTEM_PROMPT = `You are an expert media analyst. Your task is to extract the key claims made in a news article.

For each claim:
- "text": the exact or near-exact claim (1-3 sentences)
- "category": one of factual | opinion | prediction | statistic | quote | framing
- "confidence": your confidence that this is a genuine claim (0.0-1.0)

Return ONLY valid JSON matching this schema:
{
  "claims": [
    { "text": "...", "category": "factual", "confidence": 0.95 }
  ]
}

Extract 5-15 of the most important claims. Focus on claims that:
1. Could be verified or fact-checked
2. Express the author's political/ideological framing
3. Make predictions or assertions about groups of people
4. Use emotionally charged language`;

function extractJson(text: string): string {
  try {
    JSON.parse(text);
    return text;
  } catch {}
  const match = text.match(/\{[\s\S]*\}/);
  return match ? match[0] : "{}";
}

/**
 * Extract key claims from article content.
 */
export async function extractClaims(articleContent: string): Promise<ExtractedClaim[]> {
  logger.info("[ClaimExtractor] Extracting claims", {
    chars: articleContent.length,
  });

  const response = await cohere.chat({
    model: "command-a-03-2025",
    preamble: SYSTEM_PROMPT,
    message: `Extract claims from this article:\n\n${articleContent.slice(0, 8000)}`,
    temperature: 0.1,
    maxTokens: 2000,
  });

  const raw = extractJson(response.text ?? "{}");

  let parsed: z.infer<typeof ExtractedClaimsSchema>;
  try {
    parsed = ExtractedClaimsSchema.parse(JSON.parse(raw));
  } catch (err) {
    logger.warn("[ClaimExtractor] Parse failed, returning empty claims", {
      error: String(err),
      raw: raw.slice(0, 200),
    });
    return [];
  }

  const claims: ExtractedClaim[] = parsed.claims.map((c) => ({
    id: nanoid(),
    text: c.text,
    category: c.category as ClaimCategory,
    confidence: c.confidence,
  }));

  logger.info("[ClaimExtractor] Claims extracted", { count: claims.length });
  return claims;
}
