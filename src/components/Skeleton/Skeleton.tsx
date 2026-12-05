import type { CSSProperties, ReactNode } from "react";

export type SkeletonAnimation = "shimmer" | "pulse";

/*
 Regla: cada caja imita un elemento real y tiene SU MISMO TAMAÑO,
 así la página no "salta" cuando llegan los datos.
   ( )  círculo = avatar
   ▬▬▬  línea   = texto
   (▬)  píldora = etiqueta / badge
   [ ]  bloque  = imagen / botón
*/

/** Contenedor que anima todo lo que tiene dentro */
export function SkeletonGroup({
  animation = "shimmer",
  label = "Cargando…",
  className = "",
  children,
}: {
  animation?: SkeletonAnimation;
  /** Texto para lectores de pantalla */
  label?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div aria-busy="true" className={`kst-sk-${animation} ${className}`}>
      <span className="sr-only" role="status">
        {label}
      </span>
      {children}
    </div>
  );
}

export interface SkeletonProps {
  shape?: "line" | "circle" | "pill" | "block";
  width?: number | string;
  height?: number | string;
  className?: string;
  style?: CSSProperties;
}

/** Una caja gris. Úsala dentro de SkeletonGroup */
export function Skeleton({ shape = "line", width, height, className = "", style }: SkeletonProps) {
  const defaults: Record<string, CSSProperties> = {
    line: { width: width ?? "100%", height: height ?? 14 },
    circle: { width: width ?? 40, height: height ?? width ?? 40, borderRadius: "9999px", flex: "none" },
    pill: { width: width ?? 72, height: height ?? 24, borderRadius: "9999px", flex: "none" },
    block: { width: width ?? "100%", height: height ?? 120, borderRadius: "0.75rem" },
  };
  return <span aria-hidden="true" className={`kst-sk ${className}`} style={{ ...defaults[shape], ...style }} />;
}

/** Filas de tabla en carga (misma altura que las filas reales) */
export function SkeletonRows({ rows = 5, columns }: { rows?: number; columns: number }) {
  const widths = ["70%", "45%", "60%", "35%", "55%"];
  return (
    <>
      {Array.from({ length: rows }, (_, r) => (
        <tr key={r}>
          {Array.from({ length: columns }, (_, c) => (
            <td key={c} className="px-5 py-4">
              {c === columns - 1 ? (
                <span className="flex justify-center gap-2">
                  <Skeleton shape="block" width={40} height={40} className="!rounded-lg" />
                  <Skeleton shape="block" width={40} height={40} className="!rounded-lg" />
                </span>
              ) : (
                <Skeleton width={widths[(r + c) % widths.length]} height={16} />
              )}
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

/** Lista tipo "avatar + 2 líneas + etiqueta" */
export function SkeletonList({ items = 4 }: { items?: number }) {
  return (
    <div className="divide-y divide-neutral-800">
      {Array.from({ length: items }, (_, k) => (
        <div key={k} className="flex items-center gap-4 px-5 py-4">
          <Skeleton shape="circle" width={44} />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton width={k % 2 ? "45%" : "58%"} height={16} />
            <Skeleton width={k % 2 ? "70%" : "62%"} height={12} />
          </div>
          <Skeleton shape="pill" width={76} />
        </div>
      ))}
    </div>
  );
}
