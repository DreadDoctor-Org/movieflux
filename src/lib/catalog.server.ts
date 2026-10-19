const memo = new Map<string, { expires: number; data: unknown }>();
const pending = new Map<string, Promise<unknown>>();
const TTL = 10 * 60 * 1000;

/** Public catalogue data only; never put session-dependent results here. */
export async function fetchCatalog(path: string, params: Record<string, string> = {}) {
  const cacheKey = `${path}?${new URLSearchParams(Object.entries(params).sort()).toString()}`;
  const hit = memo.get(cacheKey);
  if (hit && hit.expires > Date.now()) return hit.data as any;
  const inflight = pending.get(cacheKey);
  if (inflight) return inflight as Promise<any>;

  const request = (async () => {
    const key = process.env.TMDB_API_KEY;
    if (!key) throw new Error("Catalogue unavailable");
    const url = new URL(`https://api.themoviedb.org/3${path}`);
    for (const [name, value] of Object.entries(params)) {
      if (value !== "") url.searchParams.set(name, value);
    }
    const headers: Record<string, string> = { accept: "application/json" };
    if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`;
    else url.searchParams.set("api_key", key);
    const response = await fetch(url, { headers, signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw new Error(`Catalogue request failed (${response.status})`);
    const data = await response.json();
    if (memo.size >= 500) {
      const oldest = memo.keys().next().value;
      if (oldest !== undefined) memo.delete(oldest);
    }
    memo.set(cacheKey, { data, expires: Date.now() + TTL });
    return data;
  })();
  pending.set(cacheKey, request);
  try { return await request; }
  finally { pending.delete(cacheKey); }
}