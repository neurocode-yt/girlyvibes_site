import { useEffect, useRef, type RefObject } from "react";

type StudioWindow = Window & { captureGirlyVibesPortrait?: () => HTMLCanvasElement | null };

export function captureDressUp(frame: HTMLIFrameElement | null) {
  return (frame?.contentWindow as StudioWindow | null)?.captureGirlyVibesPortrait?.() ?? null;
}

export function LayeredDressUp({ lang, frame }: { lang: "en" | "ar"; frame: RefObject<HTMLIFrameElement | null> }) {
  const observer = useRef<ResizeObserver | null>(null);

  useEffect(() => () => observer.current?.disconnect(), []);

  const fitToContent = () => {
    observer.current?.disconnect();
    const element = frame.current;
    const page = element?.contentDocument?.body;
    if (!element || !page) return;

    const measure = () => {
      const height = Math.ceil(page.getBoundingClientRect().height);
      if (height > 0) element.style.height = `${height}px`;
    };
    observer.current = new ResizeObserver(measure);
    observer.current.observe(page);
    measure();
  };

  return (
    <iframe
      ref={frame}
      title={lang === "ar" ? "استوديو تنسيق الأزياء" : "Girly Vibes Dress-Up Studio"}
      src={`/games/dress-up/studio.html?embed=1&lang=${lang}`}
      className="block w-full border-0"
      style={{ height: 770 }}
      onLoad={fitToContent}
    />
  );
}
