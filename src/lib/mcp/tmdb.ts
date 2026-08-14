import { ToolError } from "@lovable.dev/mcp-js";
import { runtimeEnv } from "./supabase";

const BASE = "https://api.themoviedb.org/3";

export const SITE_URL = "https://movieflux.lovable.app";

export function titleSlug(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "title"
  );
}

export function pageUrl(mediaType: "movie" | "tv", name: string): string {
  return `${SITE_URL}/${mediaType === "tv" ? "tv" : "movie"}/${titleSlug(name)}`;
}

export async function tmdb(
  path: string,
  params: Record<string, string> = {},
): Promise<Record<string, unknown>> {
  const key = runtimeEnv("TMDB_API_KEY");
  if (!key) throw new ToolError("Movie data provider is not configured.");

  const url = new URL(BASE + path);
  for (const [k, v] of Object.entries(params)) {
    if (v != null && v !== "") url.searchParams.set(k, v);
  }
  const headers: Record<string, string> = { accept: "application/json" };
  if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`;
  else url.searchParams.set("api_key", key);

  const res = await fetch(url.toString(), { headers });
  if (!res.ok) {
    throw new ToolError(`Movie data provider request failed (${res.status}).`);
  }
  return (await res.json()) as Record<string, unknown>;
}

type RawItem = Record<string, unknown>;

export function normalizeItem(raw: RawItem, fallbackType?: "movie" | "tv") {
  const mediaType =
    (raw.media_type as string) === "tv" || (raw.media_type as string) === "movie"
      ? (raw.media_type as "movie" | "tv")
      : (fallbackType ?? (raw.title ? "movie" : "tv"));
  const name = (raw.title as string) ?? (raw.name as string) ?? "Untitled";
  const date =
    (raw.release_date as string) ?? (raw.first_air_date as string) ?? null;
  return {
    tmdb_id: raw.id as number,
    media_type: mediaType,
    title: name,
    release_date: date || null,
    overview: ((raw.overview as string) ?? "").slice(0, 400),
    vote_average: (raw.vote_average as number) ?? null,
    poster: raw.poster_path
      ? `https://image.tmdb.org/t/p/w342${raw.poster_path as string}`
      : null,
    url: pageUrl(mediaType, name),
  };
}
