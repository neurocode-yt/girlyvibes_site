"use strict";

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
]);
for (const layer of layers) catalog.get(layer.group).items.push(layer);
const available = [...catalog].filter(([, group]) => group.items.length);
const separates = catalog.get("tops").items.length && catalog.get("bottoms").items.length;
const initialLook = {
  tops: catalog.get("tops").items[0] || null,
  bottoms: catalog.get("bottoms").items[0] || null,
  dresses: separates ? null : catalog.get("dresses").items[0] || null,
  socks: null,
  shoes: null,
};

const doll = document.querySelector("#doll");
const toneList = document.querySelector("#tones");
const categoryList = document.querySelector("#categories");
const items = document.querySelector("#items");
const loading = document.querySelector("#loading");
const layerPanel = document.querySelector("#layer-panel");
const layerList = document.querySelector("#layer-list");
const layerToggle = document.querySelector("#layer-toggle");
const announcement = document.querySelector("#announcement");
const imageRequests = new Map();
let tone = tones[0];
let look = { ...initialLook };
let active = available[0]?.[0];
let renderVersion = 0;
let maskId = 0;
let rendered = [];
doll.style.aspectRatio = width + " / " + height;

if (embedded) {
  try {
    const saved = JSON.parse(localStorage.getItem("gv-layered-studio-look") || "null");
    if (saved) {
      tone = tones.find(choice => choice.id === saved.tone) || tone;
      for (const [key, group] of catalog) {
        if (saved[key] === null && group.empty) look[key] = null;
        else look[key] = group.items.find(piece => piece.id === saved[key]) || look[key];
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
    localStorage.setItem("gv-layered-studio-look", JSON.stringify({ tone: tone.id, ...selected }));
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
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = source;
    });
    imageRequests.set(source, request);
    request.catch(() => imageRequests.delete(source));
  }
  return imageRequests.get(source);
}

function layerGraphic(layer, frame) {
  const native = "0 0 " + layer.width + " " + layer.height;
  const viewport = svg("svg", {
    width: frame?.width || "100%",
    height: frame?.height || "100%",
    viewBox: native,
    preserveAspectRatio: "xMinYMin meet",
    "aria-hidden": "true",
  });
  const image = svg("image", {
    href: layer.file,
    width: layer.width,
    height: layer.height,
    preserveAspectRatio: "xMinYMin meet",
  });

  let outline = null;
  if (layer.clipPath) {
    const id = "fitting-clip-" + (++maskId);
    const defs = svg("defs", {});
    const clip = svg("clipPath", { id, clipPathUnits: "userSpaceOnUse" });
    outline = svg("path", { d: layer.clipPath, "clip-rule": "evenodd" });
    if (layer.clipScale) outline.setAttribute("transform", "scale(" + layer.clipScale.join(" ") + ")");
    clip.append(outline);
    defs.append(clip);
    viewport.append(defs);
    image.setAttribute("clip-path", "url(#" + id + ")");
  }
  viewport.append(image);
  return { viewport, outline };
}

const hairOutline = "M292 -8H619V216L577 223L575 181L570 148L558 157L550 161L545 127L532 143L523 119L516 138L512 152Q510 125 493 111Q480 94 461 96L477 117L450 105Q439 129 424 143L404 156L407 172L394 188Q393 214 413 246L399 241L385 227Q369 210 358 216Q350 233 369 253Q386 270 400 265Q410 264 414 254L434 282L431 321L378 334L345 277L291 245Z";

function currentStack() {
  const wearingClothes = look.dresses || (look.tops && look.bottoms);
  const body = {
    name: tone.name, label: wearingClothes ? tr("Body", "الدمية") : tr("Original preview", "الإطلالة الأصلية"),
    file: wearingClothes ? tone.image : tone.preview, width, height,
  };
  if (!wearingClothes) return [body];
  const pieces = look.dresses
    ? [[tr("Socks", "الجوارب"), look.socks], [tr("Shoes", "الحذاء"), look.shoes], [tr("Dress", "الفستان"), look.dresses]]
    : [[tr("Socks", "الجوارب"), look.socks], [tr("Shoes", "الحذاء"), look.shoes], [tr("Bottom", "الجزء السفلي"), look.bottoms], [tr("Top", "البلوزة"), look.tops]];
  const head = {
    name: tr("Original pixie", "التسريحة الأصلية"), label: tr("Hair", "الشعر"), file: tone.preview, width, height,
    clipPath: hairOutline, clipScale: [width / 941, height / 1672],
  };
  return [body, ...pieces.filter(([, item]) => item).map(([label, item]) => ({ ...item, label })), head];
}

