import { Link } from "@tanstack/react-router";
import { Bookmark, History, X } from "lucide-react";
import { useWatchlist } from "@/lib/watchlist";
import { removeRecent, useRecent } from "@/lib/recent";
import { makeSlug, poster } from "@/lib/tmdb";
import { useI18n } from "@/lib/i18n";

/**
 * Personal rows, rendered client-side only: both hooks start empty on the
 * server and fill in after hydration, so SSR markup always matches.
 */

function PosterLink({
  id,
  type,
  title,
  posterPath,
}: {
  id: number;
  type: "movie" | "tv";
  title: string;
  posterPath: string | null;
}) {
  const src = poster(posterPath, "w300");
  if (!src) return null;
  return (
    <Link
      to={type === "tv" ? "/tv/$id" : "/movie/$id"}
      params={{ id: makeSlug(id, title) }}
      className="shrink-0"
      aria-label={title}
    >
      <img
        src={src}
        alt={`${title} poster`}
        width={128}
        height={192}
        loading="lazy"
        decoding="async"
        className="w-28 rounded-lg border border-border object-cover transition-transform duration-200 hover:scale-105 sm:w-32"
      />
    </Link>
  );
}

export function WatchlistStrip() {
  const { list, toggle } = useWatchlist();
  const { t } = useI18n();
  if (!list.length) return null;

  return (
    <section aria-labelledby="watchlist-strip-heading">
      <div className="mb-3 flex items-center justify-between px-4 sm:px-6">
        <h2
          id="watchlist-strip-heading"
          className="flex items-center gap-2 text-lg font-bold sm:text-xl"
        >
          <Bookmark className="h-5 w-5 text-cyan-accent" />
          {t("My Watchlist")}
        </h2>
        <Link
          to="/watchlist"
          className="text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          {t("View More")} ›
        </Link>
      </div>
      <div className="row-scroll flex gap-3 overflow-x-auto px-4 pb-2 sm:px-6">
        {list.slice(0, 20).map((entry) => (
          <div key={`${entry.media_type}-${entry.id}`} className="relative shrink-0">
            <PosterLink
              id={entry.id}
              type={entry.media_type}
              title={entry.title}
              posterPath={entry.poster_path}
            />
            <button
              type="button"
              aria-label={`Remove ${entry.title} from watchlist`}
              onClick={() => toggle(entry)}
              className="absolute right-1 top-1 z-10 grid h-7 w-7 place-items-center rounded-full bg-background/80 ring-1 ring-border backdrop-blur transition-colors hover:bg-surface"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

export function RecentlyViewed() {
  const list = useRecent();
  const { t } = useI18n();
  if (!list.length) return null;

  return (
    <section aria-labelledby="recent-heading">
      <div className="mb-3 flex items-center gap-2 px-4 sm:px-6">
        <h2 id="recent-heading" className="flex items-center gap-2 text-lg font-bold sm:text-xl">
          <History className="h-5 w-5 text-cyan-accent" />
          {t("Recently Viewed")}
        </h2>
      </div>
      <div className="row-scroll flex gap-3 overflow-x-auto px-4 pb-2 sm:px-6">
        {list.map((entry) => (
          <div key={`${entry.type}-${entry.id}`} className="relative shrink-0">
            <PosterLink
              id={entry.id}
              type={entry.type}
              title={entry.title}
              posterPath={entry.poster_path}
            />
            <button
              type="button"
              aria-label={`Remove ${entry.title} from recently viewed`}
              onClick={() => removeRecent(entry.id, entry.type)}
              className="absolute right-1 top-1 z-10 grid h-7 w-7 place-items-center rounded-full bg-background/80 ring-1 ring-border backdrop-blur transition-colors hover:bg-surface"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

export function PersonalRows() {
  return (
    <>
      <WatchlistStrip />
      <RecentlyViewed />
    </>
  );
}
