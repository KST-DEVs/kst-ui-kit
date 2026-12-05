import { Icon, SectionHeading } from "./shared";

export interface Testimonial {
  quote: string;
  name: string;
  role?: string;
}

export interface TestimonialsSectionProps {
  kicker?: string;
  title: string;
  items: Testimonial[];
}

/*
 TESTIMONIOS · Lo que dicen nuestros clientes
 ┌────────────┐ ┌────────────┐ ┌────────────┐
 │ ❝ texto…   │ │ ❝ texto…   │ │ ❝ texto…   │
 │ (AB) Nombre│ │ (CD) Nombre│ │ (EF) Nombre│
 └────────────┘ └────────────┘ └────────────┘
*/
export function TestimonialsSection({ kicker = "Testimonios", title, items }: TestimonialsSectionProps) {
  return (
    <section id="testimonios" className="scroll-mt-20 flex min-h-[calc(100vh-5rem)] flex-col justify-center bg-neutral-50 py-24 text-neutral-900">
      <div className="mx-auto w-full max-w-7xl px-6">
        <div className="flex flex-col items-center text-center [&_span]:mx-auto">
          <SectionHeading kicker={kicker} title={title} light />
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((t) => (
            <figure key={t.name} className="flex flex-col rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm">
              <Icon name="quote" className="h-8 w-8 text-[var(--kst-accent)]" />
              <blockquote className="mt-4 flex-1 text-lg leading-relaxed text-neutral-600">{t.quote}</blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--kst-accent)] text-sm font-bold text-[var(--kst-accent-ink)]">
                  {t.name
                    .split(" ")
                    .map((w) => w[0])
                    .slice(0, 2)
                    .join("")
                    .toUpperCase()}
                </span>
                <span>
                  <span className="block font-semibold">{t.name}</span>
                  {t.role && <span className="block text-sm text-neutral-500">{t.role}</span>}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
