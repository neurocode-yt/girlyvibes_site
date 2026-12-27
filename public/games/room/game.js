import { cardURL, pickerFeedback } from "../dress-up/feedback.js?v=1";
import { createCloset } from "../pookies/closet.js?v=tiles1";
import { wearable } from "../pookies/prices.js";
import { birthdayScene } from "./birthday.js?v=party1";
import { createSoundtrack } from "./sound.js?v=rack1";
import { collection } from "./collection.js?v=bags1";
import { readOutfit, removable, resolveOutfit, saveOutfit } from "./outfit.js";
import { downloadPortrait } from "./portrait.js?v=detail1";
import { shelves } from "./shelves.js?v=bags1";
import { dress, headFor, portraitFor, thumbnail, hairCard, load, H, W } from "./wardrobe.js?v=detail1";
import { hairColors } from "./hair.js?v=3";
import { bagCard } from "./bag-light.js?v=1";
import { createVanity } from "../dress-up/vanity.js?v=blink1";
import { makeupName } from "../dress-up/looks.js?v=1";
import { createModel } from "./front.js?v=detail1";
import { lensChoices, lensCard } from "../dress-up/lenses.js?v=1";
import { pose, durations } from "./motion.js?v=arm5";
const $ = (s) => document.querySelector(s);
const arabic = new URLSearchParams(location.search).get("lang") === "ar";
const tr = (a, b) => (arabic ? b : a);
const icons = {
  download: "M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",
  bagIn: "M20 20l-4.6-4.6M10 17a7 7 0 1 1 0-14 7 7 0 1 1 0 14M7 10h6M10 7v6",
  bagOut: "M20 20l-4.6-4.6M10 17a7 7 0 1 1 0-14 7 7 0 1 1 0 14M7 10h6",
  makeup:
    "M4 20l7-8 3 3-8 7z M11 12l2-3 4 4-3 2 M13 9c1-5 5-7 9-7 0 5-1 9-5 11 M4 3v6 M1 6h6 M19 16v5 M16.5 18.5h5",
  loop: "M12 12C9 8 8 7 6 7a5 5 0 0 0 0 10c4 0 8-10 12-10a5 5 0 0 1 0 10c-2 0-3-1-6-5Z",
  once: "M8 5h9a4 4 0 0 1 4 4v2M5 2 2 5l3 3M2 5h6M16 19H7a4 4 0 0 1-4-4v-2m16 3 3 3-3 3m3-3h-6M11 10l1.5-1v6",
  sound: "M4 9h4l5-4v14l-5-4H4zM16 9q3 3 0 6m2-9q6 6 0 12",
  mute: "M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6",
  stop: "M6 5h12q1 0 1 1v12q0 1-1 1H6q-1 0-1-1V6q0-1 1-1Z",
  birthday:
    "M3 21V11c0-1 1-2 2-2h14q2 0 2 2v10H3ZM3 14q3 4 6 0 3 4 6 0 3 4 6 0M7 9V6m5 3V5m5 4V6M7 3V2m5 0V1m5 2V2",
  next: "M9 5l7 7-7 7",
  previous: "M15 5l-7 7 7 7",
  wave: "M6 11 4 7q-1-3 2-2l4 6-3-7q0-3 2-2l4 8-2-7q1-2 2-1l4 9 1-3q2-2 3 1l-1 7q-2 8-10 5l-8-9q0-3 2-2l4 4M18 3q3 0 4 3M2 17q1 4 5 5",
  dance:
    "M9 17V5l12-3v12M9 9l12-3M9 17a3.5 3 0 1 1-7 1 3.5 3 0 1 1 7-1M21 14a3.5 3 0 1 1-7 1 3.5 3 0 1 1 7-1",
  disco: "M5 4l2 4 4 1-4 2-2 4-1-4-3-2 3-1Z M16 2v5 M13.5 4.5h5 M16 9l2 5 5 1-5 2-2 5-2-5-4-2 4-1Z",
  sway: "M2 8c6-9 14 6 20-3M2 14c6-9 14 6 20-3M2 20c6-9 14 6 20-3",
  love: "M12 21 4 13C-3 5 7 0 12 7 17 0 27 5 20 13Z",
  bow: "M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5ZM20 2v4m-2-2h4",
  back: "M20 12H4M11 5l-7 7 7 7",
  full: "M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6",
  small: "M9 3v6H3M15 3v6h6M15 21v-6h6M9 21v-6H3",
  reset: "M3 4v6h6M4 10a8.5 8.5 0 1 1 1 7",
  focus: "M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0",
  shuffle: "M3 6h2q3 0 5 4l4 6q1 2 4 2h3M17 14l4 4-4 4M3 18h2q2 0 4-3M14 8q1-2 4-2h3M17 2l4 4-4 4",
  tops: "M8 3a4 4 0 0 0 8 0l6 4-3 5-2-1v10H7V11l-2 1-3-5Z",
  bottoms: "M6 3h12l2 18h-6l-2-11-2 11H4ZM6 7h12",
  dresses: "M8 2l4 3 4-3 1 5-2 3 6 10q-9 4-18 0l6-10-2-3ZM9 10h6",
  socks: "M10 3h9v12q0 3-3 4l-8 3q-5 1-5-4 0-2 3-3l4-2ZM10 7h9M15 19q0-4 4-4",
  shoes: "M3 7q4 5 8-1l5 6 4 1q2 1 2 4v2H2ZM2 16h20M14 9l-3 2M16 12l-2 1",
  bags: "M4 9h16l2 11H2ZM8 10V7a4 4 0 0 1 8 0v3M4 10q8 8 16 0M12 13v2",
  hair: "M5 20Q1 18 3 13C4 9 3 2 12 2S20 9 21 13Q23 18 19 20L16 21Q19 16 16 11L12 6Q10 11 7 12Q6 17 9 21ZM7 12Q9 18 12 18T17 13",
  check: "M5 12l5 5 9-10",
  lenses: "M2 13Q12 1 22 13Q12 24 2 13ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 7V4M5 9 3 6M19 9l2-3",
};
function icon(id) {
  return (
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
    icons[id] +
    '"/></svg>'
  );
}
function label(node, text) {
  node.title = text;
  node.setAttribute("aria-label", text);
}
const labels = {
  download: tr("Download character image", "تحميل صورة الشخصية"),
  exit: tr("Back to games", "الألعاب"),
  reset: tr("Reset look", "إعادة الضبط"),
  full: tr("Full screen", "ملء الشاشة"),
  focus: tr("Hide wardrobe", "إخفاء الخزانة"),
  shuffle: tr("Surprise me", "إطلالة عشوائية"),
};
for (const [id, title] of Object.entries(labels)) {
  const el = $("#" + id);
  label(el, title);
  el.innerHTML = icon(el.dataset.icon);
}
$("h1").textContent = tr("Wardrobe", "الخزانة");
$("h3").textContent = tr("Skin tone", "لون البشرة");
$(".logo span").textContent = tr("Dressing Room", "غرفة الأزياء");
document.title = "Girly Vibes · " + $(".logo span").textContent;
$("aside").dir = arabic ? "rtl" : "ltr";
document.documentElement.lang = arabic ? "ar" : "en";
const categories = {
  tops: [
    tr("Tops", "بلوزات"),
    "#f9e4ef",
    ["Sapphire puff", "Berry wrap", "Moto jacket"],
    ["أزرق ملكي", "أحمر توتي", "سترة جلدية"],
  ],
  bottoms: [
    tr("Bottoms", "قطع سفلية"),
    "#e7edff",
    ["Sky plaid", "Denim flares", "Pink tiers"],
    ["مربعات سماوية", "جينز واسع", "طبقات وردية"],
  ],
  dresses: [
    tr("Dresses", "فساتين"),
    "#f1e7ff",
    ["Rose tulle", "Sailor dress", "Noir pinafore"],
    ["تول وردي", "فستان بحري", "فستان أسود"],
  ],
  socks: [
    tr("Socks", "جوارب"),
    "#dff4ec",
    ["Ivory frills", "Fishnets", "Candy stripes"],
    ["كشكش عاجي", "شبك أسود", "خطوط وردية"],
  ],
  shoes: [
    tr("Shoes", "أحذية"),
    "#ffeadc",
    ["Mary Janes", "Berry sneakers", "Mint heels"],
    ["ماري جين", "حذاء رياضي", "كعب نعناعي"],
  ],
  bags: [tr("Bags", "حقائب"), "#fbe2ee", [], []],
  hair: [tr("Hair", "شعر"), "#fbe6d7", [], []],
  lenses: [tr("Lenses", "عدسات"), "#e1f1ff", [], []],
  makeup: [tr("Makeup", "مكياج"), "#ffe0ea", [], []],
};
const stage = $("#stage"),
  canvas = $("#model"),
  download = $("#download"),
  status = $("#status");
