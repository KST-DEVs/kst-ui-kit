import { cloneElement, useCallback, useId, useRef, useState, type ReactElement, type ReactNode } from "react";
import { useDismiss } from "../AppLayout/useDismiss";

export type PopoverSide = "top" | "right" | "bottom" | "left";

export interface PopoverProps {
  /** Contenido del popover */
  content: ReactNode;
  /** Título opcional */
  title?: string;
  side?: PopoverSide;
  /** Elemento que dispara el popover (debe aceptar ref/props) */
  children: ReactElement;
}

/*
  Se abre al clic. Se cierra con Esc o clic fuera.
               ┌────────────────────────┐
               │ Detalle                │
               │ Texto con más info…    │
               └──────────┬─────────────┘
                       [ botón ]
*/
export function Popover({ content, title, side = "bottom", children }: PopoverProps) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLSpanElement>(null);
  const id = useId();
  const close = useCallback(() => setOpen(false), []);
  useDismiss(wrap, open, close);

  const pos = {
    top: "bottom-full left-1/2 mb-2 -translate-x-1/2",
    bottom: "top-full left-1/2 mt-2 -translate-x-1/2",
    left: "right-full top-1/2 mr-2 -translate-y-1/2",
    right: "left-full top-1/2 ml-2 -translate-y-1/2",
  }[side];

  const trigger = cloneElement(children as ReactElement<any>, {
    "aria-haspopup": "dialog",
    "aria-expanded": open,
    "aria-controls": open ? id : undefined,
    onClick: (e: unknown) => {
      (children.props as { onClick?: (e: unknown) => void }).onClick?.(e);
      setOpen((v) => !v);
    },
  });

  return (
    <span ref={wrap} className="relative inline-flex">
      {trigger}
      {open && (
        <div
          id={id}
          role="dialog"
          aria-label={title ?? "Más información"}
          className={`absolute z-50 w-72 rounded-xl border border-neutral-700 bg-neutral-950 p-4 text-sm text-neutral-200 shadow-2xl shadow-black ${pos}`}
        >
          {title && <p className="mb-1 font-semibold text-neutral-100">{title}</p>}
          <div className="leading-relaxed text-neutral-400">{content}</div>
        </div>
      )}
    </span>
  );
}
