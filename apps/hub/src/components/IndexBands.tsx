import type { IndexEntry } from "@/lib/content";
import { Reveal } from "@/components/Reveal";

function srcSet(image: string, ext: "avif" | "webp") {
  return [768, 1280, 1920].map((w) => `/images/${image}-${w}.${ext} ${w}w`).join(", ");
}

function Band({ entry }: { entry: IndexEntry }) {
  const soon = entry.status === "soon";

  const inner = (
    <div className="group relative h-[45vh] min-h-[320px] overflow-hidden border-y border-fg/10">
      <picture>
        <source type="image/avif" srcSet={srcSet(entry.image, "avif")} sizes="100vw" />
        <source type="image/webp" srcSet={srcSet(entry.image, "webp")} sizes="100vw" />
        <img
          src={`/images/${entry.image}-1280.jpg`}
          alt=""
          aria-hidden
          loading="lazy"
          className={`absolute inset-0 size-full object-cover transition-all duration-700 ${
            soon
              ? "opacity-20 grayscale"
              : "opacity-55 group-hover:opacity-30 group-hover:scale-[1.04]"
          }`}
        />
      </picture>
      <div className="absolute inset-0 bg-linear-to-r from-bg/70 via-bg/30 to-transparent" />

      <div className="relative z-10 mx-auto flex h-full max-w-6xl items-end justify-between px-6 pb-10">
        <div>
          <p className="label mb-3 text-accent">{entry.number}</p>
          <h3 className="font-display text-[clamp(2.4rem,6vw,4.5rem)] leading-none tracking-tight">
            {entry.title}
          </h3>
          <p
            className={`mt-4 max-w-md transition-all duration-500 ${
              soon ? "opacity-50" : "opacity-0 translate-y-2 group-hover:opacity-80 group-hover:translate-y-0"
            }`}
          >
            {soon ? "Coming soon." : entry.description}
          </p>
        </div>
        {!soon && (
          <span
            aria-hidden
            className="font-display text-4xl opacity-0 transition-all duration-500 group-hover:opacity-100"
          >
            {entry.type === "external" ? "↗" : "→"}
          </span>
        )}
      </div>
    </div>
  );

  if (soon) return <div aria-label={`${entry.title} — coming soon`}>{inner}</div>;
  return (
    <a href={entry.url!} aria-label={`${entry.title} — ${entry.description}`}>
      {inner}
    </a>
  );
}

export function IndexBands({ entries }: { entries: IndexEntry[] }) {
  return (
    <section className="mt-12">
      <Reveal className="mx-auto max-w-6xl px-6 pb-8">
        <h2 className="label text-accent">The Index</h2>
      </Reveal>
      <div>
        {entries.map((entry) => (
          <Reveal key={entry.number}>
            <Band entry={entry} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
