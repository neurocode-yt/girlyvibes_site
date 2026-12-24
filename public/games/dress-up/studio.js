import { lensChoices, lensLayer, lensCard, lensX, lensY } from "./lenses.js?v=1";
import { cardURL, fittedCard, pickerFeedback } from "./feedback.js?v=1";
import { createVanity } from "./vanity.js?v=blink1";
import { readMakeup, makeupName, looks } from "./looks.js?v=1";
import { makeupX, makeupY, makeupLayer } from "./makeup.js?v=blink1";
import { createCloset } from "../pookies/closet.js";
import { wearable } from "../pookies/prices.js";

const { width, height, tones, layers } = window.GIRLY_VIBES_CATALOG;
const SVG = "http://www.w3.org/2000/svg";
const params = new URLSearchParams(location.search);
const embedded = params.get("embed") === "1";
const arabic = params.get("lang") === "ar";
const tr = (en, ar) => arabic ? ar : en;
const formatNumber = new Intl.NumberFormat(arabic ? "ar" : "en");
document.documentElement.classList.toggle("is-embedded", embedded);
if (arabic) {
  document.documentElement.lang = "ar";
  document.documentElement.dir = "rtl";
  document.title = "استوديو تنسيق الأزياء | Girly Vibes";
  for (const [id, label] of Object.entries({
    "studio-subtitle": "استوديو تنسيق الأزياء", reset: "إعادة الضبط", "fitting-title": "غرفة القياس",
    "wardrobe-title": "خزانة الملابس", "tone-heading": "لون البشرة", "fitting-tip": "مقاس الرسمة الأصلية ٢٬٩٤١ × ٥٬٢٢٥",
    "layer-heading": "ترتيب الطبقات", "layer-help": "من الخلف إلى الأمام.", loading: "جاري تجهيز غرفة القياس…",
    "layer-toggle-label": "عرض الطبقات",
  })) document.getElementById(id).textContent = label;
  document.querySelector("#tones").setAttribute("aria-label", "لون البشرة");
  document.querySelector("#categories").setAttribute("aria-label", "أقسام الخزانة");
  tones.forEach((tone, index) => { tone.name = "الدرجة " + formatNumber.format(index + 1); });
}
const catalog = new Map([
  ["tops", { label: tr("Tops", "البلوزات"), items: [] }],
  ["bottoms", { label: tr("Bottoms", "البناطيل والتنانير"), items: [] }],
  ["dresses", { label: tr("Dresses", "الفساتين"), empty: tr("No dress", "بدون فستان"), items: [] }],
  ["socks", { label: tr("Socks", "الجوارب"), empty: tr("No socks", "بدون جوارب"), items: [] }],
  ["shoes", { label: tr("Shoes", "الأحذية"), empty: tr("No shoes", "بدون حذاء"), items: [] }],
  ["lenses", { label: tr("Lenses", "عدسات"), items: lensChoices(tr) }],
  ["makeup", { label: tr("Makeup", "مكياج"), items: looks }],
]);
for (const layer of layers) catalog.get(layer.group).items.push(layer);
const topShelves = new Map([
  ["everyday", tr("Tees & Everyday", "التيشيرتات والبلوزات اليومية")],
  ["camis", tr("Camis & Tanks", "بلوزات بحمالات")],
  ["halters", tr("Halters", "بلوزات برباط الرقبة")],
  ["blouses", tr("Blouses & Puff Sleeves", "القمصان والأكمام المنفوخة")],
  ["corsets", tr("Corsets & Bustiers", "الكورسيهات")],
  ["knits", tr("Sweaters & Knits", "الكنزات والتريكو")],
  ["cardigans", tr("Cardigans & Vests", "السترات المفتوحة والصديريات")],
  ["outerwear", tr("Jackets & Hoodies", "الجاكيتات والهوديز")],
].map(([key, label]) => [key, { label, pieces: [] }]));
const topStyleRules = [
  ["outerwear", /\b(jacket|coat|hoodie|puffer|bomber|blazer|fur crop)\b/i],
  ["cardigans", /\b(cardigan|vest|bolero)\b/i],
  ["corsets", /\b(corset|bustier)\b/i],
  ["halters", /\bhalter\b/i],
  ["camis", /\b(cami|camisole|tank|tube|strapless|sleeveless|spaghetti)\b/i],
  ["everyday", /\b(tee|t-shirt|raglan|jersey|graphic crop top)\b/i],
  ["knits", /\b(sweater|turtleneck|knit|rib|ribbed|cable)\b/i],
  ["blouses", /\b(blouse|shirt|puff|bell[- ]sleeve|peplum|babydoll|milkmaid|smocked)\b/i],
];
for (const piece of catalog.get("tops").items) {
  const style = topStyleRules.find(([, pattern]) => pattern.test(piece.name))?.[0] || "everyday";
  topShelves.get(style).pieces.push(piece);
}
const available = [...catalog].filter(([, group]) => group.items.length);
const separates = catalog.get("tops").items.length && catalog.get("bottoms").items.length;
function startingPiece(group, id) {
  const pieces = catalog.get(group).items;
  return pieces.find(piece => piece.id === id) || pieces[0] || null;
}
const initialLook = {
  tops: startingPiece("tops", "black-asymmetric"),
  bottoms: startingPiece("bottoms", "denim-flares"),
  dresses: separates ? null : catalog.get("dresses").items[0] || null,
  socks: null,
  shoes: null,
  lenses: catalog.get("lenses").items[0],
  makeup: null,
};

