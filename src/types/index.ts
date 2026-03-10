// ============================================================
// Core Types & Interfaces — News Bias Detector
// ============================================================

// ------ Article Input ------

export type ArticleInputMode = "url" | "text";

export interface ArticleInput {
  mode: ArticleInputMode;
  url?: string;
  rawText?: string;
}

export interface ArticleMetadata {
  title: string;
  url?: string;
  source?: string;
  publishedAt?: string;
  author?: string;
  imageUrl?: string;
}

export interface ParsedArticle extends ArticleMetadata {
  content: string;
  wordCount: number;
}

// ------ Claim Extraction ------

export interface ExtractedClaim {
  id: string;
  text: string;
  category: ClaimCategory;
  confidence: number; // 0-1
}

export type ClaimCategory =
  | "factual"
  | "opinion"
  | "prediction"
  | "statistic"
  | "quote"
  | "framing";

// ------ Bias Analysis ------

export type PoliticalLeaning =
  | "far-left"
  | "left"
  | "center-left"
  | "center"
  | "center-right"
  | "right"
  | "far-right";

export type SentimentLabel = "very_negative" | "negative" | "neutral" | "positive" | "very_positive";

export type FramingType =
  | "conflict"
  | "human_interest"
  | "economic"
  | "morality"
  | "responsibility"
  | "fear"
  | "progress"
  | "neutral";

export interface BiasAnalysis {
  biasScore: number; // -100 (far-left) to +100 (far-right)
  politicalLeaning: PoliticalLeaning;
  sentiment: SentimentLabel;
  sentimentScore: number; // -1 to 1
  framing: FramingType;
  framingExplanation: string;
  emotionalLanguage: number; // 0-100 intensity
  subjectivity: number; // 0-100
  missingPerspectives: string[];
  keyTopics: string[];
  evidenceOfBias: string[];
}

// ------ RAG / Related Articles ------

export interface RelatedArticle {
  id: string;
  title: string;
  url?: string;
  source?: string;
  publishedAt?: string;
  similarity: number; // 0-1
  biasScore?: number;
  politicalLeaning?: PoliticalLeaning;
  snippet: string;
}

// ------ Narrative Comparison ------

export interface NarrativePoint {
  topic: string;
  leftNarrative: string;
  rightNarrative: string;
  centerNarrative: string;
}

// ------ Bias Report (Final Output) ------

export interface BiasReport {
  id: string;
  generatedAt: string;
  article: ParsedArticle;
  claims: ExtractedClaim[];
  analysis: BiasAnalysis;
  relatedArticles: RelatedArticle[];
  narrativeComparison: NarrativePoint[];
  summary: string;
  recommendations: string[];
  processingTimeMs: number;
}

// ------ Supabase / Vector Store ------

export interface ArticleEmbeddingRecord {
  id: string;
  title: string;
  url: string | null;
  source: string | null;
  content_snippet: string;
  published_at: string | null;
  bias_score: number | null;
  political_leaning: PoliticalLeaning | null;
  embedding: number[];
  created_at: string;
}

export interface VectorSearchResult {
  id: string;
  title: string;
  url: string | null;
  source: string | null;
  content_snippet: string;
  published_at: string | null;
  bias_score: number | null;
  political_leaning: PoliticalLeaning | null;
  similarity: number;
}

// ------ API ------

export interface AnalyzeRequest {
  input: ArticleInput;
}

export interface AnalyzeResponse {
  success: boolean;
  report?: BiasReport;
  error?: string;
}

export interface EmbeddingRequest {
  text: string;
}

export interface EmbeddingResponse {
  success: boolean;
  embedding?: number[];
  error?: string;
}

export interface SearchRequest {
  embedding: number[];
  limit?: number;
  threshold?: number;
}

export interface SearchResponse {
  success: boolean;
  results?: VectorSearchResult[];
  error?: string;
}

// ------ UI State ------

export type AnalysisStatus =
  | "idle"
  | "fetching"
  | "extracting"
  | "embedding"
  | "searching"
  | "analyzing"
  | "generating"
  | "complete"
  | "error";

export interface AnalysisState {
  status: AnalysisStatus;
  progress: number; // 0-100
  report: BiasReport | null;
  error: string | null;
}

export interface PipelineStep {
  id: string;
  label: string;
  status: "pending" | "active" | "complete" | "error";
}
