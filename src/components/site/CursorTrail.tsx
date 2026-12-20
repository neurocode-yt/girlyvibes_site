import { useEffect } from "react";

export function CursorTrail() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const particles = new Set<HTMLSpanElement>();
    let last = 0;
    const sparkle = (event: MouseEvent, heart = false) => {
      if (reduced.matches || particles.size >= 8 || !(event.target instanceof Element)) return;
      if (!event.target.closest("button, a, summary")) return;
      const dot = document.createElement("span");
      dot.setAttribute("aria-hidden", "true");
      dot.className = heart ? "fairy-dust love" : "fairy-dust";
      dot.textContent = heart ? "♥" : "✦";
      dot.style.left = event.clientX + "px";
      dot.style.top = event.clientY + "px";
      document.body.appendChild(dot);
      particles.add(dot);
      const effect = dot.animate(
        [
          { opacity: 0, transform: "translate(-50%, -50%) scale(.4)" },
          { opacity: 0.9, offset: 0.2 },
          {
            opacity: 0,
            transform: heart
              ? "translate(-15%, -290%) scale(1.25) rotate(18deg)"
              : "translate(-115%, -195%) rotate(85deg)",
          },
        ],
        { duration: heart ? 680 : 460, easing: "ease-out" },
      );
      const remove = () => {
        particles.delete(dot);
        dot.remove();
      };
      effect.onfinish = effect.oncancel = remove;
    };
    const hover = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || event.buttons || performance.now() - last < 120) return;
      last = performance.now();
      sparkle(event);
    };
    const click = (event: MouseEvent) => {
      if (event.detail > 0) sparkle(event, true);
    };
    document.addEventListener("pointermove", hover, { passive: true });
    document.addEventListener("click", click, true);
    return () => {
      document.removeEventListener("pointermove", hover);
      document.removeEventListener("click", click, true);
      particles.forEach((el) => el.remove());
    };
  }, []);
  return null;
}
