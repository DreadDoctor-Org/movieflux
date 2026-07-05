import { createServerFn } from "@tanstack/react-start";
import type { TmdbItem } from "./tmdb";
import { makeSeoSlug } from "./seo-slug";

const BASE = "https://api.themoviedb.org/3";

async function tmdbFetch(path: string, params: Record<string, string> = {}) {
  const key = process.env.TMDB_API_KEY;
  if (!key) throw new Error("TMDB API key not configured");
  const url = new URL(BASE + path);
  for (const [k, v] of Object.entries(params)) {
    if (v != null && v !== "") url.searchParams.set(k, v);
  }
  const headers: Record<string, string> = { accept: "application/json" };
  if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`;
  else url.searchParams.set("api_key", key);
  const res = await fetch(url.toString(), { headers });
  if (!res.ok) throw new Error(`TMDB ${res.status}`);
  return res.json();
}

const DAY_MS = 1000 * 60 * 60 * 24;

/**
 * Search movies/TV. Results are cached in the database so repeat searches are
 * served from our own store instead of calling the external movie API again.
 */
export const cachedSearch = createServerFn({ method: "GET" })
  .inputValidator((data: { query: string }) => ({
    query: (data?.query ?? "").trim(),
  }))
  .handler(async ({ data }): Promise<{ results: TmdbItem[] }> => {
    const q = data.query.toLowerCase();
    if (q.length < 2) return { results: [] };

    const { supabaseAdmin } = await import(
      "@/integrations/supabase/client.server"
    );

    const { data: cached } = await supabaseAdmin
      .from("search_cache")
      .select("results, fetched_at")
      .eq("query", q)
      .maybeSingle();

    if (
      cached &&
      Date.now() - new Date(cached.fetched_at as string).getTime() < DAY_MS
    ) {
      return { results: (cached.results as unknown as TmdbItem[]) ?? [] };
    }

    const json = await tmdbFetch("/search/multi", {
      query: data.query,
      include_adult: "false",
    });
    const results = ((json?.results ?? []) as TmdbItem[]).map((item) => ({
      ...item,
      seo_slug: makeSeoSlug(item.id, item.title || item.name || "title"),
    }));

    await supabaseAdmin.from("search_cache").upsert({
      query: q,
      results: results as unknown as never,
      fetched_at: new Date().toISOString(),
    });

    return { results };
  });
