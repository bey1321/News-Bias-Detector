"use client";

/**
 * ArticleInput — URL or raw text input form with pipeline progress
 * skills create-component --name ArticleInput --framework react --style tailwind
 */

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link2, FileText, ArrowRight, X, AlertCircle } from "lucide-react";
import { cn } from "@/utils/cn";
import { PipelineProgress } from "./ui/LoadingSpinner";
import type { ArticleInputMode, AnalysisStatus, PipelineStep } from "@/types";

interface ArticleInputProps {
  onSubmit: (mode: ArticleInputMode, value: string) => void;
  status: AnalysisStatus;
  error: string | null;
}

const PIPELINE_STEPS: PipelineStep[] = [
  { id: "fetch", label: "Fetching article content", status: "pending" },
  { id: "extract", label: "Extracting claims", status: "pending" },
  { id: "embed", label: "Generating embeddings", status: "pending" },
  { id: "search", label: "Searching related articles (RAG)", status: "pending" },
  { id: "analyze", label: "Analyzing bias & sentiment", status: "pending" },
  { id: "report", label: "Generating report", status: "pending" },
];

const STATUS_STEP_MAP: Record<AnalysisStatus, number> = {
  idle: -1,
  fetching: 0,
  extracting: 1,
  embedding: 2,
  searching: 3,
  analyzing: 4,
  generating: 5,
  complete: 6,
  error: -1,
};

function getSteps(status: AnalysisStatus): PipelineStep[] {
  const activeIdx = STATUS_STEP_MAP[status];
  return PIPELINE_STEPS.map((step, idx) => ({
    ...step,
    status:
      activeIdx === -1
        ? "pending"
        : idx < activeIdx
        ? "complete"
        : idx === activeIdx
        ? "active"
        : "pending",
  }));
}

export function ArticleInput({ onSubmit, status, error }: ArticleInputProps) {
  const [mode, setMode] = useState<ArticleInputMode>("url");
  const [url, setUrl] = useState("");
  const [text, setText] = useState("");

  const isLoading = status !== "idle" && status !== "complete" && status !== "error";

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (isLoading) return;
      const value = mode === "url" ? url.trim() : text.trim();
      if (!value) return;
      onSubmit(mode, value);
    },
    [mode, url, text, isLoading, onSubmit]
  );

  return (
    <div className="w-full max-w-3xl mx-auto">
      {/* Mode Toggle */}
      <div className="flex p-1 rounded-xl bg-white/5 border border-white/10 mb-4 w-fit">
        {(["url", "text"] as ArticleInputMode[]).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
              mode === m
                ? "bg-brand-600 text-white shadow-glow-sm"
                : "text-slate-400 hover:text-white"
            )}
          >
            {m === "url" ? (
              <Link2 className="w-3.5 h-3.5" />
            ) : (
              <FileText className="w-3.5 h-3.5" />
            )}
            {m === "url" ? "Article URL" : "Paste Text"}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="space-y-3">
        <AnimatePresence mode="wait">
          {mode === "url" ? (
            <motion.div
              key="url"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="relative"
            >
              <Link2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://www.theguardian.com/article..."
                disabled={isLoading}
                className={cn(
                  "w-full pl-11 pr-4 py-4 rounded-xl bg-white/5 border border-white/10",
                  "text-white placeholder:text-slate-600 text-sm",
                  "focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500/50",
                  "disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                )}
              />
              {url && (
                <button
                  type="button"
                  onClick={() => setUrl("")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="text"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste your article text here... (minimum 100 characters)"
                rows={7}
                disabled={isLoading}
                className={cn(
                  "w-full px-4 py-4 rounded-xl bg-white/5 border border-white/10 resize-none",
                  "text-white placeholder:text-slate-600 text-sm leading-relaxed",
                  "focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500/50",
                  "disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                )}
              />
              <p className="text-xs text-slate-600 mt-1 text-right">
                {text.length.toLocaleString()} chars
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="submit"
          disabled={
            isLoading ||
            (mode === "url" ? !url.trim() : text.trim().length < 100)
          }
          className={cn(
            "w-full flex items-center justify-center gap-2 py-4 px-6 rounded-xl",
            "bg-brand-600 hover:bg-brand-500 disabled:bg-brand-900 disabled:text-brand-700",
            "text-white font-semibold text-sm transition-all duration-200",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400",
            "shadow-glow hover:shadow-glow disabled:shadow-none",
            "disabled:cursor-not-allowed"
          )}
        >
          {isLoading ? (
            <>
              <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              Analyze Article
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      {/* Pipeline Progress */}
      <AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-6 p-4 rounded-xl bg-white/3 border border-white/8"
          >
            <p className="text-xs text-slate-500 uppercase tracking-wider mb-3 font-medium">
              Analysis Pipeline
            </p>
            <PipelineProgress steps={getSteps(status)} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error Display */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-4 flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20"
          >
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-300">{error}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
