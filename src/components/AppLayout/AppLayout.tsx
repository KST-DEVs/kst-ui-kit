import { useCallback, useRef, useState, type ReactNode } from "react";
import { useDismiss } from "./useDismiss";
import { NotificationBell, type AppNotification } from "./NotificationBell";
import { SidebarNav, type AppModule } from "./SidebarNav";

export interface AppUser {
  name: string;
  role?: string;
  avatarUrl?: string;
}

export interface UserMenuItem {
  id: string;
  label: string;
  /** Texto gris a la derecha (ej. "Activados", "Próximamente") */
  hint?: string;
  disabled?: boolean;
  /** Rojo (ej. "Cerrar sesión") */
  danger?: boolean;
  /** Línea separadora antes de este ítem */
  dividerBefore?: boolean;
  onClick?: () => void;
}

export interface AppLayoutProps {
  /** Logo de la esquina superior izquierda */
  logo: ReactNode;
  /** Logo pequeño (40x40) para el menú cerrado parcialmente */
  logoCollapsed?: ReactNode;
  /** Módulos del menú lateral */
  modules: AppModule[];
  activeModuleId?: string;
  activeScreenId?: string;
  onSelectModule?: (id: string) => void;
  onSelectScreen?: (moduleId: string, screenId: string) => void;
  /** Usuario del header (derecha) */
  user: AppUser;
  /** Opciones del menú desplegable del usuario */
  userMenu?: UserMenuItem[];
  /** Notificaciones (campana del header). Si no se pasa, no se muestra */
  notifications?: AppNotification[];
  onNotificationClick?: (id: string) => void;
  onViewAllNotifications?: () => void;
  /** Contenido opcional del header (título, buscador…) */
  headerContent?: ReactNode;
  /** Visor de contenido */
  children: ReactNode;
  defaultSidebarOpen?: boolean;
}

/*
 ┌──────────────┬───────────────────────────────┐
 │ LOGO      [X]│ HEADER                 (●) USER│
 │              ├───────────────────────────────┤
 ├──────────────┤                              ║│
 │ [Módulo 1]  ║│      VISOR DE CONTENIDO      ║│
 │ [Módulo 2]  ║│                              ║│
 │ [Módulo 3]  ║│                              ║│
 └──────────────┴───────────────────────────────┘
*/
export function AppLayout({
  logo,
  logoCollapsed,
  modules,
  activeModuleId,
  activeScreenId,
  onSelectModule,
  onSelectScreen,
  user,
  userMenu = [],
  notifications,
  onNotificationClick,
  onViewAllNotifications,
  headerContent,
  children,
  defaultSidebarOpen = true,
}: AppLayoutProps) {
  const [open, setOpen] = useState(defaultSidebarOpen);

  return (
    <div className="flex h-screen bg-black text-neutral-100">
      {/* ===== SIDEBAR (abierto: w-72 · cerrado parcial: w-20) ===== */}
      <aside
        className={`flex shrink-0 flex-col border-r border-neutral-800 bg-neutral-950 transition-[width] duration-200 ${
          open ? "w-72" : "w-20"
        }`}
      >
        {/* LOGO */}
        <div
          className={`relative flex shrink-0 items-center justify-center border-b border-neutral-800 ${
            open ? "h-48 p-4" : "h-36 flex-col gap-3"
          }`}
        >
          {!open && (
            <button
              type="button"
              aria-label="Abrir menú"
              title="Abrir menú"
              onClick={() => setOpen(true)}
              className="flex h-11 w-11 items-center justify-center rounded-full text-2xl leading-none text-neutral-300 hover:bg-neutral-800 hover:text-white"
            >
              ☰
            </button>
          )}
          {open ? logo : (logoCollapsed ?? logo)}
          {open && (
            <button
              type="button"
              aria-label="Cerrar menú"
              onClick={() => setOpen(false)}
              className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-md border border-neutral-950 bg-neutral-950 text-neutral-400 hover:text-white"
            >
              ✕
            </button>
          )}
        </div>

        {/* BUSCADOR + MÓDULOS */}
        <SidebarNav
          collapsed={!open}
          onExpand={() => setOpen(true)}
          modules={modules}
          activeModuleId={activeModuleId}
          activeScreenId={activeScreenId}
          onSelectModule={onSelectModule}
          onSelectScreen={onSelectScreen}
        />
      </aside>

      {/* ===== COLUMNA DERECHA ===== */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* HEADER */}
        <header className="flex h-20 shrink-0 items-center gap-4 border-b border-neutral-800 bg-neutral-950 px-6">
          <div className="min-w-0 flex-1">{headerContent}</div>
          {notifications && (
            <NotificationBell
              notifications={notifications}
              onSelect={onNotificationClick}
              onViewAll={onViewAllNotifications}
            />
          )}
          <UserBadge user={user} menu={userMenu} />
        </header>

        {/* VISOR DE CONTENIDO (con scroll) */}
        <main className="kst-scroll flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}

function UserBadge({ user, menu }: { user: AppUser; menu: UserMenuItem[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  const initials = user.name
    .split(" ")
    .map((p) => p.replace(/[^\p{L}]/gu, "")[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex h-14 max-w-xs items-center gap-3 rounded-xl border border-neutral-700 bg-neutral-900 px-3 text-left hover:bg-neutral-800"
      >
        {user.avatarUrl ? (
          <img src={user.avatarUrl} alt={user.name} className="h-10 w-10 shrink-0 rounded-full object-cover" />
        ) : (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-700 text-sm font-semibold text-white">
            {initials}
          </div>
        )}
        <div className="hidden min-w-0 leading-tight sm:block">
          <p className="truncate text-sm font-medium">{user.name}</p>
          {user.role && <p className="truncate text-xs text-neutral-400">{user.role}</p>}
        </div>
        <span
          className={`ml-1 text-xs text-neutral-400 transition-transform ${open ? "rotate-180" : ""}`}
        >
          ▼
        </span>
      </button>

      {open && menu.length > 0 && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-72 rounded-xl border border-neutral-800 bg-neutral-950 py-2 shadow-2xl shadow-black"
        >
          {menu.map((item) => (
            <div key={item.id}>
              {item.dividerBefore && <div className="mx-3 my-2 border-t border-neutral-800" />}
              <button
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onClick={() => {
                  item.onClick?.();
                  if (!item.hint) setOpen(false);
                }}
                className={`flex w-full items-center justify-between px-5 py-3 text-left text-sm transition-colors ${
                  item.danger
                    ? "text-red-500 hover:bg-red-950/40"
                    : item.disabled
                      ? "cursor-not-allowed text-neutral-500"
                      : "text-neutral-200 hover:bg-neutral-900"
                }`}
              >
                <span>{item.label}</span>
                {item.hint && <span className="text-xs font-semibold text-neutral-500">{item.hint}</span>}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
