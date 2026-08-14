import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { normalizeItem, tmdb } from "../tmdb";

export default defineTool({
  name: "search_titles",
  title: "Search movies and series",
  description:
    "Search MovieFlux for movies and TV series by title. Returns titles with ratings, overviews and MovieFlux page URLs.",
  inputSchema: {
    query: z.string().trim().min(1).describe("Title text to search for."),
    limit: z.number().int().min(1).max(20).optional().describe("Max results (default 10)."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
  handler: async ({ query, limit }) => {
    const data = await tmdb("/search/multi", { query, include_adult: "false" });
    const results = ((data.results as Record<string, unknown>[]) ?? [])
      .filter((r) => r.media_type === "movie" || r.media_type === "tv")
      .slice(0, limit ?? 10)
      .map((r) => normalizeItem(r));
    return {
      content: [{ type: "text", text: JSON.stringify(results, null, 2) }],
      structuredContent: { results },
    };
  },
});
