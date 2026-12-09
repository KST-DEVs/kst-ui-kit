import { useCallback, useEffect, useId, useRef, useState, type InputHTMLAttributes, type KeyboardEvent } from "react";
import { useDismiss } from "../AppLayout/useDismiss";
import { Icon } from "../../icons";

const base =
  "h-11 w-full rounded-lg border bg-neutral-900 px-4 text-sm text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:ring-2 disabled:opacity-50";
const ok = "border-neutral-800 focus:border-red-700 focus:ring-red-900/40";
const bad = "border-red-700 focus:border-red-600 focus:ring-red-900/40";

/*
  Etiqueta
  [ valor                         👁 ]   ← 👁 solo en contraseñas
  ⚠ Mensaje de error (rojo) / ayuda (gris)
*/
export function TextField({
  label,
  error,
  hint,
  type = "text",
  className = "",
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; hint?: string }) {
  const id = useId();
  const [show, setShow] = useState(false);
  const isPass = type === "password";
  return (
    <div className={`space-y-1.5 ${className}`}>
      <label htmlFor={id} className="block text-sm text-neutral-400">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={isPass && show ? "text" : type}
          aria-invalid={!!error}
          aria-describedby={error || hint ? `${id}-msg` : undefined}
          className={`${base} ${error ? bad : ok} ${isPass ? "pr-12" : ""}`}
          {...props}
        />
        {isPass && (
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"}
            className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-neutral-500 hover:text-neutral-100"
          >
            <Icon name={show ? "eye-off" : "eye"} />
          </button>
        )}
      </div>
      {(error || hint) && (
        <p id={`${id}-msg`} className={`flex items-center gap-1.5 text-xs ${error ? "text-red-600 dark:text-red-400" : "text-neutral-500"}`}>
          {error && <Icon name="alert-circle" size={14} />}
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

/*
  REGLA 10: nunca el desplegable nativo del navegador (sale azul/blanco y rompe el tema).
  ┌──────────────────────────┐
  │ Administrador          ⌄ │  ← botón (borde rojo al abrir)
  └──────────────────────────┘
  ┌──────────────────────────┐
  │ Administrador          ✓ │  ← elegido: texto rojo + ✓
  │▌Vendedor                 │  ← resaltado (mouse / flechas): fondo gris
  │ Almacén                  │
  └──────────────────────────┘
  Teclado: ↑ ↓ para moverse · Enter elige · Esc cierra · letras saltan a la opción
*/
export function Select({
  value,
  onChange,
  options,
  id,
  invalid,
  placeholder = "Selecciona…",
  disabled,
  ariaLabel,
  placement = "bottom",
}: {
  value: string;
  onChange: (value: string) => void;
  options: [string, string][];
  id?: string;
  invalid?: boolean;
  placeholder?: string;
  disabled?: boolean;
  ariaLabel?: string;
  /** Hacia dónde se abre la lista: "bottom" (default) o "top" (ej. al pie de una tabla) */
  placement?: "bottom" | "top";
}) {
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);
  const listId = useId();
  const close = useCallback(() => setOpen(false), []);
  useDismiss(wrap, open, close);

  const current = options.find(([v]) => v === value);

  useEffect(() => {
    if (open) setHi(Math.max(0, options.findIndex(([v]) => v === value))); // oxlint-disable-line react-hooks-js/set-state-in-effect
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- reset highlight when opening
  }, [open]);

  const pick = (i: number) => {
    onChange(options[i][0]);
    setOpen(false);
  };

  const onKey = (e: KeyboardEvent) => {
    if (!open && ["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      setOpen(true);
      return;
    }
    if (!open) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setHi((h) => Math.min(options.length - 1, h + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setHi((h) => Math.max(0, h - 1)); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(hi); }
    else if (e.key === "Tab") setOpen(false);
    else if (e.key.length === 1) {
      const i = options.findIndex(([, l]) => l.toLowerCase().startsWith(e.key.toLowerCase()));
      if (i >= 0) setHi(i);
    }
  };

  return (
    <div ref={wrap} className="relative">
      <button
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-invalid={invalid}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={onKey}
        className={`${base} ${invalid ? bad : open ? "border-red-700 ring-2 ring-red-900/40" : ok} flex items-center justify-between gap-2 text-left`}
      >
        <span className={`truncate ${current ? "" : "text-neutral-500"}`}>{current ? current[1] : placeholder}</span>
        <Icon name="chevron-down" size={16} className={`text-neutral-500 transition-transform ${open !== (placement === "top") ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <ul
          id={listId}
          role="listbox"
          className={`kst-scroll absolute left-0 right-0 z-50 ${placement === "top" ? "bottom-full mb-1.5" : "top-full mt-1.5"} max-h-64 animate-[kst-fade_0.12s_ease-out] overflow-y-auto rounded-xl border border-neutral-800 bg-neutral-950 py-1.5 shadow-2xl shadow-black`}
        >
          {options.map(([v, l], i) => {
            const sel = v === value;
            return (
              <li
                key={v}
                role="option"
                aria-selected={sel}
                onMouseEnter={() => setHi(i)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => pick(i)}
                className={`mx-1.5 flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm ${
                  i === hi ? "bg-neutral-800" : ""
                } ${sel ? "font-semibold text-red-600 dark:text-red-400" : "text-neutral-200"}`}
              >
                <span className="truncate">{l}</span>
                {sel && <Icon name="check" size={16} />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function SelectField({
  label,
  options,
  value,
  onChange,
  error,
  placeholder,
  className = "",
}: {
  label: string;
  options: [string, string][];
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={`space-y-1.5 ${className}`}>
      <label htmlFor={id} className="block text-sm text-neutral-400">
        {label}
      </label>
      <Select id={id} value={value} onChange={onChange} options={options} invalid={!!error} placeholder={placeholder} />
      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}
