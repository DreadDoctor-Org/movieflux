/**
 * Edge bot protection. robots.txt is advisory, so abusive scrapers are also
 * blocked at request time, and every visitor is rate limited per minute with
 * tiered budgets: cheap page views get a generous allowance, expensive
 * server-function / feed / sitemap calls get a tight one.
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

// Paths whose cost is upstream API calls / heavy generation.
const RATE_LIMITED = /^\/(_serverFn|api|sitemap\.xml|feed\.xml|feed)(\/|$|\?)/;

const WINDOW_MS = 60_000;
// Per-visitor budgets inside one sliding minute, keyed per tier:
const API_LIMIT = 60; // server functions, feeds, sitemap — expensive upstream work
const PAGE_LIMIT = 180; // regular pages — far more than any human browses

const hits = new Map<string, number[]>();

function overLimit(key: string, max: number) {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) {
    for (const [k, v] of hits) {
      if (v.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
    }
  }
  return list.length > max;
}

export function guardRequest(request: Request): Response | null {
  let pathname = "/";
  try {
    pathname = new URL(request.url).pathname;
  } catch {
    /* keep default */
  }

  // Exploit / config probes are dropped for every client.
  if (PROBE_PATHS.test(pathname)) {
    return new Response("Not Found", {
      status: 404,
      headers: { "X-Robots-Tag": "noindex, nofollow", "Cache-Control": "no-store" },
    });
  }

  // Never interfere with static assets or verification files (ads.txt, robots.txt…).
  if (/\.(css|js|mjs|map|png|jpe?g|webp|svg|ico|woff2?|txt|xml|json)$/i.test(pathname)) {
    if (pathname !== "/sitemap.xml" && pathname !== "/feed.xml") return null;
  }

  const ua = request.headers.get("user-agent") ?? "";
  const good = GOOD_BOTS.test(ua);

  if (!good) {
    if (ua.trim().length < 8 || BAD_BOTS.test(ua)) {
      return new Response("Forbidden", {
        status: 403,
        headers: { "X-Robots-Tag": "noindex, nofollow", "Cache-Control": "no-store" },
      });
    }

    // Tiered per-minute rate limit, bucketed separately for pages and APIs.
    const ip =
      request.headers.get("cf-connecting-ip") ??
      request.headers.get("x-real-ip") ??
      (request.headers.get("x-forwarded-for") ?? "unknown").split(",")[0].trim();
    const api = RATE_LIMITED.test(pathname);
    if (overLimit(`${api ? "api" : "page"}:${ip}`, api ? API_LIMIT : PAGE_LIMIT)) {
      return new Response("Too Many Requests", {
        status: 429,
        headers: {
          "Retry-After": "60",
          "Cache-Control": "no-store",
          "X-RateLimit-Limit": String(api ? API_LIMIT : PAGE_LIMIT),
        },
      });
    }
  }

  return null;
}