const downloadText = document.createElement("span");
downloadText.textContent = tr("Download", "تحميل");
download.append(downloadText);
let model,
  groups,
  tones,
  look,
  tone,
  version = 0,
  tab = "tops";
const preview = new Map();
const colors = hairColors(tr);
const closeTab = (key) => key === "lenses" || key === "makeup" || key === "hair";
// Cache the painted extent of an outfit, including split cuffs and footwear.
// This small readback happens only on a request for a close-up.
const detailBoxes = new WeakMap();
function detailBox(parts, key) {
  let byTab = detailBoxes.get(parts);
  if (!byTab) detailBoxes.set(parts, (byTab = new Map()));
  if (byTab.has(key)) return byTab.get(key);
  const c = document.createElement("canvas");
  c.width = Math.ceil(W / 4);
  c.height = Math.ceil(H / 4);
  const pen = c.getContext("2d", { willReadFrequently: true });
  pen.scale(c.width / W, c.height / H);
  for (const part of parts) {
    const cuff = (key === "tops" || key === "dresses") && part.kind === "sleeve";
    if (part.kind === key || cuff) pen.drawImage(part.map, ...(part.bounds ?? [0, 0, W, H]));
  }
  const pixels = pen.getImageData(0, 0, c.width, c.height).data;
  let l = c.width, r = 0, t = c.height, b = 0;
  for (let i = 3; i < pixels.length; i += 4) {
    if (pixels[i] < 8) continue;
    const x = (i >> 2) % c.width, y = Math.floor((i >> 2) / c.width);
    l = Math.min(l, x);
    r = Math.max(r, x + 1);
    t = Math.min(t, y);
    b = Math.max(b, y + 1);
  }
  const box = r <= l ? [W / 2, H / 2, W, H] : [
    (l + r) * W / (2 * c.width), (t + b) * H / (2 * c.height),
    (r - l) * W / c.width + 64, (b - t) * H / c.height + 66,
  ];
  byTab.set(key, box);
  return box;
}
const canZoom = (outfit) => !!outfit?.[tab] && !closeTab(tab) &&
  !(outfit.dresses && (tab === "tops" || tab === "bottoms"));
