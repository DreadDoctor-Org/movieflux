# Bot protection + admin-controlled Blog with auto-generated articles

## 1. Block abusive bots, keep real search crawlers

**robots.txt** — keep explicit Allow for Googlebot, Bingbot, DuckDuckBot, YandexBot, Applebot, Slurp, Baiduspider, plus social preview bots (facebookexternalhit, Twitterbot, LinkedInBot, WhatsApp, Telegram). Add `Disallow: /` blocks for known scraper/SEO-spam agents (AhrefsBot, SemrushBot, MJ12bot, DotBot, PetalBot, BLEXBot, DataForSeoBot, SerpstatBot, ZoominfoBot, Bytespider, ClaudeBot/GPTBot-style mass scrapers, curl/python-requests/scrapy, etc.), and `Crawl-delay: 10` for the generic `*` group.

**Edge enforcement** (robots.txt alone is advisory) — add a request middleware in `src/start.ts`:
- Deny-list regex on `User-Agent` for scraper/spam agents and empty/1-char UAs → `403` with `X-Robots-Tag: noindex`.
- Allow-list bypass so verified search/social crawler UAs are never blocked.
- Lightweight in-memory sliding-window rate limit keyed by client IP (`cf-connecting-ip`) applied only to API-ish paths (`/_serverFn/*`, `/api/*`, `/sitemap.xml`, `/feed.xml`): e.g. 120 requests/minute → `429` with `Retry-After`. This is what protects the movie API calls from a scraper hammering the site.
- Static assets, favicons, and normal page loads stay untouched.

## 2. Blog data model (database)

New `public.blog_posts` table:
`id`, `slug` (unique), `title`, `excerpt`, `content` (markdown), `cover_image`, `cover_alt`, `cover_title`, `keywords` (text[]), `tags` (text[]), `source` (`manual` | `auto`), `tmdb_id`, `media_type`, `status` (`draft` | `published`), `published_at`, `author_id`, `created_at`, `updated_at`.

Grants + RLS:
- `GRANT SELECT` to `anon`/`authenticated` behind a policy limited to `status = 'published'`.
- Full insert/update/delete only for `public.has_role(auth.uid(), 'admin')`.
- `GRANT ALL` to `service_role`.
- Trigger to maintain `updated_at`.

Admin access is the existing `admin` role in `user_roles`; the account for `ianwafulamukanda@gmail.com` gets that role (backfilled by email in the migration if the user exists).

## 3. Public blog pages

- `/blog` — paginated list of published articles: cover image with `alt` + `title` attributes, title, excerpt, date, tags. Own `head()` metadata.
- `/blog/$slug` — full article: single `H1`, semantic sections, rendered markdown, hero image with alt/title, keyword-rich meta description, `og:*` / `twitter:*` using the cover image, canonical link, and `Article` JSON-LD.
- Add "Blog" to the sidebar/header nav.
- Include `/blog` and every published article URL in `sitemap.xml`.

## 4. Admin editor (email/role gated)

- `/blog/admin` — list all posts (draft + published) with create / edit / publish / unpublish / delete.
- `/blog/admin/$id` — editor: title, slug (auto from title, editable), excerpt, markdown body with image insertion, cover image URL + alt + title, keywords, tags, status.
- Guarded twice: UI hides for non-admins and redirects to `/auth`; every mutation runs through admin-verified server functions, so the role check is the real boundary.
- Auto-generated articles are ordinary rows, so the admin can fully edit, extend, or delete them.

## 5. Auto-generated SEO articles

Server function `generateBlogPosts` (admin-only, plus a signature-protected `/api/public/blog-autogen` route so it can be scheduled):
- Pulls trending (week), upcoming, and top-viral movies/TV from the existing movie data layer.
- Builds long-tail, SEO-friendly articles: title patterns like "Where to Watch <Title> (2026) — Trailer, Cast & Release Date", intro, plot summary, cast highlights, ratings, "why it's trending", release/streaming details, and internal links to the matching `/movie/...` or `/tv/...` page.
- Keywords derived from title, year, genres, and intent phrases ("watch online free", "full movie release date", "cast and trailer").
- Images use backdrop/poster URLs with descriptive `alt` and `title` text.
- Publishes as `status = 'published'`, `source = 'auto'`, skipping slugs that already exist so re-runs never duplicate.
- An "Generate articles now" button in the admin panel triggers it on demand.

## Technical notes

- All writes go through `createServerFn` with `requireSupabaseAuth` + `has_role(..., 'admin')` verification before touching data.
- Markdown rendering via `react-markdown` + `remark-gfm` (added as dependencies).
- Rate limiting is per-worker in-memory (no extra infra); it throttles bursts rather than acting as a global quota.
