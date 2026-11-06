import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import { guardRequest } from "./bot-guard";

const GOOGLEBOT =
  "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const CURL = "curl/8.4.0";

// A browser UA plus the headers every real browser sends on navigation.
const browserReq = (
  path: string,
  ip: string,
  extra: { ua?: string; asn?: number; headers?: Record<string, string> } = {},
) => {
  const req = new Request(`https://movieflux.lovable.app${path}`, {
    headers: {
      "user-agent":
        extra.ua ??
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
      "cf-connecting-ip": ip,
      "accept-language": "en-US,en;q=0.9",
      "sec-fetch-site": "same-origin",
      "sec-fetch-mode": "navigate",
    },
  });
  if (extra.asn !== undefined) (req as any).cf = { asn: extra.asn };
  return req;
};

describe("bot-guard rate limits", () => {
  it("drops exploit probe paths for every client", () => {
    const res = guardRequest(browserReq("/wp-login.php", "203.0.113.10"));
    assert.equal(res?.status, 404);
  });

  it("blocks known scraper user agents", () => {
    const res = guardRequest(browserReq("/movies", "203.0.113.11", { ua: CURL }));
    assert.equal(res?.status, 403);
  });

  it("refuses spoofed browser UAs that lack real browser headers", () => {
    const req = new Request("https://movieflux.lovable.app/movies", {
      headers: {
        "user-agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126.0.0.0 Safari/537.36",
        "cf-connecting-ip": "203.0.113.12",
      },
    });
    assert.equal(guardRequest(req)?.status, 403);
  });

  it("never rate limits verified search crawlers", () => {
    for (let i = 0; i < 400; i++) {
      const res = guardRequest(
        browserReq("/sitemap.xml", "198.51.100.7", { ua: GOOGLEBOT }),
      );
      assert.equal(res?.status, undefined);
    }
  });

  it("stops a page-bursting visitor even inside the per-minute budget", () => {
    const ip = "192.0.2.11";
    for (let i = 0; i < 40; i++) {
      assert.equal(
        guardRequest(browserReq("/movies", ip, { ua: `TrafficA/${i}` })),
        null,
      );
    }
    let saw429 = false;
    for (let i = 0; i < 20; i++) {
      if (guardRequest(browserReq("/movies", ip, { ua: `TrafficA/${i}` }))?.status === 429)
        saw429 = true;
    }
    assert.ok(saw429);
  });

  it("caps server function calls tighter than page views, with no penalty spill-over", () => {
    const ip = "192.0.2.12";
    for (let i = 0; i < 25; i++) {
      assert.equal(
        guardRequest(
          browserReq("/_serverFn/search", ip, { ua: `TrafficB/${i}` }),
        ),
        null,
      );
    }
    assert.equal(
      guardRequest(browserReq("/_serverFn/search", ip, { ua: "TrafficB/26" }))
        ?.status,
      429,
    );
    // A single violation must not penalize unrelated browsing.
    assert.equal(
      guardRequest(browserReq("/movies", ip, { ua: "TrafficB/26" })),
      null,
    );
  });

  it("caps one user-agent string across many rotating IPs", () => {
    const ua = "Mozilla/5.0 FarmBot Chrome/126.0.0.0 Safari/537.36";
    for (let i = 0; i < 900; i++) {
      assert.equal(
        guardRequest(browserReq("/movies", `10.1.${Math.floor(i / 250) % 2}.${i % 250}`, { ua })),
        null,
      );
    }
    assert.equal(
      guardRequest(browserReq("/movies", "10.9.9.9", { ua }))?.status,
      429,
    );
  });

  it("applies the page-minute budget across changing user-agent strings per IP", () => {
    const ip = "192.0.2.18";
    let result: Response | null = null;
    for (let i = 0; i < 181; i++) {
      result = guardRequest(
        browserReq("/movies", ip, { ua: `RotatingBrowserAgent/${i}` }),
        1_800_000_000_000 + i * 250,
      );
      if (i < 180) assert.equal(result, null);
    }
    assert.equal(result?.status, 429);
  });

  it("gives datacenter-hosted visitors a tighter budget", () => {
    const ip = "192.0.2.13";
    for (let i = 0; i < 40; i++) {
      assert.equal(
        guardRequest(
          browserReq("/movies", ip, { ua: `TrafficC/${i}`, asn: 16509 }),
        ),
        null,
      );
    }
    let saw429 = false;
    for (let i = 0; i < 30; i++) {
      if (
        guardRequest(browserReq("/movies", ip, { ua: `TrafficC/${i}`, asn: 16509 }))
          ?.status === 429
      )
        saw429 = true;
    }
    assert.ok(saw429);
  });

  it("penalizes repeat offenders by IP so UA rotation cannot reset the block", () => {
    const ip = "192.0.2.14";
    const ua = (i: number) => `TrafficD/${i}`;
    // Trip the burst cap three times -> escalating penalty on the IP.
    for (let i = 0; i < 60; i++) {
      guardRequest(browserReq("/movies", ip, { ua: ua(i) }));
    }
    // Same IP, brand-new UA: still blocked.
    assert.equal(
      guardRequest(browserReq("/movies", ip, { ua: "TrafficE/1" }))?.status,
      429,
    );
  });

  it("traps crawlers that follow the hidden honeypot link", () => {
    const ip = "192.0.2.15";
    const ua = "Mozilla/5.0 TrapBot Chrome/126.0.0.0 Safari/537.36";
    assert.equal(
      guardRequest(browserReq("/trap/sitemap", ip, { ua }))?.status,
      403,
    );
    // The trap penalizes the UA fingerprint, so the next request is blocked too.
    assert.equal(
      guardRequest(browserReq("/movies", "192.0.2.16", { ua }))?.status,
      429,
    );
  });

  it("never rate limits static assets", () => {
    for (let i = 0; i < 400; i++) {
      assert.equal(
        guardRequest(browserReq("/logo.png", "192.0.2.17", { ua: `TrafficF/${i}` })),
        null,
      );
    }
  });
});
