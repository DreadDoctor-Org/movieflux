import { useRef } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { MovieCard } from "./MovieCard";
import type { TmdbItem } from "@/lib/tmdb";

export function ContentRow({
  title,
  items,
  moreTo,
}: {
  title: string;
  items: TmdbItem[];
  moreTo?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) =>
    ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8 });

  if (!items?.length) return null;

  return (
    <section className="group/row relative">
      <div className="mb-3 flex items-center justify-between px-4 sm:px-6">
        <h2 className="text-lg font-bold sm:text-xl">{title}</h2>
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
        <button
          aria-label="Scroll left"
          onClick={() => scroll(-1)}
          className="absolute left-2 top-1/2 z-10 hidden -translate-y-1/2 place-items-center rounded-full bg-background/80 p-2 opacity-0 ring-1 ring-border backdrop-blur transition-opacity group-hover/row:opacity-100 md:grid"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <div
          ref={ref}
          className="row-scroll flex gap-3 overflow-x-auto px-4 pb-2 sm:px-6"
        >
          {items.map((item) => (
            <MovieCard key={item.id} item={item} />
          ))}
        </div>

        <button
          aria-label="Scroll right"
          onClick={() => scroll(1)}
          className="absolute right-2 top-1/2 z-10 hidden -translate-y-1/2 place-items-center rounded-full bg-background/80 p-2 opacity-0 ring-1 ring-border backdrop-blur transition-opacity group-hover/row:opacity-100 md:grid"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </section>
  );
}