let detailActive = false;
const detailButton = $("#bag-zoom");
function setDetail(active) {
  detailActive = active;
  detailButton.setAttribute("aria-pressed", String(active));
  detailButton.innerHTML = icon(active ? "bagOut" : "bagIn");
  label(
    detailButton,
    active ? tr("Show full outfit", "عرض الإطلالة كاملة") :
      tab === "bags" ? tr("Zoom in on bag", "تكبير الحقيبة") :
      tr("Zoom in on clothing", "تكبير تفاصيل الملابس"),
  );
}
setDetail(false);
detailButton.onclick = () => {
  if (stage.dataset.emote) stopMotion();
  setDetail(!detailActive);
  resize();
};
let comparing = false;
const vanity = createVanity(
  $("#vanity"),
  tr,
  load,
  (makeup, button) => {
    if (stage.dataset.emote) stopMotion();
    look.makeup = makeup;
    update(undefined, button);
  },
  (on) => {
    comparing = on;
    update();
  },
);
const fitting = pickerFeedback(),
  browsingCards = pickerFeedback(),
  playing = pickerFeedback();
let worn, musicDone;
const emotes = $("#emotes"),
  effects = $("#effects");
const names = {
  wave: tr("Wave", "تلويح"),
  dance: tr("Dance", "رقص"),
  disco: tr("Disco", "ديسكو"),
  sway: tr("Sway", "تمايل"),
  love: tr("Hearts", "قلوب"),
  bow: tr("Bow", "انحناء"),
  birthday: tr("Birthday", "ميلاد"),
};
emotes.setAttribute("aria-label", tr("Emotes", "الحركات"));
emotes.dir = arabic ? "rtl" : "ltr";
const signs = { wave: "✦", dance: "♫", disco: "✦", sway: "♪", love: "♥", bow: "✧", birthday: "♫" };
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const sound = createSoundtrack();
const loop = $("#loop"),
  music = $("#music"),
  stop = $("#stop");
$("#playback").setAttribute("aria-label", tr("Playback", "التشغيل"));
let current = null,
  motionFrame = 0,
  started = 0,
  audioTime = null,
  cycle = 0,
  performanceId = 0;
let repeat = false,
  enabled = true;

// The animation poses are already in memory. Only warm the compressed
// music after the room is usable. Leave bandwidth free for outfit changes.
let tracks = [];
let warming = 0;
function preloadMusic() {
  if (!enabled || document.hidden || navigator.connection?.saveData) return;
  while (tracks.length && warming < 2) {
    warming++;
    sound.warm(tracks.shift()).finally(() => {
      warming--;
      preloadMusic();
    });
  }
}
function tool(btn, id, text, title) {
  btn.innerHTML = icon(id) + "<span>" + text + "</span>";
  label(btn, title);
}
function settings() {
  tool(
    loop,
    repeat ? "loop" : "once",
    repeat ? tr("Loop", "تكرار") : tr("Once", "مرة"),
    repeat ? tr("Turn off infinite loop", "إيقاف التكرار") : tr("Loop continuously", "تكرار مستمر"),
  );
  loop.setAttribute("aria-pressed", String(repeat));
  tool(
    music,
    enabled ? "sound" : "mute",
    enabled ? tr("Music", "موسيقى") : tr("Muted", "صامت"),
    enabled ? tr("Mute music", "كتم الموسيقى") : tr("Enable music", "تشغيل الموسيقى"),
  );
  music.setAttribute("aria-pressed", String(enabled));
}
tool(stop, "stop", tr("Stop", "إيقاف"), tr("Stop performance", "إيقاف الحركة"));
settings();
loop.onclick = () => {
  repeat = !repeat;
  settings();
};
music.onclick = () => {
  enabled = !enabled;
  settings();
  if (!enabled) {
    performanceId++;
    musicDone?.(false);
    if (audioTime) started = performance.now() - audioTime();
    audioTime = null;
    sound.stop();
  } else {
    if (stage.dataset.emote) playMusic(stage.dataset.emote);
    preloadMusic();
  }
};
stop.onclick = stopMotion;
function stopMotion() {
  performanceId++;
  musicDone?.(false);
  audioTime = null;
  cancelAnimationFrame(motionFrame);
  sound.stop();
  current = null;
  stop.disabled = true;
  const party = stage.dataset.emote === "birthday";
  stage.removeAttribute("data-emote");
  for (const btn of emotes.children) btn.setAttribute("aria-pressed", "false");
  effects.replaceChildren();
  if (party || closeTab(tab) || detailActive) resize();
  else repaint();
}
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) return preloadMusic();
  savePendingOutfit();
  if (document.hidden && stage.dataset.emote) stopMotion();
});
window.addEventListener("pagehide", stopMotion);
function savePendingOutfit() {
  if (worn && stage.getAttribute("aria-busy") === "true") saveOutfit(tone, look, groups);
}
function sparkle(key) {
  effects.replaceChildren();
  if (reduced.matches) return;
  const count = key === "birthday" ? 32 : 10;
  for (let i = 0; i < count; i++) {
    const star = document.createElement("span");
    star.textContent = signs[key];
    star.style.left = 50 + (i % 2 ? 1 : -1) * (12 + (i % 3) * 3) + "%";
    star.style.top = 21 + (i % 4) * 10 + "%";
    star.style.animationDelay = durations[key] * (0.065 + (0.7 * i) / count) + "ms";
    star.style.animationDuration = Math.min(1450, durations[key] * 0.28) + "ms";
    effects.append(star);
  }
}
function tick(now) {
  const key = stage.dataset.emote;
  if (!key) return;
  const turn = Math.max(0, audioTime ? audioTime() : now - started) / durations[key];
  if (Math.floor(turn) !== cycle) {
    if (!repeat) {
      stopMotion();
      return;
    }
    cycle = Math.floor(turn);
    sparkle(key);
  }
  current = pose(key, turn - cycle);
  repaint(now);
  motionFrame = requestAnimationFrame(tick);
}
async function playMusic(key) {
  const id = performanceId;
  musicDone = playing(music);
  let timeout;
  try {
    const clock = await Promise.race([
      sound.play(key, () => performance.now() - started, durations[key]),
      new Promise((_, reject) => {
        timeout = setTimeout(() => reject(Error("Audio timeout")), 12000);
      }),
    ]);
    if (id === performanceId) audioTime = clock;
  } catch {
    if (id === performanceId && enabled) {
      sound.stop();
      enabled = false;
      settings();
      label(music, tr("Audio unavailable. Tap to retry", "تعذر تشغيل الصوت، حاولي مجدداً"));
    }
  } finally {
    clearTimeout(timeout);
  }
  if (id === performanceId) musicDone(enabled);
}
function play(key) {
  const same = stage.dataset.emote === key;
  stopMotion();
  if (same) return;
  stage.dataset.emote = key;
  if (key === "birthday") {
    if (!$("#party").childElementCount)
      birthdayScene($("#party"), tr("Happy Birthday!", "عيد ميلاد سعيد!"));
    resize();
  } else if (closeTab(tab) || detailActive) resize();
  stop.disabled = false;
  emotes.querySelector('[data-move="' + key + '"]').setAttribute("aria-pressed", "true");
  // Move on the next frame even on a slow connection. If the music
  // arrives later, the soundtrack starts at the matching beat.
  started = performance.now();
  cycle = 0;
  sparkle(key);
  motionFrame = requestAnimationFrame(tick);
  if (enabled) playMusic(key);
}
for (const [key, name] of Object.entries(names)) {
  const btn = document.createElement("button");
  btn.dataset.move = key;
  btn.setAttribute("aria-pressed", "false");
  btn.innerHTML = icon(key) + "<span>" + name + "</span>";
  label(
    btn,
    key === "birthday"
      ? tr("Birthday · Sung by CHiAKi (DiffSinger)", "ميلاد · غناء CHiAKi (DiffSinger)")
      : name,
  );
  // A requested track can skip ahead of the background queue.
  const warm = () => {
    if (enabled && !navigator.connection?.saveData) sound.warm(key, "high");
  };
  btn.addEventListener("pointerdown", warm);
  btn.addEventListener("focus", warm);
  btn.onclick = () => play(key);
  emotes.append(btn);
}

