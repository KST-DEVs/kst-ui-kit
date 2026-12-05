import { useEffect, useState } from "react";

/**
 * Como useState, pero se guarda en el navegador (localStorage).
 * Si key es null, no guarda nada (estado normal).
 */
export function useStoredState<T>(key: string | null, initial: T) {
  const [value, setValue] = useState<T>(() => {
    if (!key || typeof localStorage === "undefined") return initial;
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? initial : (JSON.parse(raw) as T);
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    if (!key) return;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* modo privado o sin espacio: se ignora */
    }
  }, [key, value]);

  return [value, setValue] as const;
}
