import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { buildAllLinks, buildEpisodeLinks } from "@/lib/feed.functions";

const BASE_URL = "https://movieflux.lovable.app";

interface SitemapEntry {
  loc: string;
  changefreq?: "hourly" | "daily" | "weekly" | "monthly";
  priority?: string;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const staticEntries: SitemapEntry[] = [
          { loc: `${BASE_URL}/`, changefreq: "daily", priority: "1.0" },
          { loc: `${BASE_URL}/movies`, changefreq: "daily", priority: "0.9" },
          { loc: `${BASE_URL}/tv`, changefreq: "daily", priority: "0.9" },
          { loc: `${BASE_URL}/animation`, changefreq: "weekly", priority: "0.8" },
          { loc: `${BASE_URL}/most-watched`, changefreq: "weekly", priority: "0.8" },
          { loc: `${BASE_URL}/rankings`, changefreq: "weekly", priority: "0.8" },
          { loc: `${BASE_URL}/search`, changefreq: "weekly", priority: "0.5" },
          { loc: `${BASE_URL}/download`, changefreq: "monthly", priority: "0.6" },
          { loc: `${BASE_URL}/feed`, changefreq: "hourly", priority: "0.9" },
          { loc: `${BASE_URL}/watchlist`, changefreq: "monthly", priority: "0.4" },
        ];

        // Dynamic detail pages so every movie/TV title is crawlable.
        let dynamicEntries: SitemapEntry[] = [];
        try {
          // Guard against slow upstream calls so the sitemap always responds
          // quickly — Search Console reports "could not be read" on timeouts.
          // buildAllLinks paginates discover/movie + discover/tv (same source
          // as the homepage infinite scroll) so every reachable title is listed.
          const links = await Promise.race([
            buildAllLinks(20),
            new Promise<never>((_, reject) =>
              setTimeout(() => reject(new Error("sitemap feed timeout")), 12000),
            ),
          ]);
          dynamicEntries = links.map((i) => ({
            loc: i.link,
            changefreq: "weekly" as const,
            priority: "0.7",
          }));
        } catch {
          dynamicEntries = [];
        }


        const entries = [...staticEntries, ...dynamicEntries];

        const urls = entries.map((e) =>
          [
            `  <url>`,
            `    <loc>${e.loc}</loc>`,
            e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
            e.priority ? `    <priority>${e.priority}</priority>` : null,
            `  </url>`,
          ]
            .filter(Boolean)
            .join("\n"),
        );

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          ...urls,
          `</urlset>`,
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
