import { createFileRoute } from "@tanstack/react-router";
import { GridPage } from "@/components/GridPage";
import { listQuery } from "@/lib/tmdb";

const discoverParams = { sort_by: "popularity.desc", "vote_count.gte": "500" };
const q = () => listQuery("page-most-watched", "/discover/movie", discoverParams);

export const Route = createFileRoute("/most-watched")({
  head: () => ({ meta: [{ title: "Most Watched — MovieFlux" }] }),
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
