import { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Plus,
  Check,
  Star,
  ChevronLeft,
  ChevronRight,
  Flame,
  Users,
  CalendarDays,
  Info,
} from "lucide-react";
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
    <section className="relative h-[64vh] min-h-[440px] w-full overflow-hidden sm:h-[74vh]">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.img
          key={item.id}
          initial={{ x: "100%", opacity: 0.4 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: "-100%", opacity: 0.4 }}
          transition={{ duration: 0.9, ease: [0.4, 0, 0.2, 1] }}
          src={backdrop(item.backdrop_path, "w1280") ?? ""}
          srcSet={`${backdrop(item.backdrop_path, "w780")} 780w, ${backdrop(item.backdrop_path, "w1280")} 1280w`}
          sizes="100vw"
          width={1280}
          height={720}
          alt={itemTitle(item)}
          fetchPriority={index === 0 ? "high" : "auto"}
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-top"
        />
      </AnimatePresence>

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background via-background/65 to-background/10" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-background/95 via-background/40 to-transparent" />

      {slides.length > 1 && (
        <>
          <button
            onClick={prev}
            aria-label="Previous slide"
            className="absolute bottom-4 right-14 z-20 grid h-9 w-9 place-items-center sm:bottom-auto sm:right-auto sm:top-1/2 sm:h-10 sm:w-10 sm:-translate-y-1/2 rounded-full border border-foreground/20 bg-background/40 text-foreground backdrop-blur transition-colors hover:bg-background/70 sm:left-5"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={next}
            aria-label="Next slide"
            className="absolute bottom-4 right-3 z-20 grid h-9 w-9 place-items-center sm:bottom-auto sm:top-1/2 sm:h-10 sm:w-10 sm:-translate-y-1/2 rounded-full border border-foreground/20 bg-background/40 text-foreground backdrop-blur transition-colors hover:bg-background/70 sm:right-5"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}

      <div className="relative z-10 flex h-full max-w-3xl flex-col justify-end gap-3 p-5 sm:p-8 lg:p-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={item.id + "-text"}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col gap-3"
          >
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 rounded-full gradient-accent px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-background">
                <Flame className="h-3.5 w-3.5" />
                {t("Trending Now")} #{index + 1}
              </span>
              <span className="rounded-full border border-foreground/20 bg-background/40 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide backdrop-blur">
                {type === "tv" ? t("TV Series") : t("Movies")}
              </span>
            </div>

            <h1 className="text-[1.75rem] font-extrabold leading-tight drop-shadow-lg sm:text-5xl lg:text-6xl">
              {itemTitle(item)}
            </h1>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
              {item.vote_average ? (
                <span className="flex items-center gap-1 font-semibold">
                  <Star className="h-4 w-4 fill-green-accent text-green-accent" />
                  {item.vote_average.toFixed(1)}
                  <span className="text-xs font-normal text-muted-foreground">
                    /10
                  </span>
                </span>
              ) : null}
              {item.vote_count ? (
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Users className="h-3.5 w-3.5" />
                  {Intl.NumberFormat("en", { notation: "compact" }).format(
                    item.vote_count,
                  )}
                </span>
              ) : null}
              <span className="flex items-center gap-1 rounded-md bg-surface/80 px-2 py-0.5 text-xs font-medium">
                <CalendarDays className="h-3.5 w-3.5" />
                {itemYear(item)}
              </span>
              <span className="rounded-md border border-cyan-accent/40 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-accent">
                HD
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

            {item.vote_average ? (
              <div className="flex max-w-xs items-center gap-2">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-foreground/15">
                  <motion.div
                    key={item.id + "-bar"}
                    initial={{ width: 0 }}
                    animate={{ width: `${(item.vote_average / 10) * 100}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="h-full gradient-accent"
                  />
                </div>
                <span className="text-[11px] font-semibold text-muted-foreground">
                  {Math.round((item.vote_average / 10) * 100)}%
                </span>
              </div>
            ) : null}

            <p className="line-clamp-2 max-w-2xl text-sm sm:line-clamp-3 leading-relaxed text-foreground/80 sm:text-base">
              {item.overview}
            </p>

            <div className="mt-2 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
              <Link
                to="/download"
                className="flex items-center justify-center gap-2 whitespace-nowrap rounded-full gradient-accent px-4 py-3 text-sm font-bold sm:px-6 text-background transition-transform hover:scale-105"
              >
                <Play className="h-4 w-4 fill-background" />
                {t("Watch Online")}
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
                className={`flex min-w-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border px-3 py-3 text-xs font-semibold sm:px-6 sm:text-sm backdrop-blur transition-colors ${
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
              <Link
                to={type === "tv" ? "/tv/$id" : "/movie/$id"}
                params={{ id: itemSlug(item) }}
                className="hidden items-center gap-2 rounded-full px-3 py-3 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground sm:flex"
              >
                <Info className="h-4 w-4" />
                {t("More Info")}
              </Link>
            </div>

            <p className="max-w-xl text-xs leading-relaxed text-muted-foreground">
              {t("Stream movies and TV series online free in HD — download the free MovieFlux app to watch on any device and save titles for offline viewing.")}
            </p>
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

      {/* Up-next thumbnail strip (desktop) */}
      <div className="absolute bottom-6 right-6 z-20 hidden max-w-[45%] flex-col items-end gap-2 lg:flex">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
          {t("Up Next")}
        </span>
        <div className="flex gap-2">
          {slides.map((s, i) => (
            <button
              key={s.id}
              onClick={() => setIndex(i)}
              aria-label={itemTitle(s)}
              title={itemTitle(s)}
              className={`h-14 w-24 overflow-hidden rounded-lg border transition-all ${
                i === index
                  ? "border-cyan-accent opacity-100 ring-2 ring-cyan-accent/40"
                  : "border-border/60 opacity-60 hover:opacity-100"
              }`}
            >
              <img
                src={backdrop(s.backdrop_path, "w300") ?? ""}
                alt={itemTitle(s)}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
