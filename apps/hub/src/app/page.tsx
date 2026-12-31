import path from "node:path";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { IndexBands } from "@/components/IndexBands";
import { Latest } from "@/components/Latest";
import { Nav } from "@/components/Nav";
import { getEntries, getSite } from "@/lib/content";
import { getHighlights } from "@/lib/highlights";

export default function Home() {
  const entries = getEntries();
  const site = getSite();
  const highlights = getHighlights(path.resolve(process.cwd(), ".."));

  return (
    <>
      {/* Clone: Nav (client) must not share objects with IndexBands (server), or the
          reference cycle in React's dev-only debug info hangs `next dev` (Next 15.5+). */}
      <Nav entries={structuredClone(entries)} />
      <main id="top">
        <Hero site={site} />
        <IndexBands entries={entries} />
        <Latest highlights={highlights} />
      </main>
      <Footer site={site} />
    </>
  );
}
