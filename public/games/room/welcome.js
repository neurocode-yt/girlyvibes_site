import { catalog } from "./fittings.js?v=detail1";
import { createArrival } from "./arrival.js?v=1";

const screen = document.querySelector("#welcome");
const step = document.querySelector("#step");
const track = document.querySelector("#ribbon-track");
const percent = document.querySelector("#percent");
const retry = document.querySelector("#retry");
const ar = new URLSearchParams(location.search).get("lang") === "ar";
const tr = (en, arabic) => (ar ? arabic : en);
screen.dir = ar ? "rtl" : "ltr";
screen.lang = ar ? "ar" : "en";
document.querySelector("#room-name").textContent = tr("Dressing Room", "غرفة الأزياء");
retry.textContent = tr("Try again", "حاولي مجددًا");
retry.onclick = () => location.reload();
const slow = setTimeout(() => {
  retry.hidden = false;
}, 25000);
const format = new Intl.NumberFormat(screen.lang, { style: "percent", maximumFractionDigits: 0 });

// Weight completed startup tasks, not elapsed time or estimated download speed.
// A cached visit can go straight through without an artificial countdown.
let total = 0;
let failed = false;
function advance(points) {
  if (failed) return;
  total += points;
  const value = Math.round(total);
  track.setAttribute("aria-valuenow", String(value));
  track.firstElementChild.style.width = value + "%";
  percent.textContent = format.format(value / 100);
}
async function ready(task, points) {
  const result = await task;
  advance(points);
  return result;
}
const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
async function openRoom() {
  step.textContent = tr("Opening the wardrobe…", "نفتح خزانة الملابس…");
  advance(0);
  const arrival = createArrival(screen, tr);
  const salon = new Image();
  async function loadSalon() {
    salon.src = document.getElementById("room-salon").href;
    try {
      await salon.decode();
    } catch {
      salon.src = "./room/salon.png";
      document.documentElement.style.setProperty("--room-salon", 'url("' + salon.src + '")');
      await salon.decode();
    }
  }
  const [game, index] = await Promise.all([
    ready(import("./game.js?v=detail1"), 10),
    ready(catalog(), 18),
    ready(import("../dress-up/shoe-fit.js?v=1"), 4),
    ready(loadSalon(), 8),
  ]);
  step.textContent = tr("Putting on your outfit…", "نجهّز إطلالتك…");
  const room = await game.startRoom({
    layer: (count) => advance(45 / count),
    cards: () => advance(8),
    dressed: () => {
      if (!failed) step.textContent = tr("Adding the finishing touches…", "نضيف اللمسات الأخيرة…");
    },
  }, salon, index);
  await document.fonts.ready;
  // Give the first dressed frame a chance to paint under the curtain.
  await frame();
  await frame();
  clearTimeout(slow);
  retry.hidden = true;
  step.textContent = tr("All dressed up!", "إطلالتك جاهزة!");
  advance(100 - total);
  // The dressed frame is ready. A failed decorative effect must never
  // send a player who already has the outfit back to the retry screen.
  await arrival.reveal(room).catch((error) => console.warn("Skipping outfit entrance", error));
  screen.remove();
  document.querySelector("main").inert = false;
  room.reveal();
  document.querySelector("#stage").setAttribute("aria-busy", "false");
}

openRoom().catch((error) => {
  failed = true;
  clearTimeout(slow);
  console.error(error);
  step.textContent = tr("Couldn’t open the room", "تعذّر فتح الغرفة");
  retry.hidden = false;
});
