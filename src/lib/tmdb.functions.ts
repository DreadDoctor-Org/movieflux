import { createServerFn } from "@tanstack/react-start";

import { fetchCatalog } from "./catalog.server";

// Short-lived in-process cache: popular list/detail responses are requested by
// every visitor, so this removes most upstream round-trips and cuts TTFB.
const TTL = 1000 * 60 * 10;
const memo = new Map<string, { at: number; data: unknown }>();

function readMemo(key: string) {
  const hit = memo.get(key);
  if (hit && Date.now() - hit.at < TTL) return hit.data;
  if (hit) memo.delete(key);
  return undefined;
}

function writeMemo(key: string, data: unknown) {
  if (memo.size > 500) memo.clear();
  memo.set(key, { at: Date.now(), data });
}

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

export const tmdbRequest = createServerFn({ method: "GET" })
  .inputValidator((data: { path: string; params?: Record<string, string> }) => {
    if (!data?.path || !ALLOWED.test(data.path)) {
      throw new Error("Invalid TMDB path");
    }
    return { path: data.path, params: data.params ?? {} };
  })
  .handler(async ({ data }) => {
    const key = data.path + "?" + new URLSearchParams(data.params).toString();
    const cached = readMemo(key);
    if (cached !== undefined) return cached;
    const fresh = await fetchCatalog(data.path, data.params);
    writeMemo(key, fresh);
    return fresh;
  });
