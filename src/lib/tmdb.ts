import { queryOptions } from "@tanstack/react-query";
import { tmdbRequest } from "./tmdb.functions";
import { cachedSearch } from "./search.functions";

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
        append_to_response: "credits,videos,similar,recommendations",
      }),
    staleTime: 1000 * 60 * 30,
  });

export const searchQuery = (query: string) =>
  queryOptions({
    queryKey: ["search-cache", query.trim().toLowerCase()],
    queryFn: () => cachedSearch({ data: { query: query.trim() } }),
    enabled: query.trim().length > 1,
    staleTime: 1000 * 60 * 5,
  });
