import { useEffect, useRef, useState } from "react";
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
  TrendingUp,
  Calendar,
  Tv,
  Film,
  Sparkles,
  Flame,
  Trophy,
  Smartphone,
  QrCode,
  Bookmark,
  Rss,
  Newspaper,
  LayoutGrid,


  LogIn,
  LogOut,
  User as UserIcon,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/lib/use-user";
import { NAV_LINKS, DOWNLOAD_URL } from "@/lib/nav";
import { GENRE_CATEGORIES } from "@/lib/genres";

import { useI18n, LANGUAGE_OPTIONS } from "@/lib/i18n";
import logo from "@/assets/movieflux-logo.jpg.asset.json";
import { AdBanner } from "@/components/AdBanner";
import { SearchBox } from "@/components/SearchBox";
import { CookieConsent } from "@/components/CookieConsent";

const FOOTER_LINKS = [
  { label: "About", to: "/about" },
  { label: "Privacy Policy", to: "/privacy-policy" },
  { label: "Cookie Policy", to: "/cookie-policy" },
  { label: "Terms", to: "/terms" },
  { label: "DMCA", to: "/dmca" },
  { label: "Contact", to: "/contact" },
] as const;

const QR_SRC = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&margin=8&data=${encodeURIComponent(
  DOWNLOAD_URL,
)}`;

function GetMovieFluxCard() {
  const [open, setOpen] = useState(false);
  const { t } = useI18n();
  return (
    <div
      className="relative rounded-2xl border border-border bg-surface/60 p-3"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <p className="mb-2 text-xs font-semibold text-muted-foreground">
        {t("Get MovieFlux")}
      </p>
      <a
        href={DOWNLOAD_URL}
        target="_blank"
        rel="noopener noreferrer"
        onFocus={() => setOpen(true)}
        className="flex items-center gap-3 rounded-xl gradient-accent p-3 text-background transition-transform hover:scale-[1.02]"
      >
        <Smartphone className="h-6 w-6 shrink-0" />
        <span className="min-w-0">
          <span className="block text-sm font-bold leading-tight">
            {t("MovieFlux App")}
          </span>
          <span className="block text-xs opacity-80">{t("For mobile & devices")}</span>
        </span>
        <QrCode className="ml-auto h-5 w-5 shrink-0" />
      </a>
      <a
        href={DOWNLOAD_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2 flex items-center gap-3 rounded-xl border border-border bg-background/60 p-3 transition-colors hover:bg-surface"
      >
        <Tv className="h-5 w-5 shrink-0 text-cyan-accent" />
        <span className="min-w-0">
          <span className="block text-sm font-semibold leading-tight">{t("TV APK")}</span>
          <span className="block text-xs text-muted-foreground">{t("Android TV")}</span>
        </span>
      </a>

      {/* QR popover on hover with fade/scale animation */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 12 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="absolute bottom-full left-1/2 z-50 mb-3 -translate-x-1/2 origin-bottom"
          >
            <div className="rounded-2xl border border-border bg-card p-3 shadow-2xl">
              <img
                src={QR_SRC}
                alt="Scan to download MovieFlux"
                width={150}
                height={150}
                className="rounded-lg"
              />
              <p className="mt-2 text-center text-xs text-muted-foreground">
                {t("Scan to download")}
              </p>
            </div>
            <span className="absolute left-1/2 top-full h-3 w-3 -translate-x-1/2 -translate-y-1/2 rotate-45 border-b border-r border-border bg-card" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}



function AccountButton() {
  const { user } = useUser();
  const navigate = useNavigate();
  const { t } = useI18n();

  if (!user) {
    return (
      <Link
        to="/auth"
        className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm text-muted-foreground hover:bg-surface hover:text-foreground"
        aria-label="Sign in"
      >
        <LogIn className="h-4 w-4" />
        <span className="hidden lg:inline">{t("Sign in")}</span>
      </Link>
    );
  }

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/" });
  };

  return (
    <div className="flex items-center gap-1">
      <Link
        to="/profile"
        className="grid h-8 w-8 place-items-center overflow-hidden rounded-full gradient-accent text-background"
        title={user.email ?? "Account"}
        aria-label="Profile"
      >
        <UserIcon className="h-4 w-4" />
      </Link>
      <button
        onClick={signOut}
        className="grid place-items-center rounded-lg p-2 text-muted-foreground hover:bg-surface hover:text-foreground"
        aria-label="Sign out"
        title="Sign out"
      >
        <LogOut className="h-4 w-4" />
      </button>
    </div>
  );
}

const ICONS: Record<string, typeof Home> = {
  Home,
  Trending: TrendingUp,
  Upcoming: Calendar,
  "TV Series": Tv,
  Movies: Film,
  Animation: Sparkles,
  "Most Watched": Flame,
  Rankings: Trophy,
  Blog: Newspaper,
  Feed: Rss,

  "My Watchlist": Bookmark,
};


function CategoriesNav({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
      >
        <LayoutGrid className="h-5 w-5 shrink-0" />
        <span className="flex-1 text-left">{t("Categories")}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="ml-4 mt-1 grid max-h-64 grid-cols-2 gap-0.5 overflow-y-auto border-l border-border pl-3">
              {GENRE_CATEGORIES.map((g) => (
                <Link
                  key={g.slug}
                  to="/genre/$slug"
                  params={{ slug: g.slug }}
                  onClick={onNavigate}
                  activeProps={{
                    className: "text-foreground font-semibold",
                  }}
                  inactiveProps={{ className: "text-muted-foreground" }}
                  className="rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-surface hover:text-foreground"
                >
                  {g.name}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function useClickOutside(ref: React.RefObject<HTMLElement | null>, handler: () => void) {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) handler();
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [ref, handler]);
}

function HeaderCategoriesDropdown() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useClickOutside(ref, () => setOpen(false));

  return (
    <div ref={ref} className="relative hidden md:block">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
      >
        <LayoutGrid className="h-4 w-4 shrink-0" />
        <span>{t("Categories")}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="absolute left-0 top-full z-50 mt-2 w-[28rem] max-w-[90vw] rounded-2xl border border-border bg-card p-4 shadow-2xl"
          >
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <LayoutGrid className="h-3.5 w-3.5" />
              {t("Browse by genre")}
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {GENRE_CATEGORIES.map((g) => (
                <Link
                  key={g.slug}
                  to="/genre/$slug"
                  params={{ slug: g.slug }}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
                >
                  {g.name}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function NavItems({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useI18n();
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
            {t(link.label)}
          </Link>
        );
      })}
      <CategoriesNav onNavigate={onNavigate} />
    </nav>
  );
}


function useHideOnScroll() {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y > last + 8 && y > 96) setHidden(true);
      else if (y < last - 8 || y < 96) setHidden(false);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return hidden;
}

export function Layout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const headerHidden = useHideOnScroll();
  const { lang, setLang, t } = useI18n();
  const currentLangLabel =
    LANGUAGE_OPTIONS.find((l) => l.code === lang)?.label ?? "English";

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header
        className={`sticky top-0 z-50 flex h-14 items-center gap-1.5 border-b border-border bg-background/85 px-2 backdrop-blur-md transition-transform duration-300 will-change-transform sm:h-16 sm:gap-3 sm:px-6 ${
          headerHidden ? "-translate-y-full" : "translate-y-0"
        }`}
      >
        {/* Mobile: open drawer */}
        <button
          className="grid place-items-center rounded-lg p-1.5 hover:bg-surface lg:hidden"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
        >
          <Menu className="h-6 w-6" />
        </button>

        {/* Desktop: collapse / expand sidebar for fullscreen mode */}
        <button
          className="hidden place-items-center rounded-lg p-1.5 hover:bg-surface lg:grid"
          onClick={() => setSidebarOpen((v) => !v)}
          aria-label={sidebarOpen ? "Collapse menu" : "Expand menu"}
          title={sidebarOpen ? "Collapse menu" : "Expand menu"}
        >
          <Menu className="h-6 w-6" />
        </button>

        <Link to="/" className="flex items-center gap-2">
          <img
            src={logo.url}
            alt="MovieFlux logo"
            className="h-8 w-8 rounded-lg object-cover"
          />
          <span className="text-lg font-bold tracking-tight">
            Movie<span className="text-gradient">Flux</span>
          </span>
        </Link>

        <HeaderCategoriesDropdown />

        <SearchBox className="ml-2 hidden flex-1 md:block" />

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
            <span className="hidden lg:inline">{currentLangLabel}</span>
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
                {LANGUAGE_OPTIONS.map((l) => (
                  <li key={l.code}>
                    <button
                      onClick={() => {
                        setLang(l.code);
                        setLangOpen(false);
                      }}
                      className={`w-full px-4 py-2 text-left text-sm hover:bg-surface ${
                        l.code === lang ? "text-cyan-accent font-semibold" : ""
                      }`}
                    >
                      {l.label}
                    </button>
                  </li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
        </div>

        <AccountButton />


        <a
          href={DOWNLOAD_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 rounded-full gradient-accent px-3 py-2 text-sm font-semibold text-background transition-opacity hover:opacity-90 sm:px-4"
        >
          <Download className="h-4 w-4" />
          <span className="hidden sm:inline">{t("Download App")}</span>
        </a>
      </header>

      {/* Mobile search bar */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-b border-border bg-background px-4 md:hidden"
          >
            <div className="py-3">
              <SearchBox autoFocus onDone={() => setSearchOpen(false)} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex">
        {/* Desktop sidebar (collapsible for fullscreen mode) */}
        <aside
          className={`sticky top-14 hidden h-[calc(100vh-3.5rem)] w-60 shrink-0 flex-col overflow-y-auto border-r border-border p-4 sm:top-16 sm:h-[calc(100vh-4rem)] ${
            sidebarOpen ? "lg:flex" : "lg:hidden"
          }`}
        >

          <NavItems />
          <div className="mt-6">
            <AdBanner format="300x250" />
          </div>
          <div className="mt-auto pt-4">
            <GetMovieFluxCard />
          </div>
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
                className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col overflow-y-auto border-r border-border bg-card p-4 lg:hidden"
              >
                <div className="mb-6 flex items-center justify-between">
                  <span className="flex items-center gap-2 text-lg font-bold">
                    <img
                      src={logo.url}
                      alt="MovieFlux logo"
                      className="h-7 w-7 rounded-lg object-cover"
                    />
                    Movie<span className="text-gradient">Flux</span>
                  </span>
                  <button onClick={() => setMobileOpen(false)} aria-label="Close">
                    <X className="h-6 w-6" />
                  </button>
                </div>
                <NavItems onNavigate={() => setMobileOpen(false)} />
                <div className="mt-auto pt-6">
                  <GetMovieFluxCard />
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        <main className="min-w-0 flex-1">{children}</main>
      </div>

      <Footer />
      <CookieConsent />
    </div>
  );
}

function Footer() {
  const { t } = useI18n();
  return (
    <footer className="mt-12 border-t border-border px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <Link to="/" className="flex items-center gap-2">
            <img
              src={logo.url}
              alt="MovieFlux logo"
              className="h-8 w-8 rounded-lg object-cover"
            />
            <span className="text-lg font-bold">
              Movie<span className="text-gradient">Flux</span>
            </span>
          </Link>
          <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            {FOOTER_LINKS.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="transition-colors hover:text-foreground"
              >
                {t(l.label)}
              </Link>
            ))}
          </nav>
        </div>
        <p className="mt-6 text-xs text-muted-foreground">
          © {new Date().getFullYear()} MovieFlux. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
