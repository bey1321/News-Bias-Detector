"use client";

/**
 * Header — global navigation bar with branding and theme toggle
 * skills create-component --name Header --framework react --style tailwind
 */

import { motion } from "framer-motion";
import { Newspaper, Globe, Activity } from "lucide-react";
import { ThemeToggle } from "./ui/ThemeToggle";
import Link from "next/link";

export function Header() {
  return (
    <motion.header
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="sticky top-0 z-50 w-full border-b border-white/5 bg-slate-950/80 backdrop-blur-xl"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative flex items-center justify-center w-9 h-9 rounded-lg bg-brand-600 shadow-glow-sm">
              <Globe className="w-5 h-5 text-white" />
              <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
              </span>
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-bold text-white leading-tight tracking-tight">
                NewsBias<span className="text-brand-400">Detector</span>
              </p>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest">
                AI-Powered Analysis
              </p>
            </div>
          </Link>

          {/* Center nav */}
          <nav className="hidden md:flex items-center gap-1">
            {[
              { label: "Analyze", icon: Activity, href: "#analyze" },
              { label: "How it works", icon: Newspaper, href: "#how-it-works" },
            ].map(({ label, icon: Icon, href }) => (
              <a
                key={label}
                href={href}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </a>
            ))}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs text-emerald-400 font-medium">Live</span>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </div>
    </motion.header>
  );
}
