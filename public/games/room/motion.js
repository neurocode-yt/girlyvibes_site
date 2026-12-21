// Angles in radians. The same pose drives the skin, cuffs, and the cloth over them.
const tau = 2 * Math.PI;
const smooth = (a, b, t) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
const hold = (t, rise, fall) => smooth(0, rise, t) * (1 - smooth(fall, 1, t));
const rad = Math.PI / 180;
export const durations = {
  wave: 2600,
  dance: 3950,
  disco: 4200,
  sway: 4800,
  love: 2500,
  bow: 2450,
  birthday: 16200,
};
// Aperture in studio beats. Close on the p and b, keep the vowels in
// "to you" connected, and let the lead close before the harmony fades.
const pickup = [
  [0, 0],
  [0.16, 1],
  [0.34, 0.92],
  [0.515, 0],
  [0.585, 0],
  [0.705, 0.53],
  [0.79, 0.46],
  [0.89, 0],
  [0.96, 0],
  [1.15, 0.74],
  [1.55, 0.64],
  [1.83, 0.18],
  [1.94, 0.12],
  [2.17, 0.94],
  [2.5, 0.77],
  [2.89, 0.1],
];
const you = [...pickup, [3.11, 0.48], [3.62, 0.37], [3.86, 0.23], [4.18, 0.63], [4.7, 0.57]];
const regular = [...you, [5.27, 0.49], [5.52, 0]];
const closing = [...you, [5.4, 0.56], [5.66, 0.49], [5.96, 0]];
const friend = [
  ...pickup,
  [3.12, 0.56],
  [3.56, 0.49],
  [3.81, 0],
  [3.88, 0],
  [4.08, 0.8],
  [4.3, 0.72],
  [4.63, 0.09],
  [4.83, 0.16],
  [5.13, 0.76],
  [5.34, 0.66],
  [5.56, 0.29],
  [5.72, 0],
];
function singAt(beat) {
  if (beat < 2 || beat >= 26) return 0;
  const line = Math.floor((beat - 2) / 6);
  const phase = beat - 2 - line * 6;
  const cues = line === 2 ? friend : line === 3 ? closing : regular;
  for (let i = 1; i < cues.length; i++) {
    const [end, to] = cues[i];
    if (phase <= end) {
      const [start, from] = cues[i - 1];
      return from + (to - from) * smooth(start, end, phase);
    }
  }
  return 0;
}

// Thirty beats at 540 ms per beat, with four vocal phrases and a piano tag.
function birthday(t) {
  const beat = 30 * t;
  let position = 0;
  for (const [key, length] of [
    ["wave", 7],
    ["sway", 6],
    ["love", 6],
    ["dance", 7],
    ["bow", 4],
  ]) {
    if (beat < position + length || key === "bow") {
      const action = pose(key, Math.min(1, (beat - position) / length));
      return { ...action, mouth: singAt(beat) };
    }
    position += length;
  }
}
// The wrist trails the forearm. Let the index lead the other fingers
// and give the little finger the most curl. Use the gesture's clock
// so seeking, looping and offline renders always produce the same pose.
function palmMotion(turn, fan, phase, strength, softness) {
  const flex = [0.78, 0.67, 0.51, 0.33, 0.52].map((range, digit) => {
    const lag = [0.86, 0.54, 0.31, 0, 1.21][digit];
    return range * (softness + strength * (0.5 + 0.5 * Math.cos(phase - lag)));
  });
  const trail = Math.cos(phase - 0.6) * strength;
  return [turn, fan, trail, ...flex];
}

