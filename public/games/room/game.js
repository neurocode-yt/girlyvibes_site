import { dress, thumbnail } from "./wardrobe.js";
import { createModel } from "./volume.js";
const $ = (s) => document.querySelector(s);
const arabic = new URLSearchParams(location.search).get("lang") === "ar";
const tr = (a, b) => (arabic ? b : a);
const icons = {
  back: "M20 12H4M11 5l-7 7 7 7",
  full: "M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6",
  small: "M9 3v6H3M15 3v6h6M15 21v-6h6M9 21v-6H3",
  reset: "M3 4v6h6M4 10a8.5 8.5 0 1 1 1 7",
  focus: "M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0",
  shuffle: "M3 6h2q3 0 5 4l4 6q1 2 4 2h3M17 14l4 4-4 4M3 18h2q2 0 4-3M14 8q1-2 4-2h3M17 2l4 4-4 4",
  left: "M14 5l-7 7 7 7",
  right: "M10 5l7 7-7 7",
  turn: "M5 9c-6 3-2 8 7 8s13-5 7-8M8 14l4 3-4 3M9 10V6l3-2 3 2v4",
  tops: "M8 3a4 4 0 0 0 8 0l6 4-3 5-2-1v10H7V11l-2 1-3-5Z",
  bottoms: "M6 3h12l2 18h-6l-2-11-2 11H4ZM6 7h12",
  dresses: "M8 2l4 3 4-3 1 5-2 3 6 10q-9 4-18 0l6-10-2-3ZM9 10h6",
  socks: "M10 3h9v12q0 3-3 4l-8 3q-5 1-5-4 0-2 3-3l4-2ZM10 7h9M15 19q0-4 4-4",
  shoes: "M3 7q4 5 8-1l5 6 4 1q2 1 2 4v2H2ZM2 16h20M14 9l-3 2M16 12l-2 1",
  check: "M5 12l5 5 9-10",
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
  exit: tr("Back to games", "الألعاب"),
  reset: tr("Reset look", "إعادة الضبط"),
  full: tr("Full screen", "ملء الشاشة"),
  focus: tr("Hide wardrobe", "إخفاء الخزانة"),
  shuffle: tr("Surprise me", "إطلالة عشوائية"),
  left: tr("Turn left", "إلى اليسار"),
  right: tr("Turn right", "إلى اليمين"),
  front: tr("Front view", "من الأمام"),
};
for (const [id, title] of Object.entries(labels)) {
  const el = $("#" + id);
  label(el, title);
  el.innerHTML = icon(el.dataset.icon || "turn");
}
$("#front").append(tr("Front", "الأمام"));
$("h1").textContent = tr("Wardrobe", "الخزانة");
$("h3").textContent = tr("Skin tone", "لون البشرة");
$(".logo span").textContent = tr("3D Dressing Room", "غرفة الأزياء ثلاثية الأبعاد");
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
    tr("Bottoms", "تنورات"),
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
};
const stage = $("#stage"),
  canvas = $("#model"),
  status = $("#status");
let model,
  groups,
  tones,
  look,
  tone,
  version = 0,
  tab = "tops",
  yaw = 0,
  drag = null,
  frame = 0;
