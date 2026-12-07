import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { CommandPalette, buildModuleCommands, useCommandShortcut, type CommandItem } from "../CommandPalette/CommandPalette";
import { useOnlineStatus, useStoredState } from "../../hooks";
import { Tooltip } from "../Tooltip";
import { DropdownMenu } from "../Menu";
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
  /** Mantiene el menú abierto al elegir (ej. alternar sonidos) */
  keepOpen?: boolean;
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
  /** Versión del sistema, se muestra centrada al pie del menú (ej. "v0.1.0") */
  version?: string;
  /**
   * Prefijo para recordar en el navegador el estado del menú
   * (expandido/comprimido y módulos abiertos). null = no recordar.
   */
  storageKey?: string | null;
  /** Búsqueda rápida con Ctrl+K (default true) */
  commandPalette?: boolean;
  /** Se llama al elegir una acción especial en la búsqueda rápida. screenId = null si es del módulo */
  onAction?: (moduleId: string, screenId: string | null, actionId: string) => void;
  /** Comandos extra para la búsqueda rápida (ej. "Cerrar sesión") */
  commands?: CommandItem[];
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
const NO_COMMANDS: CommandItem[] = [];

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
  version,
  storageKey = "kst-sidebar",
  commandPalette = true,
  onAction,
  commands = NO_COMMANDS,
}: AppLayoutProps) {
  // Recuerda si el menú quedó expandido o comprimido
  const [open, setOpen] = useStoredState(storageKey && `${storageKey}-abierto`, defaultSidebarOpen);
  const online = useOnlineStatus();

  // Búsqueda rápida (Ctrl+K)
  const [paletteOpen, setPaletteOpen] = useState(false);
  useCommandShortcut(() => setPaletteOpen((v) => !v), commandPalette);
  const paletteItems = useMemo(
    () => (commandPalette ? [...buildModuleCommands(modules, { onSelectModule, onSelectScreen, onAction }), ...commands] : []),
    [commandPalette, modules, onSelectModule, onSelectScreen, onAction, commands],
  );

  // Celular y tablet (< 1024 px): el menú es un panel deslizable
  const [drawer, setDrawer] = useState(false);
  const closeDrawer = useCallback(() => setDrawer(false), []);
  useEffect(() => {
    if (!drawer) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawer(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [drawer]);

  return (
    <div className="flex h-screen bg-page text-neutral-100">
      {/* ===== SIDEBAR (abierto: w-72 · cerrado parcial: w-20) ===== */}
      <aside
        className={`hidden shrink-0 flex-col border-r border-neutral-800 bg-neutral-950 transition-[width] duration-200 lg:flex ${
          open ? "w-72" : "w-20"
        }`}
      >
        {/* LOGO */}
        <div
          className={`relative flex shrink-0 items-center justify-center border-b border-neutral-800 ${
            open ? "h-56 flex-col px-3 py-2" : "h-36 flex-col gap-3"
          }`}
        >
          {!open && (
            <Tooltip side="right" text="Abrir menú">
            <button
              type="button"
              aria-label="Abrir menú"
              onClick={() => setOpen(true)}
              className="flex h-11 w-11 items-center justify-center rounded-xl text-neutral-400 hover:bg-neutral-800 hover:text-neutral-100"
            >
              {/* Mismo tamaño y grosor que la lupa */}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-5 w-5" aria-hidden="true">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            </Tooltip>
          )}
          {open && (
            <div className="flex h-10 w-full shrink-0 justify-end">
              <Tooltip side="bottom" text="Contraer menú">
              <button
                type="button"
                aria-label="Cerrar menú"
                onClick={() => setOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-neutral-300 transition-colors hover:bg-neutral-800 hover:text-neutral-100"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="h-5 w-5" aria-hidden="true">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
              </Tooltip>
            </div>
          )}
          {open ? <div className="kst-logo-surface flex min-h-0 flex-1 items-center justify-center">{logo}</div> : <div className="kst-logo-surface flex items-center justify-center">{logoCollapsed ?? logo}</div>}
          {/* Espacio inferior del mismo alto que la fila de la ✕: el logo queda centrado (3 bandas iguales arriba/abajo) */}
          {open && <div aria-hidden="true" className="h-10 w-full shrink-0" />}
        </div>

        {/* BUSCADOR + MÓDULOS */}
        <SidebarNav
          storageKey={storageKey && `${storageKey}-modulos`}
          collapsed={!open}
          onExpand={() => setOpen(true)}
          modules={modules}
          activeModuleId={activeModuleId}
          activeScreenId={activeScreenId}
          onSelectModule={onSelectModule}
          onSelectScreen={onSelectScreen}
        />

        {/* VERSIÓN (pie del menú, centrada) */}
        {version && (
          <div className="shrink-0 border-t border-neutral-800 py-3 text-center text-xs tabular-nums text-neutral-500">
            {open ? version : version.replace(/^v?(\d+\.\d+).*/, "v$1")}
          </div>
        )}
      </aside>

      {/* ===== MENÚ EN CELULAR Y TABLET (panel deslizable) =====
          ┌────────────┬─────────┐
          │        ✕   │░░░░░░░░░│ ← fondo oscuro (clic = cerrar)
          │   [LOGO]   │░░░░░░░░░│
          │ 🔍 Buscar  │░░░░░░░░░│
          │ Módulos…   │░░░░░░░░░│
          └────────────┴─────────┘ */}
      {drawer && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <div aria-hidden="true" onClick={closeDrawer} className="kst-anim absolute inset-0 animate-[kst-fade_0.15s_ease-out] bg-black/70 backdrop-blur-sm" />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Menú"
            className="kst-anim absolute inset-y-0 left-0 flex w-72 max-w-[85vw] animate-[kst-drawer_0.2s_ease-out] flex-col border-r border-neutral-800 bg-neutral-950 shadow-2xl shadow-black"
          >
            <div className="relative flex h-44 shrink-0 flex-col items-center justify-center border-b border-neutral-800 px-3 py-2">
              <div className="flex h-10 w-full shrink-0 justify-end">
                <button
                  type="button"
                  aria-label="Cerrar menú"
                  autoFocus
                  onClick={closeDrawer}
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-neutral-300 transition-colors hover:bg-neutral-800 hover:text-neutral-100"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="h-5 w-5" aria-hidden="true">
                    <path d="M6 6l12 12M18 6 6 18" />
                  </svg>
                </button>
              </div>
              <div className="kst-logo-surface flex min-h-0 flex-1 items-center justify-center">{logo}</div>
              <div aria-hidden="true" className="h-6 w-full shrink-0" />
            </div>
            <SidebarNav
              storageKey={storageKey && `${storageKey}-modulos`}
              collapsed={false}
              modules={modules}
              activeModuleId={activeModuleId}
              activeScreenId={activeScreenId}
              onSelectModule={(id) => {
                onSelectModule?.(id);
                // Un módulo sin submódulos se abre directo: cierra el panel
                if (!modules.find((m) => m.id === id)?.screens?.length) closeDrawer();
              }}
              onSelectScreen={(m, s) => {
                onSelectScreen?.(m, s);
                closeDrawer();
              }}
            />
            {version && <div className="shrink-0 border-t border-neutral-800 py-3 text-center text-xs tabular-nums text-neutral-500">{version}</div>}
          </aside>
        </div>
      )}

      {/* ===== COLUMNA DERECHA ===== */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* HEADER */}
        <header className="flex h-16 shrink-0 items-center gap-2 border-b border-neutral-800 bg-neutral-950 px-3 md:h-20 md:gap-4 md:px-6">
          {/* Celular: abre el menú deslizable */}
          <div className="shrink-0 lg:hidden">
          <Tooltip side="bottom" text="Abrir menú">
            <button
              type="button"
              aria-label="Abrir menú"
              aria-expanded={drawer}
              onClick={() => setDrawer(true)}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-neutral-300 hover:bg-neutral-800 hover:text-neutral-100"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-5 w-5" aria-hidden="true">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </Tooltip>
          </div>
          <div className="min-w-0 flex-1">{headerContent}</div>
          {commandPalette && (
            <Tooltip side="bottom" text="Buscar" kbd="Ctrl K">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-keyshortcuts="Control+K"
              className="flex h-11 w-11 shrink-0 items-center justify-center gap-3 rounded-xl border border-neutral-700 bg-neutral-900 text-sm text-neutral-400 transition-colors hover:bg-neutral-800 hover:text-neutral-200 md:h-14 md:w-auto md:px-4"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-5 w-5" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <span className="sr-only md:not-sr-only">Buscar…</span>
              <kbd className="hidden rounded-md border border-neutral-700 px-1.5 py-0.5 font-sans text-xs text-neutral-500 md:inline">Ctrl K</kbd>
            </button>
            </Tooltip>
          )}
          {notifications && (
            <NotificationBell
              notifications={notifications}
              onSelect={onNotificationClick}
              onViewAll={onViewAllNotifications}
            />
          )}
          <UserBadge user={user} menu={userMenu} />
        </header>

        {/* AVISO SIN CONEXIÓN */}
        {!online && (
          <div role="alert" className="flex shrink-0 items-center gap-3 border-b border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-700 dark:text-red-300 md:px-6">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="h-4 w-4 shrink-0" aria-hidden="true">
              <path d="M7 18.5h9.5a3.5 3.5 0 0 0 .8-6.9A5.5 5.5 0 0 0 6.9 10.2 4.2 4.2 0 0 0 7 18.5z" />
              <path d="M4 4l16 16" />
            </svg>
            Sin conexión. Los cambios no se guardarán hasta que vuelva el internet.
          </div>
        )}

        {/* VISOR DE CONTENIDO (con scroll) */}
        <main tabIndex={0} className="kst-scroll flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
      </div>

      {commandPalette && <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} items={paletteItems} />}
    </div>
  );
}

function UserBadge({ user, menu }: { user: AppUser; menu: UserMenuItem[] }) {
  const initials = user.name
    .split(" ")
    .map((p) => p.replace(/[^\p{L}]/gu, "")[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <DropdownMenu
      align="end"
      width={288}
      label="Menú de usuario"
      items={menu.map((item) => ({
        id: item.id,
        label: item.label,
        hint: item.hint,
        danger: item.danger,
        disabled: item.disabled,
        dividerBefore: item.dividerBefore,
        keepOpen: item.keepOpen,
        onSelect: item.onClick,
      }))}
      trigger={
        <>
          {user.avatarUrl ? (
            <img src={user.avatarUrl} alt={user.name} className="h-8 w-8 shrink-0 rounded-full object-cover md:h-10 md:w-10" />
          ) : (
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-700 text-xs font-semibold text-white md:h-10 md:w-10 md:text-sm">
              {initials}
            </div>
          )}
          <div className="hidden min-w-0 leading-tight sm:block">
            <p className="truncate text-sm font-medium">{user.name}</p>
            {user.role && <p className="truncate text-xs text-neutral-400">{user.role}</p>}
          </div>
          <span aria-hidden="true" className="kst-chev ml-1 hidden text-xs text-neutral-400 transition-transform md:inline">
            ▼
          </span>
        </>
      }
      triggerClassName="flex h-11 max-w-xs shrink-0 items-center gap-3 rounded-xl border border-neutral-700 bg-neutral-900 px-1.5 text-left hover:bg-neutral-800 disabled:opacity-60 md:h-14 md:px-3"
    />
  );
}
