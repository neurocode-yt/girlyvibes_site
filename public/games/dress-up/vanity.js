import { looks, regions, matchingLook, fullLook, readMakeup, makeupName } from "./looks.js?v=1";
import { makeupLayer, makeupX, makeupY } from "./makeup.js?v=blink1";
import { lensLayer, lensX, lensY } from "./lenses.js?v=1";

function element(tag, cls, text) {
  const node = document.createElement(tag);
  node.className = cls;
  if (text) node.textContent = text;
  return node;
}
function button(cls, text, click) {
  const node = element("button", cls, text);
  node.type = "button";
  node.onclick = click;
  return node;
}
function press(node, flag) {
  node.setAttribute("aria-pressed", String(flag));
}
const crops = {
  lips: [218, 378, 249, 134],
  shadow: [30, 109, 263, 205],
  liner: [32, 153, 265, 177],
  blush: [45, 223, 316, 194],
  brows: [38, 72, 268, 158],
};
function sample(c, image, tone, lens, p, key) {
  const state = key ? { [key]: { id: p.id, amount: 100 } } : fullLook(p.id);
  const [x, y, w, h] = crops[key] || [-64, -59, 715, 646];
  c.width = 244;
  c.height = Math.round((244 * h) / w);
  c.setAttribute("aria-hidden", "true");
  const g = c.getContext("2d");
  g.imageSmoothingQuality = "high";
  g.scale(c.width / w, c.height / h);
  g.translate(-x, -y);
  g.drawImage(image, -makeupX, -makeupY);
  g.drawImage(makeupLayer(tone, state), 0, 0);
  if (lens) g.drawImage(lens, lensX - makeupX, lensY - makeupY);
}

