import { sleeveFor } from "./arm.js?v=closet1";
// All artwork shares the original studio's 941 x 1672 coordinate space.
// Keep the pieces separate for the joint weights on each sleeve.
export const W = 941,
  H = 1672;
const scale = 3.125;
const hipLimit = new Path2D("M0 0H941V540H568V650C568 675 613 690 629.5 738L670 796H941V1672H0Z");
const cache = new Map();
export function load(file) {
  // Refresh frequently worn layers while paging through the closet.
  if (cache.has(file)) {
    const ready = cache.get(file);
    cache.delete(file);
    cache.set(file, ready);
  } else {
    if (cache.size >= 14) cache.delete(cache.keys().next().value);
    const im = new Image();
    im.src = new URL("../dress-up/" + file, import.meta.url);
    const request = im
      .decode()
      .then(() => im)
      .catch((e) => {
        if (cache.get(file) === request) cache.delete(file);
        throw e;
      });
    cache.set(file, request);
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
  for (const patch of item.retouches || []) {
    g.save();
    g.clip(new Path2D(patch.path));
    g.translate(patch.x, patch.y);
    if (item.clipPath) g.clip(new Path2D(item.clipPath), "evenodd");
    g.drawImage(image, 0, 0);
    g.restore();
  }
}
export async function thumbnail(item) {
  const image = new Image();
  if (item.group === "shoes") {
    const { href } = await window.studioFootwear.preview({
      ...item,
      file: new URL("../dress-up/" + item.file, import.meta.url).href,
    });
    image.src = href;
  } else {
    image.fetchPriority = "low";
    image.src = new URL("../dress-up/" + item.file, import.meta.url);
  }
  await image.decode();
  const g = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  // Sample at half scale for the grid. Don't retain a full wearable per card.
  const w = Math.ceil(image.width / 2),
    h = Math.ceil(image.height / 2);
  g.canvas.width = w;
  g.canvas.height = h;
  g.scale(0.5, 0.5);
  if (item.group === "shoes") g.drawImage(image, 0, 0);
  else print(g, item, image);
  // The card uses the bounds only for its preview. Never move the wearable.
  const pixels = g.getImageData(0, 0, w, h).data;
  let x0 = w,
    y0 = h,
    x1 = 0,
    y1 = 0;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (pixels[(y * w + x) * 4 + 3] > 60) {
        x0 = Math.min(x, x0);
        x1 = Math.max(x, x1);
        y0 = Math.min(y, y0);
        y1 = Math.max(y, y1);
      }
  const c = document.createElement("canvas");
  if (x0 > x1 || y0 > y1) throw Error("Empty preview " + item.id);
  const width = x1 - x0 + 8,
    height = y1 - y0 + 8;
  const ratio = Math.min(1, 224 / Math.max(width, height));
  c.width = Math.ceil(width * ratio);
  c.height = Math.ceil(height * ratio);
  const ctx = c.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(g.canvas, x0 - 4, y0 - 4, width, height, 0, 0, c.width, c.height);
  g.canvas.width = 0;
  return c;
}
// Hand-shaped cutouts in the static studio artwork become exposed as
// the arm swings away. Extend the adjacent folds in the skirt's own
// coordinate system. The missing cloth belongs below the moving hand.
function skirtLining(id, cloth) {
  const under = surface();
  const face = cloth.getContext("2d");
  // The left edge of these wide skirts sits behind the hand.
  under.drawImage(cloth, 145, 764, 177, 266, 145, 764, 177, 266);
  if (id === "black-button-pinafore") {
    under.clearRect(219, 950, 65, 55);
    under.drawImage(cloth, 250, 870, 65, 68, 219, 950, 65, 55);
    face.clearRect(145, 774, 168, 246);
    return under.canvas;
  }
  const bridge = surface();
  // Lower fold follows the straight seam up from below the fingertips.
  bridge.save();
  bridge.clip(new Path2D("M182 956Q222 889 300 896L295 1007H220L180 967Z"));
  bridge.fillStyle = "rgb(242,195,195)";
  bridge.fillRect(160, 900, 135, 105);
  bridge.translate(0, 1005);
  bridge.clip(new Path2D("M239 -110L184 10H310V-110Z"));
  bridge.transform(1, 0, -9.7, 20, 0, 0);
  bridge.drawImage(cloth, 0, -1007);
  bridge.restore();
  // Fan out the upper layer from the pleats above the wrist.
  const hem = new Path2D("M178 960C208 915 249 924 295 918.5");
  bridge.save();
  const fold = new Path2D(hem);
  fold.lineTo(316, 862);
  fold.lineTo(322, 775);
  fold.lineTo(170, 775);
  fold.closePath();
  bridge.clip(fold);
  bridge.translate(0, 775);
  bridge.transform(1, 0, -1.78, 3, 0, 0);
  bridge.drawImage(cloth, 0, -775);
  bridge.restore();
  bridge.globalCompositeOperation = "destination-in";
  const fade = bridge.createLinearGradient(289, 0, 316, 0);
  fade.addColorStop(0, "black");
  fade.addColorStop(1, "transparent");
  bridge.fillStyle = fade;
  bridge.fillRect(0, 0, W, H);
  under.drawImage(bridge.canvas, 0, 0);
  under.lineWidth = 1.8;
  under.strokeStyle = "rgba(129,74,93,.49)";
  under.stroke(hem);
  face.clearRect(145, 774, 168, 246);
  return under.canvas;
}
// The sleeve and bodice share one drawing. Split the lower part at the
// armhole so no triangles stretch from a rising elbow to a stationary waist.
// Prefer the gap in the actual ink over the nominal seam on loose sleeves.
function splitSleeve(g, item, sleeve) {
  if (!["long", "puff"].includes(sleeve) || ["blue-puff", "black-moto-jacket"].includes(item.id))
    return null;
  const lift = surface();
  const end = sleeve === "puff" ? (item.id === "opal-gown" ? 677 : 650) : 1016;
  const seam = new Path2D("M0 512H380");
  const band = g.getImageData(280, 512, 144, end - 512).data;
  let last = 380;
  for (let y = 514; y < end; y += 2) {
    let x = Math.round(382 - Math.max(0, y - 589) * 0.22);
    if (y >= 836) x = 342;
    if (item.id === "opal-gown") x = 403;
    if (item.id === "midnight-sheer-gown") x = 394 - Math.max(0, y - 572) * 0.41;
    if (item.id === "rose-fur-collar-coat-dress" || item.id === "lavender-fur-gown")
      x = Math.round(381 - Math.max(0, y - 545) * 0.24);
    let best = Infinity,
      edge = x;
    for (let i = Math.max(284, x - 32); i < Math.min(420, x + 32); i++) {
      const k = ((y - 512) * 144 + Math.round(i) - 280) * 4 + 3;
      const alpha = (band[k - 8] + band[k] + band[k + 8]) / 3;
      const score = alpha * 0.14 + Math.abs(x - i) + 0.4 * Math.abs(last - i);
      if (score < best) {
        best = score;
        edge = i;
      }
    }
    last += Math.max(-2, Math.min(2, edge - last));
    seam.lineTo(last, y);
  }
  seam.lineTo(0, end);
  seam.closePath();
  // Overlap the joined row through the texture filter footprint.
  const overlap = new Path2D(seam);
  overlap.rect(0, 506, 380, 6);
  lift.save();
  lift.clip(overlap);
  lift.drawImage(g.canvas, 0, 0);
  lift.restore();
  g.save();
  g.globalCompositeOperation = "destination-out";
  g.fill(seam);
  g.restore();
  return { kind: "sleeve", map: lift.canvas, sleeve };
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
    // The pinafore's static hip mask crosses the resting hand. The
    // fingers need their full original outline when lifted away.
    if (item.id === "black-button-pinafore") exclude(body, "M160 810H298V1010H160Z");
    body.fill(new Path2D(item.bodyOcclusion), "evenodd");
    body.restore();
  }
  // Preserve the studio's small skin corrections beneath fitted sleeves.
  const fits = stack.flatMap((item) => item.bodyFits || []);
  for (const fit of fits) if (fit.replace) body.fill(new Path2D(fit.replace));
  for (const fit of fits) {
    body.save();
    body.globalCompositeOperation = "source-over";
    body.clip(new Path2D(fit.path));
    body.transform(1, 0, fit.shear || 0, 1, fit.x, 0);
    body.drawImage(skin, tone.bodyOffsetX / scale, 0, skin.width / scale, H);
    body.restore();
  }
  // Split the far forearm from the hip before moving it. The seam
  // follows the painted inner contour and then the transparent gap.
  const far = surface();
  far.clip(
    new Path2D(
      "M567 548H838V968H694L659 805L638 754Q625 733 617 713C603 688 581 679 575 650L567 577Z",
    ),
  );
  far.drawImage(body.canvas, 0, 0);
  if (!dresses && (tops.id === "blue-puff" || tops.id === "black-moto-jacket"))
    far.clearRect(566, 603, 268, 174);
  body.fill(
    new Path2D(
      "M579 563H842V968H694L659 805L638 754Q625 733 617 713C603 688 581 679 575 650L579 598Z",
    ),
  );
  parts.push({ kind: "forearm", map: far.canvas });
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
    if (item.underlaps && item.id !== "pink-gown") {
      const backing = surface();
      for (const patch of item.underlaps) {
        backing.save();
        backing.clip(new Path2D(patch.path), "evenodd");
        backing.translate(patch.x, patch.y);
        print(backing, item, image);
        backing.restore();
      }
      parts.unshift({ kind: "lining", map: backing.canvas });
    }
    g.save();
    for (const patch of item.underlaps || []) if (patch.behindBody) exclude(g, patch.path);
    if (item.id === "black-moto-jacket") {
      // This edge was covered by the waist in the static pose.
      exclude(g, "M579 720L615 697Q626 728 645 765L614 772Z");
    }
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
    if (item.id === "pink-gown" || item.id === "black-button-pinafore") {
      parts.unshift({ kind: "lining", map: skirtLining(item.id, g.canvas) });
    }
    // Use the studio hem masks for covered sock cuffs, including flares and maxis.
    if (item.clipToBody || (item === socks && !dresses && bottoms.shoeOcclusion)) {
      g.globalCompositeOperation = "destination-in";
      g.drawImage(body.canvas, 0, 0);
    }
    const trousers = item === bottoms && /trousers|jeans|flares|corduroys|cargos/.test(item.id);
    const sleeve = sleeveFor(item, g);
    const lifted = splitSleeve(g, item, sleeve);
    parts.push({ kind: item.group, id: item.id, map: g.canvas, trousers, sleeve, split: !!lifted });
    if (lifted) parts.push(lifted);
  });
  return parts;
}
