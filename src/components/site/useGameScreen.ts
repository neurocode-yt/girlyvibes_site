import { useEffect, useState, type RefObject } from "react";

export function useGameScreen(host: RefObject<HTMLElement | null>) {
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    function sync() {
      setExpanded(document.fullscreenElement === host.current);
    }
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, [host]);
  useEffect(() => {
    if (!expanded) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.fullscreenElement) setExpanded(false);
    };
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("keydown", escape);
      document.body.style.overflow = previous;
    };
  }, [expanded]);
  function full() {
    if (expanded) {
      if (document.fullscreenElement === host.current)
        void document.exitFullscreen().catch(() => setExpanded(false));
      else setExpanded(false);
    } else {
      setExpanded(true);
      // iOS can use the fixed, viewport-sized scene when native fullscreen is unavailable.
      if (document.fullscreenEnabled) void host.current?.requestFullscreen?.().catch(() => {});
    }
  }
  return { expanded, full };
}
