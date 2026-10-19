import { pageHead } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { GridPage } from "@/components/GridPage";
import { listQuery } from "@/lib/tmdb";

const params = { with_genres: "16", sort_by: "popularity.desc" };
const q = () => listQuery("page-animation", "/discover/movie", params);

export const Route = createFileRoute("/animation")({
  head: () => pageHead("Animation Movies \u2014 Trailers, Cast & Ratings | MovieFlux", "Discover animated movies with story summaries, cast, ratings and trailers. Browse family animation and find the MovieFlux Android app.", "/animation", true),
  loader: ({ context }) => context.queryClient.ensureQueryData(q()),
  component: () => (
    <GridPage
      title="Animation"
      cacheKey="page-animation"
      path="/discover/movie"
      params={params}
    />
  ),
  errorComponent: ({ error }) => (
    <div className="p-10 text-muted-foreground">{(error as Error).message}</div>
  ),
});
