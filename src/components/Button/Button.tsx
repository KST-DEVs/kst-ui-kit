import type { ButtonHTMLAttributes } from "react";
import { Spinner } from "../Spinner";

type Variant = "primary" | "secondary" | "danger" | "ghost";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  /** Muestra spinner, bloquea el botón (evita doble clic) */
  loading?: boolean;
  /** Texto mientras carga (ej. "Guardando…") */
  loadingText?: string;
}

const variants: Record<Variant, string> = {
  primary: "bg-red-700 text-white hover:bg-red-600",
  secondary: "border border-neutral-700 bg-neutral-900 text-neutral-100 hover:bg-neutral-800",
  danger: "border border-red-500/40 text-red-700 dark:text-red-400 hover:bg-red-500/10",
  ghost: "text-neutral-300 hover:bg-neutral-900 hover:text-neutral-100",
};

/*
  [ Guardar ]  →  [ ◠ Guardando… ]  →  toast "✓ Cambios guardados" (abajo a la derecha)
*/
export function Button({ variant = "primary", loading, loadingText, className = "", children, disabled, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`inline-flex h-11 min-w-28 items-center justify-center gap-2.5 rounded-lg px-5 text-sm font-semibold transition-colors disabled:opacity-60 ${
        loading ? "cursor-progress" : "disabled:cursor-not-allowed"
      } ${variants[variant]} ${className}`}
      {...props}
    >
      {loading && <Spinner inherit size={16} />}
      {loading && loadingText ? loadingText : children}
    </button>
  );
}
