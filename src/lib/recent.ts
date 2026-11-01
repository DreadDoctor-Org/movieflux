import { useCallback, useEffect, useState } from "react";

/**
 * "Recently viewed" history, stored per device like the watchlist.
 * Rendered client-side only (initial state is empty on the server), so SSR
 * and the first client render always agree.
 */

const KEY = "movieflux-recent";
const EVENT = "movieflux-recent-changed";
const LIMIT = 12;

export type RecentEntry = {
  id: number;
  type: "movie" | "tv";
  title: string;
  poster_path: string | null;
};

function read(): RecentEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as RecentEntry[]) : [];
  } catch {
    return [];
  }
}

function write(list: RecentEntry[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* storage full or unavailable */
  }
  window.dispatchEvent(new Event(EVENT));
}

export function recordRecent(entry: RecentEntry) {
  if (typeof window === "undefined") return;
  const next = [
    entry,
    ...read().filter((e) => !(e.id === entry.id && e.type === entry.type)),
  ].slice(0, LIMIT);
  write(next);
}

export function removeRecent(id: number, type: "movie" | "tv") {
  write(read().filter((e) => !(e.id === id && e.type === type)));
}

export function useRecent(): RecentEntry[] {
  const [list, setList] = useState<RecentEntry[]>([]);

  useEffect(() => {
    setList(read());
    const sync = () => setList(read());
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return list;
}
