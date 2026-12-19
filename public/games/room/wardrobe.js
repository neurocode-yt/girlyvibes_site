// All artwork shares the original studio's 941 x 1672 coordinate space.
// Keep the pieces separate for the joint weights on each sleeve.
export const W = 941,
  H = 1672;
const scale = 3.125;
const hipLimit = new Path2D("M0 0H941V540H568V650C568 675 613 690 629.5 738L670 796H941V1672H0Z");
const cache = new Map();
export function load(file) {
  if (!cache.has(file)) {
    const im = new Image();
    im.src = new URL("../dress-up/" + file, import.meta.url);
    cache.set(
      file,
      im
        .decode()
        .then(() => im)
        .catch((e) => {
          cache.delete(file);
          throw e;
        }),
    );
  }
  return cache.get(file);
}
function surface() {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  return c.getContext("2d");
}
function exclude(g, path) {
  if (!path) return;
  const region = new Path2D();
  region.rect(0, 0, W, H);
  region.addPath(new Path2D(path));
  g.clip(region, "evenodd");
}
function print(g, item, image) {
  if (item.clipPath) g.clip(new Path2D(item.clipPath), "evenodd");
  if (item.frame) {
    const { x, y, width, height } = item.frame;
    g.drawImage(image, x, y, width, height);
  } else g.drawImage(image, 0, 0);
}
export async function thumbnail(item) {
  const g = surface();
  print(g, item, await load(item.file));
  // The card uses the bounds only for its preview. Never move the wearable.
  const pixels = g.getImageData(0, 0, W, H).data;
  let x0 = W,
    y0 = H,
    x1 = 0,
    y1 = 0;
  for (let y = 0; y < H; y += 3)
    for (let x = 0; x < W; x += 3)
      if (pixels[(y * W + x) * 4 + 3] > 60) {
        x0 = Math.min(x, x0);
        x1 = Math.max(x, x1);
        y0 = Math.min(y, y0);
        y1 = Math.max(y, y1);
      }
  const c = document.createElement("canvas");
  c.width = x1 - x0 + 16;
  c.height = y1 - y0 + 16;
  c.getContext("2d").drawImage(g.canvas, 8 - x0, 8 - y0);
  return c;
}
export async function dress(tone, look) {
  const { tops, bottoms, dresses, socks } = look;
  // The fitting pass annotates a disposable shoe layer. Keep the source
  // catalogue and its wardrobe thumbnails independent of the selected tone.
  const shoes = look.shoes ? { ...look.shoes } : null;
  const stack = [socks, shoes, ...(dresses ? [dresses] : [bottoms, tops])].filter(Boolean);
  const [skin, head, ...images] = await Promise.all(
    [tone.image, tone.preview, ...stack.map((x) => x.file)].map(load),
  );
  const bodyLayer = { part: "body", file: tone.image, offsetX: tone.bodyOffsetX || 0 };
  const fitted = [skin, ...images];
  window.studioFootwear.fit([bodyLayer, ...stack], fitted);
  if (shoes) images[stack.indexOf(shoes)] = fitted[stack.indexOf(shoes) + 1];
  const parts = [];
  const body = surface();
  body.drawImage(skin, tone.bodyOffsetX / scale, 0, skin.width / scale, H);
  body.globalCompositeOperation = "destination-out";
  body.fillRect(0, 0, W, 1015 / scale);
  if (shoes?.footCoverageY) body.fillRect(0, shoes.footCoverageY, W, H);
  for (const item of stack) {
    if (!item.bodyOcclusion) continue;
    body.save();
    if (item.group === "bottoms") body.clip(hipLimit);
    body.fill(new Path2D(item.bodyOcclusion), "evenodd");
    body.restore();
  }
  // Keep the exact portrait and the same neck blend as in the 2D studio.
  // Copy the original head at its native resolution. Its jaw, brows,
  // lashes and hair keep the same texture for idle and every emote.
  const portrait = document.createElement("canvas");
  const bounds = [288, 0, 352, 360];
  portrait.width = bounds[2] * scale;
  portrait.height = bounds[3] * scale;
  const face = portrait.getContext("2d");
  face.drawImage(head, -bounds[0] * scale, 0);
  face.globalCompositeOperation = "destination-in";
  const fade = face.createLinearGradient(0, 1015, 0, 1125);
  fade.addColorStop(0, "black");
  fade.addColorStop(1, "transparent");
  face.fillStyle = fade;
  face.fillRect(0, 0, portrait.width, portrait.height);
  parts.push({ kind: "body", map: body.canvas }, { kind: "head", map: portrait, bounds });
  stack.forEach((item, index) => {
    const g = surface(),
      image = images[index];
    if (item.underlaps) {
      const backing = surface();
      for (const patch of item.underlaps) {
        backing.save();
        backing.clip(new Path2D(patch.path), "evenodd");
        backing.translate(patch.x, patch.y);
        print(backing, item, image);
        backing.restore();
      }
      // In the original rose dress the hand covered a cutout. Continue
      // the folds beneath it so the sleeve can lift independently.
      if (item.id === "pink-gown") {
        backing.save();
        backing.globalCompositeOperation = "destination-over";
        backing.clip(new Path2D("M182 948Q239 847 297 818L303 968L253 1010L188 987Z"));
        backing.translate(-119, 0);
        print(backing, item, image);
        backing.restore();
      }
      parts.unshift({ kind: "lining", map: backing.canvas });
    }
    g.save();
    if (item === socks) {
      exclude(g, shoes?.sockOcclusion ?? shoes?.bodyOcclusion);
      if (shoes?.footCoverageY) {
        g.beginPath();
        g.rect(0, 0, W, shoes.footCoverageY);
        g.clip();
      }
    }
    if (item === shoes && !dresses)
      exclude(g, shoes.bottomOcclusions?.[bottoms.id] ?? bottoms.shoeOcclusion);
    print(g, item, image);
    g.restore();
    // Keep sock ruffles inside the leg when covered by full-length denim.
    if (item.clipToBody || (item === socks && !dresses && bottoms.id === "denim-flares")) {
      g.globalCompositeOperation = "destination-in";
      g.drawImage(body.canvas, 0, 0);
    }
    parts.push({ kind: item.group, id: item.id, map: g.canvas });
  });
  return parts;
}
