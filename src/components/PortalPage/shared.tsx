import type { CSSProperties, ReactNode } from "react";
import { LazyImage } from "../Lazy";

/** Variables de color de acento del portal (cámbialas por cliente) */
export function accentVars(accent: string, accentInk: string): CSSProperties {
  return { ["--kst-accent" as string]: accent, ["--kst-accent-ink" as string]: accentInk };
}

export const btnAccent =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[var(--kst-accent)] px-7 text-sm font-semibold text-[var(--kst-accent-ink)] shadow-lg shadow-black/20 transition hover:brightness-110";

export function Kicker({ children }: { children: ReactNode }) {
  return <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--kst-accent)]">{children}</p>;
}

export function AccentLine({ className = "" }: { className?: string }) {
  return <span className={`block h-0.5 w-20 bg-gradient-to-r from-[var(--kst-accent)] to-transparent ${className}`} />;
}

export function SectionHeading({ kicker, title, light }: { kicker: string; title: ReactNode; light?: boolean }) {
  return (
    <div>
      <Kicker>{kicker}</Kicker>
      <h2 className={`mt-3 text-3xl font-bold leading-tight sm:text-4xl ${light ? "text-neutral-900" : "text-white"}`}>{title}</h2>
      <AccentLine className="mt-5" />
    </div>
  );
}

/** Imagen con relleno: si no hay src, muestra un degradado (para demos sin fotos) */
export function ImageBox({ src, alt = "", className = "" }: { src?: string; alt?: string; className?: string }) {
  return src ? (
    <LazyImage src={src} alt={alt} aspect="auto" className={`h-full w-full rounded-2xl border border-[var(--kst-accent)]/40 ${className}`} />
  ) : (
    <div
      role="img"
      aria-label={alt || "Imagen de ejemplo"}
      className={`flex h-full w-full items-center justify-center rounded-2xl border border-[var(--kst-accent)]/40 bg-gradient-to-br from-neutral-800 via-neutral-900 to-black text-neutral-600 ${className}`}
    >
      <Icon name="image" className="h-10 w-10" />
    </div>
  );
}

const paths: Record<string, ReactNode> = {
  phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
  pin: <><path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z" /><circle cx="12" cy="10" r="2.5" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  help: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17h.01" /></>,
  chat: <path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-6.4A8 8 0 1 1 21 12z" />,
  arrow: <path d="M7 17 17 7M8 7h9v9" />,
  image: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="m21 16-5-5-9 9" /></>,
  check: <path d="m5 12 4 4 10-10" />,
  quote: <path d="M7 7h4v4c0 3-1.5 5-4 6M15 7h4v4c0 3-1.5 5-4 6" />,
  link: <><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></>,
};

export function Icon({ name, className = "h-5 w-5" }: { name: keyof typeof paths | string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {paths[name] ?? paths.link}
    </svg>
  );
}

export interface SocialLink {
  name: string;
  href: string;
}
