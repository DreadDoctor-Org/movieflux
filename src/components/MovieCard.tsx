import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Play, Tv, Film, Star } from "lucide-react";
import {
  type TmdbItem,
  poster,
  itemTitle,
  itemYear,
  itemType,
  itemSlug,
  GENRES,
} from "@/lib/tmdb";

export function MovieCard({
  item,
  grid = false,
}: {
  item: TmdbItem;
  grid?: boolean;
}) {
  const type = itemType(item);
  // w342 is pixel-perfect for the card size and roughly half the bytes of w500.
  const img = poster(item.poster_path, "w342");
  const genre = item.genre_ids?.[0] ? GENRES[item.genre_ids[0]] : undefined;
  const rating = item.vote_average ? item.vote_average.toFixed(1) : null;

  return (
    <Link
      to={type === "tv" ? "/tv/$id" : "/movie/$id"}
      params={{ id: itemSlug(item) }}
      className={
        grid
          ? "group block w-full"
          : "group block w-[150px] shrink-0 sm:w-[170px]"
      }
    >
      <motion.div
        whileHover={{ y: -6 }}
        whileTap={{ scale: 0.97 }}
        className="relative aspect-[2/3] overflow-hidden rounded-xl bg-surface ring-1 ring-border"
      >
        {img ? (
          <img
            src={img}
            alt={itemTitle(item)}
            loading="lazy"
            decoding="async"
            width={342}
            height={513}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
            <Film className="h-8 w-8" />
          </div>
        )}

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

        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-background/40 opacity-0 backdrop-blur-[1px] transition-opacity duration-300 group-hover:opacity-100">
          <span className="grid h-12 w-12 place-items-center rounded-full gradient-accent shadow-lg">
            <Play className="h-5 w-5 fill-background text-background" />
          </span>
        </div>
      </motion.div>

      <div className="mt-2 px-0.5">
        <h3 className="truncate text-sm font-semibold text-foreground">
          {itemTitle(item)}
        </h3>
        <p className="truncate text-xs text-muted-foreground">
          {[itemYear(item), genre].filter(Boolean).join(" · ")}
        </p>
      </div>
    </Link>
  );
}
