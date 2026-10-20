import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getPublishedPost } from "@/lib/blog.functions";
import { AdBanner } from "@/components/AdBanner";
import { pageHead } from "@/lib/seo";


const BASE = "https://movieflux.lovable.app";

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const post = await getPublishedPost({ data: { slug: params.slug } });
    if (!post) throw notFound();
    return post;
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) {
      return pageHead("Article unavailable | MovieFlux", "This MovieFlux article is not available.", `/blog/${params.slug}`, false);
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
        ...(loaderData.cover_image?.startsWith("https://")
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
    <div className="p-10 text-muted-foreground">{(error as Error).message}</div>
  ),
});
/**
 * Older articles were stored with single newlines between blocks, which makes
 * markdown merge paragraphs and skip tables. This restores blank-line
 * separation between blocks while keeping table rows and list items grouped.
 */
type Kind = "table" | "list" | "quote" | "heading" | "image" | "text";

function kindOf(line: string): Kind {
  const l = line.trimStart();
  if (l.startsWith("|")) return "table";
  if (/^([-*+]\s|\d+[.)]\s)/.test(l)) return "list";
  if (l.startsWith(">")) return "quote";
  if (l.startsWith("#")) return "heading";
  if (l.startsWith("![")) return "image";
  return "text";
}

function normalizeMarkdown(md: string): string {
  const out: string[] = [];
  let prev: Kind | null = null;
  for (const raw of md.split("\n")) {
    if (raw.trim() === "") {
      if (out.length && out[out.length - 1] !== "") out.push("");
      prev = null;
      continue;
    }
    const kind = kindOf(raw);
    const grouped = prev !== null && prev === kind && (kind === "table" || kind === "list" || kind === "quote");
    if (prev !== null && !grouped && out[out.length - 1] !== "") out.push("");
    out.push(raw);
    prev = kind;
  }
  return out.join("\n");
}

function BlogPostPage() {
  const post = Route.useLoaderData();
  const content = normalizeMarkdown(post.content);



  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
      <Link to="/blog" className="text-sm text-cyan-accent hover:underline">
        ← All articles
      </Link>

      <header className="mt-4">
        <h1 className="text-2xl font-bold leading-tight text-foreground sm:text-4xl">
          {post.title}
        </h1>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-muted-foreground">
          {post.published_at && (
            <time dateTime={post.published_at}>
              {new Date(post.published_at).toLocaleDateString(undefined, {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </time>
          )}
          {post.tags.slice(0, 3).map((t) => (
            <span key={t} className="rounded-full bg-secondary px-2.5 py-0.5">
              {t}
            </span>
          ))}
        </div>

        {post.excerpt && (
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            {post.excerpt}
          </p>
        )}
      </header>

      {post.cover_image && (
        <figure className="mt-6">
          <img
            src={post.cover_image}
            alt={post.cover_alt ?? post.title}
            title={post.cover_title ?? post.title}
            className="aspect-video w-full rounded-2xl border border-border object-cover"
            loading="eager"
            decoding="async"
          />
        </figure>
      )}

      <div className="mt-8 space-y-5 text-[15px] leading-7 text-muted-foreground sm:text-base sm:leading-8">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            h1: ({ children }) => (
              <h2 className="mt-10 text-xl font-bold text-foreground sm:text-2xl">{children}</h2>
            ),
            h2: ({ children }) => (
              <h2 className="mt-10 text-xl font-bold text-foreground sm:text-2xl">{children}</h2>
            ),
            h3: ({ children }) => (
              <h3 className="mt-8 text-lg font-semibold text-foreground sm:text-xl">{children}</h3>
            ),
            p: ({ children }) => <p className="my-4">{children}</p>,
            a: ({ href, children }) => (
              <a
                href={href}
                className="font-medium text-cyan-accent underline decoration-cyan-accent/40 underline-offset-4 hover:decoration-cyan-accent"
              >
                {children}
              </a>
            ),
            strong: ({ children }) => (
              <strong className="font-semibold text-foreground">{children}</strong>
            ),
            ul: ({ children }) => (
              <ul className="my-4 list-disc space-y-2 pl-5 marker:text-cyan-accent">{children}</ul>
            ),
            ol: ({ children }) => <ol className="my-4 list-decimal space-y-2 pl-5">{children}</ol>,
            blockquote: ({ children }) => (
              <blockquote className="my-5 border-l-2 border-cyan-accent/60 bg-surface/60 px-4 py-2 italic">
                {children}
              </blockquote>
            ),
            hr: () => <hr className="my-8 border-border" />,
            img: ({ src, alt, title }) =>
              typeof src === "string" && src === post.cover_image ? null : (
                <figure className="my-7">
                  <img

                  src={typeof src === "string" ? src : undefined}
                  alt={alt ?? post.title}
                  title={title ?? alt ?? post.title}
                  className="w-full rounded-xl border border-border object-cover"
                  loading="lazy"
                  decoding="async"
                />
                {alt && (
                  <figcaption className="mt-2 text-center text-xs text-muted-foreground">
                    {alt}
                  </figcaption>
                )}
              </figure>
            ),
            table: ({ children }) => (
              <div className="my-6 -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
                <table className="w-full min-w-[320px] border-collapse overflow-hidden rounded-xl border border-border text-left text-sm">
                  {children}
                </table>
              </div>
            ),
            thead: ({ children }) => <thead className="bg-secondary/80">{children}</thead>,
            tbody: ({ children }) => <tbody>{children}</tbody>,
            tr: ({ children }) => <tr className="border-b border-border last:border-0">{children}</tr>,
            th: ({ children }) => (
              <th className="px-3 py-2.5 font-semibold text-foreground sm:px-4">{children}</th>
            ),
            td: ({ children }) => (
              <td className="px-3 py-2.5 align-top sm:px-4">{children}</td>
            ),
            code: ({ children }) => (
              <code className="rounded bg-secondary px-1.5 py-0.5 text-[0.85em] text-foreground">
                {children}
              </code>
            ),
          }}
        >
          {content}
        </ReactMarkdown>
      </div>

      {/* One ad per article, placed after the content so reading is never interrupted. */}
      <div className="mt-10 border-t border-border pt-6">
        <span className="mb-2 block text-center text-[10px] uppercase tracking-widest text-muted-foreground">
          Advertisement
        </span>
        <AdBanner format="300x250" className="sm:hidden" />
        <AdBanner format="728x90" className="hidden sm:flex" />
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

      <div className="mt-10 rounded-2xl border border-border bg-surface/60 p-5">
        <h2 className="text-lg font-semibold text-foreground">Keep browsing MovieFlux</h2>
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          <Link to="/trending" className="rounded-full bg-secondary px-3 py-1.5 hover:bg-accent">
            Trending
          </Link>
          <Link to="/upcoming" className="rounded-full bg-secondary px-3 py-1.5 hover:bg-accent">
            Upcoming
          </Link>
          <Link to="/movies" className="rounded-full bg-secondary px-3 py-1.5 hover:bg-accent">
            Movies
          </Link>
          <Link to="/tv" className="rounded-full bg-secondary px-3 py-1.5 hover:bg-accent">
            TV series
          </Link>
          <Link to="/blog" className="rounded-full bg-secondary px-3 py-1.5 hover:bg-accent">
            More articles
          </Link>
        </div>
      </div>
    </article>
  );
}

