import { useEffect, useRef, useState, type ReactNode } from "react";

export interface SplashScreenProps {
  /** Logo del centro (ej. el pulpo KST) */
  logo: ReactNode;
  /** Nombre para lectores de pantalla (no se muestra: el logo ya lo lleva) */
  name?: string;
  tagline?: string;
  /** Tiempo mínimo visible en ms (default 2400) */
  minDuration?: number;
  /**
   * Opcional: mientras sea true la splash sigue visible (ej. cargando datos).
   * Se oculta cuando pase a false y ya se haya cumplido el tiempo mínimo.
   */
  loading?: boolean;
  /** Se llama cuando termina de desaparecer */
  onFinish?: () => void;
}

/*
 ┌──────────────────────────────────┐
 │                                  │
 │            ╭──────╮              │
 │           │   🐙   │  ← anillo rojo que se dibuja
 │            ╰──────╯              │
 │   Equipo de desarrollo de software
 │                                  │
 │            ▬▬▬▬▬▬───             │  ← barra roja de carga
 └──────────────────────────────────┘
*/
export function SplashScreen({
  logo,
  name = "KST-DEVs",
  tagline = "Equipo de desarrollo de software",
  minDuration = 2400,
  loading,
  onFinish,
}: SplashScreenProps) {
  const [minDone, setMinDone] = useState(false);
  const [out, setOut] = useState(false);
  const [gone, setGone] = useState(false);
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;

  useEffect(() => {
    const t = setTimeout(() => setMinDone(true), minDuration);
    return () => clearTimeout(t);
  }, [minDuration]);

  // Empieza a desvanecerse cuando pasó el mínimo y ya no está cargando
  useEffect(() => {
    if (minDone && !loading) setOut(true);
  }, [minDone, loading]);

  // Al terminar el desvanecido se quita del DOM
  useEffect(() => {
    if (!out) return;
    const t = setTimeout(() => {
      setGone(true);
      finishRef.current?.();
    }, 450);
    return () => clearTimeout(t);
  }, [out]);

  if (gone) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Cargando ${name}`}
      className={`kst-splash fixed inset-0 z-[100] flex flex-col items-center justify-center gap-5 bg-black text-center text-neutral-100 ${
        out ? "is-out" : ""
      }`}
      style={{ ["--kst-splash-ms" as string]: `${minDuration - 200}ms` }}
    >
      {/* LOGO + ANILLO */}
      <div className="kst-splash-logo relative flex h-40 w-40 items-center justify-center">
        <svg viewBox="0 0 128 128" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <circle cx="64" cy="64" r="60" fill="none" stroke="#262626" strokeWidth="2" />
          <circle
            className="kst-splash-ring"
            cx="64"
            cy="64"
            r="60"
            fill="none"
            stroke="#dc2626"
            strokeWidth="3"
            strokeLinecap="round"
            transform="rotate(-90 64 64)"
          />
        </svg>
        <div className="kst-splash-core flex h-28 w-28 items-center justify-center">{logo}</div>
      </div>

      {tagline && <p className="kst-splash-tag text-sm text-neutral-500">{tagline}</p>}

      {/* BARRA DE CARGA */}
      <div className="absolute bottom-12 left-1/2 h-[3px] w-32 -translate-x-1/2 overflow-hidden rounded-full bg-neutral-800">
        <i className="kst-splash-bar block h-full w-0 rounded-full bg-red-600" />
      </div>
    </div>
  );
}
