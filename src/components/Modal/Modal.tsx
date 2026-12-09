import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children?: ReactNode;
  /** Botones del pie (derecha) */
  footer?: ReactNode;
  /** "alertdialog" para confirmaciones peligrosas */
  role?: "dialog" | "alertdialog";
  /** Ancho máximo (default 510px) */
  maxWidth?: number;
}

/*
 ░░░░░░░░░░░░░░░ fondo oscuro (clic = cerrar) ░░░░░░░░░░░░░░░
 ░░  ┌──────────────────────────────────────────┐  ░░
 ░░  │ Eliminar registro                    ✕   │  ░░  ← ✕ igual a la del menú (fondo solo al pasar el mouse)
 ░░  ├──────────────────────────────────────────┤  ░░
 ░░  │ Esta acción no se puede deshacer.        │  ░░
 ░░  ├──────────────────────────────────────────┤  ░░
 ░░  │                 [Cancelar] [Eliminar]    │  ░░
 ░░  └──────────────────────────────────────────┘  ░░
 Se cierra con: ✕ · Esc · clic fuera
*/
export function Modal({ open, onClose, title, children, footer, role = "dialog", maxWidth = 510 }: ModalProps) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose; // oxlint-disable-line react-hooks-js/refs

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    // Foco en el primer botón del pie marcado como data-autofocus, si no en el modal
    const target = ref.current?.querySelector<HTMLElement>("[data-autofocus]") ?? ref.current;
    target?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeRef.current();
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [open]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="kst-anim fixed inset-0 z-[90] flex animate-[kst-fade_0.15s_ease-out] items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={ref}
        tabIndex={-1}
        role={role}
        aria-modal="true"
        aria-labelledby="kst-modal-title"
        aria-describedby="kst-modal-body"
        style={{ maxWidth }}
        className="kst-anim w-full animate-[kst-pop_0.18s_ease-out] rounded-2xl border border-neutral-800 bg-neutral-950 text-neutral-100 shadow-2xl shadow-black outline-none"
      >
        <header className="flex items-center justify-between gap-4 border-b border-neutral-800 px-7 py-4">
          <h2 id="kst-modal-title" className="text-lg font-semibold">
            {title}
          </h2>
          <button
            type="button"
            aria-label="Cerrar"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-neutral-300 transition-colors hover:bg-neutral-800 hover:text-neutral-100"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" className="h-5 w-5" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </header>
        {children && (
          <div id="kst-modal-body" className="border-b border-neutral-800 px-7 py-5 leading-relaxed text-neutral-400">
            {children}
          </div>
        )}
        {footer && <footer className="flex flex-wrap justify-end gap-3 px-7 py-5">{footer}</footer>}
      </div>
    </div>,
    document.body,
  );
}

/** Botón para el pie del modal. tone: neutral | danger | primary */
export function ModalButton({
  children,
  onClick,
  tone = "neutral",
  autoFocus,
}: {
  children: ReactNode;
  onClick?: () => void;
  tone?: "neutral" | "danger" | "primary";
  /** Recibe el foco al abrir (pónlo en "Cancelar" en acciones peligrosas) */
  autoFocus?: boolean;
}) {
  const tones = {
    neutral: "border-neutral-700 text-neutral-200 hover:bg-neutral-900",
    danger: "border-red-500/40 text-red-600 dark:text-red-400 hover:bg-red-500/10",
    primary: "border-red-700 bg-red-700 text-white hover:bg-red-600",
  };
  return (
    <button
      type="button"
      data-autofocus={autoFocus ? "" : undefined}
      onClick={onClick}
      className={`h-11 rounded-lg border px-6 text-sm font-semibold transition-colors ${tones[tone]}`}
    >
      {children}
    </button>
  );
}

/** Confirmación lista para usar (ej. eliminar) */
export function ConfirmDialog({
  open,
  title,
  message = "Esta acción no se puede deshacer.",
  confirmLabel = "Eliminar",
  cancelLabel = "Cancelar",
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      role="alertdialog"
      footer={
        <>
          <ModalButton autoFocus onClick={onCancel}>
            {cancelLabel}
          </ModalButton>
          <ModalButton tone="danger" onClick={onConfirm}>
            {confirmLabel}
          </ModalButton>
        </>
      }
    >
      {message}
    </Modal>
  );
}
