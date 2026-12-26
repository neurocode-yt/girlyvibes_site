// Run with node scripts/verify_petal_style.mjs. Exercise real pickups and
// reload the same browser save without requiring a WebGL context.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import * as THREE from "three";

const source = (name) =>
  readFileSync(new URL(`../public/games/petal-lane/${name}.js`, import.meta.url), "utf8");
const game = [
  "routes",
  "cavern-route",
  "wave-rides",
  "swimming",
  "high-dive",
  "shore",
  "cycling",
  "park",
  "sky-clock",
  "wardrobe",
  "state",
  "botany",
]
  .map(source)
  .join("\n");
const saveKey = "petal-lane.street.v1";
let saved = { coins: [0, 1, 2, 3, 3, -1], music: false, sensitivity: 83 };
const localStorage = {
  getItem(key) {
    assert.equal(key, saveKey);
    return JSON.stringify(saved);
  },
  setItem(key, value) {
    assert.equal(key, saveKey);
    saved = JSON.parse(value);
  },
};
function load() {
  return runInNewContext(game + "\n({Town, Wardrobe, Valley, flowerGeometry, buildBotany})", {
    THREE,
    Art: { random: () => THREE.MathUtils.seededRandom },
    localStorage,
  });
}
const { Town, Wardrobe, Valley, flowerGeometry, buildBotany } = load();
const player = Town.state;
assert.equal(player.amount, 4);
assert.equal(player.style.look, "rose");
assert.equal(player.style.bunny, true);
assert.equal(player.style.best, 4);
assert.equal(Wardrobe.looks.filter((l) => Wardrobe.unlocked(player.style, l)).length, 3);
const fresh = Wardrobe.restore({ look: "midnight", hat: "???", best: "100" }, 0, 0);
assert.equal(fresh.look, "rose");
assert.equal(fresh.hat, "bow");
const ids = (list) => Array.from(list, (look) => look.id);
assert.deepEqual(ids(Wardrobe.earn(fresh, Valley.reward, 1)), ["blue", "peach"]);
assert.deepEqual(ids(Wardrobe.earn(fresh, Valley.reward, 1)), []);
assert.deepEqual(ids(Wardrobe.earn(fresh, 49, 1)), []);
assert.deepEqual(ids(Wardrobe.earn(fresh, 50, 1)), ["midnight"]);
assert.equal(Wardrobe.restore({ ...fresh, look: "midnight" }, 0, 0).look, "midnight");

const rewards = [];
const idle = { jump: false, motion: () => ({ right: 0, forward: 0, steer: 0, sprint: false }) };
function pick({ x, z }) {
  player.x = x;
  player.z = z;
  Town.update(1 / 90, idle, (id, earned) => rewards.push([id, ...ids(earned)]));
}
pick(Town.coins[4]);
pick(Town.coins[4]);
assert.equal(player.amount, 5);
assert.deepEqual(rewards, [[4, "blue"]]);
pick(Valley.secrets[0]);
pick(Valley.secrets[0]);
assert.deepEqual(rewards[1], [Town.coins.length, "peach"]);
assert.equal(rewards.length, 2);
assert.equal(saved.style.best, 5 + Valley.reward);
assert.equal(saved.style.chest, true);
Object.assign(player.style, { look: "peach", hat: "crown", bunny: false });
Town.restart();
const reset = load().Town.state;
assert.equal(reset.amount, 0);
assert.equal(reset.sensitivity, 83);
assert.equal(reset.music, false);
assert.equal(reset.style.bunny, false);
assert.equal(reset.style.hat, "crown");
assert.equal(reset.style.look, "peach");
assert.equal(reset.style.best, 5 + Valley.reward);
assert.equal(Wardrobe.looks.filter((l) => Wardrobe.unlocked(reset.style, l)).length, 5);
saved = { opened: [3, 3, -1], coins: [] };
const legacy = load().Town.state;
assert.equal(legacy.style.chest, true);
assert.equal(legacy.style.best, Valley.reward);

for (let kind = 0; kind < 8; kind++) {
  const variants = flowerGeometry(kind);
  const [near, far] = variants;
  for (const geo of variants) {
    assert.equal(geo.index.count % 3, 0);
    assert.ok(geo.index.array.every((idx) => idx < geo.attributes.position.count));
    assert.ok(geo.attributes.position.array.every(Number.isFinite));
    assert.equal(geo.attributes.color.count, geo.attributes.position.count);
  }
  if (kind < 6) {
    assert.equal(far.attributes.position, near.attributes.position);
    assert.ok(far.index.count > 0 && far.index.count < near.index.count);
  }
}
const scene = new THREE.Scene();
const flowers = buildBotany(scene, { value: 0 });
for (let i = 0; i < 1200; i++) flowers.add(3, i / 400, 0, 0, 1, 1, 0);
flowers.finish();
for (const distance of [1, 30, 90, 1]) {
  flowers.update(new THREE.Vector3(0, 1, distance), { intersectsSphere: () => true });
  assert.equal(
    scene.children.reduce((sum, m) => sum + m.count, 0),
    distance === 90 ? 0 : 1200,
  );
  for (const mesh of scene.children) assert.ok(mesh.count <= mesh.instanceMatrix.count);
}
console.log("Petal Lane passed wardrobe, pickup, save, restart and flower geometry checks.");
