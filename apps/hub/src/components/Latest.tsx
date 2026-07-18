import type { Highlight } from "@/lib/highlights";
import { Reveal } from "@/components/Reveal";

export function Latest({ highlights }: { highlights: Highlight[] }) {
  if (highlights.length === 0) return null;

  return (
    <section className="mx-auto max-w-6xl px-6 py-24">
      <Reveal>
        <h2 className="label mb-10 text-accent">Latest</h2>
      </Reveal>
      <div className="divide-y divide-fg/10 border-y border-fg/10">
        {highlights.map((h) => (
          <Reveal key={h.url}>
            <a
              href={h.url}
              className="group flex items-baseline justify-between gap-6 py-5 transition-colors hover:text-accent"
            >
              <span className="flex items-baseline gap-4">
                <span className="label w-14 shrink-0 opacity-60">{h.tag}</span>
                <span className="font-display text-xl">{h.title}</span>
              </span>
              <time dateTime={h.date} className="label shrink-0 opacity-50">
                {h.date}
              </time>
            </a>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
