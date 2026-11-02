# Architecture rules

- Load the HilltopAds popunder exactly once from the shared root shell (idempotent data-attribute guard, no unmount cleanup) so its configured click behavior follows every route; never mount ad loaders per-route.
- Guard every visitor with tiered per-minute rate limits in bot-guard.ts (pages 180/min, server functions/feeds/sitemap 60/min), keyed separately per tier and IP; verified search crawlers are exempt.
- Use the shared pageHead helper for static leaf metadata; root holds only sitewide defaults so canonical and social tags cannot conflict between pages.
- Public catalogue RPC and crawl builders share a bounded server cache with in-flight deduplication; never cache user data there.
- Preserve the custom sitemap's public title, episode and published-blog coverage; fail transiently rather than return successful partial XML, and omit lastmod without page-specific timestamps.