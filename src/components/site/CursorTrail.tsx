import { useEffect, useRef, useState } from "react";

const EMOJIS = ["🌸", "✨", "🩷", "🎀", "💖", "⭐", "🫧", "🌷", "💗", "🍡"];

type Particle = {
  id: number;
  x: number;
  y: number;
  emoji: string;
  size: number;
  rotate: number;
};

export function CursorTrail() {
  const [particles, setParticles] = useState<Particle[]>([]);
  const idRef = useRef(0);
  const lastRef = useRef({ x: -999, y: -999, t: 0 });

  useEffect(() => {
    const pointerEffects = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );

    const addParticle = (cx: number, cy: number, emoji?: string) => {
      const p: Particle = {
        id: ++idRef.current,
        x: cx + (Math.random() - 0.5) * 12,
        y: cy + (Math.random() - 0.5) * 12,
        emoji: emoji ?? EMOJIS[Math.floor(Math.random() * EMOJIS.length)],
        size: 16 + Math.random() * 14,
        rotate: (Math.random() - 0.5) * 60,
      };
      setParticles((prev) => [...prev.slice(-28), p]);
    };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const tap = (event: MouseEvent) => {
      if (reduced.matches || !event.detail || !(event.target instanceof Element)) return;
      if (event.target.closest("a, button, summary"))
        addParticle(event.clientX, event.clientY, "💖");
    };

    const spawn = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const { clientX: cx, clientY: cy } = event;
      const now = performance.now();
      const dx = cx - lastRef.current.x;
      const dy = cy - lastRef.current.y;
      const dist = Math.hypot(dx, dy);
      if (now - lastRef.current.t < 30 || dist < 10) return;
      lastRef.current = { x: cx, y: cy, t: now };

      addParticle(cx, cy);
    };

    const syncPointerEffects = () => {
      if (pointerEffects.matches) {
        document.addEventListener("pointermove", spawn, { passive: true });
      } else {
        document.removeEventListener("pointermove", spawn);
        setParticles([]);
      }
    };

    document.addEventListener("click", tap, true);
    pointerEffects.addEventListener("change", syncPointerEffects);
    syncPointerEffects();

    return () => {
      document.removeEventListener("click", tap, true);
      pointerEffects.removeEventListener("change", syncPointerEffects);
      document.removeEventListener("pointermove", spawn);
    };
  }, []);

  return (
    <div
      aria-hidden
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        zIndex: 2147483647,
        overflow: "hidden",
      }}
    >
      {particles.map((p) => (
        <span
          key={p.id}
          className="cursor-sparkle"
          onAnimationEnd={() => setParticles((current) => current.filter(({ id }) => id !== p.id))}
          style={{
            position: "absolute",
            left: p.x,
            top: p.y,
            fontSize: p.size,
            lineHeight: 1,
            userSelect: "none",
            // @ts-expect-error css var
            "--r": `${p.rotate}deg`,
          }}
        >
          {p.emoji}
        </span>
      ))}
    </div>
  );
}
