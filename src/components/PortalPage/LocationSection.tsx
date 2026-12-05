import { Icon, SectionHeading, btnAccent } from "./shared";

export interface LocationSectionProps {
  kicker?: string;
  title?: string;
  address: string;
  schedule?: string;
  reference?: string;
  /** Texto para buscar en Google Maps (ej. "Av. Siempre Viva 123, Lima") */
  mapQuery?: string;
}

/*
 UBICACIÓN                         ┌───────────────────────┐
 Dónde estamos                     │                       │
 ───                               │     (mapa Google)     │
 [📍] DIRECCIÓN  …                 │                       │
 [🕐] HORARIO    …                 │                       │
 [?]  REFERENCIA …                 └───────────────────────┘
 ( ↗ Cómo llegar )
*/
export function LocationSection({ kicker = "Ubicación", title = "Dónde estamos", address, schedule, reference, mapQuery }: LocationSectionProps) {
  const q = encodeURIComponent(mapQuery ?? address);
  const rows = [
    { icon: "pin", label: "Dirección", value: address },
    schedule && { icon: "clock", label: "Horario", value: schedule },
    reference && { icon: "help", label: "Referencia", value: reference },
  ].filter(Boolean) as { icon: string; label: string; value: string }[];

  return (
    <section id="ubicacion" className="scroll-mt-20 flex min-h-[calc(100vh-5rem)] flex-col justify-center bg-[#0b0b0d] py-24 text-white">
      <div className="mx-auto w-full grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-2">
        <div>
          <SectionHeading kicker={kicker} title={title} />
          <div className="mt-10 space-y-7">
            {rows.map((r) => (
              <div key={r.label} className="flex gap-5">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[var(--kst-accent)]/15 text-[var(--kst-accent)]">
                  <Icon name={r.icon} />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--kst-accent)]">{r.label}</p>
                  <p className="mt-1 text-lg text-neutral-200">{r.value}</p>
                </div>
              </div>
            ))}
          </div>
          <a href={`https://www.google.com/maps/dir/?api=1&destination=${q}`} target="_blank" rel="noreferrer" className={`${btnAccent} mt-10`}>
            <Icon name="arrow" className="h-4 w-4" /> Cómo llegar
          </a>
        </div>

        <div className="aspect-[3/2] overflow-hidden rounded-2xl border border-[var(--kst-accent)]/30 bg-neutral-900">
          <iframe
            title={`Mapa: ${address}`}
            src={`https://www.google.com/maps?q=${q}&output=embed`}
            className="h-full w-full"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </section>
  );
}