let paintedAt = 0,
  idleFrame;
function breeze(now) {
  // Fine strands need smaller steps in the close-up than in the full-room view.
  const interval = tab === "hair" && worn?.look.hair ? 16 : 32;
  if (!current && now - paintedAt >= interval) repaint(now);
  if (!reduced.matches) idleFrame = requestAnimationFrame(breeze);
}
function repaint(now = performance.now()) {
  if (!model) return;
  paintedAt = now;
  model.draw(current, now, reduced.matches);
}
let camera,
  cameraFrame;
function resize() {
  const width = stage.clientWidth;
  const height = stage.clientHeight;
  // Resolve fine embroidery on high-DPI phones without allocating a
  // tablet-sized 3x canvas. Keep the original ceiling for large displays.
  const constrained = navigator.connection?.saveData || navigator.deviceMemory <= 2;
  const budget = constrained ? 2 : Math.sqrt(1650000 / Math.max(1, width * height));
  const density = Math.min(Math.max(2, Math.min(3, budget)), Math.max(devicePixelRatio || 1, 1.5));
  // Reserve the dock before the first frame. The scale stays identical
  // through every pose, even on a narrow phone with the wardrobe open.
  const dock = stage.querySelector("#emotes");
  const bottom = parseFloat(getComputedStyle(dock).bottom) + dock.offsetHeight + 6;
  const top =
    stage.dataset.emote === "birthday"
      ? Math.min(85, Math.max(43, height * 0.105))
      : width > 540 && height > 620
        ? 42
        : 16;
  const room = Math.max(1, height - top - bottom);
  // Reserve space above the original crown for the tallest hair bun.
  const headroom = worn?.look.hair ? 92 : 0;
  const artHeight = Math.min((room * H) / (H + headroom), width * 1.52);
  const foot = top + (room + artHeight * (1 + headroom / H)) / 2;
  stage.style.setProperty("--floor", foot + "px");
  stage.style.setProperty("--art", artHeight + "px");
  stage.style.setProperty("--shadow", artHeight * 0.35 + "px");
  const w = Math.max(1, Math.round(width * density));
  const h = Math.max(1, Math.round(height * density));
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  // Keep the eyes between the controls. Magnify the native head texture,
  // never the already rasterized full-length view.
  const close =
    ((closeTab(tab) && !$("aside").hidden) || detailActive) &&
    !document.querySelector("main").inert &&
    !stage.dataset.emote;
  let target = [artHeight, foot, W / 2];
  let sole;
  if (close && detailActive && tab !== "bags" && worn) {
    const [x, y, span, depth] = detailBox(worn.parts, tab);
    const side = width <= 540 ? 96 : 36;
    const inset = width > 540 ? Math.max(0, 70 - top) : 0;
    const scale = Math.min((room - inset) / depth, (width - side) / span, 1.65);
    if (tab === "shoes") {
      // Anchor the actual soles on the rug for heels, boots and flats.
      sole = y + depth / 2 - 33;
      const ground = top + room - Math.min(28, room * 0.07);
      target = [H * scale, ground + (H - sole) * scale, x];
    } else {
      target = [H * scale, top + (room + inset) / 2 + (H - y) * scale, x];
    }
  } else if (close && detailActive) {
    // A fixed camera preserves the relative sizes when comparing bags.
    const scale = Math.min(room / 631, width / 565, 1.42);
    target = [H * scale, top + room * 0.5 + (H - 1006) * scale, 728];
  } else if (close && tab === "hair") {
    // Include the ends of long braids and the tops of high buns. Keep a
    // shoulder view for shorter cuts and restore the full body for emotes.
    const layers = worn?.parts.filter((p) => p.kind === "hair") ?? [];
    const upper = Math.min(-24, ...layers.map(({ bounds }) => bounds[1] - 14));
    const lower = Math.max(715, ...layers.map(({ bounds }) => bounds[1] + bounds[3] + 24));
    const span = Math.max(680, ...layers.map(({ bounds }) =>
      2 * Math.max(470 - bounds[0], bounds[0] + bounds[2] - 470) + 46,
    ));
    const scale = Math.min(room / (lower - upper), width / span, 1.62);
    target = [H * scale, top + (H - upper) * scale, W / 2];
  } else if (close) {
    const faceScale = Math.min(room / (tab === "makeup" ? 338 : 294), width / 345, 3.125);
    target = [H * faceScale, top + room * 0.51 + (H - 197) * faceScale, 492];
  }
  const start = performance.now();
  const from = camera ?? target;
  const moving = !reduced.matches && target.some((v, i) => v !== from[i]);
  stage.classList.toggle("closeup", close);
  stage.classList.toggle("shoe-detail", !!sole);
  cancelAnimationFrame(cameraFrame);
  function pan(now) {
    const t = moving ? Math.min(1, Math.max(0, (now - start) / 320)) : 1;
    const ease = t * t * (3 - 2 * t);
    camera = target.map((v, i) => from[i] + (v - from[i]) * ease);
    if (sole) {
      stage.style.setProperty("--floor", camera[1] - (H - sole) * camera[0] / H + "px");
      stage.style.setProperty("--shadow", camera[0] * 0.29 + "px");
    }
    model.resize(camera[0] * density, camera[1] * density, camera[2]);
    repaint();
    if (t < 1) cameraFrame = requestAnimationFrame(pan);
  }
  pan(start);
}
function focusRoom() {
  const panel = $("aside");
  panel.hidden = !panel.hidden;
  if (panel.hidden && detailActive) setDetail(false);
  label($("#focus"), panel.hidden ? tr("Show wardrobe", "عرض الخزانة") : labels.focus);
  $("#focus").setAttribute("aria-pressed", String(panel.hidden));
  resize();
}
$("#focus").onclick = focusRoom;
function fullscreenLabel() {
  const active = !!document.fullscreenElement;
  $("#full").innerHTML = icon(active ? "small" : "full");
  label($("#full"), active ? tr("Exit full screen", "تصغير الشاشة") : labels.full);
}
document.onfullscreenchange = fullscreenLabel;
$("#full").onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    focusRoom();
  }
};
if (!document.fullscreenEnabled) $("#full").hidden = true;
window.addEventListener("keydown", (e) => {
  if (document.querySelector(".pw-checkout[open]")) return;
  if (e.key === "Escape" && stage.dataset.emote) stopMotion();
  else if (e.key === "Escape" && $("aside").hidden) focusRoom();
  else if (e.key === "Escape" && detailActive) detailButton.click();
});
function refresh() {
  const selectedLook = worn?.look ?? look;
  if (tab === "makeup") vanity.update(worn?.tone ?? tone, selectedLook);
  for (const btn of document.querySelectorAll("[data-piece]")) {
    const selected =
      selectedLook[tab]?.id === btn.dataset.piece &&
      (!selectedLook.dresses || !["tops", "bottoms"].includes(tab));
    btn.setAttribute("aria-pressed", String(selected));
  }
  for (const btn of document.querySelectorAll("[data-tone]"))
    btn.setAttribute("aria-pressed", String(btn.dataset.tone === (worn?.tone ?? tone).id));
  detailButton.hidden = !canZoom(selectedLook);
  if (!detailButton.hidden) setDetail(detailActive);
  $("#clear").hidden = !removable.has(tab) || !selectedLook[tab];
  $("#clear").textContent =
    tab === "dresses" && !compact.matches ? tr("Wear separates", "قطعتان") : tr("Remove", "إزالة");
}
function failure(e, retry, message = tr("Couldn’t load. Try again", "تعذر التحميل، حاولي مجددًا")) {
  console.error(e);
  status.hidden = false;
  status.replaceChildren();
  const btn = document.createElement("button");
  btn.textContent = message;
  btn.onclick = retry;
  status.append(btn);
}
async function update(onLayer, control) {
  const current = ++version;
  download.disabled = true;
  const finish = fitting(control);
  const requested = { tone, look: { ...look } };
  status.hidden = true;
  stage.setAttribute("aria-busy", "true");
  // Navigation can cancel image requests and roll back the selection before pagehide.
  if (!onLayer) window.addEventListener("beforeunload", savePendingOutfit);
  try {
    const outfitLook = comparing ? { ...look, makeup: null } : requested.look;
    let parts;
    if (
      worn?.tone === tone &&
      !onLayer &&
      Object.keys(groups).every((k) => worn.look[k] === look[k])
    ) {
      const head = headFor(await load(tone.preview), look.hair && (await load(tone.image)), tone);
      if (current !== version) return;
      parts = worn.parts.map((part) =>
        part.kind === "head" ? portraitFor(head, tone, look.lenses, outfitLook.makeup) : part,
      );
    } else parts = await dress(tone, outfitLook, onLayer);
    if (current !== version) return;
    model.wear(parts);
    const reframe =
      detailActive ||
      (tab === "hair" && worn?.look.hair?.cut !== look.hair?.cut) ||
      Boolean(worn?.look.hair) !== Boolean(look.hair);
    if (detailActive && !canZoom(look)) setDetail(false);
    worn = { ...requested, parts };
    if (!onLayer && !comparing) saveOutfit(tone, look, groups);
    if (reframe) resize();
    else repaint();
    refresh();
    finish();
    if (!onLayer) stage.setAttribute("aria-busy", "false");
    status.hidden = true;
    if (emotes.hidden) {
      emotes.hidden = false;
      $("#playback").hidden = false;
      resize();
    }
    const outfit = look.dresses ? [look.dresses] : [look.tops, look.bottoms];
    canvas.setAttribute(
      "aria-label",
      [tone, ...outfit, look.socks, look.shoes, look.bags, look.hair, look.lenses?.palette && look.lenses]
        .filter(Boolean)
        .map((i) => i.name)
        .concat(makeupName(outfitLook.makeup, tr))
        .filter(Boolean)
        .join(", "),
    );
    if (onLayer) return parts;
  } catch (e) {
    if (onLayer) throw e;
    if (current !== version) return;
    finish(false);
    stage.setAttribute("aria-busy", "false");
    function restore(state) {
      tone = state.tone;
      look = { ...state.look };
      if (tab === "lenses") drawPage(pages.selectedIndex);
      if (tab === "hair") show(tab);
      refresh();
    }
    restore(worn);
    failure(e, () => {
      restore(requested);
      update(undefined, control);
    });
  } finally {
    if (current === version) {
      window.removeEventListener("beforeunload", savePendingOutfit);
      download.disabled = !worn || comparing || exporting;
    }
  }
}
let exporting = false;
async function downloadLook(salon) {
  if (download.disabled) return;
  exporting = download.disabled = true;
  status.hidden = true;
  try {
    await downloadPortrait(worn.parts, salon);
  } catch (error) {
    failure(error, () => download.click(), tr("Download failed. Try again", "تعذّر التنزيل. حاولي مجددًا"));
  } finally {
    exporting = false;
    download.disabled = comparing || stage.getAttribute("aria-busy") === "true";
  }
}
function choose(key, item, button) {
  if (button.hasAttribute("aria-busy")) return;
  if (key === "lenses" && stage.dataset.emote) stopMotion();
  if (key === "tops" || key === "bottoms") look.dresses = null;
  look[key] = removable.has(key) && look[key] === item ? null : item;
  update(undefined, button);
}
const compact = matchMedia("(max-aspect-ratio: 1/1), (max-height: 620px)");
const pageSize = 6;
const pages = $("#pages"),
  filters = $("#filters"),
  pieces = $("#pieces");
