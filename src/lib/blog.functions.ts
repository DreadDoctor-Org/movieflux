import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content: string;
  cover_image: string | null;
  cover_alt: string | null;
  cover_title: string | null;
  keywords: string[];
  tags: string[];
  source: string;
  tmdb_id: number | null;
  media_type: string | null;
  status: string;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

const COLUMNS =
  "id, slug, title, excerpt, content, cover_image, cover_alt, cover_title, keywords, tags, source, tmdb_id, media_type, status, published_at, created_at, updated_at";

function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"] ?? process.env["SUPABASE_ANON_KEY"]!;
  const url = process.env["SUPABASE_URL"]!;
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
          h.delete("Authorization");
        }
        h.set("apikey", key);
        return fetch(input as string, { ...init, headers: h });
      },
    },
  });
}

/* ------------------------------ public reads ------------------------------ */

export const listPublishedPosts = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient()
    .from("blog_posts")
    .select(COLUMNS)
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(200);
  if (error) return [] as BlogPost[];
  return (data ?? []) as BlogPost[];
});

export const getPublishedPost = createServerFn({ method: "GET" })
  .inputValidator((d: { slug: string }) => z.object({ slug: z.string().min(1).max(200) }).parse(d))
  .handler(async ({ data }) => {
    const { data: row } = await publicClient()
      .from("blog_posts")
      .select(COLUMNS)
      .eq("slug", data.slug)
      .eq("status", "published")
      .maybeSingle();
    return (row ?? null) as BlogPost | null;
  });

/** Slugs for the sitemap. */
export async function publishedBlogSlugs(): Promise<string[]> {
  const client = publicClient();
  const slugs: string[] = [];
  const batchSize = 1000;
  for (let offset = 0; ; offset += batchSize) {
    const { data, error } = await client
      .from("blog_posts")
      .select("slug")
      .eq("status", "published")
      .order("id")
      .range(offset, offset + batchSize - 1);
    if (error) throw new Error("Published article list unavailable");
    slugs.push(...(data ?? []).map((r) => r.slug as string));
    if (!data || data.length < batchSize) break;
  }
  return slugs;
}

/* --------------------------------- admin --------------------------------- */

async function assertAdmin(context: { supabase: ReturnType<typeof publicClient>; userId: string }) {
  const { data, error } = await context.supabase.rpc("has_role", {
    _user_id: context.userId,
    _role: "admin",
  });
  if (error || !data) throw new Error("Forbidden: admin access required");
}

export const isAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    return Boolean(data);
  });

export const listAllPosts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context as never);
    const { data, error } = await context.supabase
      .from("blog_posts")
      .select(COLUMNS)
      .order("updated_at", { ascending: false })
      .limit(500);
    if (error) throw error;
    return (data ?? []) as BlogPost[];
  });

export const getPostById = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context as never);
    const { data: row, error } = await context.supabase
      .from("blog_posts")
      .select(COLUMNS)
      .eq("id", data.id)
      .maybeSingle();
    if (error) throw error;
    return (row ?? null) as BlogPost | null;
  });

const postInput = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(3).max(200),
  slug: z.string().trim().min(3).max(200).regex(/^[a-z0-9-]+$/, "Slug must be lowercase words separated by dashes"),
  excerpt: z.string().trim().max(400).optional().default(""),
  content: z.string().max(120_000).optional().default(""),
  cover_image: z.string().trim().max(600).optional().default(""),
  cover_alt: z.string().trim().max(300).optional().default(""),
  cover_title: z.string().trim().max(300).optional().default(""),
  keywords: z.array(z.string().trim().max(80)).max(40).optional().default([]),
  tags: z.array(z.string().trim().max(60)).max(20).optional().default([]),
  status: z.enum(["draft", "published"]).default("draft"),
});

export const savePost = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => postInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context as never);
    const row = {
      title: data.title,
      slug: data.slug,
      excerpt: data.excerpt || null,
      content: data.content ?? "",
      cover_image: data.cover_image || null,
      cover_alt: data.cover_alt || null,
      cover_title: data.cover_title || null,
      keywords: data.keywords ?? [],
      tags: data.tags ?? [],
      status: data.status,
      published_at:
        data.status === "published" ? new Date().toISOString() : null,
    };

    if (data.id) {
      const { data: existing } = await context.supabase
        .from("blog_posts")
        .select("published_at, status")
        .eq("id", data.id)
        .maybeSingle();
      if (existing?.status === "published" && data.status === "published") {
        row.published_at = existing.published_at;
      }
      const { data: updated, error } = await context.supabase
        .from("blog_posts")
        .update(row)
        .eq("id", data.id)
        .select("id, slug")
        .maybeSingle();
      if (error) throw error;
      return updated;
    }

    const { data: inserted, error } = await context.supabase
      .from("blog_posts")
      .insert({ ...row, author_id: context.userId, source: "manual" })
      .select("id, slug")
      .maybeSingle();
    if (error) throw error;
    return inserted;
  });

export const setPostStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ id: z.string().uuid(), status: z.enum(["draft", "published"]) }).parse(d),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context as never);
    const { error } = await context.supabase
      .from("blog_posts")
      .update({
        status: data.status,
        published_at: data.status === "published" ? new Date().toISOString() : null,
      })
      .eq("id", data.id);
    if (error) throw error;
    return { ok: true };
  });

export const deletePost = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context as never);
    const { error } = await context.supabase.from("blog_posts").delete().eq("id", data.id);
    if (error) throw error;
    return { ok: true };
  });

/* --------------------------- auto article writer -------------------------- */

export const generateArticles = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context as never);
    const { buildAutoArticles } = await import("./blog-autogen.server");
    const drafts = await buildAutoArticles();
    if (!drafts.length) return { created: 0 };

    const { data: existing } = await context.supabase
      .from("blog_posts")
      .select("slug")
      .in(
        "slug",
        drafts.map((d) => d.slug),
      );
    const taken = new Set((existing ?? []).map((r) => r.slug as string));
    const fresh = drafts.filter((d) => !taken.has(d.slug));

    if (fresh.length) {
      const { error } = await context.supabase.from("blog_posts").insert(
        fresh.map((d) => ({ ...d, author_id: context.userId })),
      );
      if (error) throw error;
    }

    // Refresh auto-generated articles that already exist so older, thinner
    // drafts pick up the full-length content. Manually authored posts and
    // posts the admin has taken over (source !== 'auto') are left untouched.
    let refreshed = 0;
    for (const d of drafts.filter((x) => taken.has(x.slug))) {
      const { error, count } = await context.supabase
        .from("blog_posts")
        .update(
          {
            title: d.title,
            excerpt: d.excerpt,
            content: d.content,
            cover_image: d.cover_image,
            cover_alt: d.cover_alt,
            cover_title: d.cover_title,
            keywords: d.keywords,
            tags: d.tags,
            updated_at: new Date().toISOString(),
          },
          { count: "exact" },
        )
        .eq("slug", d.slug)
        .eq("source", "auto");
      if (!error && count) refreshed += count;
    }

    return { created: fresh.length, refreshed };
  });
