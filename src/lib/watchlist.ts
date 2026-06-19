import { useCallback, useEffect, useState } from "react";
import type { TmdbItem } from "@/lib/tmdb";

const KEY = "movieflux-watchlist";

export type WatchlistEntry = {
  id: number;
  media_type: "movie" | "tv";
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average?: number;
};

function read(): WatchlistEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as WatchlistEntry[]) : [];
  } catch {
    return [];
  }
}

function write(list: WatchlistEntry[]) {
  window.localStorage.setItem(KEY, JSON.stringify(list));
  window.dispatchEvent(new Event("watchlist-changed"));
}

export function useWatchlist() {
  const [list, setList] = useState<WatchlistEntry[]>([]);

  useEffect(() => {
    setList(read());
    const sync = () => setList(read());
    window.addEventListener("watchlist-changed", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("watchlist-changed", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const has = useCallback(
    (id: number) => list.some((e) => e.id === id),
    [list],
  );

  const toggle = useCallback((entry: WatchlistEntry) => {
    const current = read();
    const exists = current.some((e) => e.id === entry.id);
    const next = exists
      ? current.filter((e) => e.id !== entry.id)
      : [entry, ...current];
    write(next);
    setList(next);
    return !exists;
  }, []);

  return { list, has, toggle };
}
