import { createFileRoute } from "@tanstack/react-router";
import { GridPage } from "@/components/GridPage";
import { listQuery } from "@/lib/tmdb";

const q = () => listQuery("page-tv", "/tv/popular", { page: "1" });

export const Route = createFileRoute("/tv/")({
  head: () => ({ meta: [{ title: "TV Series — MovieFlux" }] }),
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
