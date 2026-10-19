# Architecture rules

- Initialize homepage-specific advertising in the index route's client effect, with script-element cleanup on unmount, rather than in the shared root shell so other entry pages do not load it.
- Use the shared pageHead helper for static leaf metadata; root holds only sitewide defaults so canonical and social tags cannot conflict between pages.
- Public catalogue RPC and crawl builders share a bounded server cache with in-flight deduplication; never cache user data there.
- Preserve the custom sitemap's public title, episode and published-blog coverage; fail transiently rather than return successful partial XML, and omit lastmod without page-specific timestamps.