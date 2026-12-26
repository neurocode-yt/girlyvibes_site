// Run with node scripts/verify_petal_sky.mjs. Exercise the game's classic
// scripts without needing a GPU, a browser clock, or the texture assets.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import * as THREE from "three";

const source = (name) =>
  readFileSync(new URL(`../public/games/petal-lane/${name}.js`, import.meta.url), "utf8");
const { clock, createSky } = runInNewContext(
  [source("sky-clock"), source("sky"), "({ clock: ValleyClock, createSky: createValleySky })"].join(
    "\n",
  ),
  {
    THREE,
    Art: { texture: () => new THREE.Texture(), random: () => THREE.MathUtils.seededRandom },
    matchMedia: () => ({ matches: false }),
    Cavern: { depth: (z) => -280 - z },
  },
);

const initial = clock.restore();
assert.equal(initial.minute, 980);
assert.deepEqual(clock.restore({ day: 0, minute: NaN, weather: "bad", held: "no" }), initial);
assert.equal(clock.restore({ minute: 1440 }).minute, initial.minute);
assert.equal(clock.time(0), "12:00 AM");
assert.equal(clock.time(719.9), "11:59 AM");
assert.equal(clock.time(720), "12:00 PM");
assert.equal(clock.time(1386, true), "11:06 م");

const saved = { minute: 1439.25, day: 3, weather: "rain", held: true };
const restored = clock.restore(saved);
clock.advance(restored, 480);
assert.deepEqual({ ...restored }, saved);
restored.held = false;
clock.advance(restored, 1);
assert.equal(restored.day, 4);
assert.equal(restored.minute, 2.25);
assert.equal(clock.condition(restored), "rain");

for (const fps of [24, 30, 60, 120]) {
  const cycle = clock.restore();
  for (let frame = 0; frame < 480 * fps; frame++) clock.advance(cycle, 1 / fps);
  assert.equal(cycle.day, 2);
  assert.ok(Math.abs(cycle.minute - initial.minute) < 1e-6);
}

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2();
const sun = new THREE.DirectionalLight();
const fill = new THREE.HemisphereLight();
const sky = createSky(scene, new THREE.Group(), { sun, fill });
const u = sky.uniforms;
const eye = new THREE.Vector3(0, 2, 0);
const phases = new Set(),
  conditions = new Set();
for (const day of [1, 2]) {
  for (let minute = 0; minute < 1440; minute++) {
    const state = clock.restore({ day, minute });
    conditions.add(clock.condition(state));
    phases.add(clock.phase(minute));
    sky.update(state, eye, 1 / 3);
    for (const dir of [u.sunDir.value, u.moonDir.value]) {
      assert.ok(Math.abs(dir.length() - 1) < 1e-6);
    }
    assert.ok(scene.fog.density > 0 && Number.isFinite(sun.color.r));
    assert.ok(u.night.value >= 0 && u.night.value <= 1);
  }
}
assert.deepEqual(conditions, new Set(["clear", "clouds", "rain", "snow"]));
assert.deepEqual(phases, new Set(["sunrise", "day", "sunset", "night"]));

const preview = (minute, weather = "clear") =>
  sky.update(clock.restore({ minute, weather }), eye, 0, true);
preview(435);
assert.ok(u.sunDir.value.x < 0 && u.sunDir.value.y > 0);
preview(735);
assert.equal(u.night.value, 0);
assert.ok(u.sunDir.value.y > 0 && u.moonDir.value.y < 0);
const dayLight = fill.color.r;
preview(1020);
assert.ok(u.sunDir.value.x > 0 && u.sunDir.value.y > 0);
assert.ok(u.gold.value > 0.8);
preview(1365);
assert.ok(u.moonDir.value.x < 0 && u.moonDir.value.y > 0);
assert.ok(u.sunDir.value.y < 0 && fill.color.r < dayLight);
preview(180);
assert.ok(u.moonDir.value.x > 0 && u.moonDir.value.y > 0);
preview(735, "rain");
assert.equal(u.rain.value, 1);
preview(735);
assert.equal(u.rainbow.value, 1);
preview(735, "snow");
assert.equal(u.snow.value, 1);
assert.equal(u.rainbow.value, 0);
eye.z = -430;
preview(735);
assert.equal(scene.background, scene.fog.color);
eye.z = 0;
preview(735);
assert.equal(scene.background, null);

console.log("Petal Lane sky checks passed across two full days.");
