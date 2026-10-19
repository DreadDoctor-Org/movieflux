import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { buildFeed } from "@/lib/feed.functions";
import { escapeXml, RSS_ITEM_LIMIT } from "@/lib/crawl";

const BASE_URL = "https://movieflux.lovable.app";

const esc = escapeXml;

export const Route = createFileRoute("/feed.xml")({
  server: {
    handlers: {
      GET: async () => {
        let items;
        try {
          items = (await buildFeed(RSS_ITEM_LIMIT)).slice(0, RSS_ITEM_LIMIT);
        } catch {
          return new Response("Feed temporarily unavailable", {
            status: 503, headers: { "Retry-After": "60", "Cache-Control": "no-store" },
          });
        }

        const rssItems = items.map((i) => {
          const desc = esc(i.overview.slice(0, 400));
          return [
            `  <item>`,
            `    <title>${esc(i.title)}</title>`,
            `    <link>${esc(i.link)}</link>`,
            `    <guid isPermaLink="true">${esc(i.link)}</guid>`,
            `    <description>${desc}</description>`,
            i.image
              ? `    <media:content url="${esc(i.image)}" medium="image" />`
              : null,
            i.image
              ? `    <media:thumbnail url="${esc(i.image)}" />`
              : null,
            i.trailerUrl
              ? `    <media:content url="${esc(i.trailerUrl)}" medium="video" type="text/html" />`
              : null,
            i.trailerEmbed
              ? `    <media:player url="${esc(i.trailerEmbed)}" />`
              : null,
            (() => {
              const d = i.date ? new Date(i.date) : null;
              const now = Date.now();
              return d &&
                !Number.isNaN(d.getTime()) &&
                d.getTime() <= now
                ? `    <pubDate>${d.toUTCString()}</pubDate>`
                : null;
            })(),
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
