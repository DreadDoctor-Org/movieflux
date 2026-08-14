import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { normalizeItem, pageUrl, tmdb } from "../tmdb";

export default defineTool({
  name: "get_title_details",
  title: "Get title details",
  description:
    "Get full MovieFlux details for one movie or TV series: runtime, genres, cast, trailer and the page URL.",
  inputSchema: {
    tmdb_id: z.number().int().positive().describe("Catalog id of the title."),
    media_type: z.enum(["movie", "tv"]).describe("Whether the id is a movie or TV series."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
  handler: async ({ tmdb_id, media_type }) => {
    const data = await tmdb(`/${media_type}/${tmdb_id}`, {
      append_to_response: "videos,credits",
    });
    if (!data?.id) throw new ToolError("Title not found.");

    const base = normalizeItem(data, media_type);
    const videos =
      ((data.videos as Record<string, unknown>)?.results as Record<string, unknown>[]) ?? [];
    const trailer = videos.find(
      (v) => v.site === "YouTube" && (v.type === "Trailer" || v.type === "Teaser"),
    );
    const cast =
      (((data.credits as Record<string, unknown>)?.cast as Record<string, unknown>[]) ?? [])
        .slice(0, 10)
        .map((c) => ({ name: c.name as string, character: (c.character as string) ?? null }));

    const details = {
      ...base,
      runtime_minutes:
        (data.runtime as number) ??
        ((data.episode_run_time as number[]) ?? [])[0] ??
        null,
      genres: ((data.genres as Record<string, unknown>[]) ?? []).map((g) => g.name as string),
      seasons: (data.number_of_seasons as number) ?? null,
      episodes: (data.number_of_episodes as number) ?? null,
      status: (data.status as string) ?? null,
      trailer_url: trailer
        ? `https://www.youtube-nocookie.com/embed/${trailer.key as string}`
        : null,
      cast,
      url: pageUrl(media_type, base.title),
    };

    return {
      content: [{ type: "text", text: JSON.stringify(details, null, 2) }],
      structuredContent: { title: details },
    };
  },
});
