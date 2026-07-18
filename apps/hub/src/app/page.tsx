import { Nav } from "@/components/Nav";
import { getEntries } from "@/lib/content";

export default function Home() {
  const entries = getEntries();
  return (
    <>
      <Nav entries={entries} />
      <main id="top" className="h-[200vh] pt-32 px-6">
        <h1 className="font-display text-6xl">Scroll to test nav blur</h1>
      </main>
    </>
  );
}
