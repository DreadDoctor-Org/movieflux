import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { buildAllLinks, buildEpisodeLinks } from "@/lib/feed.functions";
import { publishedBlogSlugs } from "@/lib/blog.functions";
import { GENRE_CATEGORIES } from "@/lib/genres";
import { escapeXml } from "@/lib/crawl";


const BASE_URL = "https://movieflux.lovable.app";
let cachedXml: { xml: string; expires: number } | undefined;
let inFlight: Promise<string> | undefined;

interface SitemapEntry {
  loc: string;
  changefreq?: "hourly" | "daily" | "weekly" | "monthly";
  priority?: string;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        if (cachedXml && cachedXml.expires > Date.now()) {
          return sitemapResponse(cachedXml.xml);
        }
        const generate = async () => {
        const staticEntries: SitemapEntry[] = [
          { loc: `${BASE_URL}/`, changefreq: "daily", priority: "1.0" },
          { loc: `${BASE_URL}/movies`, changefreq: "daily", priority: "0.9" },
          { loc: `${BASE_URL}/trending`, changefreq: "daily", priority: "0.9" },
          { loc: `${BASE_URL}/upcoming`, changefreq: "daily", priority: "0.9" },
          { loc: `${BASE_URL}/tv`, changefreq: "daily", priority: "0.9" },
          { loc: `${BASE_URL}/animation`, changefreq: "weekly", priority: "0.8" },
          { loc: `${BASE_URL}/most-watched`, changefreq: "weekly", priority: "0.8" },
          { loc: `${BASE_URL}/rankings`, changefreq: "weekly", priority: "0.8" },
          { loc: `${BASE_URL}/download`, changefreq: "weekly", priority: "0.9" },
          { loc: `${BASE_URL}/feed`, changefreq: "hourly", priority: "0.9" },
          { loc: `${BASE_URL}/feed.xml`, changefreq: "hourly", priority: "0.5" },
          { loc: `${BASE_URL}/blog`, changefreq: "daily", priority: "0.8" },
          { loc: `${BASE_URL}/about`, changefreq: "monthly", priority: "0.4" },

          { loc: `${BASE_URL}/privacy-policy`, changefreq: "monthly", priority: "0.3" },
          { loc: `${BASE_URL}/cookie-policy`, changefreq: "monthly", priority: "0.3" },
          { loc: `${BASE_URL}/terms`, changefreq: "monthly", priority: "0.3" },
          { loc: `${BASE_URL}/dmca`, changefreq: "monthly", priority: "0.3" },
          { loc: `${BASE_URL}/contact`, changefreq: "monthly", priority: "0.4" },
        ];

        staticEntries.push(...GENRE_CATEGORIES.map((genre) => ({
          loc: `${BASE_URL}/genre/${genre.slug}`, changefreq: "weekly" as const, priority: "0.8",
        })));
        // Include the same 30 discover pages supported by category infinite scroll.
        // Catalogue requests share their cache, including repeated TV pages.
        const [links, episodeLinks, slugs] = await Promise.all([
          buildAllLinks(30), buildEpisodeLinks(4, 60), publishedBlogSlugs(),
        ]);
        let dynamicEntries: SitemapEntry[];
          // Guard against slow upstream calls so the sitemap always responds
          // quickly — Search Console reports "could not be read" on timeouts.
          // buildAllLinks paginates discover/movie + discover/tv (same source
          // as the homepage infinite scroll) so every reachable title is listed.
          const seen = new Set<string>();
          dynamicEntries = [...links, ...episodeLinks]
            .filter((i) => {
              if (seen.has(i.link)) return false;
              seen.add(i.link);
              return true;
            })
            .map((i) => ({
              loc: i.link,
              changefreq: "weekly" as const,
              priority: i.link.includes("?s=") ? "0.6" : "0.7",
            }));

        // Published blog articles.
          dynamicEntries.push(
            ...slugs.map((s) => ({
              loc: `${BASE_URL}/blog/${s}`,
              changefreq: "weekly" as const,
              priority: "0.7",
            })),
          );



        const entries = [...new Map([...staticEntries, ...dynamicEntries]
          .map((entry) => [entry.loc, entry])).values()];

        const urls = entries.map((e) =>
          [
            `  <url>`,
            `    <loc>${escapeXml(e.loc)}</loc>`,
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

        cachedXml = { xml, expires: Date.now() + 10 * 60 * 1000 };
        return xml;
        };
        if (!inFlight) inFlight = generate();
        try {
          return sitemapResponse(await inFlight);
        } catch (error) {
          console.error("Sitemap generation failed", error instanceof Error ? error.message : "Unknown failure");
          return new Response("Sitemap temporarily unavailable", {
            status: 503, headers: { "Retry-After": "60", "Cache-Control": "no-store" },
          });
        } finally { inFlight = undefined; }
      },
    },
  },
});

function sitemapResponse(xml: string) {
  return new Response(xml, { headers: {
    "Content-Type": "application/xml; charset=utf-8",
    "Cache-Control": "public, max-age=600",
  } });
}
