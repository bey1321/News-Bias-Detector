/**
 * Text Cleaner — normalise raw article text for AI processing
 *
 * skills add-tests --dir utils
 */

/**
 * Strip HTML tags from a string (simple regex-based).
 * For full HTML parsing prefer cheerio (see articleFetcher).
 */
export function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

/**
 * Normalise whitespace: collapse multiple spaces/newlines into single ones.
 */
export function normaliseWhitespace(text: string): string {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]+/g, " ")
    .trim();
}

/**
 * Remove boilerplate patterns common in scraped web articles.
 */
export function removeBoilerplate(text: string): string {
  const patterns = [
    /subscribe (now|today|for free).*/gi,
    /sign up (for|to) (our|the) newsletter.*/gi,
    /advertisement\s*/gi,
    /read more:.*/gi,
    /related articles?:.*/gi,
    /share this (article|story).*/gi,
    /follow us on (twitter|facebook|instagram).*/gi,
    /cookies? policy.*/gi,
  ];

  return patterns.reduce((t, p) => t.replace(p, ""), text);
}

/**
 * Truncate text to a maximum number of characters, preserving word boundaries.
 */
export function truncateText(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;
  const truncated = text.slice(0, maxChars);
  const lastSpace = truncated.lastIndexOf(" ");
  return lastSpace > 0 ? truncated.slice(0, lastSpace) + "…" : truncated + "…";
}

/**
 * Count approximate word count.
 */
export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/**
 * Full pipeline: clean raw text for AI analysis.
 */
export function cleanArticleText(raw: string, maxChars = 12000): string {
  return truncateText(
    removeBoilerplate(normaliseWhitespace(stripHtml(raw))),
    maxChars
  );
}
