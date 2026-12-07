import { useState, type ReactNode } from "react";
import { WarningTriangle } from "../../icons/WarningTriangle";

export type AlertType = "info" | "success" | "warning" | "error";

export interface AlertProps {
  type?: AlertType;
  title: string;
  children?: ReactNode;
  /** Muestra el botón ✕ para cerrar */
  dismissible?: boolean;
  /** Se llama al cerrar (si lo controlas desde fuera) */
  onClose?: () => void;
  className?: string;
}

const styles: Record<
  AlertType,
  { icon: ReactNode; iconBg: string; border: string; bg: string; title: string; text: string }
> = {
  info: {
    iconBg: "bg-blue-600",
    border: "border-neutral-700",
    bg: "bg-neutral-900/80",
    title: "text-neutral-100",
    text: "text-neutral-400",
    icon: <path d="M12 16v-4M12 8h.01" />,
  },
  success: {
    iconBg: "bg-green-600",
    border: "border-green-500/30",
    bg: "bg-green-500/10",
    title: "text-neutral-100",
    text: "text-neutral-300",
    icon: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  },
  warning: {
    iconBg: "bg-amber-500",
    border: "border-amber-500/30",
    bg: "bg-amber-500/10",
    title: "text-neutral-100",
    text: "text-neutral-300",
    icon: <path d="M12 7v6M12 17h.01" />,
  },
  error: {
    iconBg: "bg-red-600",
    border: "border-red-500/30",
    bg: "bg-red-500/10",
    title: "text-neutral-100",
    text: "text-neutral-300",
    icon: <path d="M7.5 7.5l9 9M16.5 7.5l-9 9" />,
  },
};

/*
  Banner/alerta dentro de la pantalla (no flotante).
  ┌──────────────────────────────────────────────────────────┐
  │ (i)  Título del aviso                                 ✕  │
  │      Texto opcional con más detalle.                     │
  └──────────────────────────────────────────────────────────┘
*/
export function Alert({ type = "info", title, children, dismissible = true, onClose, className = "" }: AlertProps) {
  const [closed, setClosed] = useState(false);
  if (closed) return null;

  const s = styles[type];
  const close = () => {
    setClosed(true);
    onClose?.();
  };

  return (
    <div
      role={type === "error" || type === "warning" ? "alert" : "status"}
      className={`flex w-full items-center gap-4 rounded-xl border px-4 py-4 ${s.border} ${s.bg} ${className}`}
    >
      {type === "warning" ? (
        <WarningTriangle size={32} />
      ) : (
        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${s.iconBg}`}>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="#fff"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
            aria-hidden="true"
          >
            {s.icon}
          </svg>
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className={`font-semibold leading-tight ${s.title}`}>{title}</p>
        {children && <div className={`mt-1 text-sm leading-relaxed ${s.text}`}>{children}</div>}
      </div>
      {dismissible && (
        <button
          type="button"
          aria-label="Cerrar aviso"
          onClick={close}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-neutral-400 hover:bg-neutral-800 hover:text-neutral-100"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="h-4 w-4" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      )}
    </div>
  );
}
