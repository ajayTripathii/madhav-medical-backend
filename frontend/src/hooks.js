import { useEffect, useState } from "react";

/** Auto-advancing slider. Advances exactly `ms` after the last change (manual clicks restart the timer). */
export function useAutoSlide(length, ms = 2000, paused = false) {
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (paused || length < 2) return;
    const t = setTimeout(() => setActive((a) => (a + 1) % length), ms);
    return () => clearTimeout(t);
  }, [active, paused, length, ms]);
  const go = (i) => setActive(((i % length) + length) % length);
  return [active, go];
}

export function useLockScroll(locked) {
  useEffect(() => {
    if (!locked) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [locked]);
}

export function useEscape(handler, enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    const fn = (e) => e.key === "Escape" && handler();
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [handler, enabled]);
}
