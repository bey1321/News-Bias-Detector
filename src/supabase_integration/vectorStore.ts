/**
 * Vector Store — Supabase pgvector integration
 *
 * Handles:
 *  - Inserting article embeddings
 *  - Semantic similarity search via cosine distance
 *  - Metadata filtering
 *
 * skills modularize --dir supabase_integration
 * skills add-tests --dir supabase_integration
 */

import { supabaseAdmin } from "./client";
import type {
  ArticleEmbeddingRecord,
  VectorSearchResult,
  PoliticalLeaning,
} from "@/types";
import { logger } from "@/utils/logger";

const TABLE = "article_embeddings";

// -------------------------------------------------------
// Insert / Upsert
// -------------------------------------------------------

export interface UpsertEmbeddingParams {
  id: string;
  title: string;
  url?: string | null;
  source?: string | null;
  contentSnippet: string;
  publishedAt?: string | null;
  biasScore?: number | null;
  politicalLeaning?: PoliticalLeaning | null;
  embedding: number[];
}

/**
 * Upsert a single article embedding record into Supabase.
 * Uses the article `id` as the conflict key.
 */
export async function upsertEmbedding(params: UpsertEmbeddingParams): Promise<void> {
  const record: Omit<ArticleEmbeddingRecord, "created_at"> = {
    id: params.id,
    title: params.title,
    url: params.url ?? null,
    source: params.source ?? null,
    content_snippet: params.contentSnippet,
    published_at: params.publishedAt ?? null,
    bias_score: params.biasScore ?? null,
    political_leaning: params.politicalLeaning ?? null,
    embedding: params.embedding,
  };

  const { error } = await supabaseAdmin
    .from(TABLE)
    .upsert(record, { onConflict: "id" });

  if (error) {
    logger.error("[VectorStore] upsertEmbedding failed", { error, id: params.id });
    throw new Error(`Failed to upsert embedding: ${error.message}`);
  }

  logger.info("[VectorStore] Embedding upserted", { id: params.id });
}

// -------------------------------------------------------
// Semantic Search
// -------------------------------------------------------

export interface SimilaritySearchParams {
  embedding: number[];
  limit?: number;
  threshold?: number; // cosine similarity threshold (0-1)
  excludeId?: string;
}

/**
 * Perform cosine-similarity search against stored embeddings.
 * Requires the `match_articles` SQL function defined in migrations.
 */
export async function similaritySearch(
  params: SimilaritySearchParams
): Promise<VectorSearchResult[]> {
  const { embedding, limit = 5, threshold = 0.5, excludeId } = params;

  const { data, error } = await supabaseAdmin.rpc("match_articles", {
    query_embedding: embedding,
    match_threshold: threshold,
    match_count: limit + (excludeId ? 1 : 0),
  });

  if (error) {
    logger.error("[VectorStore] similaritySearch failed", { error });
    throw new Error(`Similarity search failed: ${error.message}`);
  }

  const results = (data as VectorSearchResult[]) ?? [];

  return excludeId
    ? results.filter((r) => r.id !== excludeId).slice(0, limit)
    : results.slice(0, limit);
}

// -------------------------------------------------------
// Fetch by ID
// -------------------------------------------------------

export async function getArticleById(
  id: string
): Promise<ArticleEmbeddingRecord | null> {
  const { data, error } = await supabaseAdmin
    .from(TABLE)
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null; // not found
    throw new Error(`Failed to fetch article: ${error.message}`);
  }

  return data as ArticleEmbeddingRecord;
}