const doll = document.querySelector("#doll");
const toneList = document.querySelector("#tones");
const categoryList = document.querySelector("#categories");
const items = document.querySelector("#items");
const topStyles = document.querySelector("#top-styles");
const topScrollControls = document.querySelector("#top-scroll-controls");
const previousTops = document.querySelector("#previous-tops");
const nextTops = document.querySelector("#next-tops");
topStyles.setAttribute("aria-label", tr("Top styles", "أنماط البلوزات"));
previousTops.setAttribute("aria-label", tr("Scroll to previous tops", "عرض البلوزات السابقة"));
nextTops.setAttribute("aria-label", tr("Scroll to more tops", "عرض المزيد من البلوزات"));
const loading = document.querySelector("#loading");
const layerPanel = document.querySelector("#layer-panel");
const layerList = document.querySelector("#layer-list");
const layerToggle = document.querySelector("#layer-toggle");
const announcement = document.querySelector("#announcement");
const imageRequests = new Map();
let tone = tones[0];
let look = { ...initialLook };
let active = available[0]?.[0];
let topScrollLeft = 0;
let renderVersion = 0;
const fitting = pickerFeedback();
let worn;
let maskId = 0;
let rendered = [];
const faceTab = key => key === "lenses" || key === "makeup";
const closet = createCloset(tr, renderItems);
document.querySelector(".wardrobe-header").append(closet.filter, closet.balance);
const vanity = createVanity(document.querySelector("#vanity"), tr, loadImage, (makeup, button) => {
  look.makeup = makeup;
  renderStage(button, makeupName(makeup, tr) || tr("Original face", "الوجه الأصلي"));
}, on => doll.classList.toggle("comparing", on));
const neckBlend = { start: 1015, end: 1125 };
const previewObserver = typeof IntersectionObserver === "function" ? new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    previewObserver.unobserve(entry.target);
    loadThumbnail(entry.target);
  }
}, { rootMargin: "100px" }) : null;
doll.style.aspectRatio = width + " / " + height;
function framePortrait() {
  const close = faceTab(active);
  doll.classList.toggle("closeup", close);
  const scene = doll.firstElementChild;
  if (!scene) return;
  if (!close) {
    scene.setAttribute("viewBox", [0, 0, width, height].join(" "));
    return;
  }
  const scale = Math.min(doll.clientWidth / 970, doll.clientHeight / 870);
  if (!scale) return;
  const w = doll.clientWidth / scale, h = doll.clientHeight / scale;
  scene.setAttribute("viewBox", [1537 - w / 2, 614 - h / 2, w, h].join(" "));
}
new ResizeObserver(framePortrait).observe(doll);

if (embedded) {
  try {
    const saved = JSON.parse(localStorage.getItem("gv-layered-studio-look") || "null");
    if (saved) {
      tone = tones.find(choice => choice.id === saved.tone) || tone;
      for (const [key, group] of catalog) {
        if (key === "makeup") {
          look.makeup = readMakeup(saved.makeup);
          continue;
        }
        if (saved[key] === null && group.empty) look[key] = null;
        else look[key] = group.items.find(piece => piece.id === saved[key] && wearable(piece)) || look[key];
      }
    }
  } catch {
    // The wardrobe is also playable without storage.
  }
}

function saveOutfit() {
  if (!embedded) return;
  try {
    const selected = Object.fromEntries(Object.entries(look).map(([key, piece]) => [key, piece?.id || null]));
    localStorage.setItem("gv-layered-studio-look", JSON.stringify({ tone: tone.id, ...selected, makeup: look.makeup }));
  } catch {
    // The wardrobe is also playable without storage.
  }
}

