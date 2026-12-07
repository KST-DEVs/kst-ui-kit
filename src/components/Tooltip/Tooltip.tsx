import { cloneElement, useEffect, useId, useRef, useState, type ReactElement } from "react";
import { createPortal } from "react-dom";

export type TooltipSide = "top" | "right" | "bottom" | "left";

export interface TooltipProps {
  /** Texto corto (una línea si se puede) */
  text: string;
  /** Atajo de teclado opcional (ej. "Ctrl C") */
  kbd?: string;
  side?: TooltipSide;
  /** ms antes de aparecer con el mouse (default 350). Con teclado aparece al instante */
  delay?: number;
  /** El contenedor ocupa todo el ancho (para textos cortados con "…") */
  block?: boolean;
  /** Un solo elemento (botón, ícono, texto) */
  children: ReactElement<{ "aria-describedby"?: string }>;
}

/*
            ┌──────────────────────┐
            │ Editar registro  [E] │   ← claro sobre fondo oscuro, con flecha
            └──────────┬───────────┘
                     ┌─▼─┐
                     │ ✏ │
                     └───┘
 · Mouse: aparece con un pequeño retraso · Teclado (Tab): al instante · Esc lo cierra
 · Se dibuja encima de todo (no lo corta el scroll de tablas o menús)
*/
export function Tooltip({ text, kbd, side = "top", delay = 350, block, children }: TooltipProps) {
  const id = useId();
  const ref = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

  const place = () => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    const gap = 10;
    const map = {
      top: { x: r.left + r.width / 2, y: r.top - gap },
      bottom: { x: r.left + r.width / 2, y: r.bottom + gap },
      left: { x: r.left - gap, y: r.top + r.height / 2 },
      right: { x: r.right + gap, y: r.top + r.height / 2 },
    };
    setPos(map[side]);
  };
  const show = (ms: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(place, ms);
  };
  const hide = () => {
    clearTimeout(timer.current);
    setPos(null);
  };

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!pos) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && hide();
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", hide, true);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", hide, true);
    };
  }, [pos]);

  const translate = { top: "-50%,-100%", bottom: "-50%,0", left: "-100%,-50%", right: "0,-50%" }[side];
  const arrow = {
    top: "left-1/2 -bottom-1 -translate-x-1/2",
    bottom: "left-1/2 -top-1 -translate-x-1/2",
    left: "top-1/2 -right-1 -translate-y-1/2",
    right: "top-1/2 -left-1 -translate-y-1/2",
  }[side];

  return (
    <span
      ref={ref}
      className={block ? "block" : "inline-flex"}
      onMouseEnter={() => show(delay)}
      onMouseLeave={hide}
      onFocus={() => show(0)}
      onBlur={hide}
    >
      {cloneElement(children, { "aria-describedby": pos ? id : undefined })}
      {pos &&
        typeof document !== "undefined" &&
        createPortal(
          <span
            role="tooltip"
            id={id}
            style={{ left: pos.x, top: pos.y, transform: `translate(${translate})` }}
            className="kst-anim pointer-events-none fixed z-[110] w-max max-w-60 animate-[kst-fade_0.12s_ease-out] rounded-lg bg-neutral-100 px-2.5 py-1.5 text-center text-[13px] font-medium leading-snug text-neutral-900 shadow-lg shadow-black/40"
          >
            {text}
            {kbd && <kbd className="ml-2 rounded bg-black/10 px-1.5 py-px font-sans text-[11px]">{kbd}</kbd>}
            <span className={`absolute h-2 w-2 rotate-45 bg-neutral-100 ${arrow}`} />
          </span>,
          document.body,
        )}
    </span>
  );
}
