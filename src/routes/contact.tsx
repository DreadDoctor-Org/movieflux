import { pageHead } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/LegalPage";

export const Route = createFileRoute("/contact")({
  head: () => pageHead("Contact MovieFlux \u2014 Support & Enquiries", "Contact MovieFlux about app support, corrections, advertising enquiries and copyright concerns.", "/contact", true),
  component: () => (
    <LegalPage title="Contact Us">
      <p>
        We read every message. Please pick the right channel so we can route your
        request quickly.
      </p>
      <h2>Support & corrections</h2>
      <p>
        Wrong artwork, a missing episode or a broken page? Email{" "}
        <a
          href="mailto:support@movieflux.lovable.app"
          className="text-cyan-accent underline"
        >
          support@movieflux.lovable.app
        </a>{" "}
        with the page URL and a short description.
      </p>
      <h2>Advertising & partnerships</h2>
      <p>
        For media buys or partnership proposals, email{" "}
        <a
          href="mailto:ads@movieflux.lovable.app"
          className="text-cyan-accent underline"
        >
          ads@movieflux.lovable.app
        </a>
        .
      </p>
      <h2>Legal & copyright</h2>
      <p>
        Copyright notices and other legal matters:{" "}
        <a
          href="mailto:legal@movieflux.lovable.app"
          className="text-cyan-accent underline"
        >
          legal@movieflux.lovable.app
        </a>
        . See the DMCA page for what to include.
      </p>
      <p>We aim to reply within two business days.</p>
    </LegalPage>
  ),
});
