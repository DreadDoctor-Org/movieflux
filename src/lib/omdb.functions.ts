import { createServerFn } from "@tanstack/react-start";

export interface OmdbRatings {
  imdb?: string | null;
  rottenTomatoes?: string | null;
  metacritic?: string | null;
  rated?: string | null;
  awards?: string | null;
  boxOffice?: string | null;
  director?: string | null;
  plot?: string | null;
}

/**
 * Fetch extra ratings (IMDb, Rotten Tomatoes, Metacritic) from the free OMDb
 * API using a title's IMDb id. Returns null fields gracefully when missing.
 */
export const getOmdbRatings = createServerFn({ method: "GET" })
  .inputValidator((data: { imdbId?: string }) => ({
    imdbId: (data?.imdbId ?? "").trim(),
  }))
  .handler(async ({ data }): Promise<OmdbRatings> => {
    const empty: OmdbRatings = {};
    if (!data.imdbId || !/^tt\d+$/.test(data.imdbId)) return empty;

    const { supabaseAdmin } = await import(
      "@/integrations/supabase/client.server"
    );

    // Serve from cache (30 days) to reduce API calls.
    const { data: cached } = await supabaseAdmin
      .from("omdb_cache")
      .select("data, fetched_at")
      .eq("imdb_id", data.imdbId)
      .maybeSingle();
    if (cached?.data) {
      const age = Date.now() - new Date(cached.fetched_at).getTime();
      if (age < 1000 * 60 * 60 * 24 * 30) return cached.data as OmdbRatings;
    }

    const key = process.env.OMDB_API_KEY || "9797f692";
    try {
      const res = await fetch(
        `https://www.omdbapi.com/?i=${data.imdbId}&apikey=${key}`,
      );
      if (!res.ok) return empty;
      const json = (await res.json()) as {
        Response?: string;
        imdbRating?: string;
        Rated?: string;
        Awards?: string;
        BoxOffice?: string;
        Director?: string;
        Plot?: string;
        Ratings?: { Source: string; Value: string }[];
      };
      if (json.Response === "False") return empty;
      const find = (s: string) =>
        json.Ratings?.find((r) => r.Source === s)?.Value ?? null;
      const result: OmdbRatings = {
        imdb:
          json.imdbRating && json.imdbRating !== "N/A"
            ? `${json.imdbRating}/10`
            : find("Internet Movie Database"),
        rottenTomatoes: find("Rotten Tomatoes"),
        metacritic: find("Metacritic"),
        rated: json.Rated && json.Rated !== "N/A" ? json.Rated : null,
        awards: json.Awards && json.Awards !== "N/A" ? json.Awards : null,
        boxOffice:
          json.BoxOffice && json.BoxOffice !== "N/A" ? json.BoxOffice : null,
        director:
          json.Director && json.Director !== "N/A" ? json.Director : null,
        plot: json.Plot && json.Plot !== "N/A" ? json.Plot : null,
      };
      await supabaseAdmin
        .from("omdb_cache")
        .upsert(
          {
            imdb_id: data.imdbId,
            data: result as unknown as Record<string, unknown>,
            fetched_at: new Date().toISOString(),
          },
          { onConflict: "imdb_id" },
        );
      return result;
    } catch {
      return empty;
    }
  });
