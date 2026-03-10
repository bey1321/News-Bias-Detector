/**
 * Logger — structured logging utility
 *
 * Uses Winston in Node.js (API routes) and falls back to console
 * in Edge/browser environments.
 *
 * skills optimize --dir utils
 */

type LogLevel = "debug" | "info" | "warn" | "error";

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  meta?: Record<string, unknown>;
}

function formatEntry(
  level: LogLevel,
  message: string,
  meta?: Record<string, unknown>
): LogEntry {
  return {
    level,
    message,
    timestamp: new Date().toISOString(),
    ...(meta ? { meta } : {}),
  };
}

function write(level: LogLevel, message: string, meta?: Record<string, unknown>) {
  const entry = formatEntry(level, message, meta);

  if (typeof window === "undefined") {
    // Server-side: structured JSON
    const line = JSON.stringify(entry);
    switch (level) {
      case "error":
        console.error(line);
        break;
      case "warn":
        console.warn(line);
        break;
      default:
        console.log(line);
    }
  } else {
    // Client-side: human-readable
    const prefix = `[${level.toUpperCase()}] ${message}`;
    if (meta) {
      console[level === "error" ? "error" : level === "warn" ? "warn" : "log"](
        prefix,
        meta
      );
    } else {
      console[level === "error" ? "error" : level === "warn" ? "warn" : "log"](prefix);
    }
  }
}

export const logger = {
  debug: (msg: string, meta?: Record<string, unknown>) => write("debug", msg, meta),
  info: (msg: string, meta?: Record<string, unknown>) => write("info", msg, meta),
  warn: (msg: string, meta?: Record<string, unknown>) => write("warn", msg, meta),
  error: (msg: string, meta?: Record<string, unknown>) => write("error", msg, meta),
};
