import { auth, defineMcp } from "@lovable.dev/mcp-js";

import searchTitles from "./tools/search-titles";
import trendingTitles from "./tools/trending-titles";
import getTitleDetails from "./tools/get-title-details";
import rateTitle from "./tools/rate-title";
import listMyRatings from "./tools/list-my-ratings";
import postComment from "./tools/post-comment";

// The OAuth issuer must be the direct backend host; the project ref is inlined
// at build time and survives publish unchanged.
const projectRef = import.meta.env['VITE_SUPABASE_PROJECT_ID'] ?? "project-ref-unset";

export default defineMcp({
  name: "movieflux",
  title: "MovieFlux",
  version: "0.1.0",
  instructions:
    "Tools for MovieFlux, a movie and TV series streaming site. Use `search_titles` and `trending_titles` to find titles, `get_title_details` for runtime, cast and trailer links, and `rate_title`, `list_my_ratings` and `post_comment` to act on behalf of the signed-in MovieFlux user.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
  }),
  tools: [
    searchTitles,
    trendingTitles,
    getTitleDetails,
    rateTitle,
    listMyRatings,
    postComment,
  ],
});
