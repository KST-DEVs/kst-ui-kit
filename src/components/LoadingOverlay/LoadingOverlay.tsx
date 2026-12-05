import { useEffect, useRef, type ReactNode } from "react";
import { Spinner } from "../Spinner";

export interface LoadingOverlayProps {
  /** true mientras se procesa */
  active: boolean;
  /** Mensaje principal (ej. "Procesando pago…"). Sin mensaje = solo spinner */
  message?: string;
  /** Texto pequeño debajo (default "No cierres esta pantalla") */
  hint?: string;
  /** Pasos totales y paso actual (0, 1, 2…) para mostrar las rayitas de avance */
  steps?: number;
  step?: number;
  /** Desenfoca el fondo (default true) */
  blur?: boolean;
  /** Cubre toda la pantalla en lugar de solo su contenedor */
  fullscreen?: boolean;
  /** Lo que queda detrás (se bloquea: no se puede hacer clic ni Tab) */
  children?: ReactNode;
}

/*
 ┌──────────────────────────────────────┐
 │░░░░░░░ contenido bloqueado ░░░░░░░░░░│
 │░░░░  ┌──────────────────────────┐ ░░░│
 │░░░░  │          ◠               │ ░░░│
 │░░░░  │   Procesando pago…       │ ░░░│
 │░░░░  │ No cierres esta pantalla │ ░░░│
 │░░░░  │      ▬▬ ▬▬ ──            │ ░░░│ ← pasos
 │░░░░  └──────────────────────────┘ ░░░│
 └──────────────────────────────────────┘
 Como un modal, pero sin botones: el usuario solo espera.
*/
export function LoadingOverlay({
  active,
  message,
  hint = "No cierres esta pantalla",
  steps,
  step = 0,
  blur = true,
  fullscreen = false,
  children,
}: LoadingOverlayProps) {
  const bg = useRef<HTMLDivElement>(null);

  // El fondo queda inerte: sin clics ni Tab mientras carga
  useEffect(() => {
    const el = bg.current as (HTMLDivElement & { inert?: boolean }) | null;
    if (el) el.inert = active;
  }, [active]);

  return (
    <div className="relative">
      <div ref={bg} aria-busy={active}>
        {children}
      </div>

      {active && (
        <div
          role="status"
          aria-live="polite"
          className={`kst-anim ${fullscreen ? "fixed" : "absolute"} inset-0 z-[95] flex animate-[kst-fade_0.2s_ease-out] cursor-progress items-center justify-center rounded-[inherit] bg-black/60 ${
            blur ? "backdrop-blur-sm" : ""
          }`}
        >
          {message ? (
            <div className="flex min-w-60 flex-col items-center gap-3 rounded-2xl border border-neutral-800 bg-neutral-950 px-8 py-7 text-center shadow-2xl shadow-black">
              <Spinner size={36} />
              <b className="font-semibold text-neutral-100">{message}</b>
              {hint && <small className="text-neutral-400">{hint}</small>}
              {steps && steps > 1 && (
                <div className="mt-1 flex gap-1.5" aria-hidden="true">
                  {Array.from({ length: steps }, (_, k) => (
                    <i key={k} className={`h-1 w-6 rounded-full transition-colors ${k <= step ? "bg-red-600" : "bg-neutral-700"}`} />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <>
              <span className="text-white"><Spinner inherit size={40} /></span>
              <span className="sr-only">Procesando…</span>
            </>
          )}
        </div>
      )}
    </div>
  );
}
