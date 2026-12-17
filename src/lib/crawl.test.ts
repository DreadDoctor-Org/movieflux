import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import {
  chunkSitemapEntries,
  crawlSlug,
  escapeXml,
  RSS_ITEM_LIMIT,
  SITEMAP_CHUNK_SIZE,
} from "./crawl";

describe("public crawl URLs and RSS", () => {
  test("title URLs match the word-based public card links", () => {
    assert.equal(crawlSlug("The End of Oak Street"), "the-end-of-oak-street");
    assert.equal(crawlSlug("Spider-Man: No Way Home"), "spider-man-no-way-home");
  });
  test("XML attributes escape episode queries and forbidden control characters", () => {
    assert.equal(escapeXml('/tv/show?s=1&e=2\u0001'), '/tv/show?s=1&amp;e=2');
    assert.equal(escapeXml('"<Title>"'), '&quot;&lt;Title&gt;&quot;');
  });
  test("RSS retains the requested last-20-items cap", () => {
    assert.equal(RSS_ITEM_LIMIT, 20);
    assert.equal(Array.from({length: 35}, (_, i) => i).slice(0, RSS_ITEM_LIMIT).length, 20);
  });
  test("large sitemaps split into files below the 50,000 URL limit", () => {
    const entries = Array.from({ length: 57_414 }, (_, i) => i);
    const pages = chunkSitemapEntries(entries);
    assert.equal(pages.length, 6);
    assert.equal(Math.max(...pages.map((page) => page.length)), SITEMAP_CHUNK_SIZE);
    assert.deepEqual(pages.flat(), entries);
  });
});