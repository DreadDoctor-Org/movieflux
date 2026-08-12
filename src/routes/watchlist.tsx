import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { Bookmark, Play, Trash2, Star, Tv, Film } from "lucide-react";
import { useWatchlist, type WatchlistEntry } from "@/lib/watchlist";
import { poster, makeSlug } from "@/lib/tmdb";
import { AdBanner, NativeBannerAd } from "@/components/AdBanner";

export const Route = createFileRoute("/watchlist")({
  head: () => ({
    meta: [
      { title: "My Watchlist — MovieFlux" },
      {
        name: "description",
        content:
          "Your saved movies and TV series on MovieFlux. Manage your watchlist and pick up where you left off.",
      },
      { property: "og:title", content: "My Watchlist — MovieFlux" },
      {
        property: "og:description",
        content: "Your saved movies and TV series on MovieFlux.",
      },
    ],
  }),
  component: WatchlistPage,
});

function WatchlistPage() {
  const { list, toggle } = useWatchlist();

  return (
    <div className="px-4 py-6 sm:px-6">
      <div className="mb-6 flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl gradient-accent text-background">
          <Bookmark className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">My Watchlist</h1>
          <p className="text-sm text-muted-foreground">
            {list.length} {list.length === 1 ? "title" : "titles"} saved
          </p>
        </div>
      </div>

      {/* Top leaderboard ad */}
      <AdBanner format="728x90" className="mb-6 hidden md:flex" />
      <AdBanner format="320x50" className="mb-6 flex md:hidden" />

      {list.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-20 text-center">
          <Bookmark className="h-12 w-12 text-muted-foreground" />
          <h2 className="mt-4 text-lg font-semibold">Your watchlist is empty</h2>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Browse movies and TV series and tap “Add to Watchlist” to save them here.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-full gradient-accent px-5 py-2.5 text-sm font-semibold text-background transition-opacity hover:opacity-90"
          >
            <Play className="h-4 w-4" />
            Browse titles
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          <AnimatePresence mode="popLayout">
            {list.map((entry) => (
              <WatchlistCard key={entry.id} entry={entry} onRemove={() => toggle(entry)} />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Native banner near the bottom */}
      <div className="mt-10">
        <p className="mb-2 text-xs uppercase tracking-wide text-muted-foreground">
          Sponsored
        </p>
        <NativeBannerAd />
      </div>
    </div>
  );
}

function WatchlistCard({
  entry,
  onRemove,
}: {
  entry: WatchlistEntry;
  onRemove: () => void;
}) {
  const type = entry.media_type;
  const img = poster(entry.poster_path, "w342");
  const rating = entry.vote_average ? entry.vote_average.toFixed(1) : null;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="group block"
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-surface ring-1 ring-border">
        <Link
          to={type === "tv" ? "/tv/$id" : "/movie/$id"}
          params={{ id: makeSlug(entry.id, entry.title) }}
          className="block h-full w-full"
        >
          {img ? (
            <img
              src={img}
              alt={entry.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground">
              <Film className="h-8 w-8" />
            </div>
          )}
        </Link>

        <span className="absolute left-2 top-2 grid h-6 w-6 place-items-center rounded-md bg-background/70 backdrop-blur-sm">
          {type === "tv" ? (
            <Tv className="h-3.5 w-3.5 text-cyan-accent" />
          ) : (
            <Film className="h-3.5 w-3.5 text-cyan-accent" />
          )}
        </span>

        {rating && (
          <span className="absolute right-2 top-2 flex items-center gap-1 rounded-md bg-background/70 px-1.5 py-0.5 text-[11px] font-semibold backdrop-blur-sm">
            <Star className="h-3 w-3 fill-green-accent text-green-accent" />
            {rating}
          </span>
        )}

        <button
          onClick={onRemove}
          aria-label={`Remove ${entry.title} from watchlist`}
          className="absolute bottom-2 right-2 grid h-9 w-9 place-items-center rounded-full bg-background/80 text-red-400 ring-1 ring-border backdrop-blur transition-all hover:bg-red-500 hover:text-white"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      <h3 className="mt-2 truncate px-0.5 text-sm font-semibold">{entry.title}</h3>
    </motion.div>
  );
}
