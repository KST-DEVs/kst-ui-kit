import { Icon, SectionHeading } from "./shared";

export interface ServicePackage {
  name: string;
  /** Ej. "S/ 250" o "Desde S/ 400" */
  price?: string;
  description?: string;
  features: string[];
  /** Resaltado como "Más pedido" */
  highlighted?: boolean;
}

export interface ServicesSectionProps {
  kicker?: string;
  title: string;
  packages: ServicePackage[];
  ctaLabel?: string;
  onSelect?: (name: string) => void;
}

/*
 SERVICIOS · Nuestros paquetes
 ┌──────────┐ ┏━━━━━━━━━━┓ ┌──────────┐
 │ Básico   │ ┃ Premium  ┃ │ Completo │
 │ S/ 150   │ ┃ S/ 300   ┃ │ S/ 500   │
 │ ✓ …      │ ┃ ✓ …      ┃ │ ✓ …      │
 │ [Elegir] │ ┃ [Elegir] ┃ │ [Elegir] │
 └──────────┘ ┗━━━━━━━━━━┛ └──────────┘
               ↑ más pedido
*/
export function ServicesSection({ kicker = "Servicios", title, packages, ctaLabel = "Lo quiero", onSelect }: ServicesSectionProps) {
  return (
    <section id="servicios" className="scroll-mt-20 flex min-h-[calc(100vh-5rem)] flex-col justify-center bg-[#0b0b0d] py-24 text-white">
      <div className="mx-auto w-full max-w-7xl px-6">
        <div className="flex flex-col items-center text-center [&_span]:mx-auto">
          <SectionHeading kicker={kicker} title={title} />
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {packages.map((p) => (
            <div
              key={p.name}
              className={`relative flex flex-col rounded-2xl border p-8 ${
                p.highlighted ? "border-[var(--kst-accent)] bg-[var(--kst-accent)]/5" : "border-neutral-800 bg-neutral-950"
              }`}
            >
              {p.highlighted && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[var(--kst-accent)] px-3 py-1 text-xs font-bold text-[var(--kst-accent-ink)]">
                  Más pedido
                </span>
              )}
              <h3 className="text-xl font-bold">{p.name}</h3>
              {p.price && <p className="mt-3 text-3xl font-bold text-[var(--kst-accent)]">{p.price}</p>}
              {p.description && <p className="mt-3 text-neutral-400">{p.description}</p>}
              <ul className="mt-6 flex-1 space-y-3">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-3 text-neutral-300">
                    <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-[var(--kst-accent)]" /> {f}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => onSelect?.(p.name)}
                className={`mt-8 h-12 rounded-full text-sm font-semibold transition ${
                  p.highlighted
                    ? "bg-[var(--kst-accent)] text-[var(--kst-accent-ink)] hover:brightness-110"
                    : "border border-neutral-700 text-neutral-200 hover:border-[var(--kst-accent)] hover:text-[var(--kst-accent)]"
                }`}
              >
                {ctaLabel}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
