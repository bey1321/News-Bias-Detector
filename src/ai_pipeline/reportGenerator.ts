/**
 * Report Generator — synthesise final bias report
 *
 * Combines all pipeline outputs into a structured BiasReport.
 * Also generates a narrative comparison across political leanings.
 *
 * skills modularize --dir ai_pipeline
 */

import { CohereClient } from "cohere-ai";
import { z } from "zod";
import { logger } from "@/utils/logger";
import type {
  BiasReport,
  ParsedArticle,
  ExtractedClaim,
  BiasAnalysis,
  RelatedArticle,
  NarrativePoint,
} from "@/types";
import { nanoid } from "@/utils/nanoid";

const cohere = new CohereClient({ token: process.env.COHERE_API_KEY });

// ------ Zod Schema ------

const NarrativeSchema = z.object({
  narrativeComparison: z.array(
    z.object({
      topic: z.string(),
      leftNarrative: z.string(),
      rightNarrative: z.string(),
      centerNarrative: z.string(),
    })
  ).max(5),
  summary: z.string(),
  recommendations: z.array(z.string()).max(5),
});

const NARRATIVE_SYSTEM = `You are an expert media fact-checker and bias analyst. You are given a bias analysis of a user-submitted article AND a list of real articles from credible global news sources (Reuters, AP, BBC, Al Jazeera, etc.) covering the same topic.

Your job is to cross-reference the user's article against what credible sources are actually reporting. Produce:

1. "narrativeComparison": array of 3-5 key topics where the user's article diverges from or aligns with credible sources
   - "topic": the topic or claim
   - "leftNarrative": how left-leaning media typically frames this
   - "rightNarrative": how right-leaning media typically frames this
   - "centerNarrative": what credible centrist sources (Reuters, AP, BBC) report

2. "summary": a 2-3 sentence executive summary that specifically compares the user's article to what credible sources say — highlight any omissions, exaggerations, or framing differences

3. "recommendations": 3-5 specific suggestions for the reader, referencing the credible sources found where possible

Return ONLY valid JSON.`;

function extractJson(text: string): string {
  try {
    JSON.parse(text);
    return text;
  } catch {}
  const match = text.match(/\{[\s\S]*\}/);
  return match ? match[0] : "{}";
}

/**
 * Generate narrative comparison and report summary using Cohere.
 */
async function generateNarrativeComparison(
  article: ParsedArticle,
  analysis: BiasAnalysis,
  relatedArticles: RelatedArticle[]
): Promise<{ narrativeComparison: NarrativePoint[]; summary: string; recommendations: string[] }> {
  const relatedSummary = relatedArticles
    .slice(0, 5)
    .map(
      (r) =>
        `- "${r.title}" (${r.source ?? "unknown"}, leaning: ${r.politicalLeaning ?? "?"}, bias: ${r.biasScore ?? "?"})`
    )
    .join("\n");

  const prompt = `ARTICLE: "${article.title}"
SOURCE: ${article.source ?? "Unknown"}
BIAS SCORE: ${analysis.biasScore} (${analysis.politicalLeaning})
SENTIMENT: ${analysis.sentiment}
FRAMING: ${analysis.framing}
MISSING PERSPECTIVES: ${analysis.missingPerspectives.join(", ")}
KEY TOPICS: ${analysis.keyTopics.join(", ")}

CREDIBLE SOURCE ARTICLES ON THIS TOPIC:
${relatedSummary || "No credible source articles found — analyse based on the article alone."}

Generate narrative comparison, summary, and recommendations.`;

  const response = await cohere.chat({
    model: "command-a-03-2025",
    preamble: NARRATIVE_SYSTEM,
    message: prompt,
    temperature: 0.2,
    maxTokens: 1500,
  });

  const raw = extractJson(response.text ?? "{}");

  try {
    const parsed = NarrativeSchema.parse(JSON.parse(raw));
    return parsed;
  } catch (err) {
    logger.warn("[ReportGenerator] Narrative parse failed", { error: String(err) });
    return {
      narrativeComparison: [],
      summary: `This article from ${article.source ?? "unknown source"} shows a ${analysis.politicalLeaning} political leaning with a bias score of ${analysis.biasScore}/100.`,
      recommendations: [
        "Read articles from multiple news sources",
        "Look for primary sources cited in the article",
        "Check fact-checking sites for key claims",
      ],
    };
  }
}

/**
 * Assemble the complete BiasReport from all pipeline outputs.
 */
export async function generateReport(params: {
  article: ParsedArticle;
  claims: ExtractedClaim[];
  analysis: BiasAnalysis;
  relatedArticles: RelatedArticle[];
  startedAt: number;
}): Promise<BiasReport> {
  const { article, claims, analysis, relatedArticles, startedAt } = params;

  logger.info("[ReportGenerator] Generating final report");

  const { narrativeComparison, summary, recommendations } =
    await generateNarrativeComparison(article, analysis, relatedArticles);

  const report: BiasReport = {
    id: nanoid(),
    generatedAt: new Date().toISOString(),
    article,
    claims,
    analysis,
    relatedArticles,
    narrativeComparison,
    summary,
    recommendations,
    processingTimeMs: Date.now() - startedAt,
  };

  logger.info("[ReportGenerator] Report complete", {
    id: report.id,
    processingMs: report.processingTimeMs,
  });

  return report;
}
