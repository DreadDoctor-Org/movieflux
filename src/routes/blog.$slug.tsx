import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getPublishedPost } from "@/lib/blog.functions";
import { AdBanner } from "@/components/AdBanner";


const BASE = "https://movieflux.lovable.app";

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const post = await getPublishedPost({ data: { slug: params.slug } });
    if (!post) throw notFound();
    return post;
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: "Article unavailable | MovieFlux" }, { name: "robots", content: "noindex" }],
      };
    }
    const url = `${BASE}/blog/${loaderData.slug}`;
    const description = loaderData.excerpt ?? loaderData.title;
    return {
      meta: [
        { title: `${loaderData.title} | MovieFlux` },
        { name: "description", content: description },
        { name: "keywords", content: loaderData.keywords.join(", ") },
        { property: "og:title", content: loaderData.title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { property: "og:url", content: url },
        ...(loaderData.cover_image
          ? [
              { property: "og:image", content: loaderData.cover_image },
              { name: "twitter:image", content: loaderData.cover_image },
            ]
          : []),
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: loaderData.title },
        { name: "twitter:description", content: description },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: loaderData.title,
            description,
            image: loaderData.cover_image ?? undefined,
            datePublished: loaderData.published_at ?? loaderData.created_at,
            dateModified: loaderData.updated_at,
            mainEntityOfPage: url,
            publisher: { "@type": "Organization", name: "MovieFlux" },
          }),
        },
      ],
    };
  },
  component: BlogPostPage,
  notFoundComponent: () => (
    <div className="p-10 text-muted-foreground">
      Article not found. <Link to="/blog" className="text-cyan-accent underline">Back to blog</Link>
    </div>
  ),
  errorComponent: ({ error }) => (
    <div className="p-10 text-muted-foreground">{error.message}</div>
  ),
});

function BlogPostPage() {
  const post = Route.useLoaderData();

  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-8">
      <Link to="/blog" className="text-sm text-cyan-accent hover:underline">
        ← All articles
      </Link>

      <h1 className="mt-4 text-3xl font-bold leading-tight text-foreground sm:text-4xl">
        {post.title}
      </h1>

      {post.published_at && (
        <time dateTime={post.published_at} className="mt-2 block text-xs text-muted-foreground">
          {new Date(post.published_at).toLocaleDateString()}
        </time>
      )}

      {post.cover_image && (
        <img
          src={post.cover_image}
          alt={post.cover_alt ?? post.title}
          title={post.cover_title ?? post.title}
          className="mt-6 w-full rounded-2xl object-cover"
          loading="eager"
          decoding="async"
        />
      )}

      <div className="prose prose-invert mt-8 max-w-none prose-headings:text-foreground prose-p:text-muted-foreground prose-a:text-cyan-accent prose-strong:text-foreground prose-td:text-muted-foreground prose-th:text-foreground">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.content}</ReactMarkdown>
      </div>

      {post.tags.length > 0 && (
        <div className="mt-8 flex flex-wrap gap-2">
          {post.tags.map((t) => (
            <span
              key={t}
              className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground"
            >
              {t}
            </span>
          ))}
        </div>
      )}
    </article>
  );
}
