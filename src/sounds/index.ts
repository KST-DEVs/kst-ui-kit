import clicInterruptor from "../assets/sonidos/sonido-clic-interruptor-grave.wav";
import errorDescenso from "../assets/sonidos/sonido-error-descenso-triste.wav";
import exitoAcorde from "../assets/sonidos/sonido-exito-acorde-ascendente.wav";
import exitoCampanita from "../assets/sonidos/sonido-exito-campanita.wav";
import notificacionDosTonos from "../assets/sonidos/sonido-notificacion-dos-tonos.wav";
import notificacionMarimba from "../assets/sonidos/sonido-notificacion-marimba.wav";
import pagoCaja from "../assets/sonidos/sonido-pago-caja-registradora.wav";
import pagoDing from "../assets/sonidos/sonido-pago-ding-triple.wav";
import pagoRecibido from "../assets/sonidos/sonido-pago-recibido.wav";

/** Sonidos disponibles del kit */
export const sounds = {
  clic: clicInterruptor,
  error: errorDescenso,
  exito: exitoAcorde,
  campanita: exitoCampanita,
  notificacion: notificacionDosTonos,
  marimba: notificacionMarimba,
  caja: pagoCaja,
  ding: pagoDing,
  pagoRecibido,
} as const;

export type SoundName = keyof typeof sounds;

const STORAGE_KEY = "kst-sounds";

function readPrefs(): { enabled: boolean; volume: number } {
  if (typeof window === "undefined") return { enabled: true, volume: 0.6 };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { enabled: true, volume: 0.6 };
    const p = JSON.parse(raw) as { enabled?: unknown; volume?: unknown };
    return {
      enabled: typeof p.enabled === "boolean" ? p.enabled : true,
      volume: typeof p.volume === "number" && p.volume >= 0 && p.volume <= 1 ? p.volume : 0.6,
    };
  } catch {
    return { enabled: true, volume: 0.6 };
  }
}

function writePrefs() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ enabled, volume }));
  } catch {
    // sin almacenamiento disponible (modo privado, etc.)
  }
}

const initial = readPrefs();
let enabled = initial.enabled;
let volume = initial.volume;

/** Activa o desactiva todos los sonidos */
export function setSoundsEnabled(value: boolean) {
  enabled = value;
  writePrefs();
}

export function areSoundsEnabled() {
  return enabled;
}

/** Volumen global (0 a 1). Se recuerda en el navegador. */
export function setSoundVolume(value: number) {
  volume = Math.min(1, Math.max(0, value));
  writePrefs();
}

export function getSoundVolume() {
  return volume;
}

/** Reproduce un sonido. Ej: playSound("notificacion") */
export function playSound(name: SoundName, volumeOverride?: number) {
  if (!enabled || typeof Audio === "undefined") return;
  const audio = new Audio(sounds[name]);
  audio.volume = Math.min(1, Math.max(0, volumeOverride ?? volume));
  // El navegador puede bloquear audio si el usuario aún no interactuó
  audio.play().catch(() => {});
}