export function createVanity(root, tr, load, apply, compare) {
  const modes = element("div", "beauty-modes"),
    sections = element("div", "beauty-parts");
  const grid = element("div", "beauty-grid"),
    rack = element("div", "beauty-rack");
  const tools = element("div", "beauty-tools");
  let category = "natural",
    region = "lips",
    state = null,
    skin,
    lenses,
    revision = 0,
    held = false;
  const custom = () => category === "custom";
  const intensity = element("input", "beauty-intensity");
  intensity.type = "range";
  intensity.min = "1";
  intensity.max = "100";
  const meter = element("label", "beauty-meter"),
    value = element("output", "beauty-value");
  meter.append(element("span", "", tr("Intensity", "الكثافة")), intensity, value);
  const clear = button("beauty-clear", "", () => {
    if (custom()) {
      const mix = { ...state };
      delete mix[region];
      apply(readMakeup(mix), clear);
    } else apply(null, clear);
  });
  const before = button("beauty-before", tr("Hold for before", "اضغطي للمقارنة"));
  function hold(on) {
    if (on === held || (on && !state)) return;
    held = on;
    press(before, on);
    before.textContent = on ? tr("Before", "قبل") : tr("Hold for before", "اضغطي للمقارنة");
    compare(on);
  }
  before.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    before.setPointerCapture(e.pointerId);
    hold(true);
  };
  before.onpointerup =
    before.onpointercancel =
    before.onlostpointercapture =
    before.onblur =
      () => hold(false);
  before.oncontextmenu = (e) => e.preventDefault();
  before.onkeydown = (e) => {
    if ([" ", "Enter"].includes(e.key)) {
      e.preventDefault();
      hold(true);
    }
  };
  before.onkeyup = () => hold(false);
  window.addEventListener("blur", () => hold(false));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) hold(false);
  });
  const announce = element("div", "beauty-status");
  announce.setAttribute("role", "status");
  const names = {
    lips: tr("Lips", "شفاه"),
    shadow: tr("Shadow", "ظلال"),
    liner: tr("Liner", "آيلاينر"),
    blush: tr("Blush", "خدود"),
    brows: tr("Brows", "حواجب"),
    details: tr("Art", "زينة"),
  };
  for (const [id, title] of [
    ["natural", tr("Natural", "طبيعي")],
    ["unique", tr("Unique", "مميز")],
    ["custom", tr("Customize", "تخصيص")],
  ]) {
    const btn = button("beauty-mode", title, () => {
      category = id;
      render();
    });
    btn.dataset.mode = id;
    if (id === "custom") btn.prepend(element("span", "beauty-star", "✦"));
    modes.append(btn);
  }
  for (const key of regions) {
    const btn = button("beauty-part", names[key], () => {
      region = key;
      render();
    });
    btn.dataset.region = key;
    sections.append(btn);
  }
  function step(dir) {
    const rtl = getComputedStyle(root).direction === "rtl";
    grid.scrollBy({
      left: dir * (rtl ? -1 : 1) * grid.clientWidth,
      behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "instant" : "smooth",
    });
  }
  const prev = button("beauty-side", "‹", () => step(-1)),
    next = button("beauty-side", "›", () => step(1));
  prev.setAttribute("aria-label", tr("Previous shades", "الدرجات السابقة"));
  next.setAttribute("aria-label", tr("More shades", "درجات أخرى"));
  function arrows() {
    const start = Math.abs(grid.scrollLeft);
    prev.disabled = start < 2;
    next.disabled = start + grid.clientWidth >= grid.scrollWidth - 2;
  }
  grid.onscroll = arrows;
  new ResizeObserver(arrows).observe(grid);
  rack.append(prev, grid, next);
  tools.append(before, clear);
  root.append(modes, sections, rack, meter, tools, announce);
  intensity.oninput = () => {
    if (!state?.[region]) return;
    const amount = Number(intensity.value);
    value.textContent = amount + "%";
    apply({ ...state, [region]: { ...state[region], amount } });
  };
  function selection() {
    const chosen = custom() ? state?.[region]?.id : matchingLook(state)?.id;
    for (const btn of grid.children) press(btn, btn.dataset.shade === chosen);
    for (const btn of sections.children) {
      const part = state?.[btn.dataset.region];
      btn.classList.toggle("tinted", !!part);
    }
    clear.textContent = custom()
      ? tr("Reset", "إعادة") + " " + names[region]
      : tr("Clear makeup", "مسح المكياج");
    clear.disabled = custom() ? !state?.[region] : !state;
    before.disabled = !state;
    intensity.disabled = !state?.[region];
    intensity.value = state?.[region]?.amount ?? 100;
    value.textContent = intensity.disabled ? "—" : intensity.value + "%";
    announce.textContent = makeupName(state, tr) || tr("Original face", "الوجه الأصلي");
  }
  async function render() {
    const token = ++revision;
    const key = custom() ? region : null;
    root.classList.toggle("mixing", !!key);
    sections.hidden = meter.hidden = !key;
    for (const b of modes.children) press(b, b.dataset.mode === category);
    for (const b of sections.children) press(b, b.dataset.region === key);
    const items = looks.filter((p) => key || p.unique === (category === "unique"));
    grid.replaceChildren(
      ...items.map((p) => {
        const btn = button("beauty-card", "", () => {
          const choice = key
            ? { ...state, [key]: { id: p.id, amount: state?.[key]?.amount ?? 100 } }
            : fullLook(p.id);
          apply(choice, btn);
        });
        btn.dataset.shade = p.id;
        btn.style.setProperty("--wash", (key === "details" ? p.light : p[key]) || p.blush);
        btn.append(element("canvas", "shade"), element("span", "beauty-name", tr(p.en, p.ar)));
        btn.setAttribute("aria-label", tr(p.en, p.ar));
        return btn;
      }),
    );
    selection();
    grid.scrollTop = grid.scrollLeft = 0;
    const chosen = grid.querySelector("[aria-pressed=true]");
    if (chosen) {
      // Scroll only the shade rack. Keep the face visible in the embedded page.
      const card = chosen.getBoundingClientRect(),
        bounds = grid.getBoundingClientRect();
      if (card.bottom > bounds.bottom)
        grid.scrollTop = card.top - bounds.top - (bounds.height - card.height) / 2;
      if (card.left < bounds.left || card.right > bounds.right)
        grid.scrollLeft += card.left - bounds.left - (bounds.width - card.width) / 2;
    }
    arrows();
    try {
      const image = await load(skin.preview);
      if (token !== revision) return;
      const lens = lensLayer(image, skin, lenses);
      for (let i = 0; i < items.length; i++) {
        if (i && i % 6 === 0) await new Promise(requestAnimationFrame);
        if (token !== revision) return;
        sample(grid.children[i].firstElementChild, image, skin, lens, items[i], key);
      }
    } catch (error) {
      if (token === revision)
        announce.textContent = tr("Preview unavailable", "المعاينة غير متوفرة");
      console.warn(error);
    }
  }
  return {
    update(tone, look) {
      state = look.makeup;
      if (root.hidden || skin !== tone || lenses !== look.lenses) {
        skin = tone;
        lenses = look.lenses;
        root.hidden = false;
        const preset = matchingLook(state);
        if (preset && !custom()) category = preset.unique ? "unique" : "natural";
        return render();
      }
      selection();
    },
    hide() {
      hold(false);
      root.hidden = true;
      revision++;
    },
  };
}
