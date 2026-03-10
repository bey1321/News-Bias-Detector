"use client";

/**
 * LoadingSpinner & PipelineProgress — animated loading indicators
 */

import { motion } from "framer-motion";
import { cn } from "@/utils/cn";
import { CheckCircle, Circle, Loader2 } from "lucide-react";
import type { PipelineStep } from "@/types";

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function LoadingSpinner({ size = "md", className }: LoadingSpinnerProps) {
  const sizeMap = { sm: "w-4 h-4", md: "w-6 h-6", lg: "w-8 h-8" };
  return (
    <Loader2 className={cn("animate-spin text-brand-400", sizeMap[size], className)} />
  );
}

interface PipelineProgressProps {
  steps: PipelineStep[];
  className?: string;
}

export function PipelineProgress({ steps, className }: PipelineProgressProps) {
  return (
    <div className={cn("space-y-2", className)}>
      {steps.map((step) => (
        <motion.div
          key={step.id}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-3"
        >
          {step.status === "complete" ? (
            <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          ) : step.status === "active" ? (
            <LoadingSpinner size="sm" className="flex-shrink-0" />
          ) : step.status === "error" ? (
            <Circle className="w-4 h-4 text-red-400 flex-shrink-0" />
          ) : (
            <Circle className="w-4 h-4 text-slate-600 flex-shrink-0" />
          )}
          <span
            className={cn(
              "text-sm",
              step.status === "complete" && "text-slate-400 line-through",
              step.status === "active" && "text-white font-medium",
              step.status === "pending" && "text-slate-600",
              step.status === "error" && "text-red-400"
            )}
          >
            {step.label}
          </span>
        </motion.div>
      ))}
    </div>
  );
}
