import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "rate_title",
  title: "Rate a title",
  description:
    "Save or update the signed-in MovieFlux user's 1-10 rating for a movie or TV series.",
  inputSchema: {
    tmdb_id: z.number().int().positive().describe("Catalog id of the title."),
    media_type: z.enum(["movie", "tv"]).describe("Whether the id is a movie or TV series."),
    rating: z.number().int().min(1).max(10).describe("Rating from 1 to 10."),
  },
  annotations: { readOnlyHint: false, idempotentHint: true, openWorldHint: false },
  handler: async ({ tmdb_id, media_type, rating }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return {
        content: [{ type: "text", text: "Not authenticated" }],
        isError: true as const,
      };
    }
    const supabase = supabaseForUser(ctx);
    const userId = ctx.getUserId();

    const { data: existing } = await supabase
      .from("movie_ratings")
      .select("id")
      .eq("user_id", userId)
      .eq("tmdb_id", tmdb_id)
      .eq("media_type", media_type)
      .maybeSingle();

    const { data, error } = existing?.id
      ? await supabase
          .from("movie_ratings")
          .update({ rating, updated_at: new Date().toISOString() })
          .eq("id", existing.id)
          .select()
      : await supabase
          .from("movie_ratings")
          .insert({ user_id: userId, tmdb_id, media_type, rating })
          .select();

    if (error) {
      return { content: [{ type: "text", text: error.message }], isError: true as const };
    }
    return {
      content: [{ type: "text", text: `Saved rating ${rating}/10.` }],
      structuredContent: { rating: data?.[0] ?? null },
    };
  },
});
