import { useEffect, useRef, useState, type RefObject } from "react";

/**
 * true cuando el elemento entra (o está por entrar) en pantalla.
 * once: se queda en true la primera vez (ideal para cargar algo una sola vez).
 * rootMargin "0px 0px 120px 0px": empieza 120 px antes de que llegue.
 */
export function useInView<T extends Element>({
  root,
  rootMargin = "0px 0px 120px 0px",
  once = true,
  disabled = false,
}: { root?: RefObject<Element | null>; rootMargin?: string; once?: boolean; disabled?: boolean } = {}) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(disabled);

  useEffect(() => {
    if (disabled) {
      setInView(true); // oxlint-disable-line react-hooks-js/set-state-in-effect
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true); // oxlint-disable-line react-hooks-js/set-state-in-effect
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          if (once) io.disconnect();
        } else if (!once) setInView(false);
      },
      { root: root?.current ?? null, rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [root, rootMargin, once, disabled]);

  return { ref, inView };
}
