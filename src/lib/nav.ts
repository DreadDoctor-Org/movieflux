// Single monetization/direct link used by trailer, watch, and download CTAs.
export const MONETIZE_URL = "https://omg10.com/4/10944369";

export const WATCH_FALLBACK = "https://movieflux.lovable.app/download";

export const DOWNLOAD_URL = "https://github.com/DreadDoctor-Org/MoviesFlux-Releases/releases/latest/download/MoviesFlux.apk";

export const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "Trending", to: "/trending" },
  { label: "TV Series", to: "/tv" },
  { label: "Movies", to: "/movies" },
  { label: "Upcoming", to: "/upcoming" },
  { label: "Animation", to: "/animation" },


  { label: "Most Watched", to: "/most-watched" },
  { label: "Rankings", to: "/rankings" },
  { label: "Blog", to: "/blog" },
  { label: "Feed", to: "/feed" },
  { label: "My Watchlist", to: "/watchlist" },
] as const;


export const LANGUAGES = ["English", "العربية", "Français", "Español", "Deutsch"];
