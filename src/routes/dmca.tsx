import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/LegalPage";

export const Route = createFileRoute("/dmca")({
  head: () => ({
    meta: [
      { title: "DMCA & Copyright Notice — MovieFlux" },
      {
        name: "description",
        content:
          "How to submit a copyright or DMCA takedown notice to MovieFlux, what your notice must include, and how we respond.",
      },
      { property: "og:title", content: "DMCA & Copyright Notice — MovieFlux" },
      {
        property: "og:description",
        content:
          "Submit a copyright or DMCA takedown notice to MovieFlux and see how we handle requests.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <LegalPage title="DMCA & Copyright">
      <p>
        MovieFlux respects intellectual property rights. We do not host or store
        films, episodes or other media files; pages display metadata and link to
        publicly available previews.
      </p>
      <h2>Submitting a notice</h2>
      <p>Please include all of the following so we can act quickly:</p>
      <ul>
        <li>Identification of the copyrighted work concerned.</li>
        <li>The exact MovieFlux URL(s) you are reporting.</li>
        <li>Your name, organisation and contact email.</li>
        <li>
          A statement that you have a good-faith belief the use is unauthorised.
        </li>
        <li>
          A statement, under penalty of perjury, that the information is accurate
          and that you are the rights holder or authorised to act for them.
        </li>
      </ul>
      <h2>Our response</h2>
      <p>
        Valid notices are reviewed and the reported references are removed or
        disabled promptly. Repeat submissions from the same rights holder are
        prioritised. Send notices through our Contact page.
      </p>
    </LegalPage>
  ),
});
