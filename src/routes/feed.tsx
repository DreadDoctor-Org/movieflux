import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { Rss, Film, Tv as TvIcon, Play, X } from "lucide-react";
import { getFeed, type FeedItem } from "@/lib/feed.functions";
import { makeSlug } from "@/lib/tmdb";
import { AdBanner, NativeBannerAd } from "@/components/AdBanner";
import { PrerollTrailer } from "@/components/PrerollTrailer";

export const Route = createFileRoute("/feed")({
  loader: () => getFeed(),
  head: () => ({
    meta: [
      { title: "Content Feed — MovieFlux" },
      {
        name: "description",
        content:
          "A continuously updated feed of trending movies, TV series and trailers — discoverable by automation bots and ready for social publishing.",
      },
      { property: "og:title", content: "Content Feed — MovieFlux" },
      {
        property: "og:description",
        content: "All trending movies, TV series and trailers in one feed.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://movieflux.lovable.app/feed" },
    ],
    links: [
      { rel: "canonical", href: "https://movieflux.lovable.app/feed" },
      {
        rel: "alternate",
        type: "application/rss+xml",
        title: "MovieFlux RSS Feed",
        href: "https://movieflux.lovable.app/feed.xml",
      },
    ],
  }),
  component: Feed,
  errorComponent: ({ error }) => (
    <div className="p-10 text-center text-muted-foreground" role="alert">
      Couldn't load feed: {error.message}
    </div>
  ),
});

function Feed() {
  const items = Route.useLoaderData() as FeedItem[];
  const [embed, setEmbed] = useState<{ url: string; title: string } | null>(
    null,
  );



  return (
    <div className="px-4 py-6 sm:px-6">
      <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">Content Feed</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Every trending movie, TV series and trailer in one place — crawlable by
            bots and ready to share on social accounts with rich link previews.
          </p>
        </div>
        <a
          href="/feed.xml"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-fit items-center gap-2 rounded-full gradient-accent px-4 py-2 text-sm font-bold text-background transition-transform hover:scale-105"
        >
          <Rss className="h-4 w-4" />
          RSS / Social Feed
        </a>
      </header>

      <AdBanner format="728x90" className="mb-6 hidden md:flex" />
      <AdBanner format="320x50" className="mb-6 md:hidden" />

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <ul className="flex flex-col divide-y divide-border rounded-2xl border border-border bg-surface/40">
          {items.map((i) => (
            <li key={`${i.type}-${i.id}`}>
              <div className="flex items-start gap-4 p-3 sm:p-4">
                <Link
                  to={i.type === "tv" ? "/tv/$id" : "/movie/$id"}
                  params={{ id: makeSlug(i.id, i.title) }}
                  className="shrink-0"
                >
                  <img
                    src={i.poster}
                    alt={i.title}
                    loading="lazy"
                    className="h-24 w-16 rounded-lg object-cover ring-1 ring-border"
                  />
                </Link>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    {i.type === "tv" ? (
                      <TvIcon className="h-3.5 w-3.5 text-cyan-accent" />
                    ) : (
                      <Film className="h-3.5 w-3.5 text-cyan-accent" />
                    )}
                    <span className="text-[11px] uppercase tracking-wide text-muted-foreground">
                      {i.type} {i.year && `· ${i.year}`}
                    </span>
                  </div>
                  <Link
                    to={i.type === "tv" ? "/tv/$id" : "/movie/$id"}
                    params={{ id: makeSlug(i.id, i.title) }}
                  >
                    <h2 className="mt-1 truncate text-base font-bold hover:underline">
                      {i.title}
                    </h2>
                  </Link>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                    {i.overview || "No description available."}
                  </p>
                  {i.trailerEmbed && (
                    <button
                      type="button"
                      onClick={() =>
                        setEmbed({ url: i.trailerEmbed!, title: i.title })
                      }
                      className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-xs font-semibold text-foreground ring-1 ring-border transition-colors hover:bg-accent"
                    >
                      <Play className="h-3 w-3 fill-current" />
                      Watch Trailer
                    </button>
                  )}

                </div>
              </div>
            </li>
          ))}
        </ul>

        {/* Sidebar ads — visible on desktop, maximises inventory */}
        <aside className="hidden flex-col gap-6 lg:flex">
          <div className="sticky top-20 flex flex-col gap-6">
            <AdBanner format="300x250" />
            <div>
              <p className="mb-2 text-xs uppercase tracking-wide text-muted-foreground">
                Sponsored
              </p>
              <NativeBannerAd />
            </div>
            <AdBanner format="300x250" />
          </div>
        </aside>
      </div>

      {/* Mobile/tablet 300x250 below the list */}
      <div className="mt-6 lg:hidden">
        <AdBanner format="300x250" />
      </div>

      {/* Inline embedded trailer player (never leaves the site) */}
      <AnimatePresence>
        {embed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setEmbed(null)}
            className="fixed inset-0 z-[60] grid place-items-center bg-background/80 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative aspect-video w-full max-w-3xl overflow-hidden rounded-xl ring-1 ring-border"
            >
              <button
                onClick={() => setEmbed(null)}
                aria-label="Close trailer"
                className="absolute right-2 top-2 z-10 grid h-8 w-8 place-items-center rounded-full bg-background/80 ring-1 ring-border transition-colors hover:bg-surface"
              >
                <X className="h-4 w-4" />
              </button>
              <iframe
                className="h-full w-full"
                src={`${embed.url}?autoplay=1`}
                title={`${embed.title} trailer`}
                allow="autoplay; encrypted-media; fullscreen"
                allowFullScreen
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>

  );
}
