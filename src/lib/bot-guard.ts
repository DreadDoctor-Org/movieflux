/**
 * Edge bot protection. robots.txt is advisory, so abusive scrapers are also
 * blocked at request time. Because scrapers rotate IPs, a single rate limit is
 * not enough, so protection is layered:
 *
 *  1. Exploit / config probe paths — dropped for every client.
 *  2. Honeypot trap routes — instant penalty (IP + UA fingerprint) for anyone
 *     who follows a link humans never see.
 *  3. UA allow/deny lists — verified search & social crawlers pass; known
 *     scrapers, scanners and scripted agents are refused.
 *  4. Browser-behavior gate — real page navigations must carry the headers
 *     every browser sends (Accept-Language / Sec-Fetch-*). Plain HTTP
 *     libraries don't, even with a spoofed browser UA.
 *  5. Tiered per-minute budgets per (IP + UA fingerprint) plus a 10-second
 *     burst cap per IP, so slow-crawl throttling and fast bursts are both
 *     caught.
 *  6. UA-farm budget — one user-agent string across many rotating IPs is
 *     capped globally per minute.
 *  7. Escalating penalties — repeat offenders (by IP or by UA fingerprint)
 *     are blocked for 1, 2, 4 … up to 30 minutes.
 *  8. Datacenter ASNs (hosting/VPN providers, not real viewers) get tighter
 *     budgets when Cloudflare exposes the ASN.
 */

// Verified search / social / ad crawlers — always allowed, never rate limited.
const GOOD_BOTS =
  /(googlebot|google-inspectiontool|adsbot-google|mediapartners-google|google-adsense|google-adwords|googleweblight|google-safety|storebot-google|googleother|bingbot|bingpreview|adidxbot|msnbot|slurp|duckduckbot|yandex(bot|images)|baiduspider|applebot|seznambot|naver|facebookexternalhit|facebookcatalog|twitterbot|linkedinbot|whatsapp|telegrambot|pinterest(bot)?|redditbot|discordbot|slackbot|embedly|skypeuripreview|google-site-verification|ahrefssiteaudit-verified|bingbot-verify)/i;

// Known scrapers, SEO harvesters, vulnerability scanners and scripted agents.
const BAD_BOTS =
  /(ahrefsbot|semrushbot|mj12bot|dotbot|blexbot|petalbot|dataforseo|serpstat|zoominfo|bytespider|seekport|megaindex|barkrowler|linkpadbot|sistrix|cocolyzebot|paperlibot|magpie-crawler|trendictionbot|dnyzbot|riddler|netcraftsurveyagent|expanseinc|internet-?measurement|censysinspect|leikibot|awariosmartbot|onalyticabot|semanticscholarbot|imagesiftbot|omgili|webzio|turnitinbot|proximic|linkfluence|scrapy|screaming\s?frog|sitebulb|xenu|httrack|nutch|heritrix|apache-httpclient|python-requests|python-urllib|aiohttp|httpx|go-http-client|java\/|okhttp|libwww-perl|lwp::simple|winhttp|curl\/|wget\/|node-fetch|axios\/|guzzle|postmanruntime|insomnia|phantomjs|selenium|puppeteer|playwright|gptbot|chatgpt-user|oai-searchbot|perplexitybot|youbot|claudebot|claude-web|anthropic-ai|cohere-ai|ccbot|diffbot|amazonbot|applebot-extended|meta-externalagent|meta-externalfetcher|timpibot|webzio-extended|masscan|zgrab|zmeu|nikto|sqlmap|nmap|dirbuster|gobuster|wpscan|acunetix|nessus|netsparker|hydra|fuzz(er|ing)?)/i;

// Obvious probe paths a legitimate visitor never requests.
const PROBE_PATHS =
  /(^\/wp-|wp-login|wp-admin|xmlrpc\.php|\.php$|\.asp[x]?$|\.env$|\/\.git|\/\.aws|\/config\.json$|\/vendor\/|phpmyadmin|\/actuator|\/solr|\/cgi-bin)/i;

// Hidden trap route linked from every page footer; listed as disallowed in
// robots.txt precisely because scraping bots follow it anyway.
const HONEYPOT = /^\/trap(\/|$)/i;

