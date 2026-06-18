import { createFileRoute } from "@tanstack/react-router";
import { MovieDetail } from "@/components/MovieDetail";
import { detailQuery, backdrop, poster } from "@/lib/tmdb";

export const Route = createFileRoute("/movie/$id")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(detailQuery("movie", params.id)),
  head: ({ loaderData, params }) => {
    const d = loaderData as Record<string, unknown> | undefined;
    const title = (d?.title as string) || "Movie";
    const overview =
      (d?.overview as string)?.slice(0, 200) ||
      "Watch trending movies and trailers on MovieBox.";
    const img =
      backdrop((d?.backdrop_path as string) ?? null, "w1280") ??
      poster((d?.poster_path as string) ?? null, "w780") ??
      "";
    const url = `https://movieboxlite.lovable.app/movie/${params.id}`;
    return {
      meta: [
        { title: `${title} — MovieBox` },
        { name: "description", content: overview },
        { property: "og:title", content: `${title} — MovieBox` },
        { property: "og:description", content: overview },
        { property: "og:type", content: "video.movie" },
        { property: "og:url", content: url },
        ...(img ? [{ property: "og:image", content: img }] : []),
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: `${title} — MovieBox` },
        { name: "twitter:description", content: overview },
        ...(img ? [{ name: "twitter:image", content: img }] : []),
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: () => {
    const { id } = Route.useParams();
    return <MovieDetail type="movie" id={id} />;
  },
  errorComponent: ({ error }) => (
    <div className="p-10 text-muted-foreground">{error.message}</div>
  ),
  notFoundComponent: () => <div className="p-10">Movie not found.</div>,
});
