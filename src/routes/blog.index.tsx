import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { listPublishedPosts } from "@/lib/blog.functions";

const postsQuery = () =>
  queryOptions({
    queryKey: ["blog", "published"],
    queryFn: () => listPublishedPosts(),
    staleTime: 1000 * 60 * 5,
  });

export const Route = createFileRoute("/blog/")({
  head: () => {
    const title = "MovieFlux Blog — Movie News, Trending Guides & Release Dates";
    const description =
      "Read MovieFlux articles on trending movies, upcoming releases, viral TV series, trailers, cast guides and where to watch everything online.";
    const url = "https://movieflux.lovable.app/blog";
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
  loader: ({ context }) => context.queryClient.ensureQueryData(postsQuery()),
  component: BlogIndex,
  errorComponent: ({ error }) => (
    <div className="p-10 text-muted-foreground">{(error as Error).message}</div>
  ),
});

function BlogIndex() {
  const { data: posts } = useSuspenseQuery(postsQuery());

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-foreground sm:text-4xl">MovieFlux Blog</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Guides, release dates and deep dives on trending movies, upcoming films and viral
          series — updated automatically as new titles blow up.
        </p>
      </header>

      {posts.length === 0 ? (
        <p className="text-muted-foreground">No articles published yet.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => (
            <article
              key={p.id}
              className="group overflow-hidden rounded-2xl border border-border bg-surface/60"
            >
              <Link to="/blog/$slug" params={{ slug: p.slug }} className="block">
                {p.cover_image && (
                  <img
                    src={p.cover_image}
                    alt={p.cover_alt ?? p.title}
                    title={p.cover_title ?? p.title}
                    loading="lazy"
                    decoding="async"
                    className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                )}
                <div className="p-4">
                  <div className="mb-2 flex flex-wrap gap-1.5">
                    {p.tags.slice(0, 3).map((t) => (
                      <span
                        key={t}
                        className="rounded-full bg-background/60 px-2 py-0.5 text-[11px] text-cyan-accent"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <h2 className="line-clamp-2 text-base font-semibold text-foreground">
                    {p.title}
                  </h2>
                  <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{p.excerpt}</p>
                  {p.published_at && (
                    <time
                      dateTime={p.published_at}
                      className="mt-3 block text-xs text-muted-foreground"
                    >
                      {new Date(p.published_at).toLocaleDateString()}
                    </time>
                  )}
                </div>
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
