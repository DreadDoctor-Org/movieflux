import { createServerFn } from "@tanstack/react-start";
import { makeSeoSlug } from "./seo-slug";

const BASE = "https://api.themoviedb.org/3";

async function tmdbFetch(path: string, params: Record<string, string> = {}) {
  const key = process.env.TMDB_API_KEY;
  if (!key) throw new Error("TMDB API key not configured");

  const url = new URL(BASE + path);
  for (const [k, v] of Object.entries(params)) {
    if (v != null && v !== "") url.searchParams.set(k, v);
  }

  const headers: Record<string, string> = { accept: "application/json" };
  // v4 read access tokens are JWTs (start with "eyJ"); v3 keys use api_key query.
  if (key.startsWith("eyJ")) {
    headers.Authorization = `Bearer ${key}`;
  } else {
    url.searchParams.set("api_key", key);
  }

  const res = await fetch(url.toString(), { headers });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`TMDB ${res.status}: ${body.slice(0, 200)}`);
  }
  return res.json();
}

const ALLOWED = /^\/(trending|movie|tv|discover|search|genre|person)\b/;

/* eslint-disable @typescript-eslint/no-explicit-any */

function withSeoSlugs(payload: any) {
  if (!payload || typeof payload !== "object" || !("results" in payload)) {
    return payload;
  }
  const data = payload as { results?: Array<Record<string, any>> };
  if (!Array.isArray(data.results)) return payload;
  return {
    ...data,
    results: data.results.map((item) => {
      const id = item.id;
      const title = item.title || item.name;
      if (typeof id !== "number" || typeof title !== "string") return item;
      return { ...item, seo_slug: makeSeoSlug(id, title) };
    }),
  };
}

export const tmdbRequest = createServerFn({ method: "GET" })
  .inputValidator((data: { path: string; params?: Record<string, string> }) => {
    if (!data?.path || !ALLOWED.test(data.path)) {
      throw new Error("Invalid TMDB path");
    }
    return { path: data.path, params: data.params ?? {} };
  })
  .handler(async ({ data }) => {
    const payload: any = await tmdbFetch(data.path, data.params);
    return withSeoSlugs(payload);
  });
