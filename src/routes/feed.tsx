import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Rss, Film, Tv as TvIcon } from "lucide-react";
import {
  trendingQuery,
  listQuery,
  poster,
  itemTitle,
  itemYear,
  itemType,
  type TmdbItem,
} from "@/lib/tmdb";

const popularMovies = () =>
  listQuery("popular-movies", "/movie/popular", { page: "1" });
const popularTv = () => listQuery("popular-tv", "/tv/popular", { page: "1" });

export const Route = createFileRoute("/feed")({
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(trendingQuery()),
      context.queryClient.ensureQueryData(popularMovies()),
      context.queryClient.ensureQueryData(popularTv()),
    ]),
  head: () => ({
    meta: [
      { title: "Content Feed — MovieBox" },
      {
        name: "description",
        content:
          "A continuously updated feed of trending movies, TV series and trailers — discoverable by automation bots and ready for social publishing.",
      },
      { property: "og:title", content: "Content Feed — MovieBox" },
      {
        property: "og:description",
        content: "All trending movies, TV series and trailers in one feed.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://movieboxlite.lovable.app/feed" },
    ],
    links: [
      { rel: "canonical", href: "https://movieboxlite.lovable.app/feed" },
      {
        rel: "alternate",
        type: "application/rss+xml",
        title: "MovieBox RSS Feed",
        href: "https://movieboxlite.lovable.app/feed.xml",
      },
    ],
  }),
  component: Feed,
  errorComponent: ({ error }) => (
    <div className="p-10 text-center text-muted-foreground" role="alert">
      Couldn't load feed: {error.message}
    </div>
  ),
});

function Feed() {
  const trending = useSuspenseQuery(trendingQuery()).data.results as TmdbItem[];
  const movies = useSuspenseQuery(popularMovies()).data.results as TmdbItem[];
  const tv = useSuspenseQuery(popularTv()).data.results as TmdbItem[];

  const seen = new Set<string>();
  const items = [...trending, ...movies, ...tv].filter((i) => {
    if (!i.poster_path && !i.backdrop_path) return false;
    const k = `${itemType(i)}-${i.id}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });

  return (
    <div className="px-4 py-6 sm:px-6">
      <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">Content Feed</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Every trending movie, TV series and trailer in one place — crawlable by
            bots and ready to share on social accounts with rich link previews.
          </p>
        </div>
        <a
          href="/feed.xml"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-fit items-center gap-2 rounded-full gradient-accent px-4 py-2 text-sm font-bold text-background transition-transform hover:scale-105"
        >
          <Rss className="h-4 w-4" />
          RSS / Social Feed
        </a>
      </header>

      <ul className="flex flex-col divide-y divide-border rounded-2xl border border-border bg-surface/40">
        {items.map((i) => {
          const type = itemType(i);
          return (
            <li key={`${type}-${i.id}`}>
              <Link
                to={type === "tv" ? "/tv/$id" : "/movie/$id"}
                params={{ id: String(i.id) }}
                className="flex items-start gap-4 p-3 transition-colors hover:bg-surface sm:p-4"
              >
                <img
                  src={poster(i.poster_path, "w185") ?? ""}
                  alt={itemTitle(i)}
                  loading="lazy"
                  className="h-24 w-16 shrink-0 rounded-lg object-cover ring-1 ring-border"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    {type === "tv" ? (
                      <TvIcon className="h-3.5 w-3.5 text-cyan-accent" />
                    ) : (
                      <Film className="h-3.5 w-3.5 text-cyan-accent" />
                    )}
                    <span className="text-[11px] uppercase tracking-wide text-muted-foreground">
                      {type} {itemYear(i) && `· ${itemYear(i)}`}
                    </span>
                  </div>
                  <h2 className="mt-1 truncate text-base font-bold">
                    {itemTitle(i)}
                  </h2>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                    {i.overview || "No description available."}
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
