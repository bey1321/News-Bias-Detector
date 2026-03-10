/**
 * AI Pipeline — entry point
 *
 * Orchestrates the full analysis pipeline:
 *  Step 1: Parse / fetch the article
 *  Step 2: Extract claims
 *  Step 3: Analyze bias
 *  Step 4: Generate embedding & retrieve related articles (RAG)
 *  Step 5: Generate final report
 *
 * skills modularize --dir ai_pipeline
 */

import { fetchArticleFromUrl } from "@/utils/articleFetcher";
import { cleanArticleText, countWords } from "@/utils/textCleaner";
import { extractClaims } from "./claimExtractor";
import { analyzeBias } from "./biasAnalyzer";
import { searchCredibleSources } from "./newsSearcher";
import { generateReport } from "./reportGenerator";
import { logger } from "@/utils/logger";
import { nanoid } from "@/utils/nanoid";
import type { ArticleInput, BiasReport, ParsedArticle } from "@/types";

/**
 * Run the full analysis pipeline on an article URL or raw text.
 * This is the single function called by the API route.
 */
export async function runAnalysisPipeline(input: ArticleInput): Promise<BiasReport> {
  const startedAt = Date.now();
  const articleId = nanoid();

  logger.info("[Pipeline] Starting analysis", { mode: input.mode, articleId });

  // ── Step 1: Obtain article content ────────────────────────────────────────
  let article: ParsedArticle;

  if (input.mode === "url") {
    if (!input.url) throw new Error("URL is required when mode is 'url'.");
    article = await fetchArticleFromUrl(input.url);
  } else {
    if (!input.rawText) throw new Error("rawText is required when mode is 'text'.");
    const cleaned = cleanArticleText(input.rawText);
    article = {
      title: extractTitleFromText(cleaned),
      content: cleaned,
      wordCount: countWords(cleaned),
    };
  }

  logger.info("[Pipeline] Article parsed", {
    title: article.title.slice(0, 80),
    words: article.wordCount,
  });

  // ── Step 2: Extract claims ────────────────────────────────────────────────
  const claims = await extractClaims(article.content);

  // ── Step 3: Fetch credible sources BEFORE bias analysis ───────────────────
  // Use the article title as the search query so the AI can cross-reference
  // facts against real reporting during analysis, not after.
  const relatedArticles = await searchCredibleSources(article.title);

  // ── Step 4: Analyse bias using credible sources as grounding context ──────
  const analysis = await analyzeBias(article.content, article.title, claims, relatedArticles);

  // ── Step 5: Generate final report ─────────────────────────────────────────
  const report = await generateReport({
    article,
    claims,
    analysis,
    relatedArticles,
    startedAt,
  });

  logger.info("[Pipeline] Analysis complete", {
    reportId: report.id,
    ms: report.processingTimeMs,
  });

  return report;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function extractTitleFromText(text: string): string {
  // Use the first sentence (up to 120 chars) as a pseudo-title for raw text input
  const first = text.split(/[.!?\n]/)[0]?.trim();
  if (first && first.length >= 10) {
    return first.slice(0, 120);
  }
  return "Article Analysis";
}
