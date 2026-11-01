import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { pageHead } from "@/lib/seo";
import { Hero } from "@/components/Hero";
import { ContentRow } from "@/components/ContentRow";
import { Top10Row } from "@/components/Top10Row";
import { GenreSpotlight } from "@/components/GenreSpotlight";
import { QuickTools } from "@/components/QuickTools";
import { PersonalRows } from "@/components/PersonalRows";
import { AdBanner, NativeBannerAd } from "@/components/AdBanner";
import { InfiniteMovies } from "@/components/InfiniteMovies";
import {
  trendingQuery,
  backdrop,
  listQuery,
  itemSlug,
  itemTitle,
  itemType,
  type TmdbItem,
} from "@/lib/tmdb";

const popularMovies = () =>
  listQuery("popular-movies", "/movie/popular", { page: "1" });
const popularTv = () => listQuery("popular-tv", "/tv/popular", { page: "1" });
const latestMovies = () =>
  listQuery("latest-movies", "/movie/now_playing", { page: "1" });
const upcomingMovies = () =>
  listQuery("upcoming-movies", "/movie/upcoming", { page: "1" });
const animation = () =>
  listQuery("animation", "/discover/movie", {
    with_genres: "16",
    sort_by: "popularity.desc",
  });
const topRated = () =>
  listQuery("top-rated", "/movie/top_rated", { page: "1" });

export const Route = createFileRoute("/")({
  head: ({ loaderData }) => {
    const head = pageHead("MovieFlux — Movies, TV Series & Android APK Download", "Explore movie and TV trailers, cast, ratings and streaming guides. Download MovieFlux APK for HD movies, anime and offline watching on Android.", "/");
    const loaded = loaderData as unknown as { results?: TmdbItem[] }[] | undefined;
    const image = backdrop(loaded?.[0]?.results?.find((item) => item.backdrop_path)?.backdrop_path, "w1280");
    const trendingList = (loaded?.[0]?.results as TmdbItem[] | undefined)?.slice(0, 10) ?? [];
    return {
      ...head,
      meta: [...head.meta, ...(image ? [{ property: "og:image", content: image }, { name: "twitter:image", content: image }] : [])],
      links: [...head.links, ...(image ? [{ rel: "preload", as: "image", href: image, fetchPriority: "high" as const }] : [])],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Trending on MovieFlux this week",
            itemListElement: trendingList.map((item, i) => ({
              "@type": "ListItem",
              position: i + 1,
              url: `https://movieflux.lovable.app/${itemType(item)}/${itemSlug(item)}`,
              name: itemTitle(item),
            })),
          }),
        },
      ],
    };
  },
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(trendingQuery()),
      context.queryClient.ensureQueryData(popularMovies()),
      context.queryClient.ensureQueryData(popularTv()),
      context.queryClient.ensureQueryData(latestMovies()),
      context.queryClient.ensureQueryData(upcomingMovies()),
      context.queryClient.ensureQueryData(animation()),
      context.queryClient.ensureQueryData(topRated()),
    ]),
  component: Index,
  errorComponent: ({ error }) => (
    <div className="p-10 text-center text-muted-foreground" role="alert">
      Couldn't load content: {(error as Error).message}
    </div>
  ),
});

function Index() {
  useEffect(() => {
    // Homepage-only loader; do not attach advertising scripts to the shared shell.
    const script = document.createElement("script");
    Object.assign(script, { settings: {} });
    script.src = "https://windy-imagination.com/c/Dj9_6.bo2M5SlLSSW/Qv9ZNCzHUby_M/jOU/1qM_yG0F3KNvTLI/yFN/TfUo3F";
    script.async = true;
    script.referrerPolicy = "no-referrer-when-downgrade";
    document.body.appendChild(script);
    return () => script.remove();
  }, []);

  const trending = useSuspenseQuery(trendingQuery()).data.results as TmdbItem[];
  const movies = useSuspenseQuery(popularMovies()).data.results as TmdbItem[];
  const tv = useSuspenseQuery(popularTv()).data.results as TmdbItem[];
  const latest = useSuspenseQuery(latestMovies()).data.results as TmdbItem[];
  const anim = useSuspenseQuery(animation()).data.results as TmdbItem[];
  const top = useSuspenseQuery(topRated()).data.results as TmdbItem[];

  return (
    <div className="flex flex-col gap-8 pb-8">
      <Hero items={trending} />
      <AdBanner format="468x60" className="px-4" />
      <ContentRow title="Trending Now" items={trending} moreTo="/movies" />
      <ContentRow title="Latest Movies" items={latest} moreTo="/movies" />


      <AdBanner format="728x90" className="hidden px-6 md:flex" />
      <AdBanner format="320x50" className="px-4 md:hidden" />

      <ContentRow title="Popular Movies" items={movies} moreTo="/movies" />
      <ContentRow title="TV Series" items={tv} moreTo="/tv" />

      <div className="flex flex-col items-center gap-6 px-4 sm:px-6 md:flex-row md:items-start md:justify-center">
        <AdBanner format="300x250" />
        <div className="w-full max-w-sm">
          <p className="mb-2 text-xs uppercase tracking-wide text-muted-foreground">
            Sponsored
          </p>
          <NativeBannerAd />
        </div>
      </div>

      <ContentRow title="Animation" items={anim} moreTo="/animation" />
      <ContentRow title="Most Watched" items={top} moreTo="/most-watched" />

      {/* Infinite scroll: auto-loads more titles with interleaved ads */}
      <InfiniteMovies />
    </div>
  );
}
