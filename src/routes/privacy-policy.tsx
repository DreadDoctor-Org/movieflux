import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPage } from "@/components/LegalPage";

export const Route = createFileRoute("/privacy-policy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — MovieFlux" },
      {
        name: "description",
        content:
          "How MovieFlux collects, uses and protects your data: account details, watchlists, cookies, advertising partners and your privacy rights.",
      },
      { property: "og:title", content: "Privacy Policy — MovieFlux" },
      {
        property: "og:description",
        content:
          "How MovieFlux collects, uses and protects your data, including cookies and advertising partners.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <LegalPage title="Privacy Policy">
      <p>
        This policy explains what information MovieFlux collects, why we collect
        it, and the choices you have. By using the site you agree to this policy.
      </p>
      <h2>Information we collect</h2>
      <ul>
        <li>
          <strong>Account data</strong> — if you sign up, your email address and
          any profile details you choose to add (username, avatar link).
        </li>
        <li>
          <strong>Activity you create</strong> — watchlist entries, ratings and
          comments you submit.
        </li>
        <li>
          <strong>Technical data</strong> — device type, browser, approximate
          region and pages viewed, used to keep the site fast and secure.
        </li>
      </ul>
      <h2>How we use it</h2>
      <ul>
        <li>To sign you in and keep your watchlist and ratings available.</li>
        <li>To measure site performance and diagnose errors.</li>
        <li>To display advertising that funds the site.</li>
      </ul>
      <h2>Cookies and advertising</h2>
      <p>
        We use cookies and similar storage for sign-in sessions, preferences and
        ad measurement. Third-party advertising partners may set their own cookies
        to limit repeat ads and measure performance. Details are in our{" "}
        <Link to="/cookie-policy" className="text-cyan-accent underline">
          Cookie Policy
        </Link>
        .
      </p>
      <h2>Data sharing</h2>
      <p>
        We do not sell your personal information. Data is shared only with the
        service providers that operate the site (hosting, authentication,
        analytics and advertising) or where required by law.
      </p>
      <h2>Your rights</h2>
      <p>
        You can view and edit your profile at any time, delete your watchlist
        entries, and request deletion of your account and associated data by
        contacting us. Depending on your location you may also have rights of
        access, correction, portability and objection.
      </p>
      <h2>Children</h2>
      <p>
        MovieFlux is not directed at children under 13, and we do not knowingly
        collect their personal information.
      </p>
      <h2>Changes</h2>
      <p>
        We may update this policy; material changes will be reflected in the "last
        updated" date above.
      </p>
    </LegalPage>
  ),
});
