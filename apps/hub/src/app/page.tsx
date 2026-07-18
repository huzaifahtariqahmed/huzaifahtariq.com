import { Hero } from "@/components/Hero";
import { Nav } from "@/components/Nav";
import { getEntries, getSite } from "@/lib/content";

export default function Home() {
  const entries = getEntries();
  const site = getSite();
  return (
    <>
      <Nav entries={entries} />
      <main id="top">
        <Hero site={site} />
      </main>
    </>
  );
}
