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

let enabled = true;

/** Activa o desactiva todos los sonidos (opción "Sonidos" del menú) */
export function setSoundsEnabled(value: boolean) {
  enabled = value;
}

export function areSoundsEnabled() {
  return enabled;
}

/** Reproduce un sonido. Ej: playSound("notificacion") */
export function playSound(name: SoundName, volume = 0.6) {
  if (!enabled || typeof Audio === "undefined") return;
  const audio = new Audio(sounds[name]);
  audio.volume = volume;
  // El navegador puede bloquear audio si el usuario aún no interactuó
  audio.play().catch(() => {});
}
