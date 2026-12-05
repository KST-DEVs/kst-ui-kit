import { Icon, ImageBox, SectionHeading, btnAccent, type SocialLink } from "./shared";

export interface ContactItem {
  icon: "phone" | "mail" | "pin" | "clock";
  label: string;
  value: string;
  href?: string;
}

export interface ContactSectionProps {
  /** 0, 1 o 2 fotos a la izquierda */
  images?: { src?: string; alt?: string }[];
  kicker?: string;
  title: string;
  text?: string;
  /** Número con código de país, sin + ni espacios (ej. "51999999999") */
  whatsapp?: { number: string; message?: string; label?: string };
  items?: ContactItem[];
  socials?: SocialLink[];
}

/*
 ┌────────┐ ┌────────┐   CONTÁCTANOS
 │  foto  │ │  foto  │   Título
 │        │ │        │   ───
 │        │ │        │   Texto
 │        │ │        │   ( 💬 Escribir por WhatsApp )
 │        │ │        │   [📞 TELÉFONO  +51 …       ↗]
 │        │ │        │   [✉ CORREO    correo@…     ↗]
 └────────┘ └────────┘   SÍGUENOS  (Instagram) (Facebook)
*/
export function ContactSection({ images = [], kicker = "Contáctanos", title, text, whatsapp, items = [], socials = [] }: ContactSectionProps) {
  const wa = whatsapp
    ? `https://wa.me/${whatsapp.number}${whatsapp.message ? `?text=${encodeURIComponent(whatsapp.message)}` : ""}`
    : undefined;

  return (
    <section id="contacto" className="scroll-mt-20 flex min-h-[calc(100vh-5rem)] flex-col justify-center bg-white py-24 text-neutral-900">
      <div className={`mx-auto w-full grid max-w-7xl items-center gap-12 px-6 ${images.length ? "lg:grid-cols-[1.2fr_1fr]" : ""}`}>
        {images.length > 0 && (
          <div className={`grid gap-6 ${images.length > 1 ? "grid-cols-2" : ""}`}>
            {images.slice(0, 2).map((im, n) => (
              <div key={n} className="aspect-[4/7]">
                <ImageBox src={im.src} alt={im.alt} />
              </div>
            ))}
          </div>
        )}

        <div>
          <SectionHeading kicker={kicker} title={title} light />
          {text && <p className="mt-6 text-lg text-neutral-500">{text}</p>}

          {wa && (
            <a href={wa} target="_blank" rel="noreferrer" className={`${btnAccent} mt-8`}>
              <Icon name="chat" /> {whatsapp?.label ?? "Escribir por WhatsApp"}
            </a>
          )}

          {items.length > 0 && (
            <div className="mt-10 divide-y divide-neutral-200 border-y border-neutral-200">
              {items.map((it) => (
                <a
                  key={it.label}
                  href={it.href}
                  target={it.href?.startsWith("http") ? "_blank" : undefined}
                  rel="noreferrer"
                  className="flex items-center gap-4 py-5 transition-colors hover:bg-neutral-50"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[var(--kst-accent)]/40 text-[var(--kst-accent)]">
                    <Icon name={it.icon} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold uppercase tracking-[0.2em] text-[var(--kst-accent)]">{it.label}</span>
                    <span className="block truncate text-lg">{it.value}</span>
                  </span>
                  {it.href && <Icon name="arrow" className="h-4 w-4 text-[var(--kst-accent)]" />}
                </a>
              ))}
            </div>
          )}

          {socials.length > 0 && (
            <div className="mt-10">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--kst-accent)]">Síguenos</p>
              <div className="mt-4 flex flex-wrap gap-3">
                {socials.map((s) => (
                  <a
                    key={s.name}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-neutral-300 px-4 py-2 text-sm hover:border-[var(--kst-accent)] hover:text-[var(--kst-accent)]"
                  >
                    {s.name}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
