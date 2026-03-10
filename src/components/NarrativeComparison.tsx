"use client";

/**
 * NarrativeComparison — table comparing left/center/right narratives per topic
 * skills create-component --name NarrativeComparison --framework react --style tailwind
 */

import { motion } from "framer-motion";
import { cn } from "@/utils/cn";
import type { NarrativePoint } from "@/types";

interface NarrativeComparisonProps {
  narratives: NarrativePoint[];
  className?: string;
}

const COLUMNS = [
  { key: "leftNarrative", label: "Left", color: "text-red-400", border: "border-red-500/20", bg: "bg-red-500/5" },
  { key: "centerNarrative", label: "Center", color: "text-slate-300", border: "border-slate-500/20", bg: "bg-slate-500/5" },
  { key: "rightNarrative", label: "Right", color: "text-blue-400", border: "border-blue-500/20", bg: "bg-blue-500/5" },
] as const;

export function NarrativeComparison({ narratives, className }: NarrativeComparisonProps) {
  if (narratives.length === 0) {
    return (
      <div className={cn("text-center py-8 text-slate-600 text-sm", className)}>
        No narrative comparison data available.
      </div>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      {narratives.map((narrative, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.1 }}
          className="rounded-xl border border-white/8 overflow-hidden"
        >
          {/* Topic header */}
          <div className="px-4 py-2.5 bg-white/3 border-b border-white/8">
            <p className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              {narrative.topic}
            </p>
          </div>

          {/* Narrative columns */}
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/8">
            {COLUMNS.map(({ key, label, color, border, bg }) => (
              <div key={key} className={cn("p-4", bg)}>
                <p className={cn("text-xs font-bold uppercase tracking-widest mb-2", color)}>
                  {label}
                </p>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {narrative[key]}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
