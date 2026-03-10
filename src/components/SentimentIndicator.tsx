"use client";

/**
 * SentimentIndicator — animated sentiment score display
 * skills create-component --name SentimentIndicator --framework react --style tailwind
 */

import { motion } from "framer-motion";
import { cn } from "@/utils/cn";
import type { SentimentLabel } from "@/types";

interface SentimentIndicatorProps {
  sentiment: SentimentLabel;
  sentimentScore: number; // -1 to 1
  emotionalLanguage: number; // 0-100
  subjectivity: number; // 0-100
  className?: string;
}

const SENTIMENT_CONFIG: Record<
  SentimentLabel,
  { label: string; emoji: string; color: string; bgColor: string }
> = {
  very_negative: {
    label: "Very Negative",
    emoji: "😠",
    color: "text-red-400",
    bgColor: "bg-red-500/10 border-red-500/20",
  },
  negative: {
    label: "Negative",
    emoji: "😟",
    color: "text-orange-400",
    bgColor: "bg-orange-500/10 border-orange-500/20",
  },
  neutral: {
    label: "Neutral",
    emoji: "😐",
    color: "text-slate-300",
    bgColor: "bg-slate-500/10 border-slate-500/20",
  },
  positive: {
    label: "Positive",
    emoji: "🙂",
    color: "text-emerald-400",
    bgColor: "bg-emerald-500/10 border-emerald-500/20",
  },
  very_positive: {
    label: "Very Positive",
    emoji: "😊",
    color: "text-emerald-300",
    bgColor: "bg-emerald-400/10 border-emerald-400/20",
  },
};

interface MeterProps {
  value: number; // 0-100
  label: string;
  color: string;
  delay?: number;
}

function Meter({ value, label, color, delay = 0 }: MeterProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between items-center">
        <span className="text-xs text-slate-500">{label}</span>
        <span className="text-xs font-medium text-slate-300">{value}%</span>
      </div>
      <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.8, ease: "easeOut", delay }}
          className={cn("h-full rounded-full", color)}
        />
      </div>
    </div>
  );
}

export function SentimentIndicator({
  sentiment,
  sentimentScore,
  emotionalLanguage,
  subjectivity,
  className,
}: SentimentIndicatorProps) {
  const config = SENTIMENT_CONFIG[sentiment];
  const normalizedScore = Math.round(((sentimentScore + 1) / 2) * 100);

  return (
    <div className={cn("space-y-4", className)}>
      {/* Main sentiment badge */}
      <div className={cn("flex items-center gap-3 p-3 rounded-xl border", config.bgColor)}>
        <span className="text-2xl">{config.emoji}</span>
        <div>
          <p className="text-xs text-slate-500 uppercase tracking-wider">Sentiment</p>
          <p className={cn("text-sm font-semibold", config.color)}>{config.label}</p>
        </div>
        <div className="ml-auto text-right">
          <p className="text-xs text-slate-500">Score</p>
          <p className={cn("text-sm font-bold", config.color)}>
            {sentimentScore > 0 ? "+" : ""}
            {sentimentScore.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Meters */}
      <div className="space-y-3">
        <Meter
          value={normalizedScore}
          label="Positivity"
          color="bg-gradient-to-r from-red-500 via-slate-400 to-emerald-500"
          delay={0.1}
        />
        <Meter
          value={emotionalLanguage}
          label="Emotional Language Intensity"
          color="bg-amber-500"
          delay={0.2}
        />
        <Meter
          value={subjectivity}
          label="Subjectivity"
          color="bg-purple-500"
          delay={0.3}
        />
      </div>
    </div>
  );
}
