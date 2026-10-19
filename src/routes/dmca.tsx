import { pageHead } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/LegalPage";

export const Route = createFileRoute("/dmca")({
  head: () => pageHead("DMCA & Copyright Notice \u2014 MovieFlux", "Read MovieFlux copyright information and how to report a copyright concern or request a correction.", "/dmca", true),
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
