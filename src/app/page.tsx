"use client";

/**
 * Home Page — News Bias Detector
 *
 * Orchestrates the analysis UI:
 *  - Hero section with animated background
 *  - ArticleInput form with pipeline progress
 *  - BiasReport dashboard (after analysis)
 *  - How It Works section
 */

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { Header } from "@/components/Header";
import { ArticleInput } from "@/components/ArticleInput";
import { BiasReport } from "@/components/BiasReport";
import type {
  ArticleInputMode,
  AnalysisStatus,
  BiasReport as BiasReportType,
} from "@/types";

// ── Status → pipeline step mapping ────────────────────────────
const STATUS_SEQUENCE: AnalysisStatus[] = [
  "fetching",
  "extracting",
  "embedding",
  "searching",
  "analyzing",
  "generating",
];

const STEP_LABELS = [
  "Fetching article",
  "Extracting claims",
  "Generating embeddings",
  "Searching related articles",
  "Analyzing bias",
  "Generating report",
];

// ── How It Works steps ──────────────────────────────────────
const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Input Article",
    desc: "Paste a URL or article text. The AI fetches and parses the content automatically.",
    color: "from-brand-600 to-brand-400",
  },
  {
    step: "02",
    title: "Claim Extraction",
    desc: "GPT-4o identifies factual claims, opinions, statistics, quotes, and framing patterns.",
    color: "from-purple-600 to-purple-400",
  },
  {
    step: "03",
    title: "RAG Search",
    desc: "Embeddings are generated and matched against our Supabase vector store to find related articles.",
    color: "from-cyan-600 to-cyan-400",
  },
  {
    step: "04",
    title: "Bias Report",
    desc: "A comprehensive report scores political bias, sentiment, framing, and missing perspectives.",
    color: "from-emerald-600 to-emerald-400",
  },
];

// ── Main Page ──────────────────────────────────────────────
export default function HomePage() {
  const [status, setStatus] = useState<AnalysisStatus>("idle");
  const [report, setReport] = useState<BiasReportType | null>(null);
  const [error, setError] = useState<string | null>(null);

  const simulateProgress = useCallback(async () => {
    for (let i = 0; i < STATUS_SEQUENCE.length; i++) {
      setStatus(STATUS_SEQUENCE[i]);
      // Each step takes ~1s visually; actual API call runs in parallel
      await new Promise((r) => setTimeout(r, 900));
    }
  }, []);

  const handleSubmit = useCallback(
    async (mode: ArticleInputMode, value: string) => {
      setError(null);
      setReport(null);

      // Start visual progress (non-blocking)
      const progressPromise = simulateProgress();

      // Actual API call
      const body =
        mode === "url"
          ? { mode: "url", url: value }
          : { mode: "text", rawText: value };

      try {
        const res = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });

        // Wait for visual progress to finish too
        await progressPromise;

        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.error ?? `HTTP ${res.status}`);
        }

        setReport(data.report as BiasReportType);
        setStatus("complete");
        toast.success("Analysis complete!");
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Analysis failed.";
        setError(msg);
        setStatus("error");
        toast.error(msg);
      }
    },
    [simulateProgress]
  );

  const handleReset = useCallback(() => {
    setStatus("idle");
    setReport(null);
    setError(null);
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 bg-gradient-mesh">
      <Header />

      <main className="relative overflow-hidden">
        {/* Ambient background orbs */}
        <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
          <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-brand-600/10 blur-[120px]" />
          <div className="absolute top-1/3 -left-40 w-[500px] h-[500px] rounded-full bg-purple-600/8 blur-[100px]" />
          <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] rounded-full bg-cyan-600/6 blur-[80px]" />
        </div>

        {/* ── Hero section ─────────────────────────────────── */}
        <AnimatePresence>
          {!report && (
            <motion.section
              id="analyze"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, y: -20 }}
              className="relative px-4 sm:px-6 lg:px-8 pt-20 pb-16"
            >
              <div className="max-w-4xl mx-auto text-center mb-12">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-medium mb-6"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse" />
                  Powered by GPT-4o + OpenAI Embeddings + Supabase pgvector
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mb-4"
                >
                  <span className="text-white">Detect </span>
                  <span className="text-gradient">News Bias</span>
                  <br />
                  <span className="text-white">with AI</span>
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-lg text-slate-400 max-w-2xl mx-auto mb-10"
                >
                  Instantly analyze political bias, sentiment, and framing in any news article.
                  Compare narratives across the political spectrum using our RAG-powered AI pipeline.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <ArticleInput
                    onSubmit={handleSubmit}
                    status={status}
                    error={error}
                  />
                </motion.div>
              </div>

              {/* Stats row */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="flex flex-wrap justify-center gap-8 mt-12"
              >
                {[
                  { value: "GPT-4o", label: "LLM Engine" },
                  { value: "pgvector", label: "Vector Search" },
                  { value: "RAG", label: "Pipeline" },
                  { value: "<10s", label: "Avg. Analysis" },
                ].map(({ value, label }) => (
                  <div key={label} className="text-center">
                    <p className="text-xl font-bold text-white">{value}</p>
                    <p className="text-xs text-slate-600 uppercase tracking-widest mt-0.5">
                      {label}
                    </p>
                  </div>
                ))}
              </motion.div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* ── Report section ───────────────────────────────── */}
        <AnimatePresence>
          {report && (
            <motion.section
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="relative px-4 sm:px-6 lg:px-8 py-12"
            >
              <BiasReport report={report} onReset={handleReset} />
            </motion.section>
          )}
        </AnimatePresence>

        {/* ── How It Works section ─────────────────────────── */}
        {!report && (
          <section
            id="how-it-works"
            className="relative px-4 sm:px-6 lg:px-8 py-20 border-t border-white/5"
          >
            <div className="max-w-5xl mx-auto">
              <div className="text-center mb-12">
                <p className="text-xs text-slate-500 uppercase tracking-widest mb-2">
                  Under the Hood
                </p>
                <h2 className="text-3xl font-bold text-white">How It Works</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {HOW_IT_WORKS.map(({ step, title, desc, color }, idx) => (
                  <motion.div
                    key={step}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.1 }}
                    className="p-6 rounded-2xl bg-white/3 border border-white/8 hover:bg-white/5 transition-colors"
                  >
                    <div
                      className={`inline-flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br ${color} mb-4`}
                    >
                      <span className="text-white font-bold text-xs">{step}</span>
                    </div>
                    <h3 className="text-base font-semibold text-white mb-2">{title}</h3>
                    <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 px-4 text-center">
        <p className="text-xs text-slate-700">
          NewsBias Detector — Built with Next.js, GPT-4o, OpenAI Embeddings &amp; Supabase pgvector
        </p>
      </footer>
    </div>
  );
}
