import { useState } from "react";
import { areSoundsEnabled, getSoundVolume, playSound, setSoundVolume, setSoundsEnabled, type SoundName } from "../../sounds";

export interface SoundSettingsProps {
  /** Se llama cuando cambia activar/desactivar */
  onEnabledChange?: (enabled: boolean) => void;
  /** Se llama cuando cambia el volumen (0 a 1) */
  onVolumeChange?: (volume: number) => void;
  className?: string;
}

const soundOptions: { id: SoundName; label: string }[] = [
  { id: "clic", label: "Clic" },
  { id: "notificacion", label: "Notificación" },
  { id: "exito", label: "Éxito" },
  { id: "error", label: "Error" },
  { id: "pagoRecibido", label: "Pago recibido" },
];

/*
  Configuración de sonidos
  ┌────────────────────────────────────────────┐
  │ Sonidos                          [ ON/OFF] │
  │ Reproduce sonidos en acciones clave.       │
  │                                            │
  │ Volumen                           60%      │
  │ [────────●──────────]  [Probar]            │
  └────────────────────────────────────────────┘
*/
export function SoundSettings({ onEnabledChange, onVolumeChange, className = "" }: SoundSettingsProps) {
  const [enabled, setEnabled] = useState(areSoundsEnabled);
  const [volume, setVolume] = useState(() => Math.round(getSoundVolume() * 100));

  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    setSoundsEnabled(next);
    onEnabledChange?.(next);
    if (next) playSound("clic");
  };

  const changeVolume = (nextPercent: number) => {
    const v = Math.min(100, Math.max(0, nextPercent));
    setVolume(v);
    const normalized = v / 100;
    setSoundVolume(normalized);
    onVolumeChange?.(normalized);
  };

  const test = (name: SoundName = "notificacion") => {
    // reproduce aunque el volumen recién cambió (usa el volumen guardado)
    playSound(name);
  };

  return (
    <section className={`w-full max-w-2xl space-y-6 rounded-xl border border-neutral-800 bg-neutral-950 p-6 ${className}`}>
      <div>
        <h2 className="text-lg font-semibold text-neutral-100">Sonidos</h2>
        <p className="mt-1 text-sm text-neutral-400">Ajusta cómo suena el sistema en acciones clave.</p>
      </div>

      <div className="flex items-center justify-between gap-4 rounded-lg border border-neutral-800 bg-neutral-900/40 px-4 py-4">
        <div>
          <p className="text-sm font-medium text-neutral-100">Activar sonidos</p>
          <p className="mt-0.5 text-sm text-neutral-400">Reproduce avisos al guardar, recibir notificaciones y más.</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          aria-label="Activar sonidos"
          onClick={toggle}
          className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors ${
            enabled ? "border-red-600 bg-red-700" : "border-neutral-700 bg-neutral-800"
          }`}
        >
          <span
            className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
              enabled ? "translate-x-6" : "translate-x-1"
            }`}
          />
        </button>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <label htmlFor="kst-sound-volume" className="text-sm font-medium text-neutral-100">
            Volumen
          </label>
          <span className="text-sm tabular-nums text-neutral-400">{volume}%</span>
        </div>
        <div className="flex items-center gap-3">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 shrink-0 text-neutral-500" aria-hidden="true">
            <path d="M11 5 6 9H2v6h4l5 4z" />
            <path d="M15 9a4 4 0 0 1 0 6" />
          </svg>
          <input
            id="kst-sound-volume"
            type="range"
            min={0}
            max={100}
            value={volume}
            disabled={!enabled}
            onChange={(e) => changeVolume(Number(e.target.value))}
            className="h-2 w-full cursor-pointer accent-red-600 disabled:cursor-not-allowed disabled:opacity-40"
          />
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 shrink-0 text-neutral-400" aria-hidden="true">
            <path d="M11 5 6 9H2v6h4l5 4z" />
            <path d="M15 9a4 4 0 0 1 0 6" />
            <path d="M19 5a9 9 0 0 1 0 14" />
          </svg>
        </div>
        <p className="text-xs text-neutral-500">El volumen se guarda en este navegador.</p>
      </div>

      <div className="space-y-3">
        <p className="text-sm font-medium text-neutral-100">Probar sonido</p>
        <div className="flex flex-wrap gap-2">
          {soundOptions.map((s) => (
            <button
              key={s.id}
              type="button"
              disabled={!enabled}
              onClick={() => test(s.id)}
              className="inline-flex h-10 items-center rounded-lg border border-neutral-700 bg-neutral-900 px-4 text-sm font-medium text-neutral-200 transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {s.label}
            </button>
          ))}
        </div>
        <p className="text-xs text-neutral-500">
          {enabled ? "Haz clic en un botón para escuchar la muestra." : "Activa los sonidos para poder probarlos."}
        </p>
      </div>
    </section>
  );
}
