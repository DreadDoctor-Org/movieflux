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
