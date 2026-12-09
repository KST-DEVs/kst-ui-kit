import { useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { AppLayout } from "./AppLayout";
import type { AppModule } from "./SidebarNav";
import { useStoredState } from "../../hooks";
import { SoundSettings } from "../SoundSettings";
import { NotificationsPage } from "../NotificationsPage";
import { UsersPage, type UserRow } from "../UsersPage";
import { ToastProvider, useToast } from "../Toast";
import { areSoundsEnabled, playSound, setSoundsEnabled } from "../../sounds";
import { themeMenuItems, useTheme } from "../../theme";
import kstLogo from "../../assets/kst-logo.svg";
import kstLogo40 from "../../assets/kst-logo-40.svg";
import pkg from "../../../package.json";

/*
  Plantilla de la aplicación (HU-005)
  ───────────────────────────────────
  Menú lateral con módulos y submódulos, header con campana y menú de usuario (tema y sonidos).
  Búsqueda rápida con Ctrl+K (HU-011) y pantalla de notificaciones (HU-012) y gestión de usuarios (HU-014).
*/

const Icon = ({ d }: { d: ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
    {d}
  </svg>
);
const icons = {
  home: <Icon d={<><path d="M3 11 12 4l9 7" /><path d="M5 10v10h14V10" /><path d="M10 20v-5h4v5" /></>} />,
  shield: <Icon d={<path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z" />} />,
  gear: <Icon d={<><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" /></>} />,
};

const modules: AppModule[] = [
  { id: "general", label: "General", icon: icons.home, screens: [{ id: "notificaciones", label: "Notificaciones" }] },
  {
    id: "seguridad",
    label: "Seguridad",
    icon: icons.shield,
    screens: [{ id: "usuarios", label: "Usuarios", actions: [{ id: "cambiar-pass", label: "Cambiar contraseñas" }] }],
  },
  { id: "configuracion", label: "Configuración", icon: icons.gear },
];

const ejemploNotificaciones = [
  { id: "n1", type: "Usuarios", title: "Nuevo usuario registrado", description: "Se creó la cuenta de un nuevo integrante del equipo.", company: "KST-DEVs", date: "7/12/26, 9:15 a. m.", read: false },
  { id: "n2", type: "Sistema", title: "Tema actualizado", description: "Ahora puedes elegir entre oscuro, claro-oscuro y claro.", company: "KST-DEVs", date: "6/12/26, 6:40 p. m.", read: true },
];

function Demo({ defaultSidebarOpen = true, remember = true }: { defaultSidebarOpen?: boolean; remember?: boolean }) {
  const [moduleId, setModuleId] = useStoredState(remember ? "kst-demo-modulo" : null, "general");
  const [screenId, setScreenId] = useStoredState(remember ? "kst-demo-pantalla" : null, "notificaciones");
  const [sounds, setSounds] = useState(areSoundsEnabled);
  const { theme, setTheme } = useTheme();
  const [notifications, setNotifications] = useState(ejemploNotificaciones);
  const [muted, setMuted] = useState(false);
  const [users, setUsers] = useState<UserRow[]>([
    { id: "1", name: "Ana Torres", email: "ana@example.com", status: "active" },
    { id: "2", name: "Luis Pérez", email: "luis@example.com", status: "active" },
    { id: "3", name: "Carla Ruiz", email: "carla@example.com", status: "blocked" },
  ]);
  const toast = useToast();

  const mod = modules.find((m) => m.id === moduleId);
  const screen = mod?.screens?.find((s) => s.id === screenId);
  const markRead = (id: string) => {
    setNotifications((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)));
    if (!muted) playSound("campanita");
  };
  const goToNotifications = () => {
    setModuleId("general");
    setScreenId("notificaciones");
  };

  return (
    <AppLayout
      defaultSidebarOpen={defaultSidebarOpen}
      storageKey={remember ? "kst-sidebar" : null}
      version={`v${pkg.version}`}
      onAction={(m, s, a) => {
        // Búsqueda rápida (Ctrl+K): abre la pantalla y avisa qué acción se eligió (HU-011)
        setModuleId(m);
        setScreenId(s ?? "");
        toast({ type: "info", title: a, text: "Acción elegida desde la búsqueda rápida" });
      }}
      logo={<img src={kstLogo} alt="KST-DEVs" className="h-32 w-32 object-contain" />}
      logoCollapsed={<img src={kstLogo40} alt="KST-DEVs" className="h-10 w-10 object-contain" />}
      modules={modules}
      activeModuleId={moduleId}
      activeScreenId={screenId}
      onSelectModule={(id) => {
        setModuleId(id);
        if (!modules.find((m) => m.id === id)?.screens?.length) setScreenId("");
      }}
      onSelectScreen={(m, s) => {
        setModuleId(m);
        setScreenId(s);
      }}
      user={{ name: "Administrador (admin)", role: "Acceso total al sistema" }}
      notifications={notifications}
      onNotificationClick={(id) => {
        markRead(id);
        goToNotifications();
      }}
      onViewAllNotifications={goToNotifications}
      userMenu={[
        { id: "config", label: "Configuración", onClick: () => { setModuleId("configuracion"); setScreenId(""); } },
        {
          id: "sonidos",
          label: "Sonidos",
          hint: sounds ? "Activados" : "Desactivados",
          keepOpen: true,
          onClick: () => {
            const next = !sounds;
            setSoundsEnabled(next);
            setSounds(next);
            if (next) playSound("clic");
          },
        },
        ...themeMenuItems(theme, setTheme),
        { id: "salir", label: "Cerrar sesión", danger: true, dividerBefore: true, onClick: () => toast({ type: "info", title: "Cerrar sesión", text: "El login llega en la HU-017." }) },
      ]}
      headerContent={
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-wider text-neutral-500">{mod?.label}</p>
          <h1 className="truncate text-lg font-semibold">{screen?.label ?? mod?.label}</h1>
        </div>
      }
    >
      {moduleId === "configuracion" ? (
        <div className="space-y-6">
          <h2 className="text-2xl font-semibold">Configuración</h2>
          <SoundSettings
            onEnabledChange={(on) => {
              setSounds(on);
              toast({ type: on ? "success" : "info", title: on ? "Sonidos activados" : "Sonidos desactivados" });
            }}
          />
        </div>
      ) : screenId === "notificaciones" ? (
        <NotificationsPage
          notifications={notifications}
          onMarkRead={markRead}
          onMarkAllRead={() => {
            const before = notifications;
            setNotifications((list) => list.map((n) => ({ ...n, read: true })));
            if (!muted) playSound("exito");
            toast({ type: "success", title: "Todas marcadas como leídas", action: { label: "Deshacer", onClick: () => setNotifications(before) } });
          }}
          muted={muted}
          onToggleMute={() => setMuted((v) => !v)}
        />
      ) : screenId === "usuarios" ? (
        <UsersPage
          users={users}
          onCreate={(u) => setUsers((old) => [{ ...u, id: String(Date.now()), status: "active" }, ...old])}
          onUpdate={(id, u) =>
            setUsers((old) => old.map((r) => (r.id === id ? { ...r, name: u.name, email: u.email, status: u.status } : r)))
          }
          onDelete={(id) => setUsers((old) => old.filter((r) => r.id !== id))}
          onRestore={(user) => setUsers((old) => [user, ...old])}
        />
      ) : (
        <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-8">
          <h2 className="text-xl font-semibold">{screen?.label ?? mod?.label}</h2>
          <p className="mt-2 text-sm text-neutral-400">Pantalla de ejemplo.</p>
        </div>
      )}
    </AppLayout>
  );
}

const meta: Meta<typeof AppLayout> = {
  title: "Plantillas/AppLayout",
  component: AppLayout,
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof AppLayout>;

export const Abierto: Story = { render: () => <ToastProvider><Demo /></ToastProvider> };
export const MenuCerrado: Story = { render: () => <ToastProvider><Demo defaultSidebarOpen={false} remember={false} /></ToastProvider> };
