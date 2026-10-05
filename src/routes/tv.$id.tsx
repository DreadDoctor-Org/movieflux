import { createFileRoute } from "@tanstack/react-router";
import { MovieDetail } from "@/components/MovieDetail";
import { detailQuery, backdrop, poster } from "@/lib/tmdb";
import { resolveSlug } from "@/lib/slug.functions";

export const Route = createFileRoute("/tv/$id")({
  loader: async ({ context, params }) => {
    const { id } = await resolveSlug({
      data: { mediaType: "tv", slug: params.id },
    });
    return context.queryClient.ensureQueryData(detailQuery("tv", id));
  },
  head: ({ loaderData, params }) => {
    const d = loaderData as Record<string, unknown> | undefined;
    const title = (d?.name as string) || "TV Series";
    const overview =
      (d?.overview as string)?.slice(0, 200) ||
      "Watch trending TV series and trailers on MovieFlux.";
    const img =
      backdrop((d?.backdrop_path as string) ?? null, "w1280") ??
      poster((d?.poster_path as string) ?? null, "w780") ??
      "";
    const url = `https://movieflux.lovable.app/tv/${params.id}`;
    const videos =
      (d?.videos as { results?: { site: string; type: string; key: string }[] })
        ?.results ?? [];
    const vid =
      videos.find((v) => v.site === "YouTube" && v.type === "Trailer") ??
      videos.find((v) => v.site === "YouTube");
    const embed = vid ? `https://www.youtube.com/embed/${vid.key}` : "";
    const yr = ((d?.first_air_date as string) || "").slice(0, 4);
    const seoTitle = `Where to Watch ${title}${yr ? ` (${yr})` : ""} Online — Trailer, Cast & Streaming | MovieFlux`;
    const seoDesc = `Where to watch ${title}${yr ? ` (${yr})` : ""} online: best place to stream the full tv series, official trailer, cast, ratings, release date and streaming platforms. ${overview}`.slice(0, 300);
    return {
      meta: [
        { title: seoTitle },
        { name: "description", content: seoDesc },
        { name: "keywords", content: `where to watch ${title}, where to stream ${title}, ${title} streaming free, watch ${title} online, ${title} full tv series, best place to watch ${title}, ${title} trailer, ${title} cast, ${title} streaming, ${title} download, MovieFlux` },
        { property: "og:title", content: seoTitle },
        { property: "og:description", content: seoDesc },
        { property: "og:type", content: "video.tv_show" },
        { property: "og:url", content: url },
        ...(img ? [{ property: "og:image", content: img }] : []),
        {
          name: "twitter:card",
          content: embed ? "player" : "summary_large_image",
        },
        { name: "twitter:title", content: seoTitle },
        { name: "twitter:description", content: seoDesc },
        ...(img ? [{ name: "twitter:image", content: img }] : []),
        ...(embed
          ? [
              { property: "og:video", content: embed },
              { property: "og:video:url", content: embed },
              { property: "og:video:secure_url", content: embed },
              { property: "og:video:type", content: "text/html" },
              { property: "og:video:width", content: "1280" },
              { property: "og:video:height", content: "720" },
              { name: "twitter:player", content: embed },
              { name: "twitter:player:width", content: "1280" },
              { name: "twitter:player:height", content: "720" },
            ]
          : []),
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "TVSeries",
            name: title,
            description: overview,
            url,
            ...(img ? { image: img } : {}),
            ...(d?.first_air_date ? { datePublished: d.first_air_date } : {}),
            ...(d?.number_of_seasons
              ? { numberOfSeasons: d.number_of_seasons as number }
              : {}),
            ...(d?.number_of_episodes
              ? { numberOfEpisodes: d.number_of_episodes as number }
              : {}),
            genre: ((d?.genres as { name: string }[]) ?? []).map((g) => g.name),
            ...(embed ? { trailer: { "@type": "VideoObject", name: `${title} trailer`, embedUrl: embed } } : {}),
            ...(d?.vote_average
              ? {
                  aggregateRating: {
                    "@type": "AggregateRating",
                    ratingValue: d.vote_average as number,
                    bestRating: 10,
                    ratingCount: (d?.vote_count as number) || 1,
                  },
                }
              : {}),
            actor: (
              ((d?.credits as { cast?: { name: string }[] })?.cast ?? []).slice(0, 8)
            ).map((c) => ({ "@type": "Person", name: c.name })),
          }),
        },
      ],
    };
  },
  component: () => {
    const data = Route.useLoaderData() as { id: number };
    return <MovieDetail type="tv" id={String(data.id)} />;
  },
  errorComponent: ({ error }) => (
    <div className="p-10 text-muted-foreground">{(error as Error).message}</div>
  ),
  notFoundComponent: () => <div className="p-10">Show not found.</div>,
});
