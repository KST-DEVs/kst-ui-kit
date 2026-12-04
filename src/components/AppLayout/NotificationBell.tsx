import { useCallback, useRef, useState } from "react";
import { useDismiss } from "./useDismiss";

export interface AppNotification {
  id: string;
  title: string;
  description?: string;
  /** Texto de fecha ya formateado (ej. "3/12/26, 12:41 a. m.") */
  date?: string;
  read?: boolean;
  /** Tipo en mayúsculas sobre el título (ej. "LOTES BLOQUEADOS POR VENCIMIENTO") */
  type?: string;
  /** Empresa relacionada */
  company?: string;
}

export interface NotificationBellProps {
  notifications: AppNotification[];
  onSelect?: (id: string) => void;
  onViewAll?: () => void;
}

/*
            ┌────┐
            │ 🔔 │(1)
            └────┘
 ┌──────────────────────────────┐
 │ Notificaciones    1 sin leer │
 │ ● Título                     │
 │   Descripción…               │
 │   3/12/26, 12:41 a. m.       │
 │ ──────────────────────────── │
 │ Ver todas las notificaciones │
 └──────────────────────────────┘
*/
export function NotificationBell({ notifications, onSelect, onViewAll }: NotificationBellProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  const unread = notifications.filter((n) => !n.read).length;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={`Notificaciones (${unread} sin leer)`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`relative flex h-14 w-14 items-center justify-center rounded-xl border bg-neutral-900 text-neutral-200 hover:bg-neutral-800 ${
          open ? "border-neutral-300" : "border-neutral-700"
        }`}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
          <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {unread > 0 && (
          <span className="absolute -right-2 -top-2 flex h-6 min-w-6 items-center justify-center rounded-full border-2 border-neutral-950 bg-red-600 px-1 text-xs font-bold text-white">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-96 max-w-[90vw] rounded-xl border border-neutral-800 bg-neutral-950 shadow-2xl shadow-black"
        >
          <div className="flex items-center justify-between px-5 pb-2 pt-4">
            <p className="font-semibold">Notificaciones</p>
            <p className="text-xs font-semibold text-neutral-500">{unread} sin leer</p>
          </div>

          <div className="kst-scroll max-h-96 space-y-1 overflow-y-auto px-2 pb-2">
            {notifications.length === 0 && (
              <p className="px-3 py-6 text-center text-sm text-neutral-500">No tienes notificaciones</p>
            )}
            {notifications.map((n) => (
              <button
                key={n.id}
                type="button"
                role="menuitem"
                onClick={() => {
                  onSelect?.(n.id);
                  setOpen(false);
                }}
                className={`flex w-full gap-3 rounded-lg px-3 py-3 text-left transition-colors ${
                  n.read ? "hover:bg-neutral-900" : "bg-neutral-800/70 hover:bg-neutral-800"
                }`}
              >
                <span
                  className={`mt-2 h-2 w-2 shrink-0 rounded-full ${n.read ? "bg-transparent" : "bg-red-600"}`}
                />
                <span className="min-w-0 flex-1">
                  <span className={`block text-sm ${n.read ? "text-neutral-300" : "font-semibold text-white"}`}>
                    {n.title}
                  </span>
                  {n.description && (
                    <span className="block truncate text-sm text-neutral-400">{n.description}</span>
                  )}
                  {n.date && <span className="mt-1 block text-xs text-neutral-500">{n.date}</span>}
                </span>
              </button>
            ))}
          </div>

          {onViewAll && (
            <>
              <div className="mx-3 border-t border-neutral-800" />
              <button
                type="button"
                onClick={() => {
                  onViewAll();
                  setOpen(false);
                }}
                className="w-full rounded-b-xl px-5 py-3 text-left text-sm text-neutral-200 hover:bg-neutral-900"
              >
                Ver todas las notificaciones
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
