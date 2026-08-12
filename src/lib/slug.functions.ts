import { createServerFn } from "@tanstack/react-start";

const BASE = "https://api.themoviedb.org/3";

function slugify(s: string) {
  return (
    s
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 80) || "title"
  );
}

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

// In-process slug -> id cache: avoids a database round-trip (and a duplicate
// TMDB search) on every request for an already-seen title.
const slugMemo = new Map<string, string>();

/**
 * Resolve a digit-free, title-only slug (e.g. "house-of-the-dragon") to a TMDB
 * id. First checks the persistent slug_map; on a miss it searches TMDB by the
 * de-slugified title, stores the mapping, and returns the id. Backwards
 * compatible with older "title-1234" slugs (trailing id is used directly).
 */
export const resolveSlug = createServerFn({ method: "GET" })
  .inputValidator((data: { mediaType: "movie" | "tv"; slug: string }) => ({
    mediaType: data.mediaType === "tv" ? "tv" : "movie",
    slug: String(data?.slug ?? "").trim().toLowerCase(),
  }))
  .handler(async ({ data }): Promise<{ id: string }> => {
    const { mediaType } = data;
    let { slug } = data;

    // A pure-numeric slug is a legacy/direct id -> use it directly.
    if (/^\d+$/.test(slug)) return { id: slug };

    // A trailing 4-digit token in 1900-2099 is a release YEAR used to
    // disambiguate same-titled movies (e.g. "the-batman-2022"), NOT an id.
    let year = "";
    const yearMatch = slug.match(/-((?:19|20)\d{2})$/);
    if (yearMatch) {
      year = yearMatch[1];
      slug = slug.slice(0, yearMatch.index);
    } else {
      // Legacy slug with a trailing tmdb id (e.g. "the-batman-414906").
      const legacy = slug.match(/-(\d{3,})$/);
      if (legacy) return { id: legacy[1] };
    }

    const { supabaseAdmin } = await import(
      "@/integrations/supabase/client.server"
    );

    // Cache key includes the year so different years map to different ids.
    const cacheSlug = year ? `${slug}-${year}` : slug;

    const memoKey = `${mediaType}:${cacheSlug}`;
    const memoHit = slugMemo.get(memoKey);
    if (memoHit) return { id: memoHit };

    // 1) Cache hit
    const { data: hit } = await supabaseAdmin
      .from("slug_map")
      .select("tmdb_id")
      .eq("media_type", mediaType)
      .eq("slug", cacheSlug)
      .maybeSingle();
    if (hit?.tmdb_id) {
      if (slugMemo.size > 2000) slugMemo.clear();
      slugMemo.set(memoKey, String(hit.tmdb_id));
      return { id: String(hit.tmdb_id) };
    }

    // 2) Search TMDB by the de-slugified title, filtered by year when present.
    const query = slug.replace(/-/g, " ").trim();
    if (!query) throw new Error("Empty slug");
    const searchParams: Record<string, string> = {
      query,
      include_adult: "false",
    };
    if (year) {
      searchParams[mediaType === "tv" ? "first_air_date_year" : "primary_release_year"] =
        year;
    }
    const results = (await tmdbFetch(`/search/${mediaType}`, searchParams)) as {
      results?: {
        id: number;
        title?: string;
        name?: string;
        popularity?: number;
        release_date?: string;
        first_air_date?: string;
      }[];
    };
    const list = results.results ?? [];

    const itemYear = (r: { release_date?: string; first_air_date?: string }) =>
      (r.release_date || r.first_air_date || "").slice(0, 4);

    // Prefer an exact slug + year match; otherwise the most popular result.
    const exact = list.find(
      (r) =>
        slugify(r.title || r.name || "") === slug &&
        (!year || itemYear(r) === year),
    );
    const best =
      exact ??
      list.sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0))[0];
    if (!best) throw new Error("Title not found");

    if (slugMemo.size > 2000) slugMemo.clear();
    slugMemo.set(memoKey, String(best.id));

    // 3) Persist the mapping (best-effort, non-blocking so the page can render)
    void supabaseAdmin.from("slug_map").upsert(
      {
        media_type: mediaType,
        slug: cacheSlug,
        tmdb_id: best.id,
        title: best.title || best.name || query,
      },
      { onConflict: "media_type,slug" },
    );

    return { id: String(best.id) };
  });