async function renderStage() {
  const version = ++renderVersion;
  const stack = currentStack();
  try {
    const images = await Promise.all(stack.map(layer => loadImage(layer.file)));
    if (renderVersion !== version) return;
    const scene = svg("svg", { viewBox: "0 0 " + width + " " + height, "aria-hidden": "true" });
    for (const layer of stack) {
      scene.append(layerGraphic(layer, { width, height }).viewport);
    }
    doll.replaceChildren(scene);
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
  } catch {
    if (renderVersion !== version) return;
    loading.textContent = tr("An original PNG could not be loaded.", "تعذّر تحميل إحدى صور اللعبة.");
    loading.hidden = false;
  }
}

if (embedded) {
  window.captureGirlyVibesPortrait = () => {
    if (!rendered.length) return null;
    const canvas = document.createElement("canvas");
    canvas.height = 960;
    canvas.width = Math.ceil(canvas.height * width / height);
    const pen = canvas.getContext("2d");
    if (!pen) return null;
    const displayScale = canvas.height / height;
    for (const { layer, image } of rendered) {
      const scale = displayScale * Math.min(width / layer.width, height / layer.height);
      pen.save();
      pen.scale(scale, scale);
      if (layer.clipPath) {
        const outline = new Path2D(layer.clipPath);
        if (layer.clipScale) {
          const [x, y] = layer.clipScale;
          const transformed = new Path2D();
          transformed.addPath(outline, new DOMMatrix([x, 0, 0, y, 0, 0]));
          pen.clip(transformed, "evenodd");
        } else {
          pen.clip(outline, "evenodd");
        }
      }
      pen.drawImage(image, 0, 0);
      pen.restore();
    }
    return canvas;
  };
}

function setPressed(button, pressed) {
  button.setAttribute("aria-pressed", String(pressed));
}

function updateControls() {
  document.querySelector("#tone-name").textContent = tone.name;
  for (const button of toneList.children) setPressed(button, button.dataset.id === tone.id);
  for (const button of categoryList.children) setPressed(button, button.dataset.id === active);
  const equipped = look.dresses && ["tops", "bottoms"].includes(active) ? null : look[active];
  for (const button of items.children) {
    setPressed(button, button.dataset.id === (equipped?.id || ""));
  }
}

function renderItems() {
  if (!active) return;
  const group = catalog.get(active);
  document.querySelector("#category-heading").textContent = group.label;
  document.querySelector("#item-count").textContent = formatNumber.format(group.items.length) + tr(group.items.length === 1 ? " piece" : " pieces", " قطعة");
  const choices = group.empty ? [null, ...group.items] : group.items;
  const previews = [];
  items.replaceChildren(...choices.map(piece => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "item-card";
    button.dataset.id = piece?.id || "";
    const name = document.createElement("span");
    name.className = "item-name";
    name.textContent = piece?.name || group.empty;
    button.setAttribute("aria-label", name.textContent);

    if (piece) {
      const preview = layerGraphic(piece);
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
    button.onclick = () => {
      look[active] = piece;
      if (["tops", "bottoms"].includes(active)) look.dresses = null;
      updateControls();
      renderStage();
      saveOutfit();
      announcement.textContent = tr(name.textContent + " selected.", "تم اختيار " + name.textContent);
    };
    return button;
  }));
  for (const { viewport, outline } of previews) {
    const box = outline.getBBox();
    if (box.width && box.height) {
      const pad = Math.max(box.width, box.height) * .045;
      viewport.setAttribute("viewBox", [box.x - pad, box.y - pad, box.width + pad * 2, box.height + pad * 2].join(" "));
    }
  }
  updateControls();
}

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
    updateControls();
    renderStage();
    saveOutfit();
    announcement.textContent = tr(choice.name + " selected.", "تم اختيار " + choice.name);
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
    active = key;
    renderItems();
  };
  categoryList.append(button);
}

document.querySelector("#reset").addEventListener("click", () => {
  look = { ...initialLook };
  tone = tones[0];
  active = available[0]?.[0];
  renderItems();
  renderStage();
  saveOutfit();
  announcement.textContent = tr("Starting outfit restored.", "تمت استعادة الإطلالة الأولى.");
});

layerToggle.addEventListener("click", () => {
  layerPanel.hidden = !layerPanel.hidden;
  layerToggle.setAttribute("aria-expanded", String(!layerPanel.hidden));
  document.querySelector("#layer-toggle-label").textContent = layerPanel.hidden ? tr("Show layers", "عرض الطبقات") : tr("Hide layers", "إخفاء الطبقات");
});

renderItems();
renderStage();
