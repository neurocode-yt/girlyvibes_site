import { openingPieces } from "./collection.js?v=arrival1";

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const labels = {
  tops: ["Blouse", "البلوزة"],
  bottoms: ["Skirt", "التنورة"],
  socks: ["Socks", "الجوارب"],
  shoes: ["Shoes", "الحذاء"],
};

// Read the actual fitted silhouette, including sock and shoe masks, at
// quarter resolution. Leave the game's original texture and pose alone.
function cutout(map) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  const w = (canvas.width = Math.ceil(map.width / 4));
  const h = (canvas.height = Math.ceil(map.height / 4));
  context.drawImage(map, 0, 0, w, h);
  const data = context.getImageData(0, 0, w, h).data;
  let left = w,
    top = h,
    right = 0,
    bottom = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[4 * (y * w + x) + 3] < 16) continue;
      left = Math.min(left, x);
      top = Math.min(top, y);
      right = Math.max(right, x + 1);
      bottom = Math.max(bottom, y + 1);
    }
  }
  if (right <= left || bottom <= top) return null;
  const x = Math.floor((left * map.width) / w);
  const y = Math.floor((top * map.height) / h);
  canvas.width = Math.ceil((right * map.width) / w) - x;
  canvas.height = Math.ceil((bottom * map.height) / h) - y;
  context.drawImage(map, -x, -y);
  return { canvas, x, y };
}

function sprinkle(button) {
  if (reduced.matches || button.classList.contains("flying")) return;
  button
    .querySelector("img")
    .animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.18) rotate(-9deg)" },
        { transform: "scale(1)" },
      ],
      { duration: 390, easing: "ease-out" },
    );
  for (let i = 0; i < 6; i++) {
    const star = document.createElement("span");
    star.setAttribute("aria-hidden", "true");
    star.textContent = i % 2 ? "♥" : "✦";
    const angle = (Math.PI * i) / 3 - 0.3;
    button.append(star);
    star
      .animate(
        [
          { transform: "translate(-50%,-50%) scale(.25)", opacity: 1 },
          {
            transform: `translate(calc(-50% + ${Math.cos(angle) * 78}px),calc(-50% + ${Math.sin(angle) * 76 - 15}px)) scale(1.2)`,
            opacity: 0,
          },
        ],
        { duration: 560, easing: "ease-out" },
      )
      .finished.then(() => star.remove());
  }
}

export function createArrival(screen, tr) {
  const items = openingPieces.map(({ group, id }, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "outfit-charm";
    button.dataset.group = group;
    button.setAttribute("aria-label", tr(...labels[group]));
    if (reduced.matches) button.disabled = true;
    button.style.setProperty("--delay", index * 85 + "ms");
    const image = new Image();
    image.alt = "";
    image.src = new URL("./cards/" + id + ".webp", import.meta.url);
    button.append(image);
    button.hidden = true;
    button.onclick = () => sprinkle(button);
    screen.append(button);
    // Card art is decorative. Never hold the opening outfit for a thumbnail.
    image
      .decode()
      .then(() => {
        if (!screen.classList.contains("arriving")) button.hidden = false;
      })
      .catch(() => button.remove());
    return { button, id, index };
  });

  async function reveal(room) {
    if (reduced.matches || !screen.animate) return;
    const art = room.artBounds();
    let flying = false;
    for (const { button, id, index } of items) {
      const layer = room.parts.find((part) => part.id === id);
      if (!layer || !button.isConnected || button.hidden) continue;
      const crop = cutout(layer.map);
      if (!crop) continue;
      const { canvas, x, y } = crop;
      const start = getComputedStyle(button).transform;
      button.classList.add("flying");
      const rect = button.getBoundingClientRect();
      const dx = art.left + (x + canvas.width / 2) * art.scale - (rect.left + rect.width / 2);
      const dy = art.top + (y + canvas.height / 2) * art.scale - (rect.top + rect.height / 2);
      const size = (Math.max(canvas.width, canvas.height) * art.scale) / button.offsetWidth;
      const delay = index * 53;
      const duration = 735 - delay;
      button.append(canvas);
      // The fitted shoes also contain the sock below the ankle. Keep the
      // independent previews intact until the two pieces meet, then trade
      // them for the two fitted layers together under a brief glint.
      const footwear = layer.kind === "shoes" || layer.kind === "socks";
      const swap = { delay: footwear ? 685 : 180, duration: footwear ? 65 : 110, fill: "both" };
      const preview = button.querySelector("img");
      const end =
        layer.kind === "socks"
          ? "translate(-10%, 37%) scale(1.69)"
          : layer.kind === "shoes"
            ? "translateY(9%)"
            : "none";
      if (footwear)
        preview.animate([{ transform: "none" }, { transform: end }], {
          delay,
          duration,
          fill: "both",
          easing: "ease-in-out",
        });
      preview.animate([{ opacity: 1 }, { opacity: 0 }], swap);
      canvas.animate([{ opacity: 0 }, { opacity: 1 }], swap);
      button.animate(
        [
          { filter: "brightness(1)" },
          { filter: "brightness(1.1) drop-shadow(0 0 12px white)" },
          { filter: "brightness(1)" },
        ],
        { delay: 590, duration: 240 },
      );
      button.animate(
        [
          { transform: start },
          {
            transform: `translate(${dx * 0.47}px,${dy * 0.47 - Math.min(56, innerHeight * 0.08)}px) rotate(${index % 2 ? -8 : 8}deg) scale(${(0.95 + size) / 2})`,
            offset: 0.46,
          },
          { transform: `translate(${dx}px,${dy}px) scale(${size})` },
        ],
        { duration, delay, fill: "both", easing: "cubic-bezier(.4,0,.25,1)" },
      );
      flying = true;
    }
    screen.classList.add("arriving");
    const fade = screen.animate(
      [{ opacity: 1 }, { opacity: 1, offset: flying ? 0.74 : 0.45 }, { opacity: 0 }],
      {
        duration: flying ? 1030 : 450,
        fill: "forwards",
        easing: "linear",
      },
    );
    // Rotation invalidates the landing coordinates. Reveal the newly sized stage.
    const finish = () => fade.finish();
    window.addEventListener("resize", finish, { once: true });
    await fade.finished;
    window.removeEventListener("resize", finish);
  }
  return { reveal };
}
