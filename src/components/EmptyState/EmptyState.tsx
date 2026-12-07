import type { ReactNode } from "react";

export type EmptyKind = "first" | "search" | "offline" | "error" | "locked";

export interface EmptyStateProps {
  /** Ícono predefinido según la causa */
  kind?: EmptyKind;
  /** Ícono propio (reemplaza al de `kind`) */
  icon?: ReactNode;
  title: string;
  text?: string;
  /** Botones: usa EmptyAction */
  children?: ReactNode;
  /** Más compacto (para dentro de tablas o tarjetas) */
  compact?: boolean;
}

/*
            ┌──────┐
            │  ☁̸   │   ← ícono en círculo (acento suave)
            └──────┘
   No pudimos cargar tus datos            ← título claro
   Parece que no hay conexión…            ← motivo + qué hacer
        [ Reintentar ]  Ver ayuda         ← siempre una acción
*/
const icons: Record<EmptyKind, string[]> = {
  first: ["M4 6.5h16v13H4z", "M8 4v4M16 4v4M4 10.5h16", "M12 13.5v4M10 15.5h4"],
  search: ["M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13z", "M15.5 15.5 20 20", "M8.5 8.5l4 4M12.5 8.5l-4 4"],
  offline: ["M7 18.5h9.5a3.5 3.5 0 0 0 .8-6.9A5.5 5.5 0 0 0 6.9 10.2 4.2 4.2 0 0 0 7 18.5z", "M4 4l16 16"],
  error: ["M12 3 2 20h20z", "M12 10v4M12 17h.01"],
  locked: ["M6 11h12v9H6z", "M8.5 11V8a3.5 3.5 0 0 1 7 0v3"],
};

export function EmptyState({ kind = "first", icon, title, text, children, compact }: EmptyStateProps) {
  return (
    <div
      role="status"
      className={`flex animate-[kst-rise_0.3s_ease-out_both] flex-col items-center text-center ${compact ? "px-4 py-8" : "px-6 py-16"}`}
    >
      <div className={`flex items-center justify-center rounded-full bg-red-500/10 text-red-500 ${compact ? "h-16 w-16" : "h-24 w-24"}`}>
        {icon ?? (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={compact ? "h-8 w-8" : "h-11 w-11"} aria-hidden="true">
            {icons[kind].map((d) => (
              <path key={d} d={d} />
            ))}
          </svg>
        )}
      </div>
      <h3 className={`mt-5 font-semibold text-neutral-100 ${compact ? "text-base" : "text-xl"}`}>{title}</h3>
      {text && <p className="mt-2 max-w-sm text-sm leading-relaxed text-neutral-400">{text}</p>}
      {children && <div className="mt-6 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  );
}

/** Botón para EmptyState. variant: primary (rojo) | ghost (solo texto) */
export function EmptyAction({
  children,
  onClick,
  variant = "primary",
  loading,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "ghost";
  loading?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className={
        variant === "primary"
          ? "inline-flex h-11 items-center gap-2 rounded-lg bg-red-700 px-5 text-sm font-semibold text-white hover:bg-red-600 disabled:opacity-60"
          : "inline-flex h-11 items-center rounded-lg px-4 text-sm font-semibold text-red-600 dark:text-red-400 hover:bg-red-500/10"
      }
    >
      {loading && (
        <svg viewBox="0 0 24 24" className="h-4 w-4 animate-spin" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
          <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
      )}
      {children}
    </button>
  );
}
