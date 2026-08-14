import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { normalizeItem, tmdb } from "../tmdb";

export default defineTool({
  name: "trending_titles",
  title: "Browse trending titles",
  description:
    "List what is trending on MovieFlux right now, optionally filtered to movies or TV series.",
  inputSchema: {
    media_type: z
      .enum(["all", "movie", "tv"])
      .optional()
      .describe("Filter by kind of title (default all)."),
    window: z.enum(["day", "week"]).optional().describe("Trending window (default week)."),
    limit: z.number().int().min(1).max(20).optional().describe("Max results (default 10)."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
  handler: async ({ media_type, window, limit }) => {
    const kind = media_type ?? "all";
    const data = await tmdb(`/trending/${kind}/${window ?? "week"}`);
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
