import { pageHead } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { GridPage } from "@/components/GridPage";
import { listQuery } from "@/lib/tmdb";

const q = () => listQuery("page-tv", "/tv/popular", { page: "1" });

export const Route = createFileRoute("/tv/")({
  head: () => pageHead("TV Series \u2014 Where to Stream, Seasons & Ratings | MovieFlux", "Discover popular TV series with seasons, episodes, trailers, cast and ratings. Explore streaming guides and the MovieFlux Android download.", "/tv", true),
  loader: ({ context }) => context.queryClient.ensureQueryData(q()),
  component: () => (
    <GridPage
      title="TV Series"
      cacheKey="page-tv"
      path="/tv/popular"
      params={{ page: "1" }}
    />
  ),
  errorComponent: ({ error }) => (
    <div className="p-10 text-muted-foreground">{(error as Error).message}</div>
  ),
});
