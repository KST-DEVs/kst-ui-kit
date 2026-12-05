import { useEffect, useState, type ReactNode } from "react";
import { AccentLine, Kicker, btnAccent } from "./shared";

export interface HeroCarouselProps {
  /** Fotos de fondo que van rotando (si falta src, usa un degradado de ejemplo) */
  images: { src?: string; alt?: string }[];
  logo?: ReactNode;
  kicker?: string;
  title: ReactNode;
  subtitle?: string;
  cta?: { label: string; onClick?: () => void };
  /** ms entre fotos (default 6000) */
  interval?: number;
}

/*
 ┌──────────────────────────────────────────────────────────┐
 │  [LOGO]                                  (foto de fondo) │
 │  KICKER                                   ← cambia SOLO  │
 │  Título fijo                                 la foto     │
 │  ───                                                     │
 │  Subtítulo fijo                                          │
 │  ( Botón )                                               │
 │  ▬▬ ── ── ──   ← indicadores (clic para cambiar foto)    │
 └──────────────────────────────────────────────────────────┘
*/

// Degradados distintos para que se note el cambio en las demos sin fotos
const placeholders = [
  "radial-gradient(ellipse at 75% 40%, var(--kst-accent) 0%, transparent 45%), linear-gradient(135deg,#1a1a1a,#000)",
  "radial-gradient(ellipse at 85% 75%, var(--kst-accent) 0%, transparent 40%), linear-gradient(200deg,#262626,#000)",
  "radial-gradient(ellipse at 60% 15%, var(--kst-accent) 0%, transparent 40%), linear-gradient(90deg,#000,#1f1f1f)",
  "radial-gradient(circle at 90% 50%, var(--kst-accent) 0%, transparent 35%), linear-gradient(160deg,#111,#000)",
];

export function HeroCarousel({ images, logo, kicker, title, subtitle, cta, interval = 6000 }: HeroCarouselProps) {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (images.length < 2) return;
    const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const t = setInterval(() => setI((n) => (n + 1) % images.length), interval);
    return () => clearInterval(t);
  }, [images.length, interval, i]); // i: al hacer clic se reinicia el contador

  return (
    <section id="inicio" className="relative -mt-20 h-screen min-h-[640px] overflow-hidden bg-black">
      {/* FONDOS: solo esto cambia (fundido) */}
      {images.map((im, n) => (
        <div
          key={n}
          aria-hidden="true"
          className={`absolute inset-0 transition-opacity duration-1000 ${n === i ? "opacity-100" : "opacity-0"}`}
        >
          {im.src ? (
            <img src={im.src} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="h-full w-full opacity-60" style={{ background: placeholders[n % placeholders.length] }} />
          )}
        </div>
      ))}
      <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-transparent" />

      {/* TEXTO FIJO */}
      <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-center px-6 pt-20">
        <div className="max-w-2xl animate-[kst-rise_0.7s_ease-out_both]">
          {logo && (
            <div data-hero-logo className="mb-10 h-24">
              {logo}
            </div>
          )}
          {kicker && <Kicker>{kicker}</Kicker>}
          <h1 className="mt-5 text-4xl font-bold leading-[1.1] text-white sm:text-6xl">{title}</h1>
          <AccentLine className="mt-8" />
          {subtitle && <p className="mt-8 text-lg text-neutral-200">{subtitle}</p>}
          {cta && (
            <button type="button" onClick={cta.onClick} className={`${btnAccent} mt-10`}>
              {cta.label}
            </button>
          )}
        </div>

        {images.length > 1 && (
          <div className="absolute bottom-12 left-6 flex gap-3">
            {images.map((_, n) => (
              <button
                key={n}
                type="button"
                aria-label={`Ver foto ${n + 1}`}
                aria-current={n === i}
                onClick={() => setI(n)}
                className={`h-1 w-14 rounded-full transition-colors ${n === i ? "bg-[var(--kst-accent)]" : "bg-white/30 hover:bg-white/60"}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