function svg(tag, attributes) {
  const element = document.createElementNS(SVG, tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  return element;
}

function loadImage(source) {
  if (!imageRequests.has(source)) {
    const request = new Promise((resolve, reject) => {
      const image = new Image();
      image.fetchPriority = "high";
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = source;
    });
    // Avoid retaining every decoded wardrobe layer after a long play session.
    if (imageRequests.size >= 18) imageRequests.delete(imageRequests.keys().next().value);
    imageRequests.set(source, request);
    request.catch(() => {
      if (imageRequests.get(source) === request) imageRequests.delete(source);
    });
  }
  return imageRequests.get(source);
}

function layerGraphic(layer, frame, thumbnail = false) {
  const native = "0 0 " + layer.width + " " + layer.height;
  const viewport = svg("svg", {
    width: frame?.width || "100%",
    height: frame?.height || "100%",
    viewBox: native,
    preserveAspectRatio: "xMinYMin meet",
    "aria-hidden": "true",
  });
  const image = svg("image", {
    [thumbnail ? "data-preview" : "href"]: layer.file,
    ...(layer.frame ?? {width: layer.width, height: layer.height}),
    preserveAspectRatio: "xMinYMin meet",
  });

  let outline = null;
  if (layer.clipPath) {
    const id = "fitting-clip-" + (++maskId);
    const defs = svg("defs", {});
    const clip = svg("clipPath", { id, clipPathUnits: "userSpaceOnUse" });
    outline = svg("path", { d: layer.clipPath, "clip-rule": "evenodd" });
    clip.append(outline);
    defs.append(clip);
    viewport.append(defs);
    image.setAttribute("clip-path", "url(#" + id + ")");
  }
  viewport.append(image);
  for (const patch of layer.retouches || []) {
    const id = "edge-retouch-" + (++maskId);
    const defs = svg("defs", {});
    const clip = svg("clipPath", { id, clipPathUnits: "userSpaceOnUse" });
    clip.append(svg("path", { d: patch.path }));
    defs.append(clip);
    const sourceId = image.id || "retouch-source-" + (++maskId);
    image.id = sourceId;
    const region = svg("g", { "clip-path": `url(#${id})` });
    region.append(svg("use", { href: "#" + sourceId, x: patch.x, y: patch.y }));
    const fitted = svg("g", { "clip-path": image.getAttribute("clip-path") });
    fitted.append(region);
    viewport.append(defs, fitted);
  }
  return { viewport, outline };
}

function currentStack() {
  const wearingClothes = look.dresses || (look.tops && look.bottoms);
  const body = {
    name: tone.name, label: wearingClothes ? tr("Body", "الدمية") : tr("Original preview", "الإطلالة الأصلية"),
    file: wearingClothes ? tone.image : tone.preview, width, height,
  };
  if (!wearingClothes) return [body];
  body.part = "body";
  body.offsetX = tone.bodyOffsetX || 0;
  const pieces = look.dresses
    ? [[tr("Socks", "الجوارب"), look.socks], [tr("Shoes", "الحذاء"), look.shoes], [tr("Dress", "الفستان"), look.dresses]]
    : [[tr("Socks", "الجوارب"), look.socks], [tr("Shoes", "الحذاء"), look.shoes], [tr("Bottom", "الجزء السفلي"), look.bottoms], [tr("Top", "البلوزة"), look.tops]];
  const head = {
    name: [look.lenses.palette && look.lenses.name, makeupName(look.makeup, tr)].filter(Boolean).join(", ") || tr("Original portrait", "الصورة الأصلية"),
    label: look.lenses.palette ? tr("Head and lenses", "الرأس والعدسات") : tr("Head and hair", "الرأس والشعر"),
    file: tone.preview, width, height, part: "head",
  };
  return [body, head, ...pieces.filter(([, item]) => item).map(([label, item]) => ({ ...item, label }))];
}

function nativeScale(layer) {
  return Math.min(width / layer.width, height / layer.height);
}

// Long trousers hide boot shafts and high ankle ties above the cuffs.
// Individual shoes can also have ribbons between the flared legs.
function shoeBottomOcclusion(layer, stack) {
  if (layer.group !== "shoes") return null;
  const bottom = stack.find(item => item.group === "bottoms");
  return layer.bottomOcclusions?.[bottom?.id] ?? bottom?.shoeOcclusion;
}

function footwearFit(stack) {
  const shoe = stack.find(item => item.group === "shoes");
  if (!shoe) return {};
  const scale = nativeScale(shoe);
  return {
    sockPath: shoe.sockOcclusion ?? shoe.bodyOcclusion,
    scale,
    coveredFrom: shoe.footCoverageY === undefined ? height : shoe.footCoverageY * scale,
  };
}

function bodyFits(stack) {
  return stack.flatMap(layer => (layer.bodyFits || []).map(fit => ({ ...fit, scale: nativeScale(layer) })));
}

function addBodyFits(scene, defs, layer, fits) {
  for (const fit of fits) {
    const id = "body-fit-" + (++maskId);
    const clip = svg("clipPath", { id });
    clip.append(svg("path", { d: fit.path }));
    defs.append(clip);
    const scaled = svg("g", { transform: `scale(${fit.scale})` });
    const fitted = svg("g", { "clip-path": `url(#${id})` });
    fitted.append(svg("image", {
      href: layer.file,
      x: layer.offsetX / fit.scale,
      width: width / fit.scale,
      height: height / fit.scale,
      transform: `matrix(1 0 ${fit.shear || 0} 1 ${fit.x} 0)`,
    }));
    scaled.append(fitted);
    scene.append(scaled);
  }
}

function maskGraphic(defs, contents, type = "luminance") {
  const id = "fitting-mask-" + (++maskId);
  const mask = svg("mask", { id, x: 0, y: 0, width, height, maskUnits: "userSpaceOnUse", maskContentUnits: "userSpaceOnUse" });
  mask.style.maskType = type;
  mask.append(...contents);
  defs.append(mask);
  return "url(#" + id + ")";
}

function addUnderlaps(scene, defs, stack) {
  for (const layer of stack) {
    for (const patch of layer.underlaps || []) {
      const id = "seam-clip-" + (++maskId);
      const clip = svg("clipPath", { id });
      clip.append(svg("path", { d: patch.path, "clip-rule": "evenodd" }));
      defs.append(clip);
      const native = svg("g", { transform: `scale(${nativeScale(layer)})` });
      const seam = svg("g", { "clip-path": `url(#${id})` });
      const { viewport } = layerGraphic(layer, { width: layer.width, height: layer.height });
      viewport.setAttribute("x", patch.x);
      viewport.setAttribute("y", patch.y);
      seam.append(viewport);
      native.append(seam);
      scene.append(native);
    }
  }
}

function frontArtworkPath(layer) {
  const behind = layer.underlaps?.filter(patch => patch.behindBody);
  if (!behind?.length) return null;
  return `M 0 0 H ${layer.width} V ${layer.height} H 0 Z ` + behind.map(patch => patch.path).join(" ");
}

// On the 941 x 1672 wardrobe canvas the arm touches the hip down to y=738.
// Keep trouser masks inside that seam, then follow the gap toward the wrist.
const hipMaskLimit = "M0 0H941V540H568V650C568 675 613 690 629.5 738L670 796H941V1672H0Z";

function buildScene(stack) {
  const scene = svg("svg", { viewBox: "0 0 " + width + " " + height, "aria-hidden": "true" });
  const defs = svg("defs", {});
  const { sockPath, scale: shoeScale, coveredFrom = height } = footwearFit(stack);
  const body = stack.find(layer => layer.part === "body");
  let bodyVisibility;
  scene.append(defs);
  addUnderlaps(scene, defs, stack);
  for (const layer of stack) {
    const { viewport } = layerGraphic(layer, { width, height });
    let artwork = viewport;
    if (layer.clipToBody) {
      const mask = maskGraphic(defs, [
        svg("image", { href: body.file, x: body.offsetX, width, height }),
      ], "alpha");
      const silhouette = svg("g", { mask });
      silhouette.append(viewport);
      artwork = svg("g", { mask: bodyVisibility });
      artwork.append(silhouette);
    }
    const front = frontArtworkPath(layer);
    if (front) {
      const id = "front-artwork-" + (++maskId);
      const clip = svg("clipPath", { id, clipPathUnits: "userSpaceOnUse" });
      clip.append(svg("path", { d: front, "clip-rule": "evenodd", transform: `scale(${nativeScale(layer)})` }));
      defs.append(clip);
      const frontArtwork = svg("g", { "clip-path": `url(#${id})` });
      frontArtwork.append(artwork);
      artwork = frontArtwork;
    }
    if (layer.part === "body") {
      const fits = bodyFits(stack);
      // Suppress the bare head and any body paint that would stick out from fitted clothing.
      bodyVisibility = maskGraphic(defs, [
        svg("rect", { y: neckBlend.start, width, height: coveredFrom - neckBlend.start, fill: "white" }),
        ...stack.filter(item => item.bodyOcclusion).map(item => {
          const group = svg("g", { transform: `scale(${nativeScale(item)})` });
          if (item.group === "bottoms") {
            const id = "hip-limit-" + (++maskId);
            const clip = svg("clipPath", { id, clipPathUnits: "userSpaceOnUse" });
            clip.append(svg("path", { d: hipMaskLimit }));
            defs.append(clip);
            group.setAttribute("clip-path", `url(#${id})`);
          }
          group.append(svg("path", { d: item.bodyOcclusion, fill: "black", "fill-rule": "evenodd" }));
          return group;
        }),
        ...fits.filter(fit => fit.replace).map(fit => svg("path", {
          d: fit.replace, fill: "black", transform: `scale(${fit.scale})`,
        })),
      ]);
      const paintedBody = svg("g", { mask: bodyVisibility });
      if (layer.offsetX) viewport.setAttribute("x", layer.offsetX);
      paintedBody.append(viewport);
      scene.append(paintedBody);
      addBodyFits(scene, defs, layer, fits);
    } else if (layer.part === "head") {
      // Keep the complete original head. Only the neck transition overlaps the body source.
      const id = "neck-blend-" + (++maskId);
      const gradient = svg("linearGradient", { id, x1: 0, x2: 0, y1: neckBlend.start, y2: neckBlend.end, gradientUnits: "userSpaceOnUse" });
      gradient.append(svg("stop", { offset: 0, "stop-color": "white" }), svg("stop", { offset: 1, "stop-color": "black" }));
      defs.append(gradient);
      viewport.setAttribute("mask", maskGraphic(defs, [svg("rect", { width, height: neckBlend.end, fill: `url(#${id})` })]));
      scene.append(viewport);
      if (layer.makeup) {
        scene.append(svg("image", { class: "face-paint", href: layer.makeup.toDataURL(), x: makeupX, y: makeupY,
          width: layer.makeup.width, height: layer.makeup.height }));
      }
      if (layer.lens) {
        scene.append(svg("image", { href: layer.lens.toDataURL(), x: lensX, y: lensY,
          width: layer.lens.width, height: layer.lens.height }));
      }
    } else if (layer.group === "socks" && (sockPath || coveredFrom < height)) {
      const mask = maskGraphic(defs, [
        svg("rect", { width, height: coveredFrom, fill: "white" }),
        ...(sockPath ? [svg("path", {
          d: sockPath, fill: "black", "fill-rule": "evenodd", transform: `scale(${shoeScale})`,
        })] : []),
      ]);
      const fittedSock = svg("g", { mask });
      fittedSock.append(artwork);
      scene.append(fittedSock);
    } else if (shoeBottomOcclusion(layer, stack)) {
      const mask = maskGraphic(defs, [
        svg("rect", { width, height, fill: "white" }),
        svg("path", { d: shoeBottomOcclusion(layer, stack), fill: "black", "fill-rule": "evenodd", transform: `scale(${nativeScale(layer)})` }),
      ]);
      const fittedShoe = svg("g", { mask });
      fittedShoe.append(viewport);
      scene.append(fittedShoe);
    } else {
      scene.append(artwork);
    }
  }
  return scene;
}

async function renderStage(button, confirmation) {
  const version = ++renderVersion;
  const finish = fitting(button);
  if (button) announcement.textContent = tr("Trying on…", "جارٍ التجربة…");
  const stack = currentStack();
  try {
    const images = await Promise.all(stack.map(layer => loadImage(layer.file)));
    if (renderVersion !== version) return;
    window.studioFootwear.fit(stack, images);
    const head = stack.findIndex(layer => layer.part === "head");
    if (head !== -1) stack[head].lens = lensLayer(images[head], tone, look.lenses);
    if (head !== -1) stack[head].makeup = makeupLayer(tone, look.makeup);
    doll.replaceChildren(buildScene(stack));
    framePortrait();
    rendered = stack.map((layer, index) => ({ layer, image: images[index] }));
    doll.setAttribute("aria-label", stack.map(layer => layer.name).join(", "));
    layerList.replaceChildren(...stack.map(layer => {
      const row = document.createElement("li");
      const label = document.createElement("span");
      const name = document.createElement("strong");
      label.textContent = layer.label;
      name.textContent = layer.name;
      row.append(label, name);
      return row;
    }));
    loading.hidden = true;
    worn = { tone, look: { ...look } };
    updateControls();
    finish();
    if (confirmation) {
      saveOutfit();
      announcement.textContent = confirmation;
    }
    watchThumbnails();
  } catch (error) {
    if (renderVersion !== version) return;
    finish(false);
    if (worn) {
      tone = worn.tone;
      look = { ...worn.look };
      if (faceTab(active)) renderItems();
      updateControls();
    }
    console.error("Unable to draw the studio layers", error);
    loading.textContent = announcement.textContent = tr("Couldn't load. Tap the item to retry.", "تعذّر التحميل. اضغطي على القطعة للمحاولة مجددًا.");
    loading.hidden = false;
  }
}

function loadThumbnail(card) {
  const image = card.querySelector("image[data-preview]");
  if (!image) return;
  const source = image.getAttribute("data-preview");
  image.removeAttribute("data-preview");
  const shoe = active === "shoes" && catalog.get("shoes").items.find(piece => piece.id === card.dataset.id);
  if (!shoe) {
    image.setAttribute("href", source);
    return;
  }
  window.studioFootwear.preview(shoe).then(attributes => {
    image.removeAttribute("clip-path");
    for (const [key, value] of Object.entries(attributes)) image.setAttribute(key, value);
  }).catch(() => image.setAttribute("href", source));
}

function watchThumbnails() {
  // Load the selected outfit first. The wardrobe images can wait until their cards are visible.
  if (!rendered.length) return;
  previewObserver?.disconnect();
  for (const card of items.querySelectorAll(".item-card")) {
    if (!card.querySelector("image[data-preview]")) continue;
    if (previewObserver) previewObserver.observe(card);
    else loadThumbnail(card);
  }
}

if (embedded) {
  window.captureGirlyVibesPortrait = (portraitHeight = 960) => {
    if (!rendered.length) return null;
    const canvas = document.createElement("canvas");
    canvas.height = Number.isInteger(portraitHeight) && portraitHeight > 0 && portraitHeight <= height ? portraitHeight : 960;
    canvas.width = Math.ceil(canvas.height * width / height);
    const pen = canvas.getContext("2d");
    if (!pen) return null;
    const scratch = document.createElement("canvas");
    scratch.width = canvas.width;
    scratch.height = canvas.height;
    const temporary = scratch.getContext("2d");
    if (!temporary) return null;
    const displayScale = canvas.height / height;
    const stack = rendered.map(({ layer }) => layer);
    const body = rendered.find(({ layer }) => layer.part === "body");
    const fits = bodyFits(stack);
    const { sockPath, scale: shoeScale, coveredFrom = height } = footwearFit(stack);
    function eraseHiddenBody() {
      temporary.globalCompositeOperation = "destination-out";
      temporary.fillRect(0, 0, width, neckBlend.start);
      if (coveredFrom < height) temporary.fillRect(0, coveredFrom, width, height - coveredFrom);
      for (const garment of stack) {
        if (!garment.bodyOcclusion) continue;
        const scale = nativeScale(garment);
        temporary.save();
        temporary.scale(scale, scale);
        if (garment.group === "bottoms") temporary.clip(new Path2D(hipMaskLimit));
        temporary.fill(new Path2D(garment.bodyOcclusion), "evenodd");
        temporary.restore();
      }
      for (const fit of fits) {
        if (!fit.replace) continue;
        temporary.save();
        temporary.scale(fit.scale, fit.scale);
        temporary.fill(new Path2D(fit.replace));
        temporary.restore();
      }
    }
    for (const { layer, image } of rendered) {
      for (const patch of layer.underlaps || []) {
        const scale = displayScale * nativeScale(layer);
        pen.save();
        pen.scale(scale, scale);
        pen.clip(new Path2D(patch.path), "evenodd");
        pen.translate(patch.x, patch.y);
        pen.clip(new Path2D(layer.clipPath), "evenodd");
        pen.drawImage(image, 0, 0);
        pen.restore();
      }
    }
    for (const { layer, image } of rendered) {
      if (layer.part === "body" || layer.part === "head") {
        temporary.clearRect(0, 0, scratch.width, scratch.height);
        temporary.save();
        temporary.scale(displayScale, displayScale);
        temporary.drawImage(image, layer.offsetX || 0, 0);
        if (layer.makeup) temporary.drawImage(layer.makeup, makeupX, makeupY);
        if (layer.lens) temporary.drawImage(layer.lens, lensX, lensY);
        if (layer.part === "body") {
          eraseHiddenBody();
        } else {
          temporary.globalCompositeOperation = "destination-in";
          const gradient = temporary.createLinearGradient(0, neckBlend.start, 0, neckBlend.end);
          gradient.addColorStop(0, "black");
          gradient.addColorStop(1, "transparent");
          temporary.fillStyle = gradient;
          temporary.fillRect(0, 0, width, height);
        }
        temporary.restore();
        pen.drawImage(scratch, 0, 0);
        if (layer.part === "body") {
          for (const fit of fits) {
            pen.save();
            pen.scale(displayScale * fit.scale, displayScale * fit.scale);
            pen.clip(new Path2D(fit.path));
            pen.transform(1, 0, fit.shear || 0, 1, fit.x, 0);
            pen.drawImage(image, layer.offsetX / fit.scale, 0, width / fit.scale, height / fit.scale);
            pen.restore();
          }
        }
      } else {
        const scale = displayScale * nativeScale(layer);
        const garment = layer.clipToBody ? temporary : pen;
        if (layer.clipToBody) garment.clearRect(0, 0, scratch.width, scratch.height);
        garment.save();
        if (layer.group === "socks" && coveredFrom < height) {
          garment.beginPath();
          garment.rect(0, 0, canvas.width, coveredFrom * displayScale);
          garment.clip();
        }
        if (layer.group === "socks" && sockPath) {
          const maskScale = displayScale * shoeScale;
          const visible = new Path2D();
          visible.rect(0, 0, canvas.width, canvas.height);
          visible.addPath(new Path2D(sockPath), new DOMMatrix().scale(maskScale));
          garment.clip(visible, "evenodd");
        }
        garment.scale(scale, scale);
        const front = frontArtworkPath(layer);
        if (front) garment.clip(new Path2D(front), "evenodd");
        const bottomMask = shoeBottomOcclusion(layer, stack);
        if (bottomMask) {
          const visible = new Path2D();
          visible.rect(0, 0, layer.width, layer.height);
          visible.addPath(new Path2D(bottomMask));
          garment.clip(visible, "evenodd");
        }
        if (layer.clipPath) garment.clip(new Path2D(layer.clipPath), "evenodd");
        if (layer.frame) {
          const { x, y, width: w, height: h } = layer.frame;
          garment.drawImage(image, x, y, w, h);
        } else garment.drawImage(image, 0, 0);
        for (const patch of layer.retouches || []) {
          garment.save();
          garment.clip(new Path2D(patch.path), "evenodd");
          garment.drawImage(image, patch.x, patch.y);
          garment.restore();
        }
        garment.restore();
        if (layer.clipToBody) {
          garment.save();
          garment.scale(displayScale, displayScale);
          garment.globalCompositeOperation = "destination-in";
          garment.drawImage(body.image, body.layer.offsetX, 0);
          eraseHiddenBody();
          garment.restore();
          pen.drawImage(scratch, 0, 0);
        }
      }
    }
    return canvas;
  };
}

function setPressed(button, pressed) {
  button.setAttribute("aria-pressed", String(pressed));
}

function updateControls() {
  if (active === "makeup") vanity.update(tone, look);
  const selectedTone = worn?.tone ?? tone;
  const selectedLook = worn?.look ?? look;
  document.querySelector("#tone-name").textContent = selectedTone.name;
  for (const button of toneList.children) setPressed(button, button.dataset.id === selectedTone.id);
  for (const button of categoryList.children) setPressed(button, button.dataset.id === active);
  const equipped = selectedLook.dresses && ["tops", "bottoms"].includes(active) ? null : selectedLook[active];
  for (const button of items.querySelectorAll(".item-card")) {
    setPressed(button, button.dataset.id === (equipped?.id || ""));
  }
}

function updateTopNavigation() {
  if (active !== "tops" || closet.onlyMine) return;
  topScrollLeft = items.scrollLeft;
  const offset = Math.abs(topScrollLeft);
  previousTops.disabled = offset <= 1;
  nextTops.disabled = offset >= items.scrollWidth - items.clientWidth - 2;
  const viewport = items.getBoundingClientRect();
  const leading = arabic ? viewport.right - 15 : viewport.left + 15;
  const current = Array.from(items.children).find(section => {
    const frame = section.getBoundingClientRect();
    return arabic ? frame.left < leading : frame.right > leading;
  });
  for (const button of topStyles.children) {
    const selected = button.dataset.style === current?.dataset.style;
    if (selected && button.getAttribute("aria-pressed") !== "true") {
      const strip = topStyles.getBoundingClientRect();
      const chip = button.getBoundingClientRect();
      if (chip.left < strip.left) topStyles.scrollBy({ left: chip.left - strip.left - 4 });
      if (chip.right > strip.right) topStyles.scrollBy({ left: chip.right - strip.right + 4 });
    }
    setPressed(button, selected);
  }
}

function scrollTops(direction) {
  items.scrollBy({ left: (arabic ? -1 : 1) * direction * Math.max(127, items.clientWidth - 62) });
}

function renderTopShelves(renderCard) {
  const sections = [];
  const shortcuts = [];
  for (const [style, { label, pieces }] of topShelves) {
    if (!pieces.length) continue;
    const section = document.createElement("section");
    section.className = "top-shelf";
    section.dataset.style = style;
    const heading = document.createElement("h4");
    heading.textContent = label;
    const cards = document.createElement("div");
    cards.className = "top-shelf-items";
    cards.append(...pieces.map(renderCard));
    section.append(heading, cards);
    sections.push(section);

    const button = document.createElement("button");
    button.type = "button";
    button.className = "top-style";
    button.dataset.style = style;
    button.textContent = label;
    button.setAttribute("aria-controls", "items");
    button.onclick = () => {
      const viewport = items.getBoundingClientRect();
      const target = section.getBoundingClientRect();
      items.scrollBy({
        left: arabic ? target.right - viewport.right : target.left - viewport.left,
        behavior: "instant",
      });
    };
    shortcuts.push(button);
  }
  topStyles.replaceChildren(...shortcuts);
  items.replaceChildren(...sections);
  items.scrollTo({ left: topScrollLeft, behavior: "instant" });
  updateTopNavigation();
}

function renderItems() {
  if (!active) return;
  framePortrait();
  const group = catalog.get(active);
  closet.filter.hidden = faceTab(active);
  const browsesTops = active === "tops" && !closet.onlyMine;
  topStyles.hidden = !browsesTops;
  topScrollControls.hidden = !browsesTops;
  items.classList.toggle("tops-rail", browsesTops);
  items.classList.toggle("item-grid", !browsesTops);
  items.classList.toggle("lens-grid", active === "lenses");
  if (browsesTops) {
    items.setAttribute("role", "region");
    items.setAttribute("aria-label", tr("Browse tops", "تصفّح البلوزات"));
    items.tabIndex = 0;
  } else {
    items.removeAttribute("role");
    items.removeAttribute("aria-label");
    items.removeAttribute("tabindex");
  }
  document.querySelector("#category-heading").textContent = group.label;
  document.querySelector(".item-section").classList.toggle("beauty-open", active === "makeup");
  if (active === "makeup") {
    document.querySelector("#item-count").textContent = formatNumber.format(looks.length);
    items.replaceChildren();
    updateControls();
    return;
  }
  vanity.hide();
  const visible = closet.choices(group.items);
  document.querySelector("#item-count").textContent = formatNumber.format(visible.length) + tr(visible.length === 1 ? " piece" : " pieces", " قطعة");
  const previews = [];
  function renderCard(piece) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "item-card";
    button.dataset.id = piece?.id || "";
    const name = document.createElement("span");
    name.className = "item-name";
    name.textContent = piece?.name || group.empty;
    button.setAttribute("aria-label", name.textContent);

    if (piece?.group === "lenses") {
      const skin = tone;
      button.style.setProperty("--tint", piece.tile);
      loadImage(skin.preview).then(image => {
        if (button.isConnected) button.prepend(lensCard(image, skin, piece));
      }).catch(() => {}); // The main portrait reports load errors.
    } else if (piece && (fittedCard(piece) || piece.group === "bottoms")) {
      const card = new Image();
      card.alt = "";
      card.className = "item-thumb";
      card.loading = "lazy";
      card.onerror = async () => {
        // New pieces can be tried before their small WebP has been built.
        try {
          const { thumbnail } = await import("../room/wardrobe.js?v=wardrobe2");
          const canvas = await thumbnail(piece);
          canvas.className = "item-thumb";
          card.replaceWith(canvas);
        } catch {
          card.remove();
        }
      };
      card.src = cardURL(piece);
      button.append(card);
    } else if (piece) {
      const preview = layerGraphic(piece, null, true);
      preview.viewport.classList.add("item-thumb");
      preview.viewport.setAttribute("preserveAspectRatio", "xMidYMid meet");
      button.append(preview.viewport);
      if (preview.outline) previews.push(preview);
    } else {
      const symbol = document.createElement("span");
      symbol.className = "item-none";
      symbol.setAttribute("aria-hidden", "true");
      symbol.textContent = "∅";
      button.append(symbol);
    }

    button.append(name);
    closet.bind(button, piece, name.textContent, () => {
      look[active] = piece;
      if (["tops", "bottoms"].includes(active)) look.dresses = null;
      renderStage(button, tr(name.textContent + " selected.", "تم اختيار " + name.textContent));
    });
    return button;
  }
  if (browsesTops) {
    renderTopShelves(renderCard);
  } else {
    const choices = group.empty ? [null, ...visible] : visible;
    items.replaceChildren(...choices.map(renderCard));
  }
  for (const { viewport, outline } of previews) {
    const box = outline.getBBox();
    if (box.width && box.height) {
      const pad = Math.max(box.width, box.height) * .045;
      viewport.setAttribute("viewBox", [box.x - pad, box.y - pad, box.width + pad * 2, box.height + pad * 2].join(" "));
    }
  }
  updateControls();
  watchThumbnails();
}

