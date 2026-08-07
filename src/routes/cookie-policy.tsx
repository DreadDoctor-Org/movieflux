import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/LegalPage";

export const Route = createFileRoute("/cookie-policy")({
  head: () => ({
    meta: [
      { title: "Cookie Policy — MovieFlux" },
      {
        name: "description",
        content:
          "Which cookies MovieFlux uses for sign-in, preferences, analytics and advertising, and how you can control or remove them.",
      },
      { property: "og:title", content: "Cookie Policy — MovieFlux" },
      {
        property: "og:description",
        content:
          "The cookies MovieFlux uses for sign-in, preferences, analytics and advertising, and how to control them.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <LegalPage title="Cookie Policy">
      <p>
        Cookies are small files stored on your device. MovieFlux also uses browser
        local storage, which works in a similar way. This page explains what we
        use and why.
      </p>
      <h2>Categories we use</h2>
      <ul>
        <li>
          <strong>Essential</strong> — keep you signed in and remember your
          language, sidebar and consent choices. The site cannot work without
          these.
        </li>
        <li>
          <strong>Functional</strong> — store your watchlist locally so it loads
          instantly.
        </li>
        <li>
          <strong>Analytics</strong> — aggregate, anonymous counts of page views
          so we know which sections to improve.
        </li>
        <li>
          <strong>Advertising</strong> — set by our advertising partners to cap ad
          frequency and measure impressions. These fund free access to the site.
        </li>
      </ul>
      <h2>Your choices</h2>
      <p>
        You can accept or decline non-essential cookies from the consent banner
        shown on your first visit. You can also clear or block cookies in your
        browser settings at any time — note that blocking essential cookies will
        sign you out and may break parts of the site.
      </p>
      <h2>Third parties</h2>
      <p>
        Advertising and analytics partners operate under their own privacy
        policies. We do not share your email address or account details with them.
      </p>
    </LegalPage>
  ),
});
