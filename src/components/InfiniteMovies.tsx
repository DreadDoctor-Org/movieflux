import { useEffect, useRef } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { MovieCard } from "./MovieCard";
import { AdBanner, NativeBannerAd } from "./AdBanner";
import { tmdbRequest } from "@/lib/tmdb.functions";
import { type TmdbItem } from "@/lib/tmdb";
import { useI18n } from "@/lib/i18n";

interface Page {
  results: TmdbItem[];
  total_pages?: number;
}

/**
 * Infinite-scrolling grid of movies. New pages auto-load as the user nears
 * the bottom, and monetization banners are interleaved between page blocks.
 */
export function InfiniteMovies() {
  const { t } = useI18n();
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: ["infinite-discover"],
      queryFn: ({ pageParam }) =>
        tmdbRequest({
          data: {
            path: "/discover/movie",
            params: {
              sort_by: "popularity.desc",
              include_adult: "false",
              page: String(pageParam),
            },
          },
        }) as Promise<Page>,
      initialPageParam: 1,
      getNextPageParam: (last, all) => {
        const max = Math.min(last.total_pages ?? 1, 30);
        return all.length < max ? all.length + 1 : undefined;
      },
      staleTime: 1000 * 60 * 10,
    });

  const sentinel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { rootMargin: "800px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const pages = data?.pages ?? [];

  return (
    <section className="px-4 sm:px-6">
      <h2 className="mb-4 text-lg font-bold sm:text-xl">{t("Browse More")}</h2>

      {pages.map((page, pi) => (
        <div key={pi}>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
            {page.results
              .filter((i) => i.poster_path)
              .map((item) => (
                <MovieCard key={`${pi}-${item.id}`} item={item} grid />
              ))}
          </div>

          {/* Interleaved ads for maximum monetization between page blocks */}
          {pi % 2 === 0 ? (
            <>
              <AdBanner format="728x90" className="my-8 hidden md:flex" />
              <AdBanner format="320x50" className="my-8 md:hidden" />
            </>
          ) : (
            <div className="my-8 flex flex-col items-center gap-6 md:flex-row md:justify-center">
              <AdBanner format="300x250" />
              <div className="w-full max-w-sm">
                <NativeBannerAd />
              </div>
            </div>
          )}
        </div>
      ))}

      <div ref={sentinel} className="h-8" />
      {isFetchingNextPage && (
        <div className="flex justify-center py-6 text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      )}
    </section>
  );
}
