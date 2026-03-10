/**
 * Embedding Generator — Cohere embed-english-v3.0
 *
 * Converts text into a 1024-dimensional vector for semantic search.
 *
 * skills modularize --dir ai_pipeline
 * skills add-tests --dir ai_pipeline
 */

import { CohereClient } from "cohere-ai";
import { logger } from "@/utils/logger";

const cohere = new CohereClient({ token: process.env.COHERE_API_KEY });

const EMBEDDING_MODEL = "embed-english-v3.0";
const MAX_CHARS = 8000;

/**
 * Generate an embedding vector for a single text string.
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  const truncated = text.slice(0, MAX_CHARS).trim();

  logger.info("[Embeddings] Generating embedding", {
    chars: truncated.length,
    model: EMBEDDING_MODEL,
  });

  const response = await cohere.embed({
    model: EMBEDDING_MODEL,
    texts: [truncated],
    inputType: "search_document",
  });

  const embedding = (response.embeddings as number[][])[0];

  if (!embedding) {
    throw new Error("Cohere returned no embedding data.");
  }

  logger.info("[Embeddings] Embedding generated", { dimensions: embedding.length });

  return embedding;
}

/**
 * Generate embeddings for multiple texts in one batched API call.
 */
export async function generateEmbeddingsBatch(texts: string[]): Promise<number[][]> {
  const truncated = texts.map((t) => t.slice(0, MAX_CHARS).trim());

  const response = await cohere.embed({
    model: EMBEDDING_MODEL,
    texts: truncated,
    inputType: "search_document",
  });

  return response.embeddings as number[][];
}
