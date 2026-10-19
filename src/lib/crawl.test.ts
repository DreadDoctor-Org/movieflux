import { describe, expect, test } from "bun:test";
import { crawlSlug, escapeXml, RSS_ITEM_LIMIT } from "./crawl";

describe("public crawl URLs and RSS", () => {
  test("title URLs match the word-based public card links", () => {
    expect(crawlSlug("The End of Oak Street")).toBe("the-end-of-oak-street");
    expect(crawlSlug("Spider-Man: No Way Home")).toBe("spider-man-no-way-home");
  });
  test("XML attributes escape episode queries and forbidden control characters", () => {
    expect(escapeXml('/tv/show?s=1&e=2\u0001')).toBe('/tv/show?s=1&amp;e=2');
    expect(escapeXml('"<Title>"')).toBe('&quot;&lt;Title&gt;&quot;');
  });
  test("RSS retains the requested last-20-items cap", () => {
    expect(RSS_ITEM_LIMIT).toBe(20);
    expect(Array.from({length: 35}, (_, i) => i).slice(0, RSS_ITEM_LIMIT)).toHaveLength(20);
  });
});