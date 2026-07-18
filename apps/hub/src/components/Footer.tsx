import type { SiteContent } from "@/lib/content";
import { Reveal } from "@/components/Reveal";

export function Footer({ site }: { site: SiteContent }) {
  return (
    <footer className="mx-auto max-w-6xl px-6 pb-12 pt-24">
      <Reveal>
        <h2 className="label mb-8 text-accent">About</h2>
        <p className="max-w-2xl font-display text-2xl leading-relaxed md:text-3xl">{site.about}</p>
      </Reveal>

      <Reveal className="mt-20 flex flex-col gap-8 border-t border-fg/10 pt-8 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-wrap gap-6">
          {site.socials.map((s) => (
            <a key={s.label} href={s.url} className="label transition-colors hover:text-accent">
              {s.label}
            </a>
          ))}
          <a href={`mailto:${site.email}`} className="label transition-colors hover:text-accent">
            Email
          </a>
        </div>
        <div className="space-y-1 text-right">
          <p className="label opacity-50">Designed &amp; built from scratch by me.</p>
          <p className="label opacity-50">© {new Date().getFullYear()} {site.name}</p>
        </div>
      </Reveal>
    </footer>
  );
}
