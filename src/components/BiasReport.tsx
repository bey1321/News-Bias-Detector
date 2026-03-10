"use client";

/**
 * BiasReport — main report dashboard component
 * Renders all analysis outputs in a tabbed, beautiful layout.
 * skills create-component --name BiasReport --framework react --style tailwind
 */

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BarChart3,
  Quote,
  Globe2,
  Lightbulb,
  Clock,
  BookOpen,
  Tag,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";
import { cn } from "@/utils/cn";
import { Badge } from "./ui/Badge";
import { PoliticalSpectrum } from "./PoliticalSpectrum";
import { SentimentIndicator } from "./SentimentIndicator";
import { NarrativeComparison } from "./NarrativeComparison";
import { SourcesPanel } from "./SourcesPanel";
import type { BiasReport as BiasReportType, ClaimCategory } from "@/types";

interface BiasReportProps {
  report: BiasReportType;
  onReset: () => void;
}

const TABS = [
  { id: "overview", label: "Overview", icon: BarChart3 },
  { id: "claims", label: "Claims", icon: Quote },
  { id: "narratives", label: "Narratives", icon: Globe2 },
  { id: "sources", label: "Sources", icon: BookOpen },
  { id: "insights", label: "Insights", icon: Lightbulb },
] as const;

type TabId = (typeof TABS)[number]["id"];

const CLAIM_CATEGORY_COLORS: Record<ClaimCategory, string> = {
  factual: "info",
  opinion: "warning",
  prediction: "default",
  statistic: "success",
  quote: "neutral",
  framing: "danger",
};

const FRAMING_LABELS: Record<string, string> = {
  conflict: "Conflict / Us vs Them",
  human_interest: "Human Interest",
  economic: "Economic Impact",
  morality: "Moral Judgement",
  responsibility: "Attribution of Responsibility",
  fear: "Fear / Threat",
  progress: "Progress / Solutions",
  neutral: "Neutral Reporting",
};

