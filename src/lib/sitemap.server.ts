import { GENRE_CATEGORIES } from "./genres";
import { buildAllLinks, buildEpisodeLinks } from "./feed.functions";
import { publishedBlogSlugs } from "./blog.functions";
import { chunkSitemapEntries } from "./crawl";

const BASE_URL = "https://movieflux.lovable.app";
const SITEMAP_CACHE_TTL = 10 * 60 * 1000;

export interface SitemapEntry {
  loc: string;
  changefreq?: "hourly" | "daily" | "weekly" | "monthly";
  priority?: string;
}

let cached: { pages: SitemapEntry[][]; expiresAt: number } | undefined;
let inFlight: Promise<SitemapEntry[][]> | undefined;

/** Build complete, page-bounded public sitemap data; failures never yield partial XML. */
export async function getSitemapPages(): Promise<SitemapEntry[][]> {
  if (cached && cached.expiresAt > Date.now()) return cached.pages;

  const current = inFlight ??= generateSitemapPages();
  try {
    return await current;
  } finally {
    if (inFlight === current) inFlight = undefined;
  }
}

async function generateSitemapPages(): Promise<SitemapEntry[][]> {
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
    ...GENRE_CATEGORIES.map((genre) => ({
      loc: `${BASE_URL}/genre/${genre.slug}`,
      changefreq: "weekly" as const,
      priority: "0.8",
    })),
  ];

  const [links, episodeLinks, slugs] = await Promise.all([
    buildAllLinks(30),
    buildEpisodeLinks(4, 60),
    publishedBlogSlugs(),
  ]);

  const dynamicEntries: SitemapEntry[] = [...links, ...episodeLinks].map((item) => ({
    loc: item.link,
    changefreq: "weekly",
    priority: item.link.includes("?s=") ? "0.6" : "0.7",
  }));
  dynamicEntries.push(
    ...slugs.map((slug) => ({
      loc: `${BASE_URL}/blog/${slug}`,
      changefreq: "weekly" as const,
      priority: "0.7",
    })),
  );

  const uniqueEntries = [...new Map(
    [...staticEntries, ...dynamicEntries].map((entry) => [entry.loc, entry]),
  ).values()];
  const pages = chunkSitemapEntries(uniqueEntries);
  cached = { pages, expiresAt: Date.now() + SITEMAP_CACHE_TTL };
  return pages;
}