-- ============================================================
-- Migration 001: Create article_embeddings table with pgvector
-- Run this in your Supabase SQL editor (Dashboard > SQL Editor)
-- ============================================================

-- Enable the vector extension (if not already enabled)
CREATE EXTENSION IF NOT EXISTS vector;

-- -------------------------------------------------------
-- Article embeddings table
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS article_embeddings (
  id                TEXT PRIMARY KEY,
  title             TEXT NOT NULL,
  url               TEXT,
  source            TEXT,
  content_snippet   TEXT NOT NULL,
  published_at      TIMESTAMPTZ,
  bias_score        FLOAT,
  political_leaning TEXT,
  embedding         VECTOR(1024),    -- Cohere embed-english-v3.0 dimension
  created_at        TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Index for fast cosine similarity search
CREATE INDEX IF NOT EXISTS article_embeddings_embedding_idx
  ON article_embeddings
  USING ivfflat (embedding vector_cosine_ops)
  WITH (lists = 100);

-- Index for filtering by political leaning
CREATE INDEX IF NOT EXISTS article_embeddings_leaning_idx
  ON article_embeddings (political_leaning);

-- -------------------------------------------------------
-- match_articles RPC function
-- Returns articles ordered by cosine similarity
-- -------------------------------------------------------
CREATE OR REPLACE FUNCTION match_articles(
  query_embedding   VECTOR(1024),
  match_threshold   FLOAT    DEFAULT 0.5,
  match_count       INT      DEFAULT 5
)
RETURNS TABLE (
  id                TEXT,
  title             TEXT,
  url               TEXT,
  source            TEXT,
  content_snippet   TEXT,
  published_at      TIMESTAMPTZ,
  bias_score        FLOAT,
  political_leaning TEXT,
  similarity        FLOAT
)
LANGUAGE sql STABLE
AS $$
  SELECT
    ae.id,
    ae.title,
    ae.url,
    ae.source,
    ae.content_snippet,
    ae.published_at,
    ae.bias_score,
    ae.political_leaning,
    1 - (ae.embedding <=> query_embedding) AS similarity
  FROM article_embeddings ae
  WHERE 1 - (ae.embedding <=> query_embedding) > match_threshold
  ORDER BY ae.embedding <=> query_embedding
  LIMIT match_count;
$$;

-- -------------------------------------------------------
-- Row Level Security (optional — enable for multi-tenant)
-- -------------------------------------------------------
-- ALTER TABLE article_embeddings ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY "Public read" ON article_embeddings FOR SELECT USING (true);
