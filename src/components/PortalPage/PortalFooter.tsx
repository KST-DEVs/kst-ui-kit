import type { ReactNode } from "react";
import type { SocialLink } from "./shared";
import type { PortalNavLink } from "./PortalNavbar";

export interface PortalFooterProps {
  logo?: ReactNode;
  tagline?: string;
  brand: string;
  socials?: SocialLink[];
  links?: PortalNavLink[];
  /** Líneas de contacto (teléfonos, correo, dirección, horario) */
  contactLines?: string[];
  /** Texto de crédito (default "Desarrollado por KST-DEVs") */
  credit?: string;
  onNavigate?: (id: string) => void;
}

/*
 [LOGO]               EXPLORA          CONTACTO
 Lema                 Inicio           +51 …
 Instagram Facebook   Contáctanos      correo@…
                      …                Dirección…
 ─────────────────────────────────────────────────
 © 2026 Marca. Todos los derechos…   Desarrollado por KST-DEVs
*/
export function PortalFooter({
  logo,
  tagline,
  brand,
  socials = [],
  links = [],
  contactLines = [],
  credit = "Desarrollado por KST-DEVs",
  onNavigate,
}: PortalFooterProps) {
  return (
    <footer className="bg-[#0b0b0d] text-neutral-300">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 md:grid-cols-3">
        <div>
          {logo && <div className="h-16">{logo}</div>}
          {tagline && <p className="mt-6">{tagline}</p>}
          {socials.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-5">
              {socials.map((s) => (
                <a key={s.name} href={s.href} target="_blank" rel="noreferrer" className="hover:text-[var(--kst-accent)]">
                  {s.name}
                </a>
              ))}
            </div>
          )}
        </div>

        {links.length > 0 && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--kst-accent)]">Explora</p>
            <ul className="mt-6 space-y-3">
              {links.map((l) => (
                <li key={l.id}>
                  <button type="button" onClick={() => onNavigate?.(l.id)} className="hover:text-white">
                    {l.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {contactLines.length > 0 && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--kst-accent)]">Contacto</p>
            <ul className="mt-6 space-y-3">
              {contactLines.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 border-t border-white/10 px-6 py-6 text-sm sm:flex-row">
        <p>
          © {new Date().getFullYear()} {brand}. Todos los derechos reservados.
        </p>
        <p className="text-neutral-500">{credit}</p>
      </div>
    </footer>
  );
}
