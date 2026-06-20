import { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Plus, Check, Star, ChevronLeft, ChevronRight } from "lucide-react";
import {
  type TmdbItem,
  backdrop,
  itemTitle,
  itemYear,
  itemType,
  itemSlug,
  GENRES,
} from "@/lib/tmdb";
import { useWatchlist } from "@/lib/watchlist";
import { useI18n } from "@/lib/i18n";

export function Hero({ items }: { items: TmdbItem[] }) {
  const slides = items.filter((i) => i.backdrop_path).slice(0, 6);
  const [index, setIndex] = useState(0);
  const { has, toggle } = useWatchlist();
  const { t } = useI18n();

  useEffect(() => {
    if (slides.length < 2) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % slides.length), 7000);
    return () => clearInterval(t);
  }, [slides.length]);

  if (!slides.length) return null;
  const item = slides[index];
  const type = itemType(item);
  const inList = has(item.id);
  const prev = () => setIndex((i) => (i - 1 + slides.length) % slides.length);
  const next = () => setIndex((i) => (i + 1) % slides.length);

  return (
    <section className="relative h-[58vh] min-h-[380px] w-full overflow-hidden sm:h-[66vh]">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.img
          key={item.id}
          initial={{ x: "100%", opacity: 0.4 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: "-100%", opacity: 0.4 }}
          transition={{ duration: 0.9, ease: [0.4, 0, 0.2, 1] }}
          src={backdrop(item.backdrop_path, "original") ?? ""}
          alt={itemTitle(item)}
          className="absolute inset-0 h-full w-full object-cover object-top"
        />
      </AnimatePresence>

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background via-background/60 to-background/10" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-background/90 via-background/30 to-transparent" />

      {slides.length > 1 && (
        <>
          <button
            onClick={prev}
            aria-label="Previous slide"
            className="absolute left-3 top-1/2 z-20 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-foreground/20 bg-background/40 text-foreground backdrop-blur transition-colors hover:bg-background/70 sm:left-5"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={next}
            aria-label="Next slide"
            className="absolute right-3 top-1/2 z-20 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-foreground/20 bg-background/40 text-foreground backdrop-blur transition-colors hover:bg-background/70 sm:right-5"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}

      <div className="relative z-10 flex h-full max-w-2xl flex-col justify-end gap-3 p-5 sm:p-8 lg:p-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={item.id + "-text"}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col gap-3"
          >
            <h1 className="text-3xl font-extrabold leading-tight drop-shadow-lg sm:text-5xl">
              {itemTitle(item)}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              {item.vote_average ? (
                <span className="flex items-center gap-1 font-semibold">
                  <Star className="h-4 w-4 fill-green-accent text-green-accent" />
                  {item.vote_average.toFixed(1)}
                </span>
              ) : null}
              <span className="rounded-md bg-surface/80 px-2 py-0.5 text-xs font-medium">
                {itemYear(item)}
              </span>
              {(item.genre_ids ?? []).slice(0, 3).map(
                (g) =>
                  GENRES[g] && (
                    <span
                      key={g}
                      className="rounded-md bg-surface/80 px-2 py-0.5 text-xs"
                    >
                      {GENRES[g]}
                    </span>
                  ),
              )}
            </div>
            <p className="line-clamp-2 max-w-xl text-sm text-foreground/80 sm:line-clamp-3">
              {item.overview}
            </p>
            <div className="mt-2 flex flex-wrap gap-3">
              <Link
                to={type === "tv" ? "/tv/$id" : "/movie/$id"}
                params={{ id: itemSlug(item) }}
                className="flex items-center gap-2 rounded-full gradient-accent px-6 py-3 text-sm font-bold text-background transition-transform hover:scale-105"
              >
                <Play className="h-4 w-4 fill-background" />
                {t("Watch Now")}
              </Link>
              <button
                onClick={() =>
                  toggle({
                    id: item.id,
                    media_type: type,
                    title: itemTitle(item),
                    poster_path: item.poster_path ?? null,
                    backdrop_path: item.backdrop_path ?? null,
                    vote_average: item.vote_average,
                  })
                }
                className={`flex items-center gap-2 rounded-full border px-6 py-3 text-sm font-semibold backdrop-blur transition-colors ${
                  inList
                    ? "border-green-accent/60 bg-green-accent/15 text-green-accent"
                    : "border-border bg-surface/70 hover:bg-surface"
                }`}
              >
                {inList ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                {inList ? t("In Watchlist") : t("Add to Watchlist")}
              </button>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="mt-4 flex gap-1.5">
          {slides.map((_, i) => (
            <button
              key={i}
              aria-label={`Slide ${i + 1}`}
              onClick={() => setIndex(i)}
              className={`h-1.5 rounded-full transition-all ${
                i === index ? "w-6 gradient-accent" : "w-1.5 bg-foreground/40"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
