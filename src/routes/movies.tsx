import { pageHead } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { GridPage } from "@/components/GridPage";
import { listQuery } from "@/lib/tmdb";

const q = () => listQuery("page-movies", "/movie/popular", { page: "1" });

export const Route = createFileRoute("/movies")({
  head: () => pageHead("Popular Movies \u2014 Where to Watch, Trailers & Ratings | MovieFlux", "Explore popular movies, cast, release dates and audience ratings. Read where-to-watch guides and get MovieFlux for Android.", "/movies", true),
  loader: ({ context }) => context.queryClient.ensureQueryData(q()),
  component: () => (
    <GridPage
      title="Movies"
      cacheKey="page-movies"
      path="/movie/popular"
      params={{ page: "1" }}
    />
  ),
  errorComponent: ({ error }) => (
    <div className="p-10 text-muted-foreground">{(error as Error).message}</div>
  ),
});
