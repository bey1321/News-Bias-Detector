/**
 * RAG Retriever — retrieve related articles via semantic search
 *
 * Pipeline:
 *  1. Generate embedding for the query article
 *  2. Search Supabase for similar articles
 *  3. Return enriched RelatedArticle records
 *
 * skills modularize --dir ai_pipeline
 */

import { generateEmbedding } from "./embeddingGenerator";
import { similaritySearch, upsertEmbedding } from "@/supabase_integration/vectorStore";
import { logger } from "@/utils/logger";
import { nanoid } from "@/utils/nanoid";
import type { RelatedArticle, ParsedArticle, BiasAnalysis } from "@/types";

/**
 * Main RAG retrieval function.
 * Given the current article, find related articles from the vector store.
 */
export async function retrieveRelatedArticles(
  article: ParsedArticle,
  analysis: BiasAnalysis,
  articleId: string,
  limit = 5
): Promise<{ relatedArticles: RelatedArticle[]; embedding: number[] }> {
  logger.info("[RAGRetriever] Starting retrieval", { title: article.title.slice(0, 80) });

  // 1. Generate embedding for current article
  const queryText = `${article.title}\n\n${article.content.slice(0, 2000)}`;
  const embedding = await generateEmbedding(queryText);

  // 2. Store current article embedding (for future searches)
  await upsertEmbedding({
    id: articleId,
    title: article.title,
    url: article.url,
    source: article.source,
    contentSnippet: article.content.slice(0, 500),
    publishedAt: article.publishedAt,
    biasScore: analysis.biasScore,
    politicalLeaning: analysis.politicalLeaning,
    embedding,
  }).catch((err) => {
    // Non-fatal: log but don't block report generation
    logger.warn("[RAGRetriever] Failed to upsert current article", { error: String(err) });
  });

  // 3. Search for similar articles (exclude the current one)
  const searchResults = await similaritySearch({
    embedding,
    limit,
    threshold: 0.4,
    excludeId: articleId,
  });

  logger.info("[RAGRetriever] Found related articles", { count: searchResults.length });

  // 4. Map to RelatedArticle type
  const relatedArticles: RelatedArticle[] = searchResults.map((r) => ({
    id: r.id,
    title: r.title,
    url: r.url ?? undefined,
    source: r.source ?? undefined,
    publishedAt: r.published_at ?? undefined,
    similarity: Math.round(r.similarity * 100) / 100,
    biasScore: r.bias_score ?? undefined,
    politicalLeaning: r.political_leaning ?? undefined,
    snippet: r.content_snippet,
  }));

  return { relatedArticles, embedding };
}

/**
 * Store a manually-provided article (e.g., from web scraping or admin upload).
 * Call this to seed the Supabase vector store with known articles.
 */
export async function indexArticle(
  article: ParsedArticle,
  biasScore: number,
  politicalLeaning: BiasAnalysis["politicalLeaning"]
): Promise<string> {
  const id = nanoid();
  const embedding = await generateEmbedding(
    `${article.title}\n\n${article.content.slice(0, 2000)}`
  );

  await upsertEmbedding({
    id,
    title: article.title,
    url: article.url,
    source: article.source,
    contentSnippet: article.content.slice(0, 500),
    publishedAt: article.publishedAt,
    biasScore,
    politicalLeaning,
    embedding,
  });

  return id;
}
