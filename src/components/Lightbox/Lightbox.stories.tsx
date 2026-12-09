import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Lightbox, LightboxGallery, type LightboxImage } from "./Lightbox";

const images: LightboxImage[] = [
  { src: "https://picsum.photos/id/1018/1200/800", alt: "Paisaje de montaña con lago", caption: "Montañas al amanecer." },
  { src: "https://picsum.photos/id/1015/1200/800", alt: "Río entre montañas", caption: "Río en el valle." },
  { src: "https://picsum.photos/id/1019/1200/800", alt: "Mar y rocas", caption: "Costa rocosa." },
  { src: "https://picsum.photos/id/1025/1200/800", alt: "Perro en manta", caption: "Mascota descansando." },
  { src: "https://picsum.photos/id/1035/1200/800", alt: "Cascada en bosque", caption: "Cascada." },
  { src: "https://picsum.photos/id/1043/1200/800", alt: "Bosque con niebla", caption: "Bosque con niebla." },
];

const meta: Meta = {
  title: "Componentes/Lightbox",
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div className="min-h-screen bg-page p-6 text-neutral-100">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj;

function Demo() {
  const [index, setIndex] = useState<number | null>(null);
  return (
    <div className="space-y-4">
      <p className="text-sm text-neutral-400">Haz clic en una foto para abrirla. Usa ← → para navegar y Esc para cerrar. Los botones muestran tooltip con su atajo.</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {images.slice(0, 3).map((img, i) => (
          <button
            key={img.src}
            type="button"
            onClick={() => setIndex(i)}
            className="overflow-hidden rounded-lg border border-neutral-800 bg-neutral-900 focus:outline-none focus:ring-2 focus:ring-red-700"
          >
            <img src={img.src} alt={img.alt} loading="lazy" decoding="async" className="aspect-video w-full object-cover" />
          </button>
        ))}
      </div>
      <Lightbox images={images.slice(0, 3)} index={index} onClose={() => setIndex(null)} onIndexChange={setIndex} />
    </div>
  );
}

export const Basico: Story = { render: () => <Demo /> };

export const Galeria: Story = {
  render: () => (
    <div className="space-y-4">
      <p className="text-sm text-neutral-400">Galería con miniaturas (carga diferida en miniaturas y en la imagen grande).</p>
      <LightboxGallery
        images={images}
        thumbnails={images.map((img) => img.src.replace("/1200/800", "/400/260"))}
      />
    </div>
  ),
};

export const ReducirMovimiento: Story = {
  name: "Reducir movimiento",
  render: () => <Demo />,
  parameters: {
    docs: {
      description: {
        story:
          "Activa `prefers-reduced-motion: reduce` (sistema o DevTools > Rendering). El lightbox abre/cierra y cambia de imagen sin animación.",
      },
    },
  },
};
