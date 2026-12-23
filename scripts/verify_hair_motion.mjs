// Run with node scripts/verify_hair_motion.mjs. No browser or assets needed.
import assert from "node:assert/strict";
import { hairMotion } from "../public/games/room/hair-motion.js";
import { durations, pose } from "../public/games/room/motion.js";

const layers = (cut, shade = 0) => [
  { kind: "hair", id: `hair-${cut}-${shade}`, bounds: [115, 280, 680, 560] },
  { kind: "hair", id: `hair-${cut}-${shade}`, bounds: [220, -40, 510, 411] },
];
const still = { bones: [0, 0, 0, 0], body: [0, 0, 0] };
function advance(sim, time, { bones, body } = still) {
  sim.update(time, bones, body, false);
  assert.ok(sim.field.every(Number.isFinite));
  assert.equal(sim.sample(470, 0), 0, "roots moved");
  assert.ok(Math.abs(sim.sample(470, 285)) < 0.2, "hair crossed jaw");
  assert.ok(Math.abs(sim.sample(235, 810)) < 108, "excessive swing");
}

// Deliberately bypass pose(). A future move only supplies joint angles and
// translation. At the same timestamps, subtract the idle breeze.
function impulse(rate, cut, move) {
  const a = hairMotion(layers(cut)),
    b = hairMotion(layers(cut));
  const history = [];
  for (let frame = 0; frame <= rate * 2; frame++) {
    const t = frame / rate;
    const amount = (1 - Math.cos(Math.PI * Math.min(1, t * 4))) / 2;
    advance(a, t * 1000, move(amount));
    advance(b, t * 1000);
    if (frame % (rate / 6) === 0) history.push(a.sample(235, 810) - b.sample(235, 810));
  }
  return history;
}
const step = (t) => ({ ...still, body: [0, 70 * t, 0] });
const path = impulse(60, 43, step);
assert.ok(path[1] < -15, "tips should trail a rightward step");
assert.ok(Math.abs(path.at(-1)) < 0.2, "should settle when held");
assert.ok(Math.abs(impulse(60, 51, step)[1]) < Math.abs(path[1]), "heavy braids should swing less");
assert.ok(
  impulse(60, 43, (t) => ({ ...still, bones: [0, 0, 0, 0.18 * t] }))[1] > 4,
  "neck turn ignored",
);
for (const fps of [24, 30, 120]) {
  const other = impulse(fps, 43, step);
  assert.ok(
    other.every((v, i) => Math.abs(v - path[i]) < 2),
    "frame rate changed motion",
  );
}
// A raised arm lifts only the hair resting on that shoulder.
const raised = hairMotion(layers(43));
const relaxed = hairMotion(layers(43));
for (let i = 0; i < 60; i++) {
  advance(raised, i * 1000 / 60, { ...still, bones: [Math.min(i / 30, 0.7), 1.8, 0, 0] });
  advance(relaxed, i * 1000 / 60);
}
const rise = (x) => relaxed.sample(x, 435, 1) - raised.sample(x, 435, 1);
assert.ok(rise(260) > 5, "hair ignored the raised shoulder");
assert.ok(Math.abs(rise(680)) < 0.1, "opposite lock lifted with the arm");
const hair = hairMotion(layers(43));
for (const [key, ms] of Object.entries(durations)) {
  for (let t = 0; t < ms; t += 1000 / 30) advance(hair, t, pose(key, t / ms));
  hair.update(ms, still.bones, still.body, true);
  assert.ok(!hair.active && hair.field.every((x) => x === 0), "reduced motion");
}
advance(hair, 0);
advance(hair, 17, step(1));
assert.equal(hairMotion(layers(43, 5), hair), hair);
assert.notEqual(hairMotion(layers(28), hair), hair);
assert.equal(hairMotion([], hair), null);
advance(hair, 10000);
const fresh = hairMotion(layers(43));
advance(fresh, 10000);
assert.deepEqual(hair.field, fresh.field, "stale impulse on resume");
console.log(
  "Hair dynamics passed for all poses, custom motion, 24–120 fps, recoloring and resume.",
);
