export interface SpinnerProps {
  /** ring: círculo que gira · dots: 3 puntos que saltan · pulse: punto que late */
  variant?: "ring" | "dots" | "pulse";
  /** Tamaño en px (default 20) */
  size?: number;
  /** Usa el color del texto (currentColor). Si no, rojo KST */
  inherit?: boolean;
  /** Texto para lectores de pantalla */
  label?: string;
}

/*
   ◠        • • •       ◉
  ring      dots      pulse
  Para esperas cortas y de duración incierta (guardar, enviar, buscar).
  · Si se sabe el avance → ProgressBar
  · Si carga una pantalla entera → Skeleton
*/
export function Spinner({ variant = "ring", size = 20, inherit = false, label }: SpinnerProps) {
  const color = inherit ? "" : "text-red-500";

  const el =
    variant === "dots" ? (
      <span className={`kst-dots inline-flex items-center ${color}`} style={{ gap: size / 3 }}>
        {[0, 1, 2].map((k) => (
          <i
            key={k}
            className="block rounded-full bg-current"
            style={{ width: size / 2, height: size / 2, animation: `kst-bounce 1s ease-in-out ${k * 0.15}s infinite` }}
          />
        ))}
      </span>
    ) : variant === "pulse" ? (
      <span
        className={`kst-pulse-dot inline-block rounded-full bg-current ${color}`}
        style={{ width: size, height: size, animation: "kst-pulse-ring 1.1s ease-in-out infinite" }}
      />
    ) : (
      <span
        className={`inline-block shrink-0 animate-spin rounded-full border-current border-t-current ${color}`}
        style={{
          width: size,
          height: size,
          borderWidth: Math.max(2, Math.round(size / 7)),
          borderColor: "color-mix(in srgb, currentColor 25%, transparent)",
          borderTopColor: "currentColor",
          animationDuration: "0.8s",
        }}
      />
    );

  return label ? (
    <span role="status" className="inline-flex">
      {el}
      <span className="sr-only">{label}</span>
    </span>
  ) : (
    <span aria-hidden="true" className="inline-flex">
      {el}
    </span>
  );
}
