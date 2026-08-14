import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "post_comment",
  title: "Post a comment",
  description:
    "Post a comment as the signed-in MovieFlux user on a movie or TV series detail page.",
  inputSchema: {
    tmdb_id: z.number().int().positive().describe("Catalog id of the title."),
    media_type: z.enum(["movie", "tv"]).describe("Whether the id is a movie or TV series."),
    content: z.string().trim().min(1).max(2000).describe("Comment text."),
  },
  annotations: { readOnlyHint: false, idempotentHint: false, openWorldHint: false },
  handler: async ({ tmdb_id, media_type, content }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return {
        content: [{ type: "text", text: "Not authenticated" }],
        isError: true as const,
      };
    }
    const supabase = supabaseForUser(ctx);
    const { data, error } = await supabase
      .from("movie_comments")
      .insert({ user_id: ctx.getUserId(), tmdb_id, media_type, content })
      .select();

    if (error) {
      return { content: [{ type: "text", text: error.message }], isError: true as const };
    }
    return {
      content: [{ type: "text", text: "Comment posted." }],
      structuredContent: { comment: data?.[0] ?? null },
    };
  },
});
