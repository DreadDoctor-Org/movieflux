import { useEffect, useRef } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { MovieCard } from "./MovieCard";
import { AdBanner, NativeBannerAd } from "./AdBanner";
import { tmdbRequest } from "@/lib/tmdb.functions";
import { type TmdbItem } from "@/lib/tmdb";

interface Page {
  results: TmdbItem[];
  total_pages?: number;
}

/**
 * Paginated grid that auto-loads the next page when the user nears the bottom.
 * Ads are interleaved between page blocks so they never interrupt a row.
 */
export function InfiniteGrid({
  cacheKey,
  path,
  params,
  maxPages = 30,
}: {
  cacheKey: string;
  path: string;
  params?: Record<string, string>;
  maxPages?: number;
}) {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
    useInfiniteQuery({
      queryKey: ["infinite", cacheKey, params],
      queryFn: ({ pageParam }) =>
        tmdbRequest({
          data: { path, params: { ...params, page: String(pageParam) } },
        }) as Promise<Page>,
      initialPageParam: 1,
      getNextPageParam: (last, all) => {
        const max = Math.min(last.total_pages ?? 1, maxPages);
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

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-cyan-accent" />
      </div>
    );
  }

  return (
    <>
      {pages.map((page, pi) => (
        <div key={pi}>
          <motion.div
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.02 } } }}
            className="grid grid-cols-2 justify-items-center gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
          >
            {(page.results ?? [])
              .filter((i) => i.poster_path)
              .map((item) => (
                <motion.div
                  key={`${pi}-${item.id}`}
                  variants={{
                    hidden: { opacity: 0, y: 12 },
                    show: { opacity: 1, y: 0 },
                  }}
                >
                  <MovieCard item={item} />
                </motion.div>
              ))}
          </motion.div>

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
    </>
  );
}
