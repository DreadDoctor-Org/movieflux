import { useEffect, useRef, useState, useCallback } from "react";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { MovieCard } from "./MovieCard";
import type { TmdbItem } from "@/lib/tmdb";
import { useI18n } from "@/lib/i18n";

export function ContentRow({
  title,
  items,
  moreTo,
  autoScroll = false,
}: {
  title: string;
  items: TmdbItem[];
  moreTo?: string;
  autoScroll?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { t } = useI18n();
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const pausedRef = useRef(false);

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanPrev(scrollLeft > 4);
    setCanNext(scrollLeft + clientWidth < scrollWidth - 4);
  }, []);

  useEffect(() => {
    update();
    const el = ref.current;
    if (!el) return;
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update, items]);

  // Continuous right-to-left auto-slide
  useEffect(() => {
    if (!autoScroll) return;
    const el = ref.current;
    if (!el) return;
    const id = setInterval(() => {
      if (pausedRef.current) return;
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) {
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        el.scrollBy({ left: 1, behavior: "auto" });
      }
    }, 16);
    return () => clearInterval(id);
  }, [autoScroll, items]);

  const scroll = (dir: 1 | -1) =>
    ref.current?.scrollBy({
      left: dir * ref.current.clientWidth * 0.8,
      behavior: "smooth",
    });

  if (!items?.length) return null;

  return (
    <section
      className="group/row relative"
      onMouseEnter={() => (pausedRef.current = true)}
      onMouseLeave={() => (pausedRef.current = false)}
      onTouchStart={() => (pausedRef.current = true)}
    >
      <div className="mb-3 flex items-center justify-between px-4 sm:px-6">
        <h2 className="text-lg font-bold sm:text-xl">{t(title)}</h2>
        {moreTo && (
          <Link
            to={moreTo}
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            More ›
          </Link>
        )}
      </div>

      <div className="relative">
        <motion.button
          aria-label="Scroll left"
          onClick={() => scroll(-1)}
          disabled={!canPrev}
          initial={false}
          animate={{ opacity: canPrev ? 1 : 0, scale: canPrev ? 1 : 0.85 }}
          whileTap={{ scale: 0.9 }}
          className="absolute left-2 top-1/2 z-10 grid -translate-y-1/2 place-items-center rounded-full bg-background/80 p-2 ring-1 ring-border backdrop-blur transition-colors hover:bg-surface disabled:pointer-events-none md:opacity-0 md:group-hover/row:opacity-100"
        >
          <ChevronLeft className="h-5 w-5" />
        </motion.button>

        <div
          ref={ref}
          className="row-scroll flex gap-3 overflow-x-auto px-4 pb-2 sm:px-6"
        >
          {items.map((item) => (
            <MovieCard key={item.id} item={item} />
          ))}
        </div>

        <motion.button
          aria-label="Scroll right"
          onClick={() => scroll(1)}
          disabled={!canNext}
          initial={false}
          animate={{ opacity: canNext ? 1 : 0, scale: canNext ? 1 : 0.85 }}
          whileTap={{ scale: 0.9 }}
          className="absolute right-2 top-1/2 z-10 grid -translate-y-1/2 place-items-center rounded-full bg-background/80 p-2 ring-1 ring-border backdrop-blur transition-colors hover:bg-surface disabled:pointer-events-none md:opacity-0 md:group-hover/row:opacity-100"
        >
          <ChevronRight className="h-5 w-5" />
        </motion.button>
      </div>
    </section>
  );
}