pieces.setAttribute("role", "group");
pieces.setAttribute("aria-label", tr("Wardrobe items", "قطع خزانة الملابس"));
const browsing = new Map();
const closet = createCloset(tr, () => {
  browsing.clear();
  show(tab);
}, { itemTooltips: false });
$(".logo").after(closet.balance);
filters.before(closet.filter);
function placeClear() {
  $(compact.matches ? ".pager" : ".subtitle").append($("#clear"));
}
placeClear();
const more = $("#more-styles");
label(more, tr("More styles", "المزيد من الأنماط"));
more.innerHTML = icon("next");
more.onclick = () => {
  const max = filters.scrollWidth - filters.clientWidth;
  const end = Math.abs(filters.scrollLeft) >= max - 2;
  const bounds = filters.getBoundingClientRect();
  const next = Array.from(filters.children).find((btn) => {
    const box = btn.getBoundingClientRect();
    return arabic ? box.left < bounds.left - 1 : box.right > bounds.right + 1;
  });
  const side = arabic ? "right" : "left";
  const distance =
    end || !next
      ? 0
      : Math.abs(
          next.getBoundingClientRect()[side] -
            filters.firstElementChild.getBoundingClientRect()[side],
        );
  filters.scrollTo({
    left: arabic ? -distance : distance,
    behavior: reduced.matches ? "instant" : "smooth",
  });
};
function measureFilters() {
  if (!filters.clientWidth) return;
  more.hidden = filters.scrollWidth <= filters.clientWidth + more.offsetWidth;
}
// A rotation can resize the filter bar, the rack and the stage together.
// Write layout on the next frame, outside the browser's observation pass.
function observeLayout(element, updateLayout) {
  new ResizeObserver(() => requestAnimationFrame(updateLayout)).observe(element);
}
observeLayout(filters.parentElement, measureFilters);
label(pages, tr("Jump to items", "انتقلي إلى القطع"));
label(filters, tr("Styles", "الأنماط"));
for (const [id, step, name] of [
  ["previous", -1, tr("Previous items", "القطع السابقة")],
  ["next", 1, tr("Next items", "القطع التالية")],
]) {
  const btn = $("#" + id);
  btn.innerHTML = icon(id);
  label(btn, name);
  btn.onclick = () => turn(step);
}
pages.onchange = () => goToPage(Number(pages.value));
compact.addEventListener("change", () => {
  placeClear();
  if (worn) refresh();
});
function turn(step) {
  if (tab === "makeup" || pages.length < 2) return;
  goToPage((pages.selectedIndex + step + pages.length) % pages.length);
}
filters.addEventListener(
  "wheel",
  (e) => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && filters.scrollWidth > filters.clientWidth) {
      filters.scrollLeft += e.deltaY * (arabic ? -1 : 1);
      e.preventDefault();
    }
  },
  { passive: false },
);
function show(key, control) {
  const cameraChange = closeTab(key) || closeTab(tab) || detailActive;
  if (key !== tab) setDetail(false);
  detailButton.hidden = closeTab(key);
  tab = key;
  if (closeTab(tab) && stage.dataset.emote) stopMotion();
  if (cameraChange) resize();
  const [title, tile] = categories[key];
  closet.filter.hidden = closeTab(key);
  for (const b of $("nav").children) b.setAttribute("aria-pressed", String(b.dataset.key === key));
  $("aside").classList.toggle("beauty-open", key === "makeup");
  if (key === "makeup") {
    $("h2").textContent = title;
    const finish = browsingCards(control);
    mounted.clear();
    pieces.replaceChildren();
    Promise.resolve(vanity.update(tone, look)).then(() => finish());
    return;
  }
  vanity.hide();
  const hair = key === "hair";
  const choices = hair ? colors[0].items : closet.choices(groups[key]);
  $("h2").textContent = title + " · " + choices.length;
  const bins = hair ? colors : shelves(key, choices, tr);
  filters.classList.toggle("hair-colors", hair);
  label(filters, hair ? tr("Hair color", "لون الشعر") : tr("Styles", "الأنماط"));
  const old = browsing.get(key);
  function filter(index, start = 0, button) {
    const bin = bins[index];
    browsing.set(key, { ...bin, index, start });
    for (const [i, b] of Array.from(filters.children).entries())
      b.setAttribute("aria-pressed", String(i === index));
    filters.children[index].scrollIntoView({ block: "nearest", inline: "nearest" });
    pieces.style.setProperty("--tile", bin.color || tile);
    drawPage(Math.floor(start / pageSize), button);
  }
  filters.replaceChildren(
    ...bins.map(({ name, color, swatch, items }, i) => {
      const btn = document.createElement("button");
      btn.textContent = name;
      btn.title = name + " · " + items.length;
      if (!hair) btn.style.background = color || tile;
      if (hair) {
        label(btn, name);
        btn.style.setProperty("--swatch", swatch);
        btn.onclick = () => {
          // Change color in place, including when browsing past the worn cut.
          const { start } = browsing.get(key);
          filter(i, start);
          if (look.hair && look.hair.shade !== i) choose(key, items[look.hair.cut], btn);
        };
      } else btn.onclick = () => filter(i, 0, btn);
      return btn;
    }),
  );
  measureFilters();
  const index = (hair && look.hair ? look.hair.shade : old?.index) ?? 0;
  filter(index, old?.start ?? Math.max(0, bins[index].items.indexOf(look[key])), control);
}
// Browsing a rack should never fetch six full-resolution garments.
// Newly added items still work before their small cards are generated.
function previewKey(key, id) {
  return key === "lenses" || key === "hair" ? tone.id + id : id;
}
async function previewCard(item) {
  if (item.group === "bags") {
    try {
      return bagCard(await load(item.file), item);
    } catch {
      // The original transparent image can still serve as a preview.
    }
  }
  if (item.group === "hair") {
    try {
      return await hairCard(item, tone, groups.tops[0]);
    } catch {
      // The small standalone cutout is still available if a layer fails.
    }
  }
  if (item.group === "lenses") {
    const skin = tone;
    return lensCard(await load(skin.preview), skin, item);
  }
  const card = new Image();
  card.alt = "";
  card.fetchPriority = "low";
  if (item.card) card.src = new URL(item.card, import.meta.url);
  else if (item.group === "bags") card.src = new URL("../dress-up/" + item.file, import.meta.url);
  else card.src = cardURL(item);
  try {
    await card.decode();
    return card;
  } catch {
    return thumbnail(item);
  }
}
// Each empty sheet is a snap target. Mount only the sheets in view so a
// long rack never downloads hundreds of previews or holds offscreen canvases.
const mounted = new Set();
let sheetWidth = 0;
function fillSheet(sheet, number) {
  const key = tab;
  const [, , en, ar] = categories[key];
  const { items } = browsing.get(key);
  const start = number * pageSize;
  sheet.replaceChildren(
    ...items.slice(start, start + pageSize).map((item) => {
      const index = groups[key].indexOf(item);
      const btn = document.createElement("button");
      btn.className = "piece preview-loading";
      btn.dataset.piece = item.id;
      if (key === "lenses") btn.style.setProperty("--tile", item.tile);
      const name = (arabic ? ar : en)[index] || item.name;
      btn.setAttribute("aria-label", name);
      btn.innerHTML = "<i>" + icon("check") + "</i>";
      const cacheKey = previewKey(key, item.id);
      if (!preview.has(cacheKey)) {
        if (preview.size >= 48) preview.delete(preview.keys().next().value);
        preview.set(cacheKey, previewCard(item));
      }
      preview
        .get(cacheKey)
        .then((c) => {
          if (btn.isConnected) btn.prepend(c);
        })
        .catch(() => {
          preview.delete(cacheKey);
          // A failed card can still be selected and loaded on the doll.
          if (btn.isConnected) btn.title = tr("Select to load preview", "اختاري لتحميل المعاينة");
        })
        .finally(() => btn.classList.remove("preview-loading"));
      closet.bind(btn, item, name, () => choose(key, item, btn));
      return btn;
    }),
  );
}

