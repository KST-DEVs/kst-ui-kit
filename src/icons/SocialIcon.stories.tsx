import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { SocialIcon, socialNetworks, type SocialNetwork } from "./SocialIcon";
import { ToastProvider, useToast } from "../components/Toast";

const meta: Meta = {
  title: "Recursos/Iconos Sociales",
  parameters: { layout: "fullscreen" },
};

export default meta;

const labels: Record<SocialNetwork, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  whatsapp: "WhatsApp",
  youtube: "YouTube",
  tiktok: "TikTok",
  x: "X",
  github: "GitHub",
  telegram: "Telegram",
  discord: "Discord",
  twitch: "Twitch",
  pinterest: "Pinterest",
};

function Gallery() {
  const [variant, setVariant] = useState<"brand" | "mono">("brand");
  const [size, setSize] = useState(28);
  const toast = useToast();

  const copy = (name: SocialNetwork) => {
    const code = `<SocialIcon name="${name}" />`;
    navigator.clipboard?.writeText(code).catch(() => {});
    toast({ type: "success", title: "Copiado", text: code, group: "social" });
  };

  return (
    <div className="min-h-screen bg-page p-8 text-neutral-100">
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Iconos sociales ({socialNetworks.length})</h1>
          <p className="mt-1 text-sm text-neutral-400">
            Clic para copiar. <code className="rounded bg-neutral-900 px-1.5 py-0.5 text-red-400">{'<SocialIcon name="facebook" />'}</code>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex overflow-hidden rounded-lg border border-neutral-800">
            {(["brand", "mono"] as const).map((v) => (
              <button key={v} type="button" onClick={() => setVariant(v)} className={`h-11 px-4 text-sm ${variant === v ? "bg-neutral-100 text-black" : "bg-neutral-900 text-neutral-400"}`}>
                {v === "brand" ? "Color de marca" : "Monocromático"}
              </button>
            ))}
          </div>
          <div className="inline-flex overflow-hidden rounded-lg border border-neutral-800">
            {[20, 28, 40].map((s) => (
              <button key={s} type="button" onClick={() => setSize(s)} className={`h-11 px-4 text-sm ${size === s ? "bg-neutral-100 text-black" : "bg-neutral-900 text-neutral-400"}`}>
                {s}px
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {socialNetworks.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => copy(name)}
              className="flex flex-col items-center gap-3 rounded-xl border border-neutral-800 bg-neutral-950 px-2 py-6 text-neutral-200 transition-colors hover:border-red-900"
            >
              <SocialIcon name={name} size={size} variant={variant} />
              <span className="text-[11px] text-neutral-500">{labels[name]}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export const Todos: StoryObj = { render: () => <ToastProvider><Gallery /></ToastProvider> };