// Expensive tiers: server functions and feed/sitemap generation.
const API_PATH = /^\/(_serverFn|api)(\/|$)/;
const FEED_PATH = /^\/(sitemap\.xml|feed\.xml|feed)(\/|$|\?)/;

// Static assets pass through untouched (except the feeds above).
const STATIC_ASSET =
  /\.(css|js|mjs|map|png|jpe?g|webp|svg|ico|woff2?|txt|xml|json)$/i;

const WINDOW_MS = 60_000;
const BURST_MS = 10_000;
const STRIKE_WINDOW_MS = 10 * 60_000;
const MAX_PENALTY_MS = 30 * 60_000;

// Per-visitor budgets inside one sliding minute (keyed per IP + UA fingerprint):
const PAGE_LIMIT = 180; // regular pages — far more than any human browses
const API_LIMIT = 60; // server functions, feeds, sitemap — expensive upstream work
// Aggregate the per-IP budget across changing user-agent strings so rotating
// headers cannot reset the ordinary visitor budget.
const IP_PAGE_LIMIT = 180;
const IP_API_LIMIT = 60;
// Instant burst caps inside a 10-second sliding window:
const PAGE_BURST = 50;
const API_BURST = 25;
// One UA string seen across rotating IPs is a scraper farm, not a viewer.
const UA_FARM_LIMIT = 900;
// Hosting / VPN-provider ASNs get tighter budgets than residential viewers.
const DC_PAGE_LIMIT = 60;
const DC_API_LIMIT = 30;

const HOSTING_ASNS = new Set([
  16509, 14618, // AWS
  15169, 396982, // Google Cloud
  8075, // Azure
  14061, 20473, 63949, // DigitalOcean, Vultr, Linode
  16276, 24940, 51167, 12876, // OVH, Hetzner, Contabo, Scaleway
  9009, // M247 / common VPN-hosting network
]);

const hits = new Map<string, number[]>();
const strikes = new Map<string, number[]>();
const penalties = new Map<string, { until: number; level: number }>();