export function BiasReport({ report, onReset }: BiasReportProps) {
  const [activeTab, setActiveTab] = useState<TabId>("overview");

  const { article, analysis, claims, relatedArticles, narrativeComparison, summary, recommendations } = report;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-5xl mx-auto space-y-6"
    >
      {/* Report Header */}
      <div className="p-6 rounded-2xl bg-white/3 border border-white/10">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex-1 min-w-0">
            <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Analysis Report</p>
            <h2 className="text-xl font-bold text-white leading-tight mb-1">
              {article.title}
            </h2>
            <div className="flex items-center gap-3 flex-wrap mt-2">
              {article.source && (
                <Badge variant="neutral">{article.source}</Badge>
              )}
              {article.publishedAt && (
                <span className="flex items-center gap-1 text-xs text-slate-500">
                  <Clock className="w-3 h-3" />
                  {new Date(article.publishedAt).toLocaleDateString()}
                </span>
              )}
              <span className="text-xs text-slate-600">
                {article.wordCount.toLocaleString()} words
              </span>
              <span className="text-xs text-slate-600">
                {(report.processingTimeMs / 1000).toFixed(1)}s analysis
              </span>
            </div>
          </div>
          <button
            onClick={onReset}
            className="px-3 py-1.5 rounded-lg text-sm text-slate-400 hover:text-white hover:bg-white/10 transition-colors border border-white/10"
          >
            New Analysis
          </button>
        </div>

        {/* Executive Summary */}
        <div className="mt-4 p-4 rounded-xl bg-brand-600/10 border border-brand-500/20">
          <p className="text-sm text-slate-300 leading-relaxed">{summary}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto gap-1 p-1 rounded-xl bg-white/3 border border-white/8 no-scrollbar">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={cn(
              "flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-200 flex-shrink-0",
              activeTab === id
                ? "bg-brand-600 text-white shadow-glow-sm"
                : "text-slate-400 hover:text-white hover:bg-white/5"
            )}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
            {id === "sources" && relatedArticles.length > 0 && (
              <span className="ml-1 px-1.5 py-0.5 rounded-full text-xs bg-white/20">
                {relatedArticles.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          {/* ── OVERVIEW TAB ─────────────────────────────────────── */}
          {activeTab === "overview" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="p-6 rounded-2xl bg-white/3 border border-white/8 space-y-6">
                <PoliticalSpectrum
                  biasScore={analysis.biasScore}
                  politicalLeaning={analysis.politicalLeaning}
                />
                <hr className="border-white/8" />
                <SentimentIndicator
                  sentiment={analysis.sentiment}
                  sentimentScore={analysis.sentimentScore}
                  emotionalLanguage={analysis.emotionalLanguage}
                  subjectivity={analysis.subjectivity}
                />
              </div>

              <div className="space-y-4">
                {/* Framing */}
                <div className="p-5 rounded-2xl bg-white/3 border border-white/8">
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-3 font-medium">
                    Dominant Frame
                  </p>
                  <Badge variant="warning" className="mb-2">
                    {FRAMING_LABELS[analysis.framing] ?? analysis.framing}
                  </Badge>
                  <p className="text-sm text-slate-400 leading-relaxed mt-2">
                    {analysis.framingExplanation}
                  </p>
                </div>

                {/* Key Topics */}
                <div className="p-5 rounded-2xl bg-white/3 border border-white/8">
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-3 font-medium flex items-center gap-1.5">
                    <Tag className="w-3 h-3" /> Key Topics
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {analysis.keyTopics.map((t) => (
                      <Badge key={t} variant="neutral">
                        {t}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Missing Perspectives */}
                <div className="p-5 rounded-2xl bg-white/3 border border-white/8">
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-3 font-medium flex items-center gap-1.5">
                    <AlertTriangle className="w-3 h-3 text-amber-400" /> Missing Perspectives
                  </p>
                  <ul className="space-y-1.5">
                    {analysis.missingPerspectives.map((p) => (
                      <li key={p} className="flex items-start gap-2 text-sm text-slate-400">
                        <span className="text-amber-500 mt-0.5">•</span>
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Evidence of Bias */}
              {analysis.evidenceOfBias.length > 0 && (
                <div className="lg:col-span-2 p-5 rounded-2xl bg-red-500/5 border border-red-500/15">
                  <p className="text-xs text-red-400 uppercase tracking-wider mb-3 font-medium">
                    Evidence of Bias
                  </p>
                  <ul className="space-y-2">
                    {analysis.evidenceOfBias.map((e, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-slate-400">
                        <span className="text-red-500 mt-0.5 flex-shrink-0">›</span>
                        {e}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* ── CLAIMS TAB ───────────────────────────────────────── */}
          {activeTab === "claims" && (
            <div className="space-y-3">
              <p className="text-xs text-slate-500 mb-2">
                {claims.length} claims extracted from the article
              </p>
              {claims.map((claim) => (
                <motion.div
                  key={claim.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="p-4 rounded-xl bg-white/3 border border-white/8"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Badge
                      variant={
                        (CLAIM_CATEGORY_COLORS[claim.category] as Parameters<typeof Badge>[0]["variant"]) ?? "neutral"
                      }
                    >
                      {claim.category}
                    </Badge>
                    <span className="text-xs text-slate-600 ml-auto">
                      {Math.round(claim.confidence * 100)}% confidence
                    </span>
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed">{claim.text}</p>
                </motion.div>
              ))}
            </div>
          )}

          {/* ── NARRATIVES TAB ───────────────────────────────────── */}
          {activeTab === "narratives" && (
            <div>
              <p className="text-xs text-slate-500 mb-4">
                How different political leanings frame the key topics in this article
              </p>
              <NarrativeComparison narratives={narrativeComparison} />
            </div>
          )}

          {/* ── SOURCES TAB ──────────────────────────────────────── */}
          {activeTab === "sources" && (
            <div>
              <p className="text-xs text-slate-500 mb-4">
                Real-time articles from credible global sources used to cross-reference this analysis
              </p>
              <SourcesPanel articles={relatedArticles} />
            </div>
          )}

          {/* ── INSIGHTS TAB ─────────────────────────────────────── */}
          {activeTab === "insights" && (
            <div className="p-6 rounded-2xl bg-white/3 border border-white/8 space-y-6">
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-4 font-medium flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                  Recommendations for Balanced Reading
                </p>
                <ul className="space-y-3">
                  {recommendations.map((rec, i) => (
                    <motion.li
                      key={i}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="flex items-start gap-3 p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/15"
                    >
                      <span className="text-emerald-400 font-bold text-sm mt-0.5 flex-shrink-0">
                        {i + 1}.
                      </span>
                      <p className="text-sm text-slate-300">{rec}</p>
                    </motion.li>
                  ))}
                </ul>
              </div>

              <hr className="border-white/8" />

              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-3 font-medium">
                  Report Metadata
                </p>
                <dl className="grid grid-cols-2 gap-3 text-sm">
                  {[
                    { label: "Report ID", value: report.id },
                    { label: "Generated", value: new Date(report.generatedAt).toLocaleString() },
                    { label: "Processing Time", value: `${(report.processingTimeMs / 1000).toFixed(2)}s` },
                    { label: "Claims Found", value: claims.length },
                    { label: "Related Sources", value: relatedArticles.length },
                  ].map(({ label, value }) => (
                    <div key={label} className="col-span-1">
                      <dt className="text-slate-600 text-xs">{label}</dt>
                      <dd className="text-slate-300 font-mono text-xs mt-0.5">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}
