"use client";

/**
 * SourcesPanel — display credible source articles used for bias cross-referencing
 */

import { motion } from "framer-motion";
import { ExternalLink, Newspaper } from "lucide-react";
import { cn } from "@/utils/cn";
import type { RelatedArticle } from "@/types";

interface SourcesPanelProps {
  articles: RelatedArticle[];
  className?: string;
}

export function SourcesPanel({ articles, className }: SourcesPanelProps) {
  if (articles.length === 0) {
    return (
      <div className={cn("text-center py-8", className)}>
        <Newspaper className="w-8 h-8 text-slate-700 mx-auto mb-3" />
        <p className="text-slate-500 text-sm">No credible source articles were found for this topic.</p>
        <p className="text-slate-600 text-xs mt-1">
          Add a NewsAPI key to enable real-time cross-referencing.
        </p>
      </div>
    );
  }

  return (
    <div className={cn("space-y-3", className)}>
      {articles.map((article, idx) => (
        <motion.div
          key={article.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.06 }}
          className="p-4 rounded-xl bg-white/3 border border-white/8 hover:bg-white/5 transition-colors"
        >
          {/* Source name + date */}
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2">
              <Newspaper className="w-3.5 h-3.5 text-brand-400 flex-shrink-0" />
              <span className="text-xs font-semibold text-brand-400 uppercase tracking-wide">
                {article.source ?? "Unknown Source"}
              </span>
            </div>
            {article.publishedAt && (
              <span className="text-xs text-slate-600">
                {new Date(article.publishedAt).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            )}
          </div>

          {/* Headline + link */}
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm font-medium text-slate-200 leading-snug line-clamp-2">
              {article.title}
            </p>
            {article.url && (
              <a
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-shrink-0 flex items-center gap-1 text-xs text-brand-400 hover:text-brand-300 transition-colors mt-0.5"
                aria-label="Read full article"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Read</span>
              </a>
            )}
          </div>

          {/* Snippet */}
          {article.snippet && (
            <p className="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed">
              {article.snippet}
            </p>
          )}
        </motion.div>
      ))}
    </div>
  );
}