function fingerprint(ua: string): string {
  let h = 5381;
  for (let i = 0; i < ua.length; i++) h = ((h * 33) ^ ua.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

function overLimit(
  key: string,
  max: number,
  windowMs = WINDOW_MS,
  now = Date.now(),
) {
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  if (hits.size > 8000) {
    for (const [k, v] of hits) {
      if (v.every((t) => now - t < Math.min(windowMs, 60_000) * 10)) continue;
      hits.delete(k);
      if (hits.size <= 4000) break;
    }
  }
  return list.length > max;
}

function penalize(key: string, now: number) {
  const cur = penalties.get(key);
  const level = cur && cur.until > now ? cur.level + 1 : 1;
  penalties.set(key, {
    until: now + Math.min(60_000 * 2 ** (level - 1), MAX_PENALTY_MS),
    level,
  });
  if (penalties.size > 4000) {
    for (const [k, p] of penalties) {
      if (p.until <= now) penalties.delete(k);
      if (penalties.size <= 2000) break;
    }
  }
}

function penalized(key: string, now: number) {
  const p = penalties.get(key);
  return !!p && p.until > now;
}

// A violation is a strike against both the IP and the UA fingerprint; three
// strikes inside the window escalate into an escalating penalty. This is what
// eventually catches IP rotators — their UA fingerprint keeps striking.
function registerViolation(ipKey: string, uaKey: string, now: number) {
  for (const key of [ipKey, uaKey]) {
    const list = (strikes.get(key) ?? []).filter(
      (t) => now - t < STRIKE_WINDOW_MS,
    );
    list.push(now);
    strikes.set(key, list);
    if (list.length >= 3) {
      penalize(key, now);
      strikes.delete(key);
    }
  }
  if (strikes.size > 4000) {
    for (const [k, v] of strikes) {
      if (v.every((t) => now - t >= STRIKE_WINDOW_MS)) strikes.delete(k);
      if (strikes.size <= 2000) break;
    }
  }
}

// Every real browser sends at least one of these on a page navigation.
function browserLike(h: Headers) {
  return (
    h.has("accept-language") ||
    (h.has("sec-fetch-site") && h.has("sec-fetch-mode")) ||
    h.has("sec-ch-ua")
  );
}

function forbidden() {
  return new Response("Forbidden", {
    status: 403,
    headers: {
      "X-Robots-Tag": "noindex, nofollow",
      "Cache-Control": "no-store",
    },
  });
}

function tooMany() {
  return new Response("Too Many Requests", {
    status: 429,
    headers: {
      "Retry-After": "60",
      "Cache-Control": "no-store",
      "X-RateLimit-Limit": "1",
    },
  });
}

function notFound() {
  return new Response("Not Found", {
    status: 404,
    headers: {
      "X-Robots-Tag": "noindex, nofollow",
      "Cache-Control": "no-store",
    },
  });
}

function clientIp(request: Request) {
  return (
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-real-ip") ??
    (request.headers.get("x-forwarded-for") ?? "unknown")
      .split(",")[0]
      .trim()
  );
}

interface CfRequest extends Request {
  cf?: { asn?: number };
}

export function guardRequest(request: Request, now = Date.now()): Response | null {
  let pathname = "/";
  try {
    pathname = new URL(request.url).pathname;
  } catch {
    /* keep default */
  }

  // Exploit / config probes are dropped for every client.
  if (PROBE_PATHS.test(pathname)) return notFound();

  // Honeypot: no human ever follows the hidden footer link, so anyone who
  // lands here is a crawler — penalize the IP and its UA fingerprint at once.
  if (HONEYPOT.test(pathname)) {
    const ua = request.headers.get("user-agent") ?? "";
    if (!GOOD_BOTS.test(ua)) {
      const now = Date.now();
      penalize(`ip:${clientIp(request)}`, now);
      penalize(`ua:${fingerprint(ua)}`, now);
      return forbidden();
    }
    return null;
  }

  // Never interfere with static assets or verification files (ads.txt, robots.txt…).
  if (STATIC_ASSET.test(pathname)) {
    if (pathname !== "/sitemap.xml" && pathname !== "/feed.xml") return null;
  }

  const ua = request.headers.get("user-agent") ?? "";
  const good = GOOD_BOTS.test(ua);

  if (!good) {
    if (ua.trim().length < 8 || BAD_BOTS.test(ua)) return forbidden();

    const now = Date.now();
    const ipKey = `ip:${clientIp(request)}`;
    const uaKey = `ua:${fingerprint(ua)}`;

    // Already penalized? Straight to 429, no work done.
    if (penalized(ipKey, now) || penalized(uaKey, now)) return tooMany();

    const isFeed = FEED_PATH.test(pathname);
    const isApi = API_PATH.test(pathname);
    const isPage = !isFeed && !isApi;

    // Browser-behavior gate on real page navigations: script libraries that
    // rotate IPs can't fake the headers browsers always send.
    if (isPage && !browserLike(request.headers)) return forbidden();

    const asn = (request as CfRequest).cf?.asn ?? -1;
    const dc = HOSTING_ASNS.has(asn);

    // Global budget per UA string, independent of how many IPs rotate behind it.
      if (overLimit(`uag:${uaKey}`, UA_FARM_LIMIT, WINDOW_MS, now)) {
      registerViolation(ipKey, uaKey, now);
      return tooMany();
    }

    const tier = isPage ? "page" : "api";
    const limit = isPage
      ? dc
        ? DC_PAGE_LIMIT
        : PAGE_LIMIT
      : dc
        ? DC_API_LIMIT
        : API_LIMIT;
    const burst = isPage ? PAGE_BURST : API_BURST;

    const ipLimit = isPage
      ? dc
        ? DC_PAGE_LIMIT
        : IP_PAGE_LIMIT
      : dc
        ? DC_API_LIMIT
        : IP_API_LIMIT;
    const over =
      overLimit(`${tier}:${ipKey}:${uaKey}`, limit, WINDOW_MS, now) ||
      overLimit(`${tier}ip:${ipKey}`, ipLimit, WINDOW_MS, now) ||
      overLimit(`${tier}b:${ipKey}`, burst, BURST_MS, now);
    if (over) {
      registerViolation(ipKey, uaKey, now);
      return tooMany();
    }
  }

  return null;
}
