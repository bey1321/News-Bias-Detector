/**
 * Unit tests — textCleaner utility
 * skills add-tests --dir utils
 */

import {
  stripHtml,
  normaliseWhitespace,
  removeBoilerplate,
  truncateText,
  countWords,
  cleanArticleText,
} from "../textCleaner";

describe("stripHtml", () => {
  it("removes HTML tags", () => {
    expect(stripHtml("<p>Hello <b>world</b></p>")).toBe("Hello world");
  });

  it("collapses extra whitespace from removed tags", () => {
    const result = stripHtml("<div>  A  <span>B</span>  </div>");
    expect(result).toBe("A B");
  });

  it("returns plain text unchanged", () => {
    expect(stripHtml("No tags here")).toBe("No tags here");
  });
});

describe("normaliseWhitespace", () => {
  it("collapses multiple spaces", () => {
    expect(normaliseWhitespace("Hello   World")).toBe("Hello World");
  });

  it("collapses multiple newlines", () => {
    expect(normaliseWhitespace("Line 1\n\n\n\nLine 2")).toBe("Line 1\n\nLine 2");
  });

  it("handles CRLF line endings", () => {
    expect(normaliseWhitespace("Line 1\r\nLine 2")).toBe("Line 1\nLine 2");
  });
});

describe("removeBoilerplate", () => {
  it("removes subscribe prompts", () => {
    const input = "Great article. Subscribe now to get more content.";
    const result = removeBoilerplate(input);
    expect(result).not.toContain("Subscribe now");
  });

  it("removes newsletter signup prompts", () => {
    const input = "Analysis ends here. Sign up for our newsletter today.";
    const result = removeBoilerplate(input);
    expect(result).not.toContain("Sign up");
  });
});

describe("truncateText", () => {
  it("returns original text if within limit", () => {
    expect(truncateText("Short text", 100)).toBe("Short text");
  });

  it("truncates at word boundary", () => {
    const result = truncateText("Hello world foo bar", 11);
    expect(result).toBe("Hello world…");
  });
});

describe("countWords", () => {
  it("counts words correctly", () => {
    expect(countWords("The quick brown fox")).toBe(4);
  });

  it("handles extra whitespace", () => {
    expect(countWords("  Hello   World  ")).toBe(2);
  });
});

describe("cleanArticleText", () => {
  it("strips HTML and boilerplate", () => {
    const raw = "<p>Great analysis. <b>Subscribe now</b> for more.</p>";
    const result = cleanArticleText(raw);
    expect(result).not.toContain("<p>");
    expect(result).not.toContain("Subscribe now");
  });

  it("respects maxChars limit", () => {
    const longText = "word ".repeat(10000);
    const result = cleanArticleText(longText, 100);
    expect(result.length).toBeLessThanOrEqual(104); // 100 + "…" + word boundary buffer
  });
});
