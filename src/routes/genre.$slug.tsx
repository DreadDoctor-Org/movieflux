import { createFileRoute, notFound } from "@tanstack/react-router";
import { InfiniteGrid } from "@/components/InfiniteGrid";
import { CategoriesBar } from "@/components/CategoriesBar";
import { findGenre } from "@/lib/genres";

export const Route = createFileRoute("/genre/$slug")({
  head: ({ params }) => {
    const g = findGenre(params.slug);
    const name = g?.name ?? "Movies";
    const title = `${name} Movies — Watch Online Free | MovieFlux`;
    const description = `Browse the best ${name.toLowerCase()} movies, sorted by popularity, with trailers, ratings and details on MovieFlux.`;
    const url = `https://movieflux.lovable.app/genre/${params.slug}`;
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
  loader: ({ params }) => {
    const genre = findGenre(params.slug);
    if (!genre) throw notFound();
    return { genre };
  },
  component: GenrePage,
  notFoundComponent: () => (
    <div className="p-10 text-center text-muted-foreground">
      That category doesn't exist.
    </div>
  ),
  errorComponent: ({ error }) => (
    <div className="p-10 text-muted-foreground" role="alert">
      {(error as Error).message}
    </div>
  ),
});

function GenrePage() {
  const { slug } = Route.useParams();
  const genre = findGenre(slug)!;

  return (
    <div className="p-4 pb-10 sm:p-6">
      <h1 className="mb-4 text-2xl font-bold sm:text-3xl">
        {genre.name} Movies
      </h1>
      <CategoriesBar active={genre.slug} />
      <InfiniteGrid
        cacheKey={`genre-${genre.slug}`}
        path="/discover/movie"
        params={{
          with_genres: genre.id,
          sort_by: "popularity.desc",
          include_adult: "false",
        }}
      />
    </div>
  );
}
