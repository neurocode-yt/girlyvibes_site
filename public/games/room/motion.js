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
      const line = Math.floor((beat - 2) / 6);
      let mouth = 0;
      if (line >= 0 && line < 4) {
        const phase = beat - 2 - line * 6;
        // Leave a breath between the opening lines. Sustain the final vowel
        // to the end of the last bar. See phonemes() in birthday_voice.py.
        const onsets =
          line === 2
            ? [0, 0.635, 1.025, 2.02, 3.01, 4, 5.06, 5.73]
            : [0, 0.635, 1.025, 2.02, 3.015, 4.015, line === 3 ? 5.96 : 5.52];
        const openings =
          line === 2 ? [1, 0.5, 0.69, 0.95, 0.56, 0.78, 0.65] : [1, 0.5, 0.69, 0.95, 0.39, 0.58];
        for (let i = 0; i < openings.length; i++) {
          const a = onsets[i],
            b = onsets[i + 1];
          mouth +=
            openings[i] *
            smooth(a - 0.07, a + 0.11, phase) *
            (1 - smooth(b - 0.23, b - 0.025, phase));
        }
      }
      return { ...action, mouth };
    }
    position += length;
  }
}
export function pose(key, t) {
  if (key === "birthday") return birthday(t);
  // Shoulder, elbow, wrist and neck are in-plane joints. A single
  // translation and lean move the entire upper outfit as a unit.
  const bones = [0, 0, 0, 0],
    body = [0, 0, 0];
  let hem = 0,
    lift = 0,
    reach = 0;
  const pulse = hold(t, 0.24, 0.73);
  switch (key) {
    case "wave": {
      const flutter = hold(t, 0.34, 0.68) * Math.sin(5 * tau * (t - 0.22));
      bones[0] = rad * 36 * hold(t, 0.32, 0.68);
      bones[1] = rad * (111 * hold(t, 0.243, 0.757) + flutter * 5);
      bones[2] = rad * (11 * pulse + flutter * 15);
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
      bones[0] = rad * (10 - 8 * swing) * weight;
      bones[1] = rad * (10 + 6 * Math.cos(beat)) * weight;
      bones[2] = rad * 14 * Math.cos(beat) * weight;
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
  return { bones, body, hem, lift, reach };
}
