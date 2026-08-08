import { createServerFn } from "@tanstack/react-start";

const BASE = "https://api.themoviedb.org/3";

function slugify(s: string) {
  return (
    s
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 80) || "person"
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
 * Resolve a words-only person slug (e.g. "christopher-nolan") to a TMDB person
 * id. Legacy numeric slugs are used directly.
 */
export const resolvePersonSlug = createServerFn({ method: "GET" })
  .inputValidator((data: { slug: string }) => ({
    slug: String(data?.slug ?? "").trim().toLowerCase(),
  }))
  .handler(async ({ data }): Promise<{ id: string }> => {
    const slug = data.slug;
    if (/^\d+$/.test(slug)) return { id: slug };
    const legacy = slug.match(/-(\d{3,})$/);
    if (legacy) return { id: legacy[1] };

    const query = slug.replace(/-/g, " ").trim();
    if (!query) throw new Error("Empty slug");
    const res = (await tmdbFetch("/search/person", {
      query,
      include_adult: "false",
    })) as { results?: { id: number; name: string; popularity?: number }[] };
    const list = res.results ?? [];
    const exact = list.find((p) => slugify(p.name) === slug);
    const best =
      exact ?? list.sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0))[0];
    if (!best) throw new Error("Person not found");
    return { id: String(best.id) };
  });
