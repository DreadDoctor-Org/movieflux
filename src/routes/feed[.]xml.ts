import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";

const BASE_URL = "https://movieboxlite.lovable.app";
const IMG = "https://image.tmdb.org/t/p";

async function tmdb(path: string, params: Record<string, string> = {}) {
  const key = process.env.TMDB_API_KEY;
  if (!key) return { results: [] };
  const url = new URL("https://api.themoviedb.org/3" + path);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const headers: Record<string, string> = { accept: "application/json" };
  if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`;
  else url.searchParams.set("api_key", key);
  const res = await fetch(url.toString(), { headers });
  if (!res.ok) return { results: [] };
  return res.json();
}

const esc = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

interface Item {
  id: number;
  title?: string;
  name?: string;
  overview?: string;
  backdrop_path?: string | null;
  poster_path?: string | null;
  media_type?: string;
  release_date?: string;
  first_air_date?: string;
}

export const Route = createFileRoute("/feed.xml")({
  server: {
    handlers: {
      GET: async () => {
        const [trending, movies, tv] = await Promise.all([
          tmdb("/trending/all/week"),
          tmdb("/movie/popular", { page: "1" }),
          tmdb("/tv/popular", { page: "1" }),
        ]);

        const seen = new Set<string>();
        const items: Item[] = [
          ...(trending.results ?? []),
          ...(movies.results ?? []).map((m: Item) => ({ ...m, media_type: "movie" })),
          ...(tv.results ?? []).map((m: Item) => ({ ...m, media_type: "tv" })),
        ].filter((i: Item) => {
          const type = i.media_type === "tv" || (!i.title && i.name) ? "tv" : "movie";
          const k = `${type}-${i.id}`;
          if (seen.has(k)) return false;
          seen.add(k);
          return true;
        });

        const rssItems = items.map((i) => {
          const type = i.media_type === "tv" || (!i.title && i.name) ? "tv" : "movie";
          const title = i.title || i.name || "Untitled";
          const link = `${BASE_URL}/${type}/${i.id}`;
          const img = i.backdrop_path
            ? `${IMG}/w1280${i.backdrop_path}`
            : i.poster_path
              ? `${IMG}/w780${i.poster_path}`
              : "";
          const date = i.release_date || i.first_air_date || "";
          return [
            `  <item>`,
            `    <title>${esc(title)}</title>`,
            `    <link>${link}</link>`,
            `    <guid isPermaLink="true">${link}</guid>`,
            `    <description>${esc((i.overview ?? "").slice(0, 400))}</description>`,
            img ? `    <enclosure url="${esc(img)}" type="image/jpeg" />` : null,
            img ? `    <media:content url="${esc(img)}" medium="image" />` : null,
            date ? `    <pubDate>${new Date(date).toUTCString()}</pubDate>` : null,
            `  </item>`,
          ]
            .filter(Boolean)
            .join("\n");
        });

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/">`,
          `<channel>`,
          `  <title>MovieBox — Latest Movies, TV &amp; Trailers</title>`,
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
