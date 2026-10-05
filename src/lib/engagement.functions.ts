import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const base = {
  deviceId: z.string().trim().min(8).max(64).regex(/^[a-zA-Z0-9-]+$/),
  tmdbId: z.number().int().positive(),
  type: z.enum(["movie", "tv"]),
};

export const rateTitleAnon = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({ ...base, rating: z.number().int().min(1).max(10) }).parse(d),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("movie_ratings").upsert(
      {
        device_id: data.deviceId,
        tmdb_id: data.tmdbId,
        media_type: data.type,
        rating: data.rating,
      },
      { onConflict: "device_id,media_type,tmdb_id" },
    );
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const postCommentAnon = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        ...base,
        content: z.string().trim().min(2).max(1000),
        name: z.string().trim().max(40).optional(),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("movie_comments").insert({
      device_id: data.deviceId,
      tmdb_id: data.tmdbId,
      media_type: data.type,
      content: data.content,
      author_name: data.name || null,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteCommentAnon = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({ deviceId: base.deviceId, id: z.string().uuid() }).parse(d),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin
      .from("movie_comments")
      .delete()
      .eq("id", data.id)
      .eq("device_id", data.deviceId);
    return { ok: true };
  });
