import { pageHead } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { GridPage } from "@/components/GridPage";
import { listQuery } from "@/lib/tmdb";

const discoverParams = { sort_by: "popularity.desc", "vote_count.gte": "500" };
const q = () => listQuery("page-most-watched", "/discover/movie", discoverParams);

export const Route = createFileRoute("/most-watched")({
  head: () => pageHead("Popular Movie Picks \u2014 Trailers & Ratings | MovieFlux", "Browse popular movies with at least 500 audience votes. Compare ratings, explore cast and trailers, and find where-to-watch guides.", "/most-watched", true),
  loader: ({ context }) => context.queryClient.ensureQueryData(q()),
  component: () => (
    <GridPage
      title="Most Watched"
      cacheKey="page-most-watched"
      path="/discover/movie"
      params={discoverParams}
    />
  ),
  errorComponent: ({ error }) => (
    <div className="p-10 text-muted-foreground">{(error as Error).message}</div>
  ),
});
