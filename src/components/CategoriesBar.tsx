import { Link } from "@tanstack/react-router";
import { GENRE_CATEGORIES } from "@/lib/genres";

/** Horizontal, scrollable list of genre chips shown on category pages. */
export function CategoriesBar({ active }: { active?: string }) {
  return (
    <div className="mb-6 -mx-1 flex gap-2 overflow-x-auto px-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {GENRE_CATEGORIES.map((g) => (
        <Link
          key={g.slug}
          to="/genre/$slug"
          params={{ slug: g.slug }}
          className={`shrink-0 rounded-full border px-4 py-1.5 text-sm transition-colors ${
            active === g.slug
              ? "border-cyan-accent bg-surface font-semibold text-foreground"
              : "border-border bg-surface/60 text-muted-foreground hover:text-foreground"
          }`}
        >
          {g.name}
        </Link>
      ))}
    </div>
  );
}