const preview = new Map();
function repaint() {
  if (!model) return;
  const h = Math.min(
    canvas.height * (canvas.height < 560 * (devicePixelRatio || 1) ? 0.8 : 0.84),
    canvas.width * 1.9,
  );
  model.draw(yaw, h);
  stage.dataset.rotation = String(Math.round(yaw));
}
function resize() {
  const scale = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.max(1, Math.round(stage.clientWidth * scale));
  canvas.height = Math.max(1, Math.round(stage.clientHeight * scale));
  repaint();
}
function rotate(next) {
  if (!model?.canTurn) return;
  yaw = Math.max(-22, Math.min(22, next));
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(repaint);
}
$("#left").onclick = () => rotate(yaw - 11);
$("#right").onclick = () => rotate(yaw + 11);
$("#front").onclick = () => rotate(0);
canvas.onpointerdown = (e) => {
  if (!model?.canTurn) return;
  canvas.setPointerCapture(e.pointerId);
  drag = { x: e.clientX, start: yaw };
};
canvas.onpointermove = (e) => {
  if (drag) rotate(drag.start + (e.clientX - drag.x) * 0.17);
};
canvas.onlostpointercapture = () => {
  drag = null;
};
function focusRoom() {
  const panel = $("aside");
  panel.hidden = !panel.hidden;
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
  if (e.key === "ArrowLeft") rotate(yaw - 6);
  if (e.key === "ArrowRight") rotate(yaw + 6);
  if (e.key === "Home") rotate(0);
  if (e.key === "Escape" && $("aside").hidden) focusRoom();
});
function refresh() {
  for (const btn of document.querySelectorAll("[data-piece]")) {
    const selected =
      look[tab]?.id === btn.dataset.piece && (!look.dresses || !["tops", "bottoms"].includes(tab));
    btn.setAttribute("aria-pressed", String(selected));
  }
  for (const btn of document.querySelectorAll("[data-tone]"))
    btn.setAttribute("aria-pressed", String(btn.dataset.tone === tone.id));
  $("#clear").hidden = !["socks", "shoes", "dresses"].includes(tab) || !look[tab];
  $("#clear").textContent =
    tab === "dresses" ? tr("Wear separates", "قطعتان") : tr("Remove", "إزالة");
}
function failure(e) {
  console.error(e);
  status.hidden = false;
  status.replaceChildren();
  const btn = document.createElement("button");
  btn.textContent = tr("Couldn’t load. Try again", "تعذر التحميل، حاولي مجددًا");
  btn.onclick = () => location.reload();
  status.append(btn);
}
async function update() {
  const current = ++version;
  refresh();
  stage.setAttribute("aria-busy", "true");
  try {
    const parts = await dress(tone, look);
    if (current !== version) return;
    model.wear(parts);
    repaint();
    stage.setAttribute("aria-busy", "false");
    status.hidden = true;
    const outfit = look.dresses ? [look.dresses] : [look.tops, look.bottoms];
    canvas.setAttribute(
      "aria-label",
      [tone, ...outfit, look.socks, look.shoes]
        .filter(Boolean)
        .map((i) => i.name)
        .join(", "),
    );
  } catch (e) {
    if (current === version) failure(e);
  }
}
function choose(key, item) {
  if (key === "tops" || key === "bottoms") look.dresses = null;
  const optional = ["socks", "shoes", "dresses"].includes(key);
  look[key] = optional && look[key] === item ? null : item;
  update();
}
function show(key) {
  tab = key;
  const [title, tile, en, ar] = categories[key];
  for (const b of $("nav").children) b.setAttribute("aria-pressed", String(b.dataset.key === key));
  $("h2").textContent = title;
  $("#pieces").style.setProperty("--tile", tile);
  $("#pieces").replaceChildren(
    ...groups[key].map((item, index) => {
      const btn = document.createElement("button");
      btn.className = "piece";
      btn.dataset.piece = item.id;
      const name = (arabic ? ar : en)[index];
      label(btn, name);
      btn.innerHTML = "<span>" + name + "</span><i>" + icon("check") + "</i>";
      if (!preview.has(item.id)) preview.set(item.id, thumbnail(item));
      preview
        .get(item.id)
        .then((c) => {
          if (btn.isConnected) btn.prepend(c);
        })
        .catch(failure);
      btn.onclick = () => choose(key, item);
      return btn;
    }),
  );
  refresh();
}
function reset() {
  yaw = 0;
  tone = tones[0];
  look = Object.fromEntries(
    Object.entries(groups).map(([k, v]) => [k, k === "dresses" ? null : v[0]]),
  );
  show("tops");
  update();
}
async function init() {
  model = createModel(canvas);
  $(".turn").hidden = !model.canTurn;
  new ResizeObserver(resize).observe(stage);
  resize();
  ({ groups, tones } = await (await fetch(new URL("./wardrobe.json", import.meta.url))).json());
  for (const [key, [name, color]] of Object.entries(categories)) {
    const btn = document.createElement("button");
    btn.innerHTML = icon(key);
    btn.append(name);
    btn.dataset.key = key;
    btn.style.setProperty("--tile", color);
    btn.onclick = () => show(key);
    $("nav").append(btn);
  }
  tones.forEach((swatch, i) => {
    const btn = document.createElement("button");
    btn.dataset.tone = swatch.id;
    btn.style.background = swatch.swatch;
    label(btn, tr(swatch.name, "الدرجة " + (i + 1)));
    btn.onclick = () => {
      tone = swatch;
      update();
    };
    $("#tones").append(btn);
  });
  $("#clear").onclick = () => choose(tab, null);
  $("#shuffle").onclick = () => {
    for (const [k, v] of Object.entries(groups)) look[k] = v[Math.floor(Math.random() * v.length)];
    if (Math.random() < 0.6) look.dresses = null;
    show(look.dresses ? "dresses" : "tops");
    update();
  };
  $("#reset").onclick = reset;
  reset();
}
init().catch(failure);
