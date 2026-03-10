/**
 * Bias Analyzer — political bias, sentiment, and framing analysis
 *
 * Uses Cohere Command-R-Plus with a structured JSON response to produce a
 * comprehensive bias analysis of a news article.
 *
 * skills modularize --dir ai_pipeline
 * skills add-tests --dir ai_pipeline
 */

import { CohereClient } from "cohere-ai";
import { z } from "zod";
import { logger } from "@/utils/logger";
import type { BiasAnalysis, ExtractedClaim, RelatedArticle } from "@/types";

const cohere = new CohereClient({ token: process.env.COHERE_API_KEY });

// ------ Zod Schema ------

const BiasAnalysisSchema = z.object({
  biasScore: z.number().min(-100).max(100),
  politicalLeaning: z.enum([
    "far-left",
    "left",
    "center-left",
    "center",
    "center-right",
    "right",
    "far-right",
  ]),
  sentiment: z.enum([
    "very_negative",
    "negative",
    "neutral",
    "positive",
    "very_positive",
  ]),
  sentimentScore: z.number().min(-1).max(1),
  framing: z.enum([
    "conflict",
    "human_interest",
    "economic",
    "morality",
    "responsibility",
    "fear",
    "progress",
    "neutral",
  ]),
  framingExplanation: z.string(),
  emotionalLanguage: z.number().min(0).max(100),
  subjectivity: z.number().min(0).max(100),
  missingPerspectives: z.array(z.string()).max(6),
  keyTopics: z.array(z.string()).max(8),
  evidenceOfBias: z.array(z.string()).max(8),
});

const SYSTEM_PROMPT = `You are an expert, non-partisan media bias analyst with deep expertise in political science, journalism ethics, and framing theory.

You will be given a news article AND a set of reference articles from credible global sources (Reuters, AP, BBC, Al Jazeera, etc.) covering the same topic. Use the credible sources to ground your analysis — compare what the article claims against what credible sources actually report.

Analyse the article and return a JSON object with:

- biasScore: integer -100 (far-left) to +100 (far-right), 0 = center
- politicalLeaning: one of far-left | left | center-left | center | center-right | right | far-right
- sentiment: one of very_negative | negative | neutral | positive | very_positive
- sentimentScore: float -1.0 to 1.0
- framing: primary frame — conflict | human_interest | economic | morality | responsibility | fear | progress | neutral
- framingExplanation: 1-2 sentences explaining the dominant frame, referencing how it differs from credible sources if applicable
- emotionalLanguage: 0-100 intensity of emotional/charged language
- subjectivity: 0-100 (0=purely factual, 100=purely subjective)
- missingPerspectives: array of 2-5 perspectives not represented, informed by what credible sources cover
- keyTopics: array of 3-8 main topics/entities
- evidenceOfBias: array of 2-6 specific quotes or patterns showing bias, cross-referenced against credible source reporting where possible

Be rigorous and evidence-based. Return ONLY valid JSON.`;

function extractJson(text: string): string {
  try {
    JSON.parse(text);
    return text;
  } catch {}
  const match = text.match(/\{[\s\S]*\}/);
  return match ? match[0] : "{}";
}

/**
 * Analyse political bias, sentiment, and framing of an article.
 */
export async function analyzeBias(
  articleContent: string,
  articleTitle: string,
  claims: ExtractedClaim[],
  referenceArticles: RelatedArticle[] = []
): Promise<BiasAnalysis> {
  logger.info("[BiasAnalyzer] Analysing bias", {
    title: articleTitle.slice(0, 80),
    references: referenceArticles.length,
  });

  const claimsSummary = claims
    .slice(0, 10)
    .map((c, i) => `${i + 1}. [${c.category}] ${c.text}`)
    .join("\n");

  const referencesSummary = referenceArticles.length > 0
    ? referenceArticles
        .map((r) => `- "${r.title}" — ${r.source ?? "unknown source"}: ${r.snippet}`)
        .join("\n")
    : "No reference articles available.";

  const prompt = `ARTICLE TITLE: ${articleTitle}

ARTICLE CONTENT:
${articleContent.slice(0, 6000)}

KEY CLAIMS EXTRACTED:
${claimsSummary}

CREDIBLE SOURCE COVERAGE OF THIS TOPIC:
${referencesSummary}

Cross-reference the article against the credible sources above. Perform comprehensive bias analysis. Return JSON only.`;

  const response = await cohere.chat({
    model: "command-a-03-2025",
    preamble: SYSTEM_PROMPT,
    message: prompt,
    temperature: 0.1,
    maxTokens: 1500,
  });

  const raw = extractJson(response.text ?? "{}");

  let parsed: z.infer<typeof BiasAnalysisSchema>;
  try {
    parsed = BiasAnalysisSchema.parse(JSON.parse(raw));
  } catch (err) {
    logger.error("[BiasAnalyzer] Schema validation failed", {
      error: String(err),
      raw: raw.slice(0, 300),
    });
    throw new Error("Bias analysis response did not match expected schema.");
  }

  logger.info("[BiasAnalyzer] Analysis complete", {
    score: parsed.biasScore,
    leaning: parsed.politicalLeaning,
    sentiment: parsed.sentiment,
  });

  return parsed as BiasAnalysis;
}
