import { createFileRoute } from "@tanstack/react-router";
import { GridPage } from "@/components/GridPage";
import { listQuery } from "@/lib/tmdb";

const params = { with_genres: "16", sort_by: "popularity.desc" };
const q = () => listQuery("page-animation", "/discover/movie", params);

export const Route = createFileRoute("/animation")({
  head: () => ({ meta: [{ title: "Animation — MovieFlux" }] }),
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
