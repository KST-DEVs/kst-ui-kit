import {
  cloneElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { Icon } from "../../icons";
import { Tooltip } from "../Tooltip";

export interface MenuItem {
  id: string;
  label: string;
  /** Ícono a la izquierda (ej. <Icon name="edit" />) */
  icon?: ReactNode;
  /** Texto gris a la derecha (atajo o estado) */
  hint?: string;
  /** Rojo (ej. "Eliminar") */
  danger?: boolean;
  disabled?: boolean;
  /** Línea separadora antes de este ítem */
  dividerBefore?: boolean;
  /** No cierra el menú al elegir (ej. alternar sonidos) */
  keepOpen?: boolean;
  onSelect?: () => void;
}

interface MenuAnchor {
  x: number;
  y: number;
  /** "end" alinea el borde derecho del menú con x (útil pegado a la derecha) */
  align?: "start" | "end";
  /** "top" abre el menú hacia arriba */
  side?: "bottom" | "top";
}

export interface DropdownMenuProps {
  items: MenuItem[];
  /** Contenido del botón. Por defecto: ⋯ */
  trigger?: ReactNode;
  /** Etiqueta del botón y del menú (lectores de pantalla) */
  label?: string;
  /** Texto del tooltip. Por defecto "Más acciones" (solo con el trigger ⋯) */
  tooltip?: string;
  align?: "start" | "end";
  /** Ancho del menú en px (default 240) */
  width?: number;
  disabled?: boolean;
  /** Clases del botón que abre el menú */
  triggerClassName?: string;
}

export interface ContextMenuProps {
  items: MenuItem[];
  /** Elemento donde se puede hacer clic derecho (idealmente enfocable) */
  children: ReactElement;
  /** Etiqueta para lectores de pantalla */
  label?: string;
}

const DEFAULT_TRIGGER =
  "flex h-10 w-10 items-center justify-center rounded-lg border border-neutral-800 text-neutral-300 transition-colors hover:bg-neutral-800 hover:text-neutral-100 disabled:cursor-not-allowed disabled:opacity-50";

/*
  ┌──────────────────┐
  │ 👁  Ver           │  ← botón ⋯ o clic derecho
  │ ✏  Editar        │
  ├──────────────────┤  ← separador
  │ 🗑  Eliminar      │  ← rojo
  └──────────────────┘
  Teclado: ↑ ↓ mover · Enter elegir · Esc cerrar · letras saltar
*/
export function DropdownMenu({
  items,
  trigger,
  label = "Acciones",
  tooltip,
  align = "start",
  width = 240,
  disabled,
  triggerClassName = DEFAULT_TRIGGER,
}: DropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState<MenuAnchor | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLSpanElement>(null);
  const panelId = useId();
  // ArrowUp abre con el último ítem activo; ArrowDown o clic, con el primero
  const [openWith, setOpenWith] = useState<"first" | "last">("first");

  const hide = useCallback(() => setOpen(false), []);

  // Clic fuera del botón y del panel → cerrar
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (wrapRef.current?.contains(target) || panelRef.current?.contains(target)) return;
      hide();
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open, hide]);

  const openFromButton = (withItem: "first" | "last") => {
    const btn = btnRef.current;
    if (!btn || !items.length) return;
    const r = btn.getBoundingClientRect();
    // Si no cabe abajo, se abre hacia arriba
    const side = r.bottom + 280 > window.innerHeight ? "top" : "bottom";
    setAnchor({
      x: align === "end" ? r.right : r.left,
      y: side === "top" ? r.top - 6 : r.bottom + 6,
      align,
      side,
    });
    setOpenWith(withItem);
    setOpen(true);
  };

  const closeAndFocus = useCallback(
    (restoreFocus?: boolean) => {
      if (restoreFocus) btnRef.current?.focus();
      setOpen(false);
    },
    [],
  );

  const button = (
    <button
      ref={btnRef}
      type="button"
      // Con un trigger con texto visible, ese texto es su nombre accesible (WCAG 2.5.3)
      aria-label={trigger ? undefined : label}
      aria-haspopup="menu"
      aria-expanded={open}
      aria-controls={open ? panelId : undefined}
      disabled={disabled || items.length === 0}
      onClick={() => (open ? closeAndFocus(true) : openFromButton("first"))}
      onKeyDown={(e) => {
        if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
          e.preventDefault();
          openFromButton(e.key === "ArrowUp" ? "last" : "first");
        }
      }}
      className={`${triggerClassName} [&[aria-expanded=true]_.kst-chev]:rotate-180`}
    >
      {trigger ?? <Icon name="more-horizontal" size={20} />}
    </button>
  );

  const tip = tooltip ?? (trigger ? undefined : "Más acciones");

  return (
    <span ref={wrapRef} className="relative inline-flex">
      {tip ? <Tooltip text={tip}>{button}</Tooltip> : button}
      {open &&
        anchor &&
        typeof document !== "undefined" &&
        createPortal(
          <MenuPanel
            id={panelId}
            items={items}
            anchor={anchor}
            width={width}
            label={label}
            initialItem={openWith}
            panelRef={panelRef}
            onClose={closeAndFocus}
          />,
          document.body,
        )}
    </span>
  );
}