export function pose(key, t) {
  if (key === "birthday") return birthday(t);
  // Shoulder, elbow, wrist and neck are in-plane joints. A single
  // translation and lean move the entire upper outfit as a unit.
  const bones = [0, 0, 0, 0],
    body = [0, 0, 0];
  let hem = 0,
    lift = 0,
    reach = 0,
    palm;
  const pulse = hold(t, 0.24, 0.73);
  switch (key) {
    case "wave": {
      // Two different-sized strokes across the held part of the wave.
      // Slow down at the join where the homepage repeats the greeting.
      // Ease into and out of the greeting without extra flutters
      // while the arm is still rising or dropping to the skirt.
      const elapsed = (t - 0.32) / 0.36;
      const strokeTime = elapsed < 0 ? elapsed : elapsed > 1 ? elapsed - 1 : 0;
      const cycle = (elapsed - strokeTime + 0.11 * Math.tanh(strokeTime / 0.11)) * tau;
      const phase = 2 * cycle - 0.68 * Math.sin(cycle);
      const liftHand = hold(t, 0.32, 0.68);
      const accent = (0.82 - 0.18 * Math.sin(cycle)) * liftHand;
      const stroke = (lag) => accent * Math.sin(phase - lag);
      // Turn the forearm first, then fan out the fingers. Close them
      // before the hand reaches the skirt on the way down.
      palm = palmMotion(
        hold(t, 0.21, 0.79),
        liftHand * (0.56 - 0.28 * stroke(1.55)),
        phase + Math.PI + 0.55,
        0.9 * accent,
        0.16,
      );
      bones[0] = rad * 36 * liftHand;
      // Keep the open little finger inside the square greeting crop
      // even at the outermost point of the wave.
      bones[1] = rad * (118 * hold(t, 0.243, 0.757) + 3.1 * stroke(0));
      bones[2] = rad * (13 * pulse + 15.5 * stroke(0.59) + 1.6 * stroke(1.2) * Math.cos(cycle));
      bones[3] = rad * 7 * pulse;
      body[0] = rad * 2.5 * pulse;
      body[1] = 12 * pulse;
      lift = Math.sin(Math.PI * hold(t, 0.243, 0.757));
      break;
    }
    case "dance": {
      const beat = 3 * tau * t,
        swing = Math.sin(beat),
        bounce = 0.5 - 0.5 * Math.cos(beat * 2);
      const weight = hold(t, 0.12, 0.88);
      palm = palmMotion(weight, 0.34 - 0.26 * Math.sin(beat - 0.5), beat - 0.2, 0.85, 0.34);
      bones[0] = rad * (10 - 8 * swing) * weight;
      bones[1] = rad * (10 + 6 * Math.cos(beat)) * weight;
      bones[2] = rad * (14 * Math.cos(beat - 0.32) + 3 * Math.sin(2 * beat - 0.7)) * weight;
      bones[3] = rad * 8 * Math.sin(beat - 0.58) * weight;
      body[0] = -rad * 4 * swing * weight;
      body[1] = 29 * swing * weight;
      body[2] = -18 * bounce * weight;
      hem = 18 * Math.sin(beat - 0.8) * weight;
      reach = (9 + 8 * swing) * rad * weight;
      break;
    }
    case "disco": {
      // Two pairs of high accents. Flex the elbow before lifting the
      // shoulder so the hand clears the edge of narrow phone screens.
      const beat = tau * 4 * t;
      const weight = hold(t, 0.13, 0.87);
      const accent = hold(t, 0.18, 0.82);
      const pop = 0.5 - 0.5 * Math.cos(beat);
      palm = palmMotion(weight, 0.57 - 0.31 * Math.cos(beat - 0.34), beat, 1.04, 0.14);
      const hip = Math.sin(beat * 0.5 - 0.7);
      bones[0] = rad * (24 + 14 * pop) * accent;
      bones[1] = rad * (103 + 9 * pop) * weight;
      bones[2] = rad * (13 - 15 * Math.cos(beat - 0.54)) * weight;
      bones[3] = rad * 6 * Math.sin(beat - 0.65) * weight;
      body[0] = rad * (2 - 3 * hip) * weight;
      body[1] = 30 * hip * weight;
      body[2] = (12 - 36 * pop) * weight;
      hem = 17 * Math.sin(beat * 0.5 - 1.45) * weight;
      reach = rad * (16 - 11 * pop) * weight;
      lift = Math.sin(Math.PI * weight);
      break;
    }
    case "sway": {
      // Alternating weight shifts. The wrists and hem trail the hips.
      const beat = tau * 2 * t,
        weight = hold(t, 0.16, 0.84);
      const step = Math.sin(beat),
        follow = Math.sin(beat - 0.7);
      palm = palmMotion(weight, 0.26 - 0.2 * follow, beat - 1.15, 0.67, 0.39);
      bones[0] = rad * (12 - 8 * follow) * weight;
      bones[1] = rad * (19 - 13 * step) * weight;
      bones[2] = rad * 15 * Math.sin(beat - 1.25) * weight;
      bones[3] = rad * 8.5 * Math.sin(beat - 0.95) * weight;
      body[0] = rad * 5.4 * step * weight;
      body[1] = -43 * follow * weight;
      body[2] = 14 * Math.cos(2 * beat) * weight;
      hem = 23 * Math.sin(beat - 1.4) * weight;
      reach = rad * (14 + 12 * step) * weight;
      break;
    }
    case "love": {
      const pop = Math.sin(tau * 2 * t) * pulse;
      bones[3] = rad * (-12 * pulse + 2 * pop);
      body[0] = -rad * 3 * pulse;
      body[1] = 16 * pulse;
      body[2] = -10 * pop;
      bones[0] = rad * (9 * pulse + 2 * pop);
      bones[2] = rad * 8 * pop;
      break;
    }
    case "bow": {
      const bend = hold(t, 0.38, 0.51);
      bones[0] = rad * 12 * bend;
      bones[2] = rad * 9 * bend;
      bones[3] = -rad * 7 * bend;
      body[0] = -rad * 3 * bend;
      body[2] = 63 * bend;
      hem = 6 * Math.sin(2 * tau * t) * pulse;
      break;
    }
  }
  return { bones, body, hem, lift, reach, palm };
}
