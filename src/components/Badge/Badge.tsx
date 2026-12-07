import { useEffect, useRef, useState, type ReactNode } from "react";

export interface BadgeProps {
  /** Número a mostrar. 0 = se oculta (salvo `showZero`) */
  count?: number;
  /** Desde este número muestra "99+" (default 99) */
  max?: number;
  /** Solo un punto (hay algo nuevo, sin número) */
  dot?: boolean;
  /** Check verde (completado) */
  done?: boolean;
  showZero?: boolean;
  /** Elemento al que se pega (ícono, botón). Si no se pasa, el badge va en línea */
  children?: ReactNode;
  /** Texto para lectores de pantalla */
  label?: string;
}

/*
  ┌────┐(3)    ┌────┐•     ┌────┐(99+)   ┌────┐(✓)
  │ 🛒 │       │ 💬 │      │ ✉  │        │ ☑  │
  └────┘       └────┘      └────┘        └────┘
  número       punto       tope 99+      completado
  · Al subir el número, el badge hace un pequeño "salto"
*/
export function Badge({ count = 0, max = 99, dot, done, showZero, children, label }: BadgeProps) {
  const prev = useRef(count);
  const [bump, setBump] = useState(false);

  useEffect(() => {
    if (count > prev.current) {
      setBump(true);
      const t = setTimeout(() => setBump(false), 260);
      prev.current = count;
      return () => clearTimeout(t);
    }
    prev.current = count;
  }, [count]);

  const visible = dot || done || count > 0 || showZero;
  const text = done ? "✓" : count > max ? `${max}+` : String(count);

  const badge = visible ? (
    <span
      role={label ? "img" : undefined}
      aria-label={label}
      className={`${children ? "absolute" : "inline-flex"} items-center justify-center rounded-full font-bold leading-none text-white ring-2 ring-neutral-950 ${
        done ? "bg-green-600" : "bg-red-600"
      } ${
        dot
          ? `${children ? "-right-1 -top-1" : ""} flex h-2.5 w-2.5`
          : `${children ? "-right-2 -top-2" : ""} flex h-5 min-w-5 px-1.5 text-[11px]`
      } ${bump ? "kst-bump" : ""}`}
    >
      {!dot && text}
    </span>
  ) : null;

  if (!children) return badge;
  return (
    <span className="relative inline-flex">
      {children}
      {badge}
    </span>
  );
}

export type StatusTone = "success" | "danger" | "warning" | "neutral" | "info";

/** Etiqueta de estado con punto: ● Activo, ● Nueva, ● Pendiente… */
export function StatusBadge({ tone = "neutral", children, dot = true }: { tone?: StatusTone; children: ReactNode; dot?: boolean }) {
  const tones: Record<StatusTone, string> = {
    success: "bg-emerald-500/15 text-emerald-800 dark:text-emerald-400",
    danger: "bg-red-500/15 text-red-700 dark:text-red-400",
    warning: "bg-amber-500/15 text-amber-800 dark:text-amber-400",
    info: "bg-sky-500/15 text-sky-800 dark:text-sky-400",
    neutral: "bg-neutral-800 text-neutral-400",
  };
  return (
    <span className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${tones[tone]}`}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}
