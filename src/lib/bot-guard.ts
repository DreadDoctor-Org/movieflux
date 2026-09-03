/**
 * Edge bot protection. robots.txt is advisory, so abusive scrapers are also
 * blocked at request time, and API-ish paths get a burst rate limit so a
 * single scraper cannot drain upstream movie API quota.
 */

// Verified search / social crawlers — always allowed, never rate limited.
const GOOD_BOTS =
  /(googlebot|google-inspectiontool|adsbot-google|mediapartners-google|storebot-google|bingbot|bingpreview|adidxbot|slurp|duckduckbot|yandex(bot|images)|baiduspider|applebot|facebookexternalhit|facebookcatalog|twitterbot|linkedinbot|whatsapp|telegrambot|pinterest(bot)?|redditbot|discordbot|slackbot|embedly|skypeuripreview|googleother|google-site-verification|ahrefssiteaudit-verified)/i;

// Known scrapers, SEO harvesters and generic scripting agents.
const BAD_BOTS =
  /(ahrefsbot|semrushbot|mj12bot|dotbot|blexbot|petalbot|dataforseo|serpstat|zoominfo|bytespider|seekport|megaindex|barkrowler|linkpadbot|screaming\s?frog|httrack|nutch|python-requests|python-urllib|aiohttp|httpx|scrapy|go-http-client|java\/|okhttp|libwww-perl|lwp::simple|curl\/|wget\/|node-fetch|axios\/|guzzle|phantomjs|headlesschrome\/(?!1)|selenium|puppeteer|gptbot|chatgpt-user|oai-searchbot|claudebot|anthropic-ai|ccbot|amazonbot|meta-externalagent|bot\b.*(spider|crawler|scan)|masscan|zgrab|nikto|sqlmap|nmap)/i;

// Paths whose cost is upstream API calls / heavy generation.
const RATE_LIMITED = /^\/(_serverFn|api|sitemap\.xml|feed\.xml|feed)(\/|$|\?)/;

const WINDOW_MS = 60_000;
const MAX_REQUESTS = 150;

const hits = new Map<string, number[]>();

function tooManyRequests(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) {
    for (const [k, v] of hits) {
      if (v.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
    }
  }
  return list.length > MAX_REQUESTS;
}

export function guardRequest(request: Request): Response | null {
  let pathname = "/";
  try {
    pathname = new URL(request.url).pathname;
  } catch {
    /* keep default */
  }

  // Never interfere with static assets or verification files.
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

    if (RATE_LIMITED.test(pathname)) {
      const ip =
        request.headers.get("cf-connecting-ip") ??
        request.headers.get("x-real-ip") ??
        (request.headers.get("x-forwarded-for") ?? "unknown").split(",")[0].trim();
      if (tooManyRequests(ip)) {
        return new Response("Too Many Requests", {
          status: 429,
          headers: { "Retry-After": "60", "Cache-Control": "no-store" },
        });
      }
    }
  }

  return null;
}
