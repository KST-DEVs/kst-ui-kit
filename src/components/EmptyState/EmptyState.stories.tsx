import { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { EmptyAction, EmptyState } from "./EmptyState";

const meta: Meta<typeof EmptyState> = {
  title: "Componentes/EmptyState",
  component: EmptyState,
  parameters: { layout: "fullscreen" },
  decorators: [(S) => <div className="min-h-screen bg-black p-8"><div className="mx-auto max-w-2xl rounded-2xl border border-neutral-800 bg-neutral-950"><S /></div></div>],
};

export default meta;
type Story = StoryObj<typeof EmptyState>;

export const PrimeraVez: Story = {
  render: () => (
    <EmptyState kind="first" title="Aún no tienes registros" text="Cuando agregues el primero aparecerá aquí. Crea uno para ver cómo funciona.">
      <EmptyAction>Crear el primero</EmptyAction>
      <EmptyAction variant="ghost">Ver cómo funciona</EmptyAction>
    </EmptyState>
  ),
};

export const SinResultados: Story = {
  render: () => (
    <EmptyState kind="search" title="Sin resultados para “Mesa para 12”" text="Revisa la ortografía o prueba con otro nombre o fecha.">
      <EmptyAction>Limpiar búsqueda</EmptyAction>
    </EmptyState>
  ),
};

function OfflineDemo() {
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (!loading) return;
    const t = setTimeout(() => setLoading(false), 1200);
    return () => clearTimeout(t);
  }, [loading]);
  return (
    <EmptyState kind="offline" title="No pudimos cargar tus datos" text="Parece que no hay conexión. Revisa tu internet e inténtalo de nuevo.">
      <EmptyAction loading={loading} onClick={() => setLoading(true)}>
        {loading ? "Reintentando…" : "Reintentar"}
      </EmptyAction>
    </EmptyState>
  );
}
export const SinConexion: Story = { render: () => <OfflineDemo /> };

export const Error: Story = {
  render: () => (
    <EmptyState kind="error" title="Algo salió mal" text="Tuvimos un problema al procesar tu solicitud. Ya estamos revisándolo.">
      <EmptyAction>Volver a intentar</EmptyAction>
      <EmptyAction variant="ghost">Ir al inicio</EmptyAction>
    </EmptyState>
  ),
};

export const SinPermiso: Story = {
  render: () => (
    <EmptyState kind="locked" title="No tienes acceso a esta pantalla" text="Pide a un administrador que te dé permiso.">
      <EmptyAction variant="ghost">Volver</EmptyAction>
    </EmptyState>
  ),
};