items.addEventListener("scroll", updateTopNavigation, { passive: true });
window.addEventListener("resize", updateTopNavigation);
previousTops.addEventListener("click", () => scrollTops(-1));
nextTops.addEventListener("click", () => scrollTops(1));

for (const choice of tones) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "tone";
  button.dataset.id = choice.id;
  button.setAttribute("aria-label", choice.name);
  button.title = choice.name;
  button.style.setProperty("--swatch", choice.swatch);
  button.append(document.createElement("span"));
  button.onclick = () => {
    tone = choice;
    if (faceTab(active)) renderItems();
    renderStage(button, tr(choice.name + " selected.", "تم اختيار " + choice.name));
  };
  toneList.append(button);
}

for (const [key, group] of available) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "category";
  button.dataset.id = key;
  button.textContent = group.label;
  button.onclick = () => {
    if (active === key) return;
    active = key;
    renderItems();
    if (faceTab(key) && matchMedia("(max-width: 690px)").matches) {
      document.querySelector(".stage").scrollIntoView({ block: "start", behavior: "instant" });
    }
  };
  categoryList.append(button);
}

document.querySelector("#reset").addEventListener("click", () => {
  look = { ...initialLook };
  tone = tones[0];
  active = available[0]?.[0];
  topScrollLeft = 0;
  renderItems();
  renderStage(document.querySelector("#reset"), tr("Starting outfit restored.", "تمت استعادة الإطلالة الأولى."));
});

layerToggle.addEventListener("click", () => {
  layerPanel.hidden = !layerPanel.hidden;
  layerToggle.setAttribute("aria-expanded", String(!layerPanel.hidden));
  document.querySelector("#layer-toggle-label").textContent = layerPanel.hidden ? tr("Show layers", "عرض الطبقات") : tr("Hide layers", "إخفاء الطبقات");
});

renderItems();
renderStage();