function syncRack(position) {
  const state = browsing.get(tab);
  if (!state || !pieces.childElementCount) return;
  const page = Math.round(position);
  pages.selectedIndex = page;
  state.start = page * pageSize;
  // Ignore fractional layout rounding when a scroll settles on a boundary.
  const first = Math.floor(position + 0.005);
  const last = Math.ceil(position - 0.005);
  for (const index of mounted) {
    if (index >= first && index <= last) continue;
    pieces.children[index].replaceChildren();
    mounted.delete(index);
  }
  let changed = false;
  for (let index = first; index <= last; index++) {
    if (mounted.has(index)) continue;
    fillSheet(pieces.children[index], index);
    mounted.add(index);
    changed = true;
  }
  if (changed) refresh();
}

function goToPage(number, instant = false) {
  if (!pieces.firstElementChild) return;
  sheetWidth = pieces.firstElementChild.getBoundingClientRect().width;
  const current = sheetWidth ? Math.abs(pieces.scrollLeft) / sheetWidth : 0;
  // A jump across the rack must not fetch every intervening page.
  const slide = !instant && !reduced.matches && Math.abs(number - current) <= 1.01;
  if (!slide) syncRack(number);
  pieces.scrollTo({
    left: (arabic ? -1 : 1) * number * sheetWidth,
    behavior: slide ? "smooth" : "instant",
  });
}

