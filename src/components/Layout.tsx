import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  X,
  Search,
  Globe,
  ChevronDown,
  Download,
  Home,
  Tv,
  Film,
  Sparkles,
  Flame,
  Trophy,
} from "lucide-react";
import { NAV_LINKS, LANGUAGES } from "@/lib/nav";

const ICONS: Record<string, typeof Home> = {
  Home,
  "TV Series": Tv,
  Movies: Film,
  Animation: Sparkles,
  "Most Watched": Flame,
  Rankings: Trophy,
};

function NavItems({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="flex flex-col gap-1">
      {NAV_LINKS.map((link) => {
        const Icon = ICONS[link.label] ?? Home;
        return (
          <Link
            key={link.to}
            to={link.to}
            onClick={onNavigate}
            activeOptions={{ exact: link.to === "/" }}
            activeProps={{
              className:
                "bg-surface text-foreground [&_svg]:text-cyan-accent font-semibold",
            }}
            inactiveProps={{ className: "text-muted-foreground" }}
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-surface hover:text-foreground"
          >
            <Icon className="h-5 w-5 shrink-0" />
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [lang, setLang] = useState("English");
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      navigate({ to: "/search", search: { q: query.trim() } });
      setSearchOpen(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 flex h-16 items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur-md sm:px-6">
        <button
          className="grid place-items-center rounded-lg p-1.5 hover:bg-surface lg:hidden"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
        >
          <Menu className="h-6 w-6" />
        </button>

        <Link to="/" className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg gradient-accent">
            <Film className="h-5 w-5 text-background" />
          </span>
          <span className="text-lg font-bold tracking-tight">
            Movie<span className="text-gradient">box</span>
          </span>
        </Link>

        <form
          onSubmit={submitSearch}
          className="relative ml-2 hidden flex-1 items-center md:flex"
        >
          <Search className="absolute left-4 h-4 w-4 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search movies / TV shows"
            className="w-full rounded-full border border-border bg-surface py-2.5 pl-11 pr-4 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-cyan-accent"
          />
        </form>

        <button
          className="ml-auto grid place-items-center rounded-lg p-2 hover:bg-surface md:hidden"
          onClick={() => setSearchOpen((v) => !v)}
          aria-label="Search"
        >
          <Search className="h-5 w-5" />
        </button>

        {/* Language */}
        <div className="relative hidden sm:block">
          <button
            onClick={() => setLangOpen((v) => !v)}
            className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm text-muted-foreground hover:bg-surface hover:text-foreground"
          >
            <Globe className="h-4 w-4" />
            <span className="hidden lg:inline">{lang}</span>
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
          <AnimatePresence>
            {langOpen && (
              <motion.ul
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="absolute right-0 mt-2 w-40 overflow-hidden rounded-xl border border-border bg-card py-1 shadow-xl"
              >
                {LANGUAGES.map((l) => (
                  <li key={l}>
                    <button
                      onClick={() => {
                        setLang(l);
                        setLangOpen(false);
                      }}
                      className="w-full px-4 py-2 text-left text-sm hover:bg-surface"
                    >
                      {l}
                    </button>
                  </li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
        </div>

        <Link
          to="/download"
          className="flex items-center gap-2 rounded-full gradient-accent px-3 py-2 text-sm font-semibold text-background transition-opacity hover:opacity-90 sm:px-4"
        >
          <Download className="h-4 w-4" />
          <span className="hidden sm:inline">Download App</span>
        </Link>
      </header>

      {/* Mobile search bar */}
      <AnimatePresence>
        {searchOpen && (
          <motion.form
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            onSubmit={submitSearch}
            className="overflow-hidden border-b border-border bg-background px-4 md:hidden"
          >
            <div className="relative flex items-center py-3">
              <Search className="absolute left-4 h-4 w-4 text-muted-foreground" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search movies / TV shows"
                className="w-full rounded-full border border-border bg-surface py-2.5 pl-11 pr-4 text-sm outline-none focus:border-cyan-accent"
              />
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="flex">
        {/* Desktop sidebar */}
        <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-60 shrink-0 overflow-y-auto border-r border-border p-4 lg:block">
          <NavItems />
        </aside>

        {/* Mobile drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileOpen(false)}
                className="fixed inset-0 z-50 bg-background/70 backdrop-blur-sm lg:hidden"
              />
              <motion.aside
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "tween", duration: 0.25 }}
                className="fixed inset-y-0 left-0 z-50 w-72 border-r border-border bg-card p-4 lg:hidden"
              >
                <div className="mb-6 flex items-center justify-between">
                  <span className="text-lg font-bold">
                    Movie<span className="text-gradient">box</span>
                  </span>
                  <button onClick={() => setMobileOpen(false)} aria-label="Close">
                    <X className="h-6 w-6" />
                  </button>
                </div>
                <NavItems onNavigate={() => setMobileOpen(false)} />
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        <main className="min-w-0 flex-1">{children}</main>
      </div>

      <Footer />
    </div>
  );
}

function Footer() {
  return (
    <footer className="mt-12 border-t border-border px-4 py-10 sm:px-6 lg:pl-64">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg gradient-accent">
              <Film className="h-5 w-5 text-background" />
            </span>
            <span className="text-lg font-bold">
              Movie<span className="text-gradient">box</span>
            </span>
          </Link>
          <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            {["About", "Privacy Policy", "Terms", "Contact", "DMCA"].map((l) => (
              <a key={l} href="#" className="transition-colors hover:text-foreground">
                {l}
              </a>
            ))}
          </nav>
        </div>
        <p className="mt-6 text-xs text-muted-foreground">
          © {new Date().getFullYear()} Moviebox. Movie data and images provided by
          TMDB. This product uses the TMDB API but is not endorsed or certified by
          TMDB.
        </p>
      </div>
    </footer>
  );
}
