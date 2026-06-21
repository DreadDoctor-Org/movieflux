import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Search, Film, Tv, Loader2 } from "lucide-react";
import {
  searchQuery,
  poster,
  itemTitle,
  itemYear,
  itemType,
  type TmdbItem,
} from "@/lib/tmdb";
import { useI18n } from "@/lib/i18n";

export function SearchBox({
  autoFocus,
  onDone,
  className,
}: {
  autoFocus?: boolean;
  onDone?: () => void;
  className?: string;
}) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(query), 250);
    return () => clearTimeout(id);
  }, [query]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const { data, isFetching } = useQuery(searchQuery(debounced));
  const suggestions = ((data?.results ?? []) as TmdbItem[])
    .filter((i) => i.media_type !== "person" && i.poster_path)
    .sort((a, b) => {
      // Prioritize exact title matches
      const aTitle = itemTitle(a).toLowerCase();
      const bTitle = itemTitle(b).toLowerCase();
      const queryLower = debounced.toLowerCase();
      
      const aStarts = aTitle.startsWith(queryLower) ? 0 : 1;
      const bStarts = bTitle.startsWith(queryLower) ? 0 : 1;
      
      if (aStarts !== bStarts) return aStarts - bStarts;
      
      // Then prioritize by popularity/rating
      const aScore = (a.popularity ?? 0) + (a.vote_average ?? 0) / 10;
      const bScore = (b.popularity ?? 0) + (b.vote_average ?? 0) / 10;
      return bScore - aScore;
    })
    .slice(0, 6);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      navigate({ to: "/search", search: { q: query.trim() } });
      setOpen(false);
      onDone?.();
    }
  };

  const pick = (item: TmdbItem) => {
    navigate({
      to: itemType(item) === "tv" ? "/tv/$id" : "/movie/$id",
      params: { id: String(item.id) },
    });
    setOpen(false);
    setQuery("");
    onDone?.();
  };

  return (
    <div ref={boxRef} className={`relative ${className ?? ""}`}>
      <form onSubmit={submit} className="relative flex items-center">
        <Search className="absolute left-4 h-4 w-4 text-muted-foreground" />
        <input
          autoFocus={autoFocus}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder={t("Search movies / TV shows")}
          className="w-full rounded-full border border-border bg-surface py-2.5 pl-11 pr-9 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-cyan-accent"
        />
        {isFetching && debounced.trim().length > 1 && (
          <Loader2 className="absolute right-3 h-4 w-4 animate-spin text-muted-foreground" />
        )}
      </form>

      {open && debounced.trim().length > 1 && suggestions.length > 0 && (
        <ul className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-border bg-card py-1 shadow-2xl">
          {suggestions.map((item) => (
            <li key={`${itemType(item)}-${item.id}`}>
              <button
                type="button"
                onClick={() => pick(item)}
                className="flex w-full items-center gap-3 px-3 py-2 text-left transition-colors hover:bg-surface"
              >
                <img
                  src={poster(item.poster_path, "w92") ?? ""}
                  alt={itemTitle(item)}
                  className="h-12 w-8 shrink-0 rounded object-cover ring-1 ring-border"
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">
                    {itemTitle(item)}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    {itemType(item) === "tv" ? (
                      <Tv className="h-3 w-3" />
                    ) : (
                      <Film className="h-3 w-3" />
                    )}
                    {itemType(item) === "tv" ? "TV" : "Movie"}
                    {itemYear(item) && ` · ${itemYear(item)}`}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
