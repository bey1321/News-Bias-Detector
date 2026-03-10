"use client";

/**
 * PoliticalSpectrum — visual bias score gauge
 * Shows where an article falls on the political spectrum.
 * skills create-component --name PoliticalSpectrum --framework react --style tailwind
 */

import { motion } from "framer-motion";
import { cn } from "@/utils/cn";
import type { PoliticalLeaning } from "@/types";

interface PoliticalSpectrumProps {
  biasScore: number; // -100 to +100
  politicalLeaning: PoliticalLeaning;
  className?: string;
}

const LEANING_LABELS: Record<PoliticalLeaning, { short: string; color: string }> = {
  "far-left": { short: "Far Left", color: "text-red-500" },
  left: { short: "Left", color: "text-red-400" },
  "center-left": { short: "Center-Left", color: "text-orange-400" },
  center: { short: "Center", color: "text-slate-300" },
  "center-right": { short: "Center-Right", color: "text-blue-400" },
  right: { short: "Right", color: "text-blue-500" },
  "far-right": { short: "Far Right", color: "text-blue-600" },
};

const SPECTRUM_SEGMENTS = [
  { label: "Far L", color: "bg-red-600" },
  { label: "Left", color: "bg-red-400" },
  { label: "Ctr-L", color: "bg-orange-400" },
  { label: "Center", color: "bg-slate-400" },
  { label: "Ctr-R", color: "bg-blue-400" },
  { label: "Right", color: "bg-blue-500" },
  { label: "Far R", color: "bg-blue-700" },
];

export function PoliticalSpectrum({
  biasScore,
  politicalLeaning,
  className,
}: PoliticalSpectrumProps) {
  // Convert -100 to +100 → 0% to 100%
  const markerPosition = ((biasScore + 100) / 200) * 100;
  const leaningInfo = LEANING_LABELS[politicalLeaning];

  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500 uppercase tracking-wider font-medium">
          Political Spectrum
        </p>
        <span className={cn("text-sm font-semibold", leaningInfo.color)}>
          {leaningInfo.short}
        </span>
      </div>

      {/* Spectrum bar */}
      <div className="relative">
        <div className="flex h-3 rounded-full overflow-hidden">
          {SPECTRUM_SEGMENTS.map((seg) => (
            <div key={seg.label} className={cn("flex-1", seg.color, "opacity-70")} />
          ))}
        </div>

        {/* Marker */}
        <motion.div
          initial={{ left: "50%", opacity: 0 }}
          animate={{ left: `${markerPosition}%`, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.3 }}
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2"
          style={{ left: `${markerPosition}%` }}
        >
          <div className="w-4 h-4 rounded-full bg-white border-2 border-slate-900 shadow-lg" />
        </motion.div>
      </div>

      {/* Labels */}
      <div className="flex justify-between">
        <span className="text-xs text-red-500 font-medium">Far Left</span>
        <span className="text-xs text-slate-500">Center</span>
        <span className="text-xs text-blue-500 font-medium">Far Right</span>
      </div>

      {/* Score badge */}
      <div className="flex items-center justify-center gap-2">
        <div className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
          <span className="text-xs text-slate-500">Bias Score</span>
          <span
            className={cn(
              "ml-2 text-sm font-bold",
              biasScore < -33
                ? "text-red-400"
                : biasScore > 33
                ? "text-blue-400"
                : "text-slate-300"
            )}
          >
            {biasScore > 0 ? `+${biasScore}` : biasScore}
          </span>
        </div>
      </div>
    </div>
  );
}
