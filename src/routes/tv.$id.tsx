import { createFileRoute } from "@tanstack/react-router";
import { MovieDetail } from "@/components/MovieDetail";
import { detailQuery } from "@/lib/tmdb";

export const Route = createFileRoute("/tv/$id")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(detailQuery("tv", params.id)),
  component: () => {
    const { id } = Route.useParams();
    return <MovieDetail type="tv" id={id} />;
  },
  errorComponent: ({ error }) => (
    <div className="p-10 text-muted-foreground">{error.message}</div>
  ),
  notFoundComponent: () => <div className="p-10">Show not found.</div>,
});
