# NewsBias Detector

AI-powered global news bias detector — analyze political bias, sentiment, framing, and narrative comparison in any news article.

**Stack:** Next.js 14 · TypeScript · Tailwind CSS · Framer Motion · OpenAI GPT-4o · OpenAI Embeddings · Supabase pgvector · RAG Pipeline

---

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and fill in:

| Variable | Description |
|---|---|
| `OPENAI_API_KEY` | Your OpenAI API key |
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server-side only) |

### 3. Set up Supabase

Run the SQL migration in your Supabase SQL editor:

```
src/supabase_integration/migrations/001_create_articles_table.sql
```

This creates:
- `article_embeddings` table with `pgvector` (1536-dim)
- IVFFlat cosine similarity index
- `match_articles` RPC function for semantic search

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Project Structure

```
src/
├── app/
│   ├── layout.tsx              # Root layout with ThemeProvider
│   ├── page.tsx                # Main page (hero + analysis UI)
│   ├── globals.css             # Tailwind + custom styles
│   └── api/
│       ├── analyze/route.ts    # POST /api/analyze — full pipeline
│       ├── embeddings/route.ts # POST /api/embeddings — embed text
│       └── search/route.ts     # POST /api/search — vector search
├── ai_pipeline/
│   ├── index.ts                # Pipeline orchestrator
│   ├── claimExtractor.ts       # GPT-4o claim extraction
│   ├── biasAnalyzer.ts         # GPT-4o bias/sentiment analysis
│   ├── embeddingGenerator.ts   # OpenAI text-embedding-3-small
│   ├── ragRetriever.ts         # RAG: embed + search + upsert
│   └── reportGenerator.ts      # Final report synthesis
├── supabase_integration/
│   ├── client.ts               # Supabase client (public + admin)
│   ├── vectorStore.ts          # Upsert + similarity search
│   └── migrations/
│       └── 001_create_articles_table.sql
├── components/
│   ├── Header.tsx
│   ├── ArticleInput.tsx
│   ├── BiasReport.tsx
│   ├── PoliticalSpectrum.tsx
│   ├── SentimentIndicator.tsx
│   ├── NarrativeComparison.tsx
│   ├── SourcesPanel.tsx
│   └── ui/
│       ├── ThemeToggle.tsx
│       ├── Badge.tsx
│       └── LoadingSpinner.tsx
├── context/
│   └── ThemeContext.tsx
├── types/
│   └── index.ts
└── utils/
    ├── articleFetcher.ts
    ├── textCleaner.ts
    ├── rateLimit.ts
    ├── logger.ts
    ├── cn.ts
    ├── nanoid.ts
    └── __tests__/
        ├── textCleaner.test.ts
        ├── rateLimit.test.ts
        └── nanoid.test.ts
```

---

## AI Pipeline

```
URL/Text Input
     │
     ▼
[1] Article Fetcher (axios + cheerio)
     │
     ▼
[2] Claim Extractor (GPT-4o → JSON)
     │
     ▼
[3] Bias Analyzer (GPT-4o → JSON)
     │
     ▼
[4] Embedding Generator (text-embedding-3-small)
     │
     ▼
[5] RAG Retriever
     ├── Upsert current article to Supabase
     └── Similarity search for related articles
     │
     ▼
[6] Report Generator (GPT-4o narrative comparison)
     │
     ▼
BiasReport JSON → UI Dashboard
```

---

## API Reference

### `POST /api/analyze`

Analyze an article URL or raw text.

**Request:**
```json
{ "mode": "url", "url": "https://example.com/article" }
// or
{ "mode": "text", "rawText": "Article content here..." }
```

**Response:**
```json
{
  "success": true,
  "report": { /* BiasReport */ }
}
```

### `POST /api/embeddings`

Generate a 1536-dim embedding for any text.

**Request:** `{ "text": "..." }`
**Response:** `{ "success": true, "embedding": [0.01, ...] }`

### `POST /api/search`

Search the vector store by embedding.

**Request:** `{ "embedding": [...], "limit": 5, "threshold": 0.5 }`
**Response:** `{ "success": true, "results": [...] }`

---

## Testing

```bash
npm test                 # Run all tests
npm run test:watch       # Watch mode
npm run test:coverage    # Coverage report
```

---

## Scripts

```bash
npm run dev          # Development server
npm run build        # Production build
npm run start        # Production server
npm run lint         # ESLint
npm run type-check   # TypeScript type check
```

---

## Environment Variables

See `.env.local.example` for all required variables.

**Never commit `.env.local` to version control.**
