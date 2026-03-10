/**
 * Article Fetcher — fetch and parse news articles from URLs
 *
 * Uses axios + cheerio to extract article content from HTML pages.
 * Handles common news site structures.
 *
 * skills optimize --dir utils
 */

import axios from "axios";
import * as cheerio from "cheerio";
import { cleanArticleText, countWords } from "./textCleaner";
import { logger } from "./logger";
import type { ParsedArticle } from "@/types";

const REQUEST_TIMEOUT_MS = 15_000;

const USER_AGENT =
  "Mozilla/5.0 (compatible; NewsBiasDetector/1.0; +https://github.com/news-bias-detector)";

// Selectors tried in order for article body content
const BODY_SELECTORS = [
  "article",
  '[role="main"]',
  ".article-body",
  ".article-content",
  ".story-body",
  ".post-content",
  ".entry-content",
  ".content-body",
  "main",
];

// Selectors for article title
const TITLE_SELECTORS = [
  'meta[property="og:title"]',
  'meta[name="twitter:title"]',
  "h1.article-title",
  "h1.entry-title",
  "h1",
  "title",
];

/**
 * Fetch an article from a URL and extract structured content.
 */
export async function fetchArticleFromUrl(url: string): Promise<ParsedArticle> {
  logger.info("[ArticleFetcher] Fetching URL", { url });

  let html: string;

  try {
    const response = await axios.get(url, {
      timeout: REQUEST_TIMEOUT_MS,
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "en-US,en;q=0.9",
      },
      maxRedirects: 5,
    });
    html = response.data as string;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    logger.error("[ArticleFetcher] HTTP fetch failed", { url, error: msg });
    throw new Error(`Failed to fetch article from URL: ${msg}`);
  }

  return parseHtml(html, url);
}

/**
 * Parse raw HTML into a structured ParsedArticle.
 */
function parseHtml(html: string, url: string): ParsedArticle {
  const $ = cheerio.load(html);

  // Remove noise elements
  $("script, style, noscript, nav, footer, header, aside, .ad, .advertisement, .social-share, .related-articles, .newsletter-signup").remove();

  // Extract title
  const title = extractTitle($);

  // Extract source/publisher
  const source = extractSource($, url);

  // Extract publication date
  const publishedAt = extractDate($);

  // Extract author
  const author = extractAuthor($);

  // Extract OG image
  const imageUrl = $('meta[property="og:image"]').attr("content") ?? undefined;

  // Extract article body
  const content = extractBody($);

  if (!content || content.length < 100) {
    throw new Error("Could not extract sufficient article content from the page.");
  }

  return {
    title,
    url,
    source,
    publishedAt,
    author,
    imageUrl,
    content,
    wordCount: countWords(content),
  };
}

function extractTitle($: cheerio.CheerioAPI): string {
  for (const sel of TITLE_SELECTORS) {
    const el = $(sel).first();
    const val = el.attr("content") ?? el.text();
    if (val?.trim()) return val.trim().slice(0, 300);
  }
  return "Untitled Article";
}

function extractSource($: cheerio.CheerioAPI, url: string): string {
  const ogSiteName = $('meta[property="og:site_name"]').attr("content");
  if (ogSiteName) return ogSiteName.trim();

  try {
    return new URL(url).hostname.replace("www.", "");
  } catch {
    return "Unknown Source";
  }
}

function extractDate($: cheerio.CheerioAPI): string | undefined {
  const selectors = [
    'meta[property="article:published_time"]',
    'meta[name="pubdate"]',
    'meta[name="publishdate"]',
    'time[datetime]',
  ];
  for (const sel of selectors) {
    const val = $(sel).attr("content") ?? $(sel).attr("datetime");
    if (val) return val.trim();
  }
  return undefined;
}

function extractAuthor($: cheerio.CheerioAPI): string | undefined {
  const selectors = [
    'meta[name="author"]',
    'meta[property="article:author"]',
    '[rel="author"]',
    ".author-name",
    ".byline",
  ];
  for (const sel of selectors) {
    const el = $(sel).first();
    const val = el.attr("content") ?? el.text();
    if (val?.trim()) return val.trim().slice(0, 200);
  }
  return undefined;
}

function extractBody($: cheerio.CheerioAPI): string {
  for (const sel of BODY_SELECTORS) {
    const el = $(sel).first();
    if (el.length) {
      const text = el.text();
      if (text.trim().length > 200) {
        return cleanArticleText(text);
      }
    }
  }
  // Fallback: body text
  return cleanArticleText($("body").text());
}
