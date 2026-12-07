export type ProgressStatus = "active" | "done" | "canceled";

export interface ProgressBarProps {
  /**
   * determinate: se sabe cuánto falta (value 0–100)
   * indeterminate: no se sabe, la barra se desliza
   * countdown: se vacía en `duration` ms (ej. antes de que algo desaparezca)
   */
  mode?: "determinate" | "indeterminate" | "countdown";
  value?: number;
  status?: ProgressStatus;
  duration?: number;
  /** Texto a la izquierda arriba de la barra (ej. nombre del archivo) */
  label?: string;
  /** Texto a la derecha (ej. "45% · 10.8 de 24 MB") */
  meta?: string;
  /** Mensaje debajo (ej. "Subiendo…") */
  message?: string;
  size?: "sm" | "md";
}

/*
  reservas-noviembre.xlsx                 45% · 10.8 de 24 MB
  ▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬──────────────────────
  Subiendo…
  rojo = en curso · verde = completo · gris = cancelado
*/
export function ProgressBar({
  mode = "determinate",
  value = 0,
  status = "active",
  duration = 4000,
  label,
  meta,
  message,
  size = "md",
}: ProgressBarProps) {
  const color = status === "done" ? "bg-green-600" : status === "canceled" ? "bg-neutral-500" : "bg-red-600";
  const pct = Math.max(0, Math.min(100, value));

  return (
    <div className="w-full">
      {(label || meta) && (
        <div className="mb-2 flex justify-between gap-3 text-sm">
          <span className="truncate font-medium text-neutral-100">{label}</span>
          <span className="shrink-0 tabular-nums text-neutral-400">{meta}</span>
        </div>
      )}
      <div
        role="progressbar"
        aria-label={label ?? "Progreso"}
        aria-valuemin={mode === "determinate" ? 0 : undefined}
        aria-valuemax={mode === "determinate" ? 100 : undefined}
        aria-valuenow={mode === "determinate" ? Math.round(pct) : undefined}
        aria-busy={mode !== "determinate" || undefined}
        className={`relative w-full overflow-hidden rounded-full bg-neutral-800 ${size === "sm" ? "h-1.5" : "h-2.5"}`}
      >
        {mode === "determinate" && (
          <div className={`h-full rounded-full transition-[width] duration-150 ease-linear ${color}`} style={{ width: `${pct}%` }} />
        )}
        {mode === "indeterminate" && (
          <div className={`kst-slide absolute top-0 h-full w-[35%] rounded-full ${color}`} style={{ animation: "kst-slide 1.3s ease-in-out infinite" }} />
        )}
        {mode === "countdown" && (
          <div
            className={`kst-anim h-full w-full origin-left rounded-full ${color}`}
            style={{ animation: `kst-shrink ${duration}ms linear forwards` }}
          />
        )}
      </div>
      {message && (
        <p role="status" className={`mt-2 text-sm ${status === "done" ? "text-green-500" : "text-neutral-400"}`}>
          {message}
        </p>
      )}
    </div>
  );
}
