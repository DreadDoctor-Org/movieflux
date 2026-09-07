import { queryOptions } from "@tanstack/react-query";
import { tmdbRequest } from "./tmdb.functions";
import { cachedSearch } from "./search.functions";
import { getOmdbRatings } from "./omdb.functions";
import { resolvePersonSlug } from "./person.functions";

export const IMG = "https://image.tmdb.org/t/p";
export const poster = (p?: string | null, size = "w500") =>
  p ? `${IMG}/${size}${p}` : null;
export const backdrop = (p?: string | null, size = "w1280") =>
  p ? `${IMG}/${size}${p}` : null;
export const profile = (p?: string | null, size = "w185") =>
  p ? `${IMG}/${size}${p}` : null;

export interface TmdbItem {
  id: number;
  title?: string;
  name?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  overview?: string;
  vote_average?: number;
  vote_count?: number;
  release_date?: string;
  first_air_date?: string;
  media_type?: "movie" | "tv" | "person";
  genre_ids?: number[];
}

export const GENRES: Record<number, string> = {
  28: "Action", 12: "Adventure", 16: "Animation", 35: "Comedy", 80: "Crime",
  99: "Documentary", 18: "Drama", 10751: "Family", 14: "Fantasy", 36: "History",
  27: "Horror", 10402: "Music", 9648: "Mystery", 10749: "Romance",
  878: "Sci-Fi", 10770: "TV Movie", 53: "Thriller", 10752: "War", 37: "Western",
  10759: "Action & Adventure", 10765: "Sci-Fi & Fantasy", 10768: "War & Politics",
  10764: "Reality", 10763: "News", 10762: "Kids", 10766: "Soap", 10767: "Talk",
};

export const itemTitle = (i: TmdbItem) => i.title || i.name || "Untitled";
export const itemYear = (i: TmdbItem) =>
  (i.release_date || i.first_air_date || "").slice(0, 4);
export const itemType = (i: TmdbItem): "movie" | "tv" =>
  i.media_type === "tv" || (!i.title && !!i.name) ? "tv" : "movie";

// Digit-free, title-only slugs for SEO, e.g. "house-of-the-dragon".
// The id is resolved server-side via the slug_map (see slug.functions.ts).
export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80) || "title";
// Words-only slugs for SEO: never expose a numeric id or year in the URL.
// `name` is preferred; falls back to the id only when no title is available.
// The `year` argument is accepted for call-site compatibility but ignored.
export const makeSlug = (
  id: number | string,
  name?: string | null,
  _year?: string | number | null,
) => {
  if (!name) return String(id);
  return slugify(name);
};
export const itemSlug = (i: TmdbItem) => makeSlug(i.id, itemTitle(i));
// Legacy helper: extract a trailing numeric id from old "title-1234" slugs.
export const idFromSlug = (slug: string) => {
  const m = String(slug).match(/(\d+)$/);
  return m ? m[1] : String(slug);
};


// Format runtime (minutes) into "2h 14m" / "47m"
export const formatRuntime = (min?: number | null) => {
  if (!min || min <= 0) return null;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h > 0 ? `${h}h${m ? ` ${m}m` : ""}` : `${m}m`;
};

function req(path: string, params?: Record<string, string>) {
  return tmdbRequest({ data: { path, params } });
}

export const trendingQuery = () =>
  queryOptions({
    queryKey: ["tmdb", "trending"],
    queryFn: () => req("/trending/all/week"),
    staleTime: 1000 * 60 * 10,
  });

export const listQuery = (
  key: string,
  path: string,
  params?: Record<string, string>,
) =>
  queryOptions({
    queryKey: ["tmdb", key, params],
    queryFn: () => req(path, params),
    staleTime: 1000 * 60 * 10,
  });

export const detailQuery = (type: "movie" | "tv", id: string) =>
  queryOptions({
    queryKey: ["tmdb", "detail", type, id],
    queryFn: () =>
      req(`/${type}/${id}`, {
        append_to_response:
          type === "tv"
            ? "credits,videos,similar,recommendations,external_ids,keywords,reviews,watch/providers,content_ratings"
            : "credits,videos,similar,recommendations,external_ids,keywords,reviews,watch/providers,release_dates",
      }),
    staleTime: 1000 * 60 * 30,
  });

// Episodes for a single TV season (loaded on demand when expanded)
export const seasonQuery = (tvId: string, seasonNumber: number) =>
  queryOptions({
    queryKey: ["tmdb", "season", tvId, seasonNumber],
    queryFn: () => req(`/tv/${tvId}/season/${seasonNumber}`),
    staleTime: 1000 * 60 * 30,
  });

export const searchQuery = (query: string) =>
  queryOptions({
    queryKey: ["search-cache", query.trim().toLowerCase()],
    queryFn: () => cachedSearch({ data: { query: query.trim() } }),
    enabled: query.trim().length > 1,
    staleTime: 1000 * 60 * 5,
  });

export const omdbQuery = (imdbId?: string | null) =>
  queryOptions({
    queryKey: ["omdb", imdbId],
    queryFn: () => getOmdbRatings({ data: { imdbId: imdbId ?? "" } }),
    enabled: !!imdbId,
    staleTime: 1000 * 60 * 60,
  });

// ---- People (author/cast/crew) ----
export const personSlug = (name?: string | null, id?: number | string) =>
  name ? slugify(name) : String(id ?? "");

export const personQuery = (id: string) =>
  queryOptions({
    queryKey: ["tmdb", "person", id],
    queryFn: () =>
      req(`/person/${id}`, {
        append_to_response: "combined_credits,external_ids",
      }),
    staleTime: 1000 * 60 * 60,
  });

export const personIdQuery = (slug: string) =>
  queryOptions({
    queryKey: ["person-slug", slug],
    queryFn: () => resolvePersonSlug({ data: { slug } }),
    staleTime: Infinity,
  });
