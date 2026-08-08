import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2, CalendarDays } from "lucide-react";
import { MovieCard } from "@/components/MovieCard";
import { AdBanner, NativeBannerAd } from "@/components/AdBanner";
import { listQuery, GENRES, type TmdbItem } from "@/lib/tmdb";

export const Route = createFileRoute("/upcoming")({
  head: () => {
    const title = "Upcoming Movies 2026 — Release Dates & Trailers | MovieFlux";
    const description =
      "Browse every upcoming movie with release dates, filtered by country, language, month, genre and minimum rating. Trailers included.";
    const url = "https://movieflux.lovable.app/upcoming";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: UpcomingPage,
});

const COUNTRIES: [string, string][] = [
  ["", "All countries"],
  ["US", "United States"],
  ["GB", "United Kingdom"],
  ["CA", "Canada"],
  ["AU", "Australia"],
  ["IN", "India"],
  ["NG", "Nigeria"],
  ["KE", "Kenya"],
  ["ZA", "South Africa"],
  ["FR", "France"],
  ["DE", "Germany"],
  ["ES", "Spain"],
  ["IT", "Italy"],
  ["BR", "Brazil"],
  ["MX", "Mexico"],
  ["JP", "Japan"],
  ["KR", "South Korea"],
  ["CN", "China"],
  ["AE", "United Arab Emirates"],
  ["EG", "Egypt"],
  ["TR", "Turkey"],
  ["RU", "Russia"],
];

const LANGS: [string, string][] = [
  ["", "All languages"],
  ["en", "English"],
  ["es", "Spanish"],
  ["fr", "French"],
  ["de", "German"],
  ["it", "Italian"],
  ["pt", "Portuguese"],
  ["hi", "Hindi"],
  ["ta", "Tamil"],
  ["te", "Telugu"],
  ["ja", "Japanese"],
  ["ko", "Korean"],
  ["zh", "Chinese"],
  ["ar", "Arabic"],
  ["tr", "Turkish"],
  ["ru", "Russian"],
  ["sw", "Swahili"],
];

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const pad = (n: number) => String(n).padStart(2, "0");
const lastDay = (y: number, m: number) => new Date(y, m, 0).getDate();

export function formatReleaseDate(d?: string) {
  if (!d) return "TBA";
  const [y, m, day] = d.split("-").map(Number);
  if (!y || !m || !day) return d;
  return `${MONTH_NAMES[m - 1]} ${day}, ${y}`;
}

function UpcomingPage() {
  const today = new Date();
  const [country, setCountry] = useState("");
  const [lang, setLang] = useState("");
  const [genre, setGenre] = useState("");
  const [minRating, setMinRating] = useState("");
  const [year, setYear] = useState(String(today.getFullYear()));
  const [month, setMonth] = useState("");
  const [page, setPage] = useState(1);

  const params = useMemo(() => {
    const y = Number(year);
    const gte = month
      ? `${y}-${pad(Number(month))}-01`
      : today.toISOString().slice(0, 10);
    const lte = month
      ? `${y}-${pad(Number(month))}-${pad(lastDay(y, Number(month)))}`
      : `${y}-12-31`;
    const p: Record<string, string> = {
      sort_by: "primary_release_date.asc",
      include_adult: "false",
      include_video: "false",
      "primary_release_date.gte": gte,
      "primary_release_date.lte": lte,
      page: String(page),
    };
    if (country) p.region = country;
    if (lang) p.with_original_language = lang;
    if (genre) p.with_genres = genre;
    if (minRating) {
      p["vote_average.gte"] = minRating;
      p["vote_count.gte"] = "10";
    }
    return p;
  }, [country, lang, genre, minRating, year, month, page]);

  const { data, isFetching } = useQuery(
    listQuery("upcoming-filtered", "/discover/movie", params),
  );

  const items = ((data?.results ?? []) as TmdbItem[]).filter(
    (i) => i.poster_path,
  );
  const totalPages = Math.min(Number(data?.total_pages ?? 1), 500);

  const years = Array.from({ length: 6 }, (_, i) => today.getFullYear() + i);
  const genreOptions = Array.from(
    new Map(
      Object.entries(GENRES)
        .filter(([id]) => Number(id) < 10759)
        .map(([id, name]) => [name, id]),
    ),
  ).sort((a, b) => a[0].localeCompare(b[0]));

  const reset = (fn: () => void) => {
    fn();
    setPage(1);
  };

  return (
    <div className="p-4 pb-12 sm:p-6">
      <div className="mb-5 flex items-center gap-2">
        <CalendarDays className="h-6 w-6 shrink-0 text-cyan-accent" />
        <h1 className="text-2xl font-bold sm:text-3xl">Upcoming Movies</h1>
      </div>
      <p className="mb-5 max-w-2xl text-sm text-muted-foreground">
        Every upcoming release with its date — filter by country, language,
        month, genre and minimum rating.
      </p>

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Select label="Country" value={country} onChange={(v) => reset(() => setCountry(v))}>
          {COUNTRIES.map(([code, name]) => (
            <option key={code || "all"} value={code}>{name}</option>
          ))}
        </Select>
        <Select label="Language" value={lang} onChange={(v) => reset(() => setLang(v))}>
          {LANGS.map(([code, name]) => (
            <option key={code || "all"} value={code}>{name}</option>
          ))}
        </Select>
        <Select label="Year" value={year} onChange={(v) => reset(() => setYear(v))}>
          {years.map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </Select>
        <Select label="Month" value={month} onChange={(v) => reset(() => setMonth(v))}>
          <option value="">All months</option>
          {MONTH_NAMES.map((m, i) => (
            <option key={m} value={i + 1}>{m}</option>
          ))}
        </Select>
        <Select label="Genre" value={genre} onChange={(v) => reset(() => setGenre(v))}>
          <option value="">All genres</option>
          {genreOptions.map(([name, id]) => (
            <option key={id} value={id}>{name}</option>
          ))}
        </Select>
        <Select label="Minimum rating" value={minRating} onChange={(v) => reset(() => setMinRating(v))}>
          <option value="">Any rating</option>
          {[9, 8, 7, 6, 5, 4].map((r) => (
            <option key={r} value={r}>{r}+ / 10</option>
          ))}
        </Select>
      </div>

      <AdBanner format="468x60" className="mb-6" />

      {isFetching && items.length === 0 ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-cyan-accent" />
        </div>
      ) : items.length === 0 ? (
        <p className="py-20 text-center text-muted-foreground">
          No upcoming releases match these filters. Try widening them.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-2 justify-items-center gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {items.map((item, i) => (
              <div key={item.id} className="w-full">
                <MovieCard item={item} grid />
                <p className="mt-1.5 text-center text-[11px] font-medium text-cyan-accent">
                  {formatReleaseDate(item.release_date)}
                </p>
                {i === 11 ? (
                  <div className="mt-4 sm:hidden">
                    <NativeBannerAd />
                  </div>
                ) : null}
              </div>
            ))}
          </div>

          <div className="mt-8 flex items-center justify-center gap-3">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="rounded-full border border-border bg-surface px-4 py-2 text-sm disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-sm text-muted-foreground">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="rounded-full border border-border bg-surface px-4 py-2 text-sm disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </>
      )}

      <div className="mt-10 flex flex-col items-center gap-6 md:flex-row md:justify-center">
        <AdBanner format="300x250" />
        <AdBanner format="728x90" className="hidden md:flex" />
        <AdBanner format="320x50" className="md:hidden" />
      </div>
    </div>
  );
}

function Select({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
}) {
  return (
    <label className="flex min-w-0 flex-col gap-1">
      <span className="text-[11px] uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full truncate rounded-full border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-cyan-accent"
      >
        {children}
      </select>
    </label>
  );
}
