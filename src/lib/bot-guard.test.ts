import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import { guardRequest } from "./bot-guard";

const BROWSER =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

const req = (path: string, ua = BROWSER, ip = "203.0.113.10") =>
  new Request(`https://movieflux.lovable.app${path}`, {
    headers: { "user-agent": ua, "cf-connecting-ip": ip },
  });

describe("bot-guard rate limits", () => {
  it("drops exploit probe paths for every client", () => {
    const res = guardRequest(req("/wp-login.php"));
    assert.equal(res?.status, 404);
  });

  it("blocks known scraper user agents", () => {
    const res = guardRequest(req("/movies", "curl/8.4.0"));
    assert.equal(res?.status, 403);
  });

  it("never rate limits verified search crawlers", () => {
    for (let i = 0; i < 400; i++) {
      const res = guardRequest(
        req("/sitemap.xml", "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)", "198.51.100.7"),
      );
      assert.equal(res?.status, undefined);
    }
  });

  it("allows a normal browsing pace on pages, then returns 429", () => {
    for (let i = 0; i < 180; i++) {
      assert.equal(guardRequest(req("/movies", BROWSER, "192.0.2.11")), null);
    }
    let saw429 = false;
    for (let i = 0; i < 5; i++) {
      if (guardRequest(req("/movies", BROWSER, "192.0.2.11"))?.status === 429)
        saw429 = true;
    }
    assert.ok(saw429);
  });

  it("caps server function calls at 60 per minute, independent of page views", () => {
    for (let i = 0; i < 60; i++) {
      assert.equal(guardRequest(req("/_serverFn/search", BROWSER, "192.0.2.12")), null);
    }
    // A page hit must not consume the API budget.
    assert.equal(guardRequest(req("/movies", BROWSER, "192.0.2.12")), null);
    const res = guardRequest(req("/_serverFn/search", BROWSER, "192.0.2.12"));
    assert.equal(res?.status, 429);
    assert.equal(res?.headers.get("Retry-After"), "60");
  });

  it("never rate limits static assets", () => {
    for (let i = 0; i < 400; i++) {
      assert.equal(guardRequest(req("/logo.png", BROWSER, "192.0.2.13")), null);
    }
  });
});
