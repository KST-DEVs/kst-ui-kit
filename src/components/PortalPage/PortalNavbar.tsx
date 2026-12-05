import { useState, type ReactNode } from "react";

export interface PortalNavLink {
  id: string;
  label: string;
}

export interface PortalNavbarProps {
  logo?: ReactNode;
  links: PortalNavLink[];
  activeId?: string;
  /** true cuando se hizo scroll: la barra se vuelve sólida */
  solid?: boolean;
  /**
   * REGLA: el logo de la barra solo aparece cuando el logo del contenido (hero)
   * ya no se ve. Nunca deben verse los dos logos a la vez.
   */
  showLogo?: boolean;
  onNavigate: (id: string) => void;
  onLogin?: () => void;
  loginLabel?: string;
}

/*
 [logo]                    Inicio  Contáctanos  Ubicación  Nosotros  ( Acceder )
                           ‾‾‾‾‾‾ ← activo (color de acento + subrayado)
*/
export function PortalNavbar({ logo, links, activeId, solid, showLogo, onNavigate, onLogin, loginLabel = "Acceder" }: PortalNavbarProps) {
  const [menu, setMenu] = useState(false);

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-300 ${
        solid || menu ? "border-b border-[var(--kst-accent)]/20 bg-[#0b0b0d]/95 backdrop-blur" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center gap-6 px-6">
        <div aria-hidden={!showLogo} className={`flex h-12 items-center transition-opacity duration-300 ${showLogo ? "opacity-100" : "pointer-events-none opacity-0"}`}>{logo}</div>

        <nav className="ml-auto hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => onNavigate(l.id)}
              className={`relative py-2 text-[15px] transition-colors ${
                activeId === l.id ? "font-semibold text-[var(--kst-accent)]" : "text-neutral-200 hover:text-white"
              }`}
            >
              {l.label}
              {activeId === l.id && <span className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[var(--kst-accent)]" />}
            </button>
          ))}
        </nav>

        {onLogin && (
          <button
            type="button"
            onClick={onLogin}
            className="hidden h-11 items-center rounded-full border-2 border-[var(--kst-accent)] px-6 text-sm font-semibold text-[var(--kst-accent)] transition hover:bg-[var(--kst-accent)] hover:text-[var(--kst-accent-ink)] md:flex"
          >
            {loginLabel}
          </button>
        )}

        <button
          type="button"
          aria-label="Menú"
          onClick={() => setMenu((v) => !v)}
          className="ml-auto flex h-11 w-11 items-center justify-center rounded-xl text-2xl text-neutral-200 hover:bg-white/10 md:hidden"
        >
          {menu ? "✕" : "☰"}
        </button>
      </div>

      {menu && (
        <div className="space-y-1 border-t border-white/10 px-6 py-4 md:hidden">
          {links.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => {
                onNavigate(l.id);
                setMenu(false);
              }}
              className={`block w-full rounded-lg px-3 py-3 text-left ${activeId === l.id ? "text-[var(--kst-accent)]" : "text-neutral-200"}`}
            >
              {l.label}
            </button>
          ))}
          {onLogin && (
            <button type="button" onClick={onLogin} className="mt-2 h-12 w-full rounded-full bg-[var(--kst-accent)] font-semibold text-[var(--kst-accent-ink)]">
              {loginLabel}
            </button>
          )}
        </div>
      )}
    </header>
  );
}
