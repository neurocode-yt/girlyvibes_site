import { fitted as loadFitting } from "./fittings.js?v=detail1";
import { hairLayers } from "./hair.js?v=3";
import { carriedBag } from "./bag-light.js?v=1";
import { sleeveFor } from "./arm.js?v=arm7";
import { lensX, lensY, lensLayer } from "../dress-up/lenses.js?v=1";
import { makeupX, makeupY, makeupLayer, offsets } from "../dress-up/makeup.js?v=blink1";
// All artwork shares the original studio's 941 x 1672 coordinate space.
// Keep the pieces separate for the joint weights on each sleeve.
export const W = 941,
  H = 1672;
const scale = 3.125;
const hipLimit = new Path2D("M0 0H941V540H568V650C568 675 613 690 629.5 738L670 796H941V1672H0Z");
const art = JSON.parse(document.getElementById("room-art")?.textContent || "{}");
async function decode(file) {
  const im = new Image();
  if (art[file]) {
    im.src = art[file];
    try {
      await im.decode();
      return im;
    } catch {
      // A stale page can still use the original shared artwork.
    }
  }
  im.src = new URL("../dress-up/" + file, import.meta.url);
  await im.decode();
  return im;
}
const wardrobeCache = new Map();
const hairCache = new Map();
const bagCache = new Map();
export function load(file) {
  const cache = file.startsWith("../room/hair/")
    ? hairCache
    : file.startsWith("../room/bags/")
      ? bagCache
      : wardrobeCache;
  // Refresh frequently worn layers while paging through the closet.
  if (cache.has(file)) {
    const ready = cache.get(file);
    cache.delete(file);
    cache.set(file, ready);
  } else {
    if (cache.size >= 14) cache.delete(cache.keys().next().value);
    const request = decode(file).catch((error) => {
      if (cache.get(file) === request) cache.delete(file);
      throw error;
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
  item = await loadFitting(item);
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
  // Fitted cards use original coordinates for the lining. Sample simpler ones at half size.
  const fitted = item.group === "dresses" || item.underlaps?.length;
  const w = fitted ? W : Math.ceil(image.width / 2),
    h = fitted ? H : Math.ceil(image.height / 2);
  g.canvas.width = w;
  g.canvas.height = h;
  if (fitted) {
    drawCardLayers(g, item, image);
  } else {
    g.scale(0.5, 0.5);
    if (item.group === "shoes") g.drawImage(image, 0, 0);
    else print(g, item, image);
  }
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
  const pad = fitted ? 28 : 4;
  const width = x1 - x0 + 2 * pad,
    height = y1 - y0 + 2 * pad;
  const ratio = Math.min(1, 224 / Math.max(width, height));
  c.width = Math.ceil(width * ratio);
  c.height = Math.ceil(height * ratio);
  const ctx = c.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(g.canvas, x0 - pad, y0 - pad, width, height, 0, 0, c.width, c.height);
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
// At rest the near hand is cut out of the supplied gowns. Continue each
// skirt edge between the visible pleats, sampling the same row of cloth.
// Keep this narrow panel underneath the animated hand, even mid-dance.
const folds = {
  "ice-gown": [860, 281, 1000, 246],
  "evergreen-gown": [780, 304, 960, 202],
  "violet-gown": [780, 308, 960, 178],
  "piano-dress": [810, 293, 980, 223],
  "opal-gown": [780, 301, 1000, 140],
  "starfall-gown": [800, 294, 980, 199],
  "champagne-lace-gown": [800, 296, 980, 199],
};
function continueFold(g, [start, from, finish, to]) {
  const lining = surface();
  const edge = (y) => from + ((to - from) * (y - start)) / (finish - start);
  const path = new Path2D();
  path.moveTo(from, start);
  path.lineTo(to, finish);
  path.lineTo(322, finish);
  path.lineTo(322, start);
  path.closePath();
  lining.drawImage(g.canvas, 96, start, 228, 1016 - start, 96, start, 228, 1016 - start);
  lining.save();
  lining.clip(path);
  for (let y = start; y < finish; y++) {
    const x = edge(y);
    const donor = Math.max(x + 5, 298);
    lining.drawImage(g.canvas, donor, y, 400 - donor, 1, x, y, 400 - x, 1);
  }
  lining.restore();
  // Ease back into the original folds beneath the fingertips.
  for (let y = finish; y < 1000; y++) {
    const left = to + (y - finish) * 0.92;
    const donor = 298 - (y - finish) * 0.39;
    lining.drawImage(g.canvas, donor, y, 400 - donor, 1, left, y, 400 - left, 1);
  }
  g.clearRect(96, start, 222, 1016 - start);
  return lining.canvas;
}

// The winter gown has a long, straight embroidered panel. Continue
// its lower fold up behind the cuff and feather along the pleat.
function winterLining(g) {
  const panel = surface();
  panel.save();
  panel.beginPath();
  panel.rect(115, 725, 290, 277);
  panel.clip();
  panel.translate(0, 1002);
  panel.transform(1, 0, 1.465, -1.85, 0, 0);
  panel.drawImage(g.canvas, 0, -1002);
  panel.restore();
  panel.globalCompositeOperation = "destination-in";
  const along = panel.createLinearGradient(255, 1002, 310, 1029);
  along.addColorStop(0, "black");
  along.addColorStop(1, "transparent");
  panel.fillStyle = along;
  panel.fillRect(0, 0, W, H);
  const top = panel.createLinearGradient(0, 725, 0, 780);
  top.addColorStop(0, "transparent");
  top.addColorStop(1, "black");
  panel.fillStyle = top;
  panel.fillRect(0, 0, W, H);
  const under = surface();
  g.clearRect(125, 924, 106, 54);
  g.drawImage(panel.canvas, 0, 0);
  // Only the narrow strip touched by the hand belongs behind the body.
  // Keep the opaque front panel over the hip even at the widest swing.
  under.drawImage(g.canvas, 100, 707, 222, 312, 100, 707, 222, 312);
  g.clearRect(100, 707, 218, 312);
  return under.canvas;
}

// Mirror only the fabric behind the hand in isolated cards. For each skirt,
// store the top and bottom rows and the sum of the two edge x's at each.
const cardPanels = {
  "evergreen-gown": [770, 1023, 1000, 902],
  "violet-gown": [780, 994, 1000, 955],
  "pink-gown": [780, 995, 1000, 974],
  "opal-gown": [770, 1004, 1000, 968],
  "champagne-lace-gown": [780, 990, 1000, 975],
  "ice-gown": [820, 979, 1010, 1007],
  "piano-dress": [800, 1014, 1000, 992],
  "starfall-gown": [800, 1030, 1000, 1009],
  "mauve-bow-tie-flared-dress": [760, 964, 919, 957],
};

function drawCardLayers(g, item, image) {
  const id = item.id;
  g.save();
  if (id === "mauve-bow-tie-flared-dress") exclude(g, "M306 569H369L371 662 Q343 695 310 755H276Z");
  print(g, item, image);
  g.restore();
  const back =
    id === "black-button-pinafore"
      ? skirtLining(id, g.canvas)
      : id === "lavender-fur-gown"
        ? winterLining(g)
        : null;
  g.globalCompositeOperation = "destination-over";
  if (back) g.drawImage(back, 0, 0);
  if (cardPanels[id]) {
    const [top, start, bottom, end] = cardPanels[id];
    const slope = (end - start) / (bottom - top);
    g.save();
    g.beginPath();
    g.rect(0, top, 320, bottom - top);
    g.clip();
    g.transform(-1, 0, slope, 1, start - slope * top, 0);
    g.drawImage(image, 0, 0);
    g.restore();
  }
  if (id === "champagne-lace-gown") {
    // The back hem of this high-low skirt is interrupted by both legs.
    g.drawImage(image, 556, 1260, 96, 350, 241, 1140, 325, 470);
  }
  for (const patch of item.underlaps || []) {
    g.save();
    g.clip(new Path2D(patch.path), "evenodd");
    g.translate(patch.x, patch.y);
    print(g, item, image);
    g.restore();
  }
}

function splitOpal(g) {
  const lift = surface();
  // Trace the inner fold down to the gap, then the full scalloped cuff.
  const puff = new Path2D(
    "M0 512H392Q397 540 397 554C399 590 401 638 389 652C383 660 355 674 333 669L314 657Q294 670 279 653L265 649H0Z",
  );
  puff.rect(0, 506, 392, 6);
  lift.clip(puff);
  lift.drawImage(g.canvas, 0, 0);
  g.save();
  g.globalCompositeOperation = "destination-out";
  // Keep the side panel under the seam. Below it, follow the waist and
  // skirt separately so the raised puff doesn't leave any remnants.
  g.fill(
    new Path2D(
      "M0 512H389L395.5 554C405 576 420 601 420 618Q420 634 412 640C375 658 345 682 325 718H0Z",
    ),
  );
  g.clearRect(305, 423, 15, 18);
  g.restore();
  return { id: "opal-gown", kind: "sleeve", map: lift.canvas, sleeve: "puff" };
}

function sleeveSeam(g, item, sleeve) {
  const end =
    item.cuffY ??
    { "lavender-fur-gown": 857, "rose-fur-collar-coat-dress": 872 }[item.id] ??
    (sleeve === "puff" ? 650 : 1016);
  const seam = new Path2D("M0 512H380");
  const band = g.getImageData(280, 512, 144, end - 512).data;
  let last = 380;
  for (let y = 514; y < end; y += 2) {
    let x = Math.round(382 - Math.max(0, y - 589) * 0.22);
    if (y >= 836) x = 342;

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
  // Trace the scalloped ends where a cuff touches the skirt.
  if (item.id === "rose-fur-collar-coat-dress") {
    seam.quadraticCurveTo(275, 918, 241, 902);
    seam.lineTo(160, 900);
  }
  seam.lineTo(0, end);
  seam.closePath();
  return seam;
}

// The sleeve and bodice share one drawing. Split the lower part at the
// armhole so no triangles stretch from a rising elbow to a stationary waist.
// Prefer the gap in the actual ink over the nominal seam on loose sleeves.
function splitSleeve(g, item, sleeve) {
  if (item.id === "opal-gown") return splitOpal(g);
  if (!["long", "puff"].includes(sleeve) || ["blue-puff", "black-moto-jacket"].includes(item.id))
    return null;
  const lift = surface();
  const seam = item.sleevePath ? new Path2D(item.sleevePath) : sleeveSeam(g, item, sleeve);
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
  return {
    kind: "sleeve",
    map: lift.canvas,
    sleeve,
    looseTee: sleeve === "puff" && item.group === "tops",
  };
}

// The default portrait includes a short cut. For other styles use the bare
// scalp from the matching body, retaining the portrait's eyes and expression.
const bareHeads = new WeakMap();
export function headFor(head, skin, tone) {
  if (!skin) return head;
  if (bareHeads.has(head)) return bareHeads.get(head);
  const canvas = document.createElement("canvas");
  canvas.width = 2000;
  canvas.height = 1125;
  const g = canvas.getContext("2d");
  // Feather the portrait into the bare scalp before adding the cosmetics.
  // The native shading differs slightly at the temples and along the jaw.
  g.save();
  g.scale(scale, scale);
  g.filter = "blur(23px)";
  // Keep the feather inside the hairline, especially above the right brow.
  g.clip(new Path2D("M419 157H564L577 189V360H419Z"));
  g.fill(new Path2D("M427 179Q493 169 557 166L573 190Q568 282 516 300Q443 293 422 226Z"));
  g.restore();
  g.globalCompositeOperation = "source-in";
  g.drawImage(head, 0, 0);
  g.globalCompositeOperation = "destination-over";
  g.drawImage(skin, tone.bodyOffsetX || 0, 0);
  bareHeads.set(head, canvas);
  return canvas;
}

// Preview the same two layers at the same scale as on the stage. Keep the
// face, neckline and crop consistent so the player can compare cuts.
export async function hairCard(item, tone, top) {
  const [skin, head, shirt, front, back] = await Promise.all([
    load(tone.image), load(tone.preview), load(top.file), load(item.file),
    item.backFile && load(item.backFile),
  ]);
  const face = headFor(head, skin, tone);
  const layers = hairLayers(item, front, back, true);
  const g = document.createElement("canvas").getContext("2d");
  g.canvas.width = 320;
  g.canvas.height = 288;
  const start = Math.min(-4, layers.front.bounds[1] - 24);
  const ratio = 288 / (544 - start);
  g.scale(ratio, ratio);
  g.translate(160 / ratio - 472, -start);
  g.imageSmoothingQuality = "high";
  const draw = ({ map, bounds }) => g.drawImage(map, ...bounds);
  draw(layers.lining);
  if (back) draw(layers.back);
  g.drawImage(skin, tone.bodyOffsetX / scale, 0, skin.width / scale, H);
  g.drawImage(face, 0, 0, face.width / scale, face.height / scale);
  g.save();
  print(g, top, shirt);
  g.restore();
  draw(layers.front);
  g.canvas.className = "hair-card";
  g.canvas.setAttribute("aria-hidden", "true");
  return g.canvas;
}

// A garment change can reuse the portrait and its singing frames.
const portraits = new WeakMap();
export function portraitFor(head, tone, lens, makeup) {
  const cached = portraits.get(head);
  if (cached && cached.lens === lens && cached.makeup === makeup) return cached.part;
  // Keep the exact portrait and the same neck blend as in the 2D studio.
  // Copy the original head at its native resolution. Its jaw, brows,
  // lashes and hair keep the same texture for idle and every emote.
  const portrait = document.createElement("canvas");
  const bounds = [288, 0, 352, 360];
  portrait.width = bounds[2] * scale;
  portrait.height = bounds[3] * scale;
  const face = portrait.getContext("2d");
  face.drawImage(head, -bounds[0] * scale, 0);
  const paint = makeupLayer(tone, makeup);
  if (paint) face.drawImage(paint, makeupX - bounds[0] * scale, makeupY);
  const overlay = lensLayer(head, tone, lens);
  if (overlay) face.drawImage(overlay, lensX - bounds[0] * scale, lensY);
  face.globalCompositeOperation = "destination-in";
  const fade = face.createLinearGradient(0, 1015, 0, 1125);
  fade.addColorStop(0, "black");
  fade.addColorStop(1, "transparent");
  face.fillStyle = fade;
  face.fillRect(0, 0, portrait.width, portrait.height);
  const part = { kind: "head", map: portrait, bounds, eyeOffset: offsets[tone.id] };
  if (makeup?.details) {
    // Rebuild only on the first blink. Isolate lid glitter from the
    // painted skin so each fleck can travel without being stretched.
    part.lidPaint = (ctx, x, y, accents) => {
      const paint = makeupLayer(tone, makeup, accents);
      if (!accents.length) return;
      ctx.drawImage(head, -x, -y);
      ctx.drawImage(paint, makeupX - x, makeupY - y);
      if (overlay) ctx.drawImage(overlay, lensX - x, lensY - y);
    };
    part.accentOpacity = makeup.details.amount / 100;
  }
  portraits.set(head, { lens, makeup, part });
  return part;
}

// Bring the exposed arm in front of wide skirts, following each sleeve opening.
const elbow = "M585 641Q588 628 589 601L652 616";
const sleeveOpenings = {
  "pink-gown": elbow,
  "evergreen-gown": elbow,
  "violet-gown": elbow,
  "piano-dress": elbow,
  "opal-gown": "M585 639Q583 644 622 657L658 655",
  "midnight-sheer-gown": "M701 874Q719 840 766 849",
};

function armDetail(forearm, bounds, path) {
  const [x, y, width, height] = bounds;
  const map = document.createElement("canvas");
  map.width = width;
  map.height = height;
  const g = map.getContext("2d");
  g.translate(-x, -y);
  g.clip(new Path2D(path));
  g.drawImage(forearm, 0, 0);
  return { kind: "forearm", map, bounds };
}

// Hang the cropped handle between the fingers and the original painted thumb.
export const leftGrip = [766, 905];
function addBag(parts, look, image, forearm) {
  const opening = sleeveOpenings[look.dresses?.id];
  if (opening) {
    const path = opening + "L824 854V966H682L637 765L599 708Z";
    parts.push(armDetail(forearm, [570, 598, 256, 370], path));
  }
  parts.push(carriedBag(image, look.bags, leftGrip));
  const thumb = "M739 880H769Q773 894 786 910Q792 926 778 919Q760 910 750 892Z";
  parts.push(armDetail(forearm, [736, 880, 60, 45], thumb));
}

export async function dress(tone, look, onLayer) {
  const { hair } = look;
  const slots = ["socks", "shoes", ...(look.dresses ? ["dresses"] : ["bottoms", "tops"])];
  const files = [tone.image, tone.preview];
  for (const slot of slots) if (look[slot]) files.push(look[slot].file);
  if (look.bags) files.push(look.bags.file);
  if (hair) files.push(hair.file);
  if (hair?.backFile) files.push(hair.backFile);
  // Start contours and artwork together. Fit only the active pieces, and
  // never annotate the catalog records used by the shop or saved looks.
  const [decoded, garments] = await Promise.all([
    Promise.all(files.map(async (file) => {
      const image = await load(file);
      onLayer?.(files.length);
      return image;
    })),
    Promise.all(slots.map((slot) => loadFitting(look[slot]))),
  ]);
  const [skin, head, ...images] = decoded;
  const [socks, footwear, lower, tops] = garments;
  const shoes = footwear ? { ...footwear } : null;
  const dresses = look.dresses ? lower : null;
  const bottoms = dresses ? null : lower;
  const stack = [socks, shoes, lower, tops].filter(Boolean);
  const hairBack = hair?.backFile && images.pop();
  const hairFront = hair && images.pop();
  const bagImage = look.bags && images.pop();
  const bodyLayer = { part: "body", file: tone.image, offsetX: tone.bodyOffsetX || 0 };
  const fittedImages = [skin, ...images];
  window.studioFootwear.fit([bodyLayer, ...stack], fittedImages);
  if (shoes) images[stack.indexOf(shoes)] = fittedImages[stack.indexOf(shoes) + 1];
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
    // Some static hip masks cross the resting hand. The
    // fingers need their full original outline when lifted away.
    if (item.group === "dresses") exclude(body, "M160 810H298V1010H160Z");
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
  const face = headFor(head, hair && skin, tone);
  parts.push({ kind: "body", map: body.canvas }, portraitFor(face, tone, look.lenses, look.makeup));
  stack.forEach((item, index) => {
    const g = surface(),
      image = images[index];
    if (
      item.underlaps &&
      item.id !== "pink-gown" &&
      item.id !== "lavender-fur-gown" &&
      !folds[item.id]
    ) {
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
    if (item.id === "mauve-bow-tie-flared-dress")
      exclude(g, "M306 569H369L371 662 Q343 695 310 755H276Z");
    if (item.id === "lavender-fur-gown")
      exclude(g, "M742 810L755 822H800V960H770Q731 858 716 836Z");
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
    if (item.id === "rose-fur-collar-coat-dress") {
      // Continue the coat's own pleat behind the lifted fur cuff.
      g.save();
      g.clip(new Path2D("M316 784Q280 883 274 915L320 930L341 784Z"));
      g.drawImage(g.canvas, 331, 784, 42, 146, 274, 784, 67, 146);
      g.restore();
    }
    if (item.id === "lavender-fur-gown") parts.unshift({ kind: "lining", map: winterLining(g) });
    if (folds[item.id]) parts.unshift({ kind: "lining", map: continueFold(g, folds[item.id]) });
  });
  if (hairFront) {
    const layers = hairLayers(hair, hairFront, hairBack);
    if (layers.back) parts.unshift(layers.back);
    parts.unshift(layers.lining);
    parts.push(layers.front);
  }
  if (bagImage) addBag(parts, look, bagImage, far.canvas);
  return parts;
}