pieces.addEventListener("scroll", () => {
  if (!sheetWidth || !pieces.firstElementChild) return;
  // During rotation the browser can snap to the new width before the
  // resize observer runs. Never overwrite the page using the old width.
  if (pieces.firstElementChild.getBoundingClientRect().width !== sheetWidth) return;
  const position = Math.abs(pieces.scrollLeft) / sheetWidth;
  syncRack(Math.min(position, pieces.childElementCount - 1));
}, { passive: true });
observeLayout(pieces, () => {
  if (pieces.clientWidth && pieces.firstElementChild) goToPage(pages.selectedIndex, true);
});

function drawPage(number, control) {
  const finish = browsingCards(control);
  const { items } = browsing.get(tab);
  const count = Math.ceil(items.length / pageSize);
  const sheets = [];
  const options = [];
  for (let i = 0; i < count; i++) {
    const start = i * pageSize + 1;
    const end = Math.min(items.length, (i + 1) * pageSize);
    const range = (start === end ? end : start + "–" + end) + " / " + items.length;
    options.push(new Option(range, i));
    const sheet = document.createElement("div");
    sheet.className = "rack-page";
    sheets.push(sheet);
  }
  pages.replaceChildren(...options);
  $("#previous").disabled = $("#next").disabled = count < 2;
  mounted.clear();
  pieces.replaceChildren(...sheets);
  if (count) goToPage(Math.min(Math.max(number, 0), count - 1), true);
  else refresh();
  if (control) visibleCards().then(() => finish());
}
function setOutfit(firstTab, onLayer, saved) {
  stopMotion();
  ({ tone, look } = resolveOutfit(groups, tones, saved));
  browsing.clear();
  show(firstTab);
  return update(onLayer, onLayer ? undefined : $("#reset"));
}
async function visibleCards() {
  if (tab === "makeup") return;
  const sheet = pieces.children[pages.selectedIndex];
  if (!sheet) return;
  await Promise.allSettled(
    Array.from(sheet.children, (button) => preview.get(previewKey(tab, button.dataset.piece))),
  );
}
export async function startRoom(progress, salon, index = window.GIRLY_VIBES_CATALOG) {
  download.onclick = () => downloadLook(salon);
  model = createModel(canvas);
  observeLayout(stage, resize);
  resize();
  ({ groups, tones } = collection(index, tr));
  groups.hair = colors.flatMap(({ items }) => items);
  groups.lenses = lensChoices(tr);
  for (const [key, [name, color]] of Object.entries(categories)) {
    const btn = document.createElement("button");
    btn.innerHTML = icon(key);
    btn.append(name);
    btn.dataset.key = key;
    label(btn, name);
    btn.style.setProperty("--tile", color);
    btn.onclick = () => show(key, btn);
    $("nav").append(btn);
  }
  tones.forEach((swatch, i) => {
    const btn = document.createElement("button");
    btn.dataset.tone = swatch.id;
    btn.style.background = swatch.swatch;
    label(btn, tr(swatch.name, "الدرجة " + (i + 1)));
    btn.onclick = () => {
      tone = swatch;
      if (tab === "lenses" || tab === "hair") drawPage(pages.selectedIndex);
      update(undefined, btn);
    };
    $("#tones").append(btn);
  });
  $("#clear").onclick = () => choose(tab, null, $("#clear"));
  $("#shuffle").onclick = () => {
    for (const [group, items] of Object.entries(groups)) {
      const unlocked = items.filter((item) => wearable(item));
      look[group] = unlocked[Math.floor(Math.random() * unlocked.length)];
    }
    if (Math.random() < 0.6) look.dresses = null;
    browsing.clear();
    show(look.dresses ? "dresses" : "tops");
    update(undefined, $("#shuffle"));
  };
  $("#reset").onclick = () => setOutfit("tops");
  const tabParam = new URLSearchParams(location.search).get("tab");
  const firstTab = closeTab(tabParam) || tabParam === "bags" ? tabParam : "tops";
  async function openOutfit() {
    const saved = readOutfit();
    if (!saved) return setOutfit(firstTab, progress.layer);
    try {
      return await setOutfit(firstTab, progress.layer, saved);
    } catch (error) {
      // A missing saved asset must not lock the player out or overwrite their save.
      console.warn("Could not load saved outfit", error);
      return setOutfit(firstTab, () => {});
    }
  }
  const [parts] = await Promise.all([
    openOutfit().then((layers) => {
      progress.dressed();
      return layers;
    }),
    visibleCards().then(progress.cards),
  ]);
  function motionChanged() {
    cancelAnimationFrame(idleFrame);
    repaint();
    if (!reduced.matches) idleFrame = requestAnimationFrame(breeze);
  }
  reduced.addEventListener("change", motionChanged);
  motionChanged();
  return {
    parts,
    artBounds() {
      const bounds = stage.getBoundingClientRect();
      const height = parseFloat(stage.style.getPropertyValue("--art"));
      const foot = parseFloat(stage.style.getPropertyValue("--floor"));
      const scale = height / H;
      return {
        left: bounds.left + (bounds.width - W * scale) / 2,
        top: bounds.top + foot - height,
        scale,
      };
    },
    reveal() {
      if (closeTab(tab)) resize();
      requestAnimationFrame(() => {
        tracks = Object.keys(names);
        preloadMusic();
      });
    },
  };
}
