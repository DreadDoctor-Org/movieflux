import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { MovieCard } from "@/components/MovieCard";
import { AdBanner } from "@/components/AdBanner";
import {
  personIdQuery,
  personQuery,
  profile,
  type TmdbItem,
} from "@/lib/tmdb";

export const Route = createFileRoute("/person/$slug")({
  head: ({ params }) => {
    const name = params.slug
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
    const title = `${name} — Movies, TV Shows & Biography | MovieFlux`;
    const description = `Explore ${name}'s filmography on MovieFlux: movies, TV series, credits, biography and trailers.`;
    const url = `https://movieflux.lovable.app/person/${params.slug}`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "profile" },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: PersonPage,
  errorComponent: ({ error }) => (
    <div className="p-10 text-center text-muted-foreground" role="alert">
      Couldn't load this profile: {(error as Error).message}
    </div>
  ),
});

function PersonPage() {
  const { slug } = Route.useParams();
  const { data: resolved } = useSuspenseQuery(personIdQuery(slug));
  const { data, isLoading } = useQuery({
    ...personQuery(resolved.id),
    enabled: !!resolved.id,
  });

  if (isLoading || !data) {
    return (
      <div className="p-10 text-center text-muted-foreground">Loading…</div>
    );
  }

  const img = profile(data.profile_path, "h632");
  const credits = ((data.combined_credits?.cast ?? []) as TmdbItem[])
    .concat((data.combined_credits?.crew ?? []) as TmdbItem[])
    .filter((c) => c.poster_path);
  const seen = new Set<number>();
  const unique = credits
    .filter((c) => (seen.has(c.id) ? false : (seen.add(c.id), true)))
    .sort((a, b) => (b.vote_count ?? 0) - (a.vote_count ?? 0))
    .slice(0, 60);

  return (
    <div className="p-4 pb-12 sm:p-6">
      <div className="flex flex-col gap-6 sm:flex-row">
        {img ? (
          <img
            src={img}
            alt={data.name}
            className="mx-auto h-56 w-40 shrink-0 rounded-xl object-cover ring-1 ring-border sm:mx-0 sm:h-72 sm:w-52"
          />
        ) : null}
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold sm:text-3xl">{data.name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {[
              data.known_for_department,
              data.birthday ? `Born ${data.birthday}` : null,
              data.place_of_birth,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {data.biography ? (
            <p className="mt-4 max-w-3xl whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
              {String(data.biography).slice(0, 1200)}
            </p>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">
              No biography available yet.
            </p>
          )}
          <AdBanner format="468x60" className="mt-5" />
        </div>
      </div>

      <h2 className="mb-4 mt-8 text-lg font-bold sm:text-xl">
        Known for ({unique.length})
      </h2>
      <div className="grid grid-cols-2 justify-items-center gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {unique.map((item) => (
          <MovieCard key={item.id} item={item} grid />
        ))}
      </div>

      <AdBanner format="728x90" className="mt-8 hidden md:flex" />
      <AdBanner format="320x50" className="mt-8 md:hidden" />

      <p className="mt-8 text-sm">
        <Link to="/movies" className="text-cyan-accent hover:underline">
          Browse more movies
        </Link>
      </p>
    </div>
  );
}
