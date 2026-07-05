import { createServerFn } from "@tanstack/react-start";

const BASE = "https://api.themoviedb.org/3";
const IMG = "https://image.tmdb.org/t/p";

async function tmdbFetch(path: string, params: Record<string, string> = {}) {
  const key = process.env.TMDB_API_KEY;
  if (!key) return null;
  const url = new URL(BASE + path);
  for (const [k, v] of Object.entries(params)) {
    if (v != null && v !== "") url.searchParams.set(k, v);
  }
  const headers: Record<string, string> = { accept: "application/json" };
  if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`;
  else url.searchParams.set("api_key", key);
  const res = await fetch(url.toString(), { headers });
  if (!res.ok) return null;
  return res.json();
}

export interface FeedItem {
  id: number;
  type: "movie" | "tv";
  title: string;
  overview: string;
  year: string;
  link: string;
  poster: string;
  image: string; // stable absolute backdrop/poster URL for previews
  trailerUrl: string | null;
  trailerEmbed: string | null;
  date: string;
}

interface RawItem {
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

const BASE_URL = "https://movieflux.lovable.app";

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80) || "title";

export interface SitemapLink {
  link: string;
  type: "movie" | "tv";
}

/**
 * Fast, trailer-free crawl of many discover pages so the sitemap can list
 * every title reachable through the homepage infinite scroll (which also
 * reads /discover/movie by popularity). Paginates both movies and TV.
 */
export async function buildAllLinks(pagesPerType = 20): Promise<SitemapLink[]> {
  const requests: Promise<SitemapLink[]>[] = [];
  for (let p = 1; p <= pagesPerType; p++) {
    for (const type of ["movie", "tv"] as const) {
      requests.push(
        tmdbFetch(`/discover/${type}`, {
          sort_by: "popularity.desc",
          include_adult: "false",
          page: String(p),
        }).then((data) => {
          const rows: RawItem[] = data?.results ?? [];
          return rows
            .filter((i) => i.poster_path || i.backdrop_path)
            .map((i) => ({
              type,
              link: `${BASE_URL}/${type}/${slugify(i.title || i.name || "title")}-${i.id}`,
            }));
        }).catch(() => [] as SitemapLink[]),
      );
    }
  }

  const results = await Promise.all(requests);
  const seen = new Set<string>();
  const out: SitemapLink[] = [];
  for (const batch of results) {
    for (const l of batch) {
      if (seen.has(l.link)) continue;
      seen.add(l.link);
      out.push(l);
    }
  }
  return out;
}

/**
 * Deep episode/season URLs for TV titles so the sitemap indexes exactly what
 * users can watch through the site (season 1 ep 1 … season n ep n), matching
 * the shareable `?s=&e=` links rendered on each series page.
 *
 * We fetch the show detail once per series (giving every season's episode
 * count) rather than one request per episode, keeping the crawl fast enough
 * to stay within the sitemap response budget.
 */
export async function buildEpisodeLinks(
  tvPages = 4,
  enrichSeries = 60,
): Promise<SitemapLink[]> {
  const discover = await Promise.all(
    Array.from({ length: tvPages }, (_, p) =>
      tmdbFetch("/discover/tv", {
        sort_by: "popularity.desc",
        include_adult: "false",
        page: String(p + 1),
      }).then((d) => (d?.results ?? []) as RawItem[]).catch(() => []),
    ),
  );

  const series: RawItem[] = [];
  const seen = new Set<number>();
  for (const batch of discover) {
    for (const s of batch) {
      if (seen.has(s.id)) continue;
      seen.add(s.id);
      series.push(s);
    }
  }

  const chosen = series.slice(0, enrichSeries);

  const perSeries = await Promise.all(
    chosen.map(async (s) => {
      const base = `${BASE_URL}/tv/${slugify(s.name || s.title || "title")}-${s.id}`;
      const detail = await tmdbFetch(`/tv/${s.id}`).catch(() => null);
      const seasons: { season_number: number; episode_count: number }[] =
        detail?.seasons ?? [];
      const links: SitemapLink[] = [{ type: "tv", link: base }];
      for (const season of seasons) {
        if (season.season_number == null || season.season_number < 1) continue;
        const count = Math.min(season.episode_count ?? 0, 60);
        for (let e = 1; e <= count; e++) {
          links.push({
            type: "tv",
            link: `${base}?s=${season.season_number}&e=${e}`,
          });
        }
      }
      return links;
    }),
  );

  const out: SitemapLink[] = [];
  const dedupe = new Set<string>();
  for (const batch of perSeries) {
    for (const l of batch) {
      if (dedupe.has(l.link)) continue;
      dedupe.add(l.link);
      out.push(l);
    }
  }
  return out;
}


function typeOf(i: RawItem): "movie" | "tv" {
  return i.media_type === "tv" || (!i.title && !!i.name) ? "tv" : "movie";
}

async function trailerKeyFor(type: "movie" | "tv", id: number) {
  const data = await tmdbFetch(`/${type}/${id}/videos`);
  const vids: { site: string; type: string; key: string }[] =
    data?.results ?? [];
  const v =
    vids.find((x) => x.site === "YouTube" && x.type === "Trailer") ??
    vids.find((x) => x.site === "YouTube" && x.type === "Teaser") ??
    vids.find((x) => x.site === "YouTube");
  return v?.key ?? null;
}

/**
 * Aggregates trending/popular titles, enriching the top entries with their
 * YouTube trailer URLs and stable absolute image URLs so social crawlers
 * (Facebook, Twitter) render rich previews reliably on the first request.
 */
export async function buildFeed(limitTrailers = 24): Promise<FeedItem[]> {
  const [trending, movies, tv] = await Promise.all([
    tmdbFetch("/trending/all/week"),
    tmdbFetch("/movie/popular", { page: "1" }),
    tmdbFetch("/tv/popular", { page: "1" }),
  ]);

  const seen = new Set<string>();
  const raw: RawItem[] = [
    ...(trending?.results ?? []),
    ...(movies?.results ?? []).map((m: RawItem) => ({ ...m, media_type: "movie" })),
    ...(tv?.results ?? []).map((m: RawItem) => ({ ...m, media_type: "tv" })),
  ].filter((i) => {
    if (!i.poster_path && !i.backdrop_path) return false;
    const k = `${typeOf(i)}-${i.id}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });

  const items = await Promise.all(
    raw.map(async (i, idx) => {
      const type = typeOf(i);
      const key = idx < limitTrailers ? await trailerKeyFor(type, i.id) : null;
      const image = i.backdrop_path
        ? `${IMG}/w1280${i.backdrop_path}`
        : i.poster_path
          ? `${IMG}/w780${i.poster_path}`
          : "";
      return {
        id: i.id,
        type,
        title: i.title || i.name || "Untitled",
        overview: i.overview ?? "",
        year: (i.release_date || i.first_air_date || "").slice(0, 4),
        link: `${BASE_URL}/${type}/${slugify(i.title || i.name || "title")}-${i.id}`,
        poster: i.poster_path ? `${IMG}/w342${i.poster_path}` : image,
        image,
        trailerUrl: key ? `https://www.youtube.com/watch?v=${key}` : null,
        trailerEmbed: key ? `https://www.youtube.com/embed/${key}` : null,
        date: i.release_date || i.first_air_date || "",
      } satisfies FeedItem;
    }),
  );

  return items;
}

export const getFeed = createServerFn({ method: "GET" }).handler(async () => {
  return buildFeed(24);
});
