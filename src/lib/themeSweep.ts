// The same center sweep and timing as Herby Factor, with the Storybook palette.
const tones = {
  dark: ["#461462", "#a454dc", "#ff98d5", "#fff0ff"],
  light: ["#b92b65", "#ff7095", "#ffcb91", "#fffbe4"],
};
type Mode = keyof typeof tones;
const loadSweep = () => import("../../vendor/liquid-glass/glass-sweep");
const canAnimate = () =>
  typeof document.startViewTransition === "function" &&
  !document.hidden &&
  !matchMedia("(prefers-reduced-motion: reduce)").matches;

let warmed = false;
let changing = false;

export function prepareSweep() {
  if (warmed || !canAnimate()) return;
  warmed = true;
  void loadSweep()
    .then((kit) => kit.warmSweep())
    .catch(() => {});
  // Have the other wallpaper ready when the browser captures the new page.
  if (document.querySelector(".app-wallpaper, .room-art")) {
    const image = new Image();
    image.src = document.documentElement.classList.contains("dark")
      ? "/story/sunrise.webp"
      : "/story/moonlight.webp";
    void image.decode().catch(() => {});
  }
}

// Decode visible SVGs for the lens before the first frame of refraction.
async function prepareIcons() {
  const { drawDom } = await import("../../vendor/liquid-glass/dom-snapshot");
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return;
  for (const icon of document.querySelectorAll("svg")) {
    const box = icon.getBoundingClientRect();
    if (box.bottom <= 0 || box.top >= innerHeight || !box.width) continue;
    drawDom(ctx, icon, { origin: { left: box.left, top: box.top } });
  }
}

// Without WebGL, use the same origin and palette for a radial reveal and luminous rim.
async function reveal(pair: HTMLElement, mode: Mode, change: () => void) {
  const box = pair.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 56;
  const root = document.documentElement;
  const [, deep, bright, glint] = tones[mode];
  const properties = {
    "--sky-origin": `${x}px ${y}px`,
    "--sky-end": `${radius}px`,
    "--sky-deep": deep,
    "--sky-bright": bright,
    "--sky-glint": glint,
  };
  for (const [key, value] of Object.entries(properties)) root.style.setProperty(key, value);
  root.dataset.skyReveal = "";
  try {
    const transition = document.startViewTransition(change);
    await transition.finished;
  } finally {
    delete root.dataset.skyReveal;
    for (const key of Object.keys(properties)) root.style.removeProperty(key);
  }
}

export async function sweepTheme(pair: HTMLElement, mode: Mode, apply: () => void) {
  if (changing) return;
  if (!canAnimate()) return apply();
  changing = true;
  pair.dataset.merging = "";
  const ready = new Promise<void>((resolve) => window.setTimeout(resolve, 185));
  let applied = false;
  let fallback: Promise<void> | undefined;
  const change = () => {
    if (applied) return;
    applied = true;
    apply();
    window.setTimeout(() => {
      delete pair.dataset.merging;
      if (!fallback) changing = false;
    }, 300);
  };
  try {
    void prepareIcons().catch(() => {});
    // A slow or missing optional chunk must not block a mode change.
    const kit = await Promise.race([loadSweep().catch(() => null), ready]);
    if (!pair.isConnected || !canAnimate()) return change();
    const started = kit?.sweepPage({
      ...kit.sweepFrom(pair, "center"),
      colors: tones[mode],
      work: ready,
      change,
      tune: {
        look: "wave",
        gather: 180,
        snap: 90,
        run: 830,
        wave: {
          anticipation: 0.13,
          travel: 1.95,
          linger: -0.14,
          rimFade: 1.35,
          hairlineLinger: 0.38,
          hairlineFade: 1.22,
          particleLife: 1.46,
          strength: 0.82,
          pull: 12,
          inhale: 24,
          gatherGlow: 0.18,
          particleCount: 68,
        },
      },
    });
    if (started) return;
    await ready;
    if (!pair.isConnected || !canAnimate()) return change();
    fallback = reveal(pair, mode, change);
    await fallback;
  } catch {
    // Navigation or an unavailable graphics context must never strand the switch.
    change();
  } finally {
    if (fallback) changing = false;
  }
}