/*
  Área con menú contextual (clic derecho o Shift+F10).
  ┌──────────────────────────┐
  │ Registro 01        ⋯     │  ← clic derecho aquí
  └──────────────────────────┘
*/
export function ContextMenu({ items, children, label = "Menú contextual" }: ContextMenuProps) {
  const [anchor, setAnchor] = useState<MenuAnchor | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const panelId = useId();

  const hide = useCallback(() => setAnchor(null), []);

  useEffect(() => {
    if (!anchor) return;
    const onDown = (e: MouseEvent) => {
      if (panelRef.current?.contains(e.target as Node)) return;
      hide();
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [anchor, hide]);

  const closeAndFocus = useCallback((restoreFocus?: boolean) => {
    if (restoreFocus) restoreRef.current?.focus?.();
    setAnchor(null);
  }, []);

  const openAt = (x: number, y: number, target?: HTMLElement | null) => {
    restoreRef.current = target ?? (document.activeElement as HTMLElement | null); // oxlint-disable-line react-hooks-js/refs
    setAnchor({ x, y });
  };

  const props = children.props as {
    onContextMenu?: (e: ReactMouseEvent) => void;
    onKeyDown?: (e: ReactKeyboardEvent) => void;
  };

  // oxlint-disable-next-line react-hooks-js/refs
  const child = cloneElement(children as ReactElement<Record<string, unknown>>, {
    onContextMenu: (e: ReactMouseEvent) => {
      props.onContextMenu?.(e);
      if (e.defaultPrevented) return;
      e.preventDefault();
      openAt(e.clientX, e.clientY, e.currentTarget as HTMLElement);
    },
    onKeyDown: (e: ReactKeyboardEvent) => {
      props.onKeyDown?.(e);
      if (e.defaultPrevented) return;
      // El teclado también abre el menú contextual
      if (e.key === "ContextMenu" || (e.shiftKey && e.key === "F10")) {
        e.preventDefault();
        const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
        openAt(r.left + 16, r.top + 16, e.currentTarget as HTMLElement);
      }
    },
  });

  return (
    <>
      {child}
      {anchor &&
        typeof document !== "undefined" &&
        createPortal(
          <MenuPanel
            id={panelId}
            items={items}
            anchor={anchor}
            label={label}
            initialItem="first"
            panelRef={panelRef}
            onClose={closeAndFocus}
          />,
          document.body,
        )}
    </>
  );
}

/* ===== Panel compartido ===== */

function MenuPanel({
  id,
  items,
  anchor,
  width = 240,
  label,
  initialItem,
  panelRef,
  onClose,
}: {
  id: string;
  items: MenuItem[];
  anchor: MenuAnchor;
  width?: number;
  label: string;
  initialItem: "first" | "last";
  panelRef: RefObject<HTMLDivElement | null>;
  onClose: (restoreFocus?: boolean) => void;
}) {
  const ref = panelRef;
  const [active, setActive] = useState(() => {
    const enabled = items.reduce<number[]>((acc, it, i) => (it.disabled ? acc : [...acc, i]), []);
    if (!enabled.length) return -1;
    return initialItem === "last" ? enabled[enabled.length - 1] : enabled[0];
  });
  // Se calcula en el primer render y se ajusta antes de pintar (sin saltos)
  const [coords, setCoords] = useState(() => ({
    left: anchor.align === "end" ? anchor.x - width : anchor.x,
    top: anchor.y,
  }));

  // Mantiene el menú dentro de la pantalla
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const margin = 8;
    const left = Math.min(
      Math.max(margin, anchor.align === "end" ? anchor.x - r.width : anchor.x),
      window.innerWidth - r.width - margin,
    );
    const top = Math.min(
      Math.max(margin, anchor.side === "top" ? anchor.y - r.height : anchor.y),
      window.innerHeight - r.height - margin,
    );
    setCoords((prev) => (prev.left === left && prev.top === top ? prev : { left, top }));
  }, [anchor, ref]);

  // El foco va al panel para que el teclado funcione de inmediato
  useEffect(() => {
    ref.current?.focus();
  }, [ref]);

  // Al hacer scroll o cambiar el tamaño, el ancla deja de ser válida
  useEffect(() => {
    const onScroll = (e: Event) => {
      if (ref.current?.contains(e.target as Node)) return;
      onClose(false);
    };
    const onResize = () => onClose(false);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onResize);
    };
  }, [ref, onClose]);

  const enabledIndexes = items.reduce<number[]>((acc, it, i) => (it.disabled ? acc : [...acc, i]), []);

  const step = (from: number, dir: 1 | -1) => {
    if (!enabledIndexes.length) return -1;
    if (from < 0) return dir === 1 ? enabledIndexes[0] : enabledIndexes[enabledIndexes.length - 1];
    const pos = enabledIndexes.indexOf(from);
    const next = pos < 0 ? 0 : (pos + dir + enabledIndexes.length) % enabledIndexes.length;
    return enabledIndexes[next];
  };

  const choose = (index: number) => {
    const item = items[index];
    if (!item || item.disabled) return;
    if (!item.keepOpen) onClose(true);
    item.onSelect?.();
  };

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => step(i, 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => step(i, -1));
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive(enabledIndexes[0] ?? -1);
    } else if (e.key === "End") {
      e.preventDefault();
      setActive(enabledIndexes[enabledIndexes.length - 1] ?? -1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (active >= 0) choose(active);
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose(true);
    } else if (e.key === "Tab") {
      e.preventDefault();
      onClose(true);
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      // Saltar a la opción que empieza con la letra
      const ch = e.key.toLowerCase();
      const start = Math.max(active, 0);
      for (let k = 1; k <= items.length; k++) {
        const i = (start + k) % items.length;
        if (!items[i].disabled && items[i].label.toLowerCase().startsWith(ch)) {
          setActive(i);
          break;
        }
      }
    }
  };

  return (
    <div
      ref={ref}
      id={id}
      role="menu"
      aria-label={label}
      tabIndex={-1}
      aria-activedescendant={active >= 0 ? `${id}-opt-${active}` : undefined}
      onKeyDown={onKeyDown}
      onContextMenu={(e) => e.preventDefault()}
      style={{ left: coords.left, top: coords.top, width }}
      className="kst-anim kst-scroll fixed z-[80] max-h-[70vh] animate-[kst-fade_0.12s_ease-out] overflow-y-auto rounded-xl border border-neutral-800 bg-neutral-950 p-1.5 text-neutral-100 shadow-2xl shadow-black outline-none"
    >
      {items.map((item, i) => (
        <div key={item.id}>
          {item.dividerBefore && i > 0 && <div role="separator" className="mx-2 my-1.5 border-t border-neutral-800" />}
          <button
            id={`${id}-opt-${i}`}
            type="button"
            role="menuitem"
            tabIndex={-1}
            disabled={item.disabled}
            aria-disabled={item.disabled || undefined}
            onMouseDown={(e) => e.preventDefault()}
            onMouseEnter={() => !item.disabled && setActive(i)}
            onClick={() => choose(i)}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
              item.disabled
                ? "cursor-not-allowed text-neutral-500"
                : item.danger
                  ? "text-red-600 dark:text-red-400"
                  : "text-neutral-200"
            } ${i === active && !item.disabled ? (item.danger ? "bg-red-500/10" : "bg-neutral-800") : ""}`}
          >
            {item.icon && (
              <span className="flex h-5 w-5 shrink-0 items-center justify-center text-neutral-400">{item.icon}</span>
            )}
            <span className="min-w-0 flex-1 truncate">{item.label}</span>
            {item.hint && <span className="shrink-0 text-xs font-semibold text-neutral-500">{item.hint}</span>}
          </button>
        </div>
      ))}
    </div>
  );
}
