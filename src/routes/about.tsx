import { pageHead } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/LegalPage";

export const Route = createFileRoute("/about")({
  head: () => pageHead("About MovieFlux \u2014 Movie Discovery & Android App", "Learn about MovieFlux: movie and TV discovery, trailers, cast and ratings, plus the Android app for HD streaming and offline watching.", "/about", true),
  component: () => (
    <LegalPage title="About MovieFlux">
      <p>
        MovieFlux is a discovery platform for film and television lovers. We bring
        together trending movies, TV series and animation in one fast, dark-themed
        interface, with trailers, ratings, cast lists, episode guides and
        watchlists.
      </p>
      <h2>What we do</h2>
      <ul>
        <li>Surface what people are watching right now, updated continuously.</li>
        <li>Provide trailers and previews you can watch directly on the site.</li>
        <li>Aggregate ratings from multiple public review sources.</li>
        <li>Let you build a personal watchlist and rate or comment on titles.</li>
      </ul>
      <h2>What we are not</h2>
      <p>
        MovieFlux does not host, upload or store any films or episodes. We link to
        publicly available previews and provide information only. Requests about
        third-party content should be sent through our DMCA page.
      </p>
      <h2>Contact</h2>
      <p>
        Questions, corrections or partnership ideas are welcome — use the Contact
        page and we will reply as soon as we can.
      </p>
    </LegalPage>
  ),
});
