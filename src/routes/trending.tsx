import { createFileRoute } from "@tanstack/react-router";
import { GridPage } from "@/components/GridPage";
import { listQuery } from "@/lib/tmdb";

const q = () => listQuery("page-trending", "/trending/all/week", { page: "1" });

export const Route = createFileRoute("/trending")({
  head: () => {
    const title = "Trending Movies & Series This Week | MovieFlux";
    const description =
      "See what everyone is watching right now — the most trending movies and TV series of the week, updated daily on MovieFlux.";
    const url = "https://movieflux.lovable.app/trending";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(q()),
  component: () => (
    <GridPage
      title="Trending Now"
      cacheKey="page-trending"
      path="/trending/all/week"
      params={{ page: "1" }}
    />
  ),
  errorComponent: ({ error }) => (
    <div className="p-10 text-muted-foreground">{(error as Error).message}</div>
  ),
});
