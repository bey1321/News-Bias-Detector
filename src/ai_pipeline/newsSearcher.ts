/**
 * News Searcher — fetch real-time articles from credible global sources
 *
 * Uses NewsAPI to find articles covering the same topics as the user's input.
 * These articles are used as reference points for fact-checking and bias analysis.
 */

import axios from "axios";
import { nanoid } from "@/utils/nanoid";
import { logger } from "@/utils/logger";
import { fetchArticleFromUrl } from "@/utils/articleFetcher";
import type { RelatedArticle } from "@/types";

const NEWS_API_URL = "https://newsapi.org/v2/everything";

// Stop words to strip when building a keyword query
const STOP_WORDS = new Set([
  "a","an","the","is","are","was","were","be","been","being","have","has","had",
  "do","does","did","will","would","shall","should","may","might","must","can",
  "could","and","or","but","if","in","on","at","to","for","of","with","by",
  "from","up","about","into","as","its","itself","against","than","this","that",
  "these","those","then","so","also","after","before","over","under","between",
  "amid","how","what","when","where","which","who","why","not","no","new",
]);

function extractKeywords(title: string): string {
  return title
    .replace(/^(headline|article|breaking|update|opinion|analysis)\s*:\s*/i, "")
    .split(/\s+/)
    .filter((w) => w.length > 3 && !STOP_WORDS.has(w.toLowerCase().replace(/[^a-z]/g, "")))
    .slice(0, 5)
    .join(" ");
}

interface NewsApiArticle {
  title: string;
  description: string | null;
  content: string | null;
  url: string;
  publishedAt: string;
  source: { name: string };
}

/**
 * Search credible news sources for articles covering the given query.
 * Accepts either a plain string (article title) or an array of topics.
 * Returns up to `limit` articles to use as reference for fact-checking.
 */
export async function searchCredibleSources(
  queryInput: string | string[],
  limit = 5
): Promise<RelatedArticle[]> {
  const apiKey = process.env.NEWS_API_KEY;

  if (!apiKey) {
    logger.warn("[NewsSearcher] NEWS_API_KEY not set — skipping credible source search");
    return [];
  }

  const query = Array.isArray(queryInput)
    ? queryInput.slice(0, 3).join(" OR ")
    : extractKeywords(queryInput);

  logger.info("[NewsSearcher] Searching credible sources", { query, limit });

  try {
    const response = await axios.get(NEWS_API_URL, {
      params: {
        q: query,
        language: "en",
        sortBy: "relevancy",
        pageSize: limit,
        apiKey,
      },
      timeout: 10_000,
    });

    const articles: NewsApiArticle[] = response.data.articles ?? [];

    logger.info("[NewsSearcher] Articles found, scraping full content", { count: articles.length });

    // Scrape full content from each URL in parallel — fall back to snippet on failure
    const scraped = await Promise.allSettled(
      articles.map((a) => fetchArticleFromUrl(a.url))
    );

    return articles.map((a, idx) => {
      const result = scraped[idx];
      const fullContent =
        result.status === "fulfilled"
          ? result.value.content.slice(0, 3000)
          : (a.description ?? a.content?.slice(0, 300) ?? "");

      if (result.status === "rejected") {
        logger.warn("[NewsSearcher] Failed to scrape article", {
          url: a.url,
          error: String(result.reason),
        });
      }

      return {
        id: nanoid(),
        title: a.title ?? "Untitled",
        url: a.url,
        source: a.source?.name,
        publishedAt: a.publishedAt,
        similarity: Math.max(0.95 - idx * 0.08, 0.4),
        snippet: fullContent,
      };
    });
  } catch (err) {
    logger.error("[NewsSearcher] Search failed", { error: String(err) });
    return [];
  }
}
