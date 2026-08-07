import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/LegalPage";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms and Conditions — MovieFlux" },
      {
        name: "description",
        content:
          "The terms that govern your use of MovieFlux: acceptable use, accounts, user content, third-party links, advertising and liability.",
      },
      { property: "og:title", content: "Terms and Conditions — MovieFlux" },
      {
        property: "og:description",
        content:
          "The terms governing your use of MovieFlux, including accounts, user content and third-party links.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <LegalPage title="Terms and Conditions">
      <p>
        By accessing MovieFlux you agree to these terms. If you do not agree,
        please stop using the site.
      </p>
      <h2>Use of the service</h2>
      <p>
        MovieFlux provides information about films and television, including
        trailers and previews. You may use it for personal, non-commercial
        purposes. You agree not to scrape at a rate that degrades the service,
        attempt to bypass security, or interfere with advertising.
      </p>
      <h2>Accounts</h2>
      <p>
        You are responsible for the accuracy of your account details and for
        keeping your password secure. We may suspend accounts used for spam,
        abuse or illegal activity.
      </p>
      <h2>User content</h2>
      <p>
        Ratings and comments you post remain yours, but you grant us a licence to
        display them on the site. Do not post unlawful, hateful, misleading or
        infringing content; we may remove content at our discretion.
      </p>
      <h2>Third-party content and links</h2>
      <p>
        We do not host films or episodes. Some links, previews and advertisements
        lead to third-party sites that we do not control and are not responsible
        for.
      </p>
      <h2>Disclaimer and liability</h2>
      <p>
        The service is provided "as is" without warranties. To the extent
        permitted by law we are not liable for indirect or consequential losses
        arising from use of the site.
      </p>
      <h2>Changes</h2>
      <p>
        We may update these terms. Continued use after an update means you accept
        the revised version.
      </p>
    </LegalPage>
  ),
});
