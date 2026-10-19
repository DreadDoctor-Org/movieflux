import { pageHead } from "@/lib/seo";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Search as SearchIcon, Loader2 } from "lucide-react";
import { MovieCard } from "@/components/MovieCard";
import {
  searchQuery,
  GENRES,
  itemType,
  itemYear,
  type TmdbItem,
} from "@/lib/tmdb";

export const Route = createFileRoute("/search")({
  head: () => pageHead("Search Movies & TV Series | MovieFlux", "Find movies and TV series by title, then filter by genre and release year to explore ratings, cast and trailers.", "/search", false),
  validateSearch: (s: Record<string, unknown>) => ({
    q: typeof s.q === "string" ? s.q : "",
  }),
  component: SearchPage,
});

const GENRE_OPTIONS = Array.from(
  new Map(Object.entries(GENRES).map(([id, name]) => [name, id])),
);

function SearchPage() {
  const { q } = Route.useSearch();
  const navigate = useNavigate();
  const [input, setInput] = useState(q);
  const [genre, setGenre] = useState("");
  const [year, setYear] = useState("");
  const [type, setType] = useState("");

  const { data, isFetching } = useQuery(searchQuery(q));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ to: "/search", search: { q: input.trim() } });
  };

  let results = ((data?.results ?? []) as TmdbItem[]).filter(
    (i) => i.media_type !== "person" && i.poster_path,
  );
  if (type) results = results.filter((i) => itemType(i) === type);
  if (year) results = results.filter((i) => itemYear(i) === year);
  if (genre)
    results = results.filter((i) =>
      (i.genre_ids ?? []).includes(Number(genre)),
    );

  const years = Array.from(
    { length: 30 },
    (_, i) => new Date().getFullYear() - i,
  );

  return (
    <div className="p-4 pb-10 sm:p-6">
      <form onSubmit={submit} className="relative mb-5 flex items-center">
        <SearchIcon className="absolute left-4 h-5 w-5 text-muted-foreground" />
        <input
          autoFocus
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Search movies & TV shows…"
          className="w-full rounded-full border border-border bg-surface py-3.5 pl-12 pr-4 text-base outline-none focus:border-cyan-accent"
        />
      </form>

      <div className="mb-6 flex flex-wrap gap-3">
        <Select value={type} onChange={setType} label="Type">
          <option value="">All Types</option>
          <option value="movie">Movies</option>
          <option value="tv">TV Series</option>
        </Select>
        <Select value={genre} onChange={setGenre} label="Genre">
          <option value="">All Genres</option>
          {GENRE_OPTIONS.map(([name, id]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </Select>
        <Select value={year} onChange={setYear} label="Year">
          <option value="">All Years</option>
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </Select>
      </div>

      {!q ? (
        <p className="py-20 text-center text-muted-foreground">
          Start typing to search across thousands of movies and shows.
        </p>
      ) : isFetching ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-cyan-accent" />
        </div>
      ) : results.length === 0 ? (
        <p className="py-20 text-center text-muted-foreground">
          No results for “{q}”.
        </p>
      ) : (
        <div className="grid grid-cols-2 justify-items-center gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {results.map((item) => (
            <MovieCard key={`${item.media_type}-${item.id}`} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}

function Select({
  value,
  onChange,
  label,
  children,
}: {
  value: string;
  onChange: (v: string) => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-full border border-border bg-surface px-4 py-2 text-sm outline-none focus:border-cyan-accent"
    >
      {children}
    </select>
  );
}
