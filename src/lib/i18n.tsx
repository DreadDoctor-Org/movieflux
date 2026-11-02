import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type LangCode = "en" | "ar" | "fr" | "es" | "de";

export const LANGUAGE_OPTIONS: { code: LangCode; label: string }[] = [
  { code: "en", label: "English" },
  { code: "ar", label: "العربية" },
  { code: "fr", label: "Français" },
  { code: "es", label: "Español" },
  { code: "de", label: "Deutsch" },
];

/** English string -> per-language translation. Missing keys fall back to English. */
const DICT: Record<Exclude<LangCode, "en">, Record<string, string>> = {
  ar: {
    Home: "الرئيسية",
    "TV Series": "مسلسلات",
    Movies: "أفلام",
    Animation: "رسوم متحركة",
    "Most Watched": "الأكثر مشاهدة",
    Rankings: "التصنيفات",
    "My Watchlist": "قائمتي",
    "Download App": "تحميل التطبيق",
    "Search movies / TV shows": "ابحث عن أفلام / مسلسلات",
    "Watch Now": "شاهد الآن",
    "Watch Online": "شاهد عبر الإنترنت",
    Trailer: "الإعلان",
    "Add to Watchlist": "أضف إلى القائمة",
    "In Watchlist": "في القائمة",
    "Trending Now": "الأكثر رواجًا",
    "Latest Movies": "أحدث الأفلام",
    "Popular Movies": "أفلام شائعة",
    "More Like This": "المزيد مثل هذا",
    "Get MovieFlux": "احصل على موفي بوكس",
    "MovieFlux App": "تطبيق موفي بوكس",
    "For mobile & devices": "للهاتف والأجهزة",
    "TV APK": "تطبيق التلفاز",
    "Android TV": "أندرويد تي في",
    "Scan to download": "امسح للتحميل",
    Sponsored: "إعلان ممول",
    "Top Cast": "أبرز الممثلين",
    Cast: "طاقم العمل",
    Episodes: "الحلقات",
    Seasons: "المواسم",
    About: "حول",
    "Privacy Policy": "سياسة الخصوصية",
    Terms: "الشروط",
    Contact: "اتصل بنا",
    "View More": "عرض المزيد",
    "My Watchlist Empty": "قائمتك فارغة",
    "Top 10 Today": "الأفضل اليوم",
    "Coming Soon": "قريبًا",
    "Browse by Genre": "تصفح حسب التصنيف",
    "Surprise Me": "فاجئني",
    "Quick tools": "أدوات سريعة",
    "Recently Viewed": "شوهدت مؤخرًا",
    "Get the App": "احصل على التطبيق",
  },
  fr: {
    Home: "Accueil",
    "TV Series": "Séries TV",
    Movies: "Films",
    Animation: "Animation",
    "Most Watched": "Les plus regardés",
    Rankings: "Classements",
    "My Watchlist": "Ma liste",
    "Download App": "Télécharger l'app",
    "Search movies / TV shows": "Rechercher films / séries",
    "Watch Now": "Regarder",
    "Watch Online": "Regarder en ligne",
    Trailer: "Bande-annonce",
    "Add to Watchlist": "Ajouter à ma liste",
    "In Watchlist": "Dans ma liste",
    "Trending Now": "Tendances",
    "Latest Movies": "Derniers films",
    "Popular Movies": "Films populaires",
    "More Like This": "Plus comme ça",
    "Get MovieFlux": "Obtenir MovieFlux",
    "MovieFlux App": "Application MovieFlux",
    "For mobile & devices": "Pour mobile et appareils",
    "TV APK": "APK TV",
    "Android TV": "Android TV",
    "Scan to download": "Scannez pour télécharger",
    Sponsored: "Sponsorisé",
    "Top Cast": "Têtes d'affiche",
    Cast: "Distribution",
    Episodes: "Épisodes",
    Seasons: "Saisons",
    About: "À propos",
    "Privacy Policy": "Confidentialité",
    Terms: "Conditions",
    Contact: "Contact",
    "View More": "Voir plus",
    "My Watchlist Empty": "Votre liste est vide",
    "Top 10 Today": "Top 10 du jour",
    "Coming Soon": "Prochainement",
    "Browse by Genre": "Parcourir par genre",
    "Surprise Me": "Surprends-moi",
    "Quick tools": "Outils rapides",
    "Recently Viewed": "Vus récemment",
    "Get the App": "Obtenir l'app",
  },
  es: {
    Home: "Inicio",
    "TV Series": "Series",
    Movies: "Películas",
    Animation: "Animación",
    "Most Watched": "Más vistos",
    Rankings: "Rankings",
    "My Watchlist": "Mi lista",
    "Download App": "Descargar app",
    "Search movies / TV shows": "Buscar películas / series",
    "Watch Now": "Ver ahora",
    "Watch Online": "Ver en línea",
    Trailer: "Tráiler",
    "Add to Watchlist": "Añadir a mi lista",
    "In Watchlist": "En mi lista",
    "Trending Now": "Tendencias",
    "Latest Movies": "Últimas películas",
    "Popular Movies": "Películas populares",
    "More Like This": "Más como esto",
    "Get MovieFlux": "Obtén MovieFlux",
    "MovieFlux App": "Aplicación MovieFlux",
    "For mobile & devices": "Para móvil y dispositivos",
    "TV APK": "APK de TV",
    "Android TV": "Android TV",
    "Scan to download": "Escanea para descargar",
    Sponsored: "Patrocinado",
    "Top Cast": "Reparto principal",
    Cast: "Reparto",
    Episodes: "Episodios",
    Seasons: "Temporadas",
    About: "Acerca de",
    "Privacy Policy": "Privacidad",
    Terms: "Términos",
    Contact: "Contacto",
    "View More": "Ver más",
    "My Watchlist Empty": "Tu lista está vacía",
    "Top 10 Today": "Top 10 de hoy",
    "Coming Soon": "Próximamente",
    "Browse by Genre": "Explorar por género",
    "Surprise Me": "Sorpréndeme",
    "Quick tools": "Herramientas rápidas",
    "Recently Viewed": "Vistos recientemente",
    "Get the App": "Obtener la app",
  },
  de: {
    Home: "Startseite",
    "TV Series": "TV-Serien",
    Movies: "Filme",
    Animation: "Animation",
    "Most Watched": "Meistgesehen",
    Rankings: "Rankings",
    "My Watchlist": "Meine Liste",
    "Download App": "App laden",
    "Search movies / TV shows": "Filme / Serien suchen",
    "Watch Now": "Jetzt ansehen",
    "Watch Online": "Online ansehen",
    Trailer: "Trailer",
    "Add to Watchlist": "Zur Liste hinzufügen",
    "In Watchlist": "In der Liste",
    "Trending Now": "Im Trend",
    "Latest Movies": "Neueste Filme",
    "Popular Movies": "Beliebte Filme",
    "More Like This": "Mehr davon",
    "Get MovieFlux": "MovieFlux holen",
    "MovieFlux App": "MovieFlux App",
    "For mobile & devices": "Für Handy & Geräte",
    "TV APK": "TV APK",
    "Android TV": "Android TV",
    "Scan to download": "Zum Herunterladen scannen",
    Sponsored: "Gesponsert",
    "Top Cast": "Top-Besetzung",
    Cast: "Besetzung",
    Episodes: "Folgen",
    Seasons: "Staffeln",
    About: "Über uns",
    "Privacy Policy": "Datenschutz",
    Terms: "Bedingungen",
    Contact: "Kontakt",
    "View More": "Mehr ansehen",
    "My Watchlist Empty": "Deine Liste ist leer",
    "Top 10 Today": "Top 10 heute",
    "Coming Soon": "Demnächst",
    "Browse by Genre": "Nach Genre stöbern",
    "Surprise Me": "Überrasche mich",
    "Quick tools": "Schnellzugriff",
    "Recently Viewed": "Kürzlich angesehen",
    "Get the App": "App holen",
  },
};

type Ctx = {
  lang: LangCode;
  setLang: (l: LangCode) => void;
  t: (key: string) => string;
};

const LanguageContext = createContext<Ctx | null>(null);
const STORAGE_KEY = "moviebox-lang";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<LangCode>("en");

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as LangCode | null;
    if (saved && (saved === "en" || saved in DICT)) setLangState(saved);
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
      document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    }
  }, [lang]);

  const setLang = (l: LangCode) => {
    setLangState(l);
    try {
      localStorage.setItem(STORAGE_KEY, l);
    } catch {
      /* ignore */
    }
  };

  const t = (key: string) => {
    if (lang === "en") return key;
    return DICT[lang]?.[key] ?? key;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      lang: "en" as LangCode,
      setLang: () => {},
      t: (k: string) => k,
    };
  }
  return ctx;
}
