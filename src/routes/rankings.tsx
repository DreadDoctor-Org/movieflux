import { pageHead } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Star } from "lucide-react";
import {
  listQuery,
  poster,
  itemTitle,
  itemYear,
  itemSlug,
  type TmdbItem,
} from "@/lib/tmdb";

const q = () => listQuery("rankings", "/movie/top_rated", { page: "1" });

export const Route = createFileRoute("/rankings")({
  head: () => pageHead("Top-Rated Movies \u2014 Audience Ratings & Rankings | MovieFlux", "Explore top-rated movies ranked by audience scores. Compare ratings, release years, cast, trailers and where-to-watch guides on MovieFlux.", "/rankings", true),
  loader: ({ context }) => context.queryClient.ensureQueryData(q()),
  component: Rankings,
  errorComponent: ({ error }) => (
    <div className="p-10 text-muted-foreground">{(error as Error).message}</div>
  ),
});

function Rankings() {
  const { data } = useSuspenseQuery(q());
  const items = (data.results as TmdbItem[]).filter((i) => i.poster_path);

  return (
    <div className="p-4 pb-10 sm:p-6">
      <h1 className="mb-5 text-2xl font-bold sm:text-3xl">Top Rankings</h1>
      <div className="mx-auto flex max-w-3xl flex-col gap-3">
        {items.map((item, i) => (
          <Link
            key={item.id}
            to="/movie/$id"
            params={{ id: itemSlug(item) }}
            className="group flex items-center gap-4 rounded-xl bg-card p-3 ring-1 ring-border transition-colors hover:bg-surface"
          >
            <span className="w-8 shrink-0 text-center text-2xl font-extrabold text-gradient">
              {i + 1}
            </span>
            <img
              src={poster(item.poster_path, "w185") ?? ""}
              alt={itemTitle(item)}
              loading="lazy"
              decoding="async"
              className="h-20 w-14 shrink-0 rounded-lg object-cover"
            />
            <div className="min-w-0 flex-1">
              <h3 className="truncate font-semibold">{itemTitle(item)}</h3>
              <p className="text-sm text-muted-foreground">{itemYear(item)}</p>
            </div>
            <span className="flex shrink-0 items-center gap-1 font-semibold">
              <Star className="h-4 w-4 fill-green-accent text-green-accent" />
              {item.vote_average?.toFixed(1)}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
