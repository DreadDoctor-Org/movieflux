import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { buildFeed } from "@/lib/feed.functions";

const BASE_URL = "https://movieflux.lovable.app";

const esc = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function formatPubDate(value: string) {
  const input = value.trim();
  const iso = input.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!iso) return null;
  const year = Number(iso[1]);
  const month = Number(iso[2]);
  const day = Number(iso[3]);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return null;
  }
  return parsed.toUTCString();
}

export const Route = createFileRoute("/feed.xml")({
  server: {
    handlers: {
      GET: async () => {
        const items = await buildFeed(28);

        const rssItems = items.map((i) => {
          const desc = esc(i.overview.slice(0, 400));
          const pubDate = formatPubDate(i.date);
          return [
            `  <item>`,
            `    <title>${esc(i.title)}</title>`,
            `    <link>${i.link}</link>`,
            `    <guid isPermaLink="true">${i.link}</guid>`,
            `    <description>${desc}</description>`,
            i.image
              ? `    <enclosure url="${esc(i.image)}" length="0" type="image/jpeg" />`
              : null,
            i.image
              ? `    <media:content url="${esc(i.image)}" medium="image" />`
              : null,
            i.image
              ? `    <media:thumbnail url="${esc(i.image)}" />`
              : null,
            i.trailerUrl
              ? `    <media:content url="${esc(i.trailerUrl)}" medium="video" type="text/html" />`
              : null,
            i.trailerUrl
              ? `    <enclosure url="${esc(i.trailerUrl)}" length="0" type="text/html" />`
              : null,
            i.trailerUrl
              ? `    <media:player url="${esc(i.trailerUrl)}" />`
              : null,
            pubDate ? `    <pubDate>${pubDate}</pubDate>` : null,
            `  </item>`,
          ]
            .filter(Boolean)
            .join("\n");
        });

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/">`,
          `<channel>`,
          `  <title>MovieFlux — Latest Movies, TV &amp; Trailers</title>`,
          `  <link>${BASE_URL}/feed</link>`,
          `  <description>Auto-updated feed of trending movies, TV series and trailers for social publishing.</description>`,
          `  <language>en</language>`,
          `  <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>`,
          ...rssItems,
          `</channel>`,
          `</rss>`,
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/rss+xml; charset=utf-8",
            "Cache-Control": "public, max-age=1800",
            "Access-Control-Allow-Origin": "*",
          },
        });
      },
    },
  },
});
