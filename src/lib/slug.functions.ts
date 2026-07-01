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
    const { mediaType, slug } = data;

    // Legacy slug with trailing id -> use it directly.
    const legacy = slug.match(/-(\d+)$/) || slug.match(/^(\d+)$/);
    if (legacy) return { id: legacy[1] };

    const { supabaseAdmin } = await import(
      "@/integrations/supabase/client.server"
    );

    // 1) Cache hit
    const { data: hit } = await supabaseAdmin
      .from("slug_map")
      .select("tmdb_id")
      .eq("media_type", mediaType)
      .eq("slug", slug)
      .maybeSingle();
    if (hit?.tmdb_id) return { id: String(hit.tmdb_id) };

    // 2) Search TMDB by the de-slugified title
    const query = slug.replace(/-/g, " ").trim();
    if (!query) throw new Error("Empty slug");
    const results = (await tmdbFetch(`/search/${mediaType}`, {
      query,
      include_adult: "false",
    })) as {
      results?: { id: number; title?: string; name?: string; popularity?: number }[];
    };
    const list = results.results ?? [];
    // Prefer an exact slug match; otherwise the most popular result.
    const exact = list.find(
      (r) => slugify(r.title || r.name || "") === slug,
    );
    const best =
      exact ??
      list.sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0))[0];
    if (!best) throw new Error("Title not found");

    // 3) Persist the mapping (best-effort)
    await supabaseAdmin.from("slug_map").upsert(
      {
        media_type: mediaType,
        slug,
        tmdb_id: best.id,
        title: best.title || best.name || query,
      },
      { onConflict: "media_type,slug" },
    );

    return { id: String(best.id) };
  });
