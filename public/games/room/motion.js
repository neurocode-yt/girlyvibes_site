// Angles in radians. The same pose drives the skin, cuffs, and the cloth over them.
const tau = 2 * Math.PI;
const smooth = (a, b, t) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
const hold = (t, rise, fall) => smooth(0, rise, t) * (1 - smooth(fall, 1, t));
const rad = Math.PI / 180;
export const durations = { wave: 2600, dance: 3950, love: 2500, bow: 2450 };
export function pose(key, t) {
  const bones = [0, 0, 0, 0],
    body = [0, 0, 0, 0],
    cloth = [0, 0, 0, 0];
  const pulse = hold(t, 0.24, 0.73);
  switch (key) {
    case "wave": {
      const flutter = hold(t, 0.34, 0.68) * Math.sin(5 * tau * (t - 0.22));
      bones[0] = rad * 41 * hold(t, 0.235, 0.7);
      bones[1] = rad * (114 * hold(t, 0.28, 0.74) + flutter * 6);
      bones[2] = rad * (9 * pulse + flutter * 17);
      bones[3] = rad * 7 * pulse;
      body[0] = rad * 2.5 * pulse;
      body[1] = 12 * pulse;
      // Lead with the elbow. The hand swings toward the viewer on the way up.
      cloth[0] = 0.91 * Math.sin(Math.PI * hold(t, 0.275, 0.74));
      break;
    }
    case "dance": {
      const beat = 3 * tau * t,
        swing = Math.sin(beat),
        bounce = 0.5 - 0.5 * Math.cos(beat * 2);
      const weight = hold(t, 0.12, 0.88);
      bones[0] = rad * (13 - 11 * swing) * weight;
      bones[1] = rad * (12 + 8 * Math.cos(beat)) * weight;
      bones[2] = rad * 14 * Math.cos(beat) * weight;
      bones[3] = rad * 8 * Math.sin(beat - 0.58) * weight;
      body[0] = -rad * 6 * swing * weight;
      body[1] = 46 * swing * weight;
      body[2] = 24 * bounce * weight;
      cloth[1] = 18 * Math.sin(beat - 0.8) * weight;
      cloth[2] = rad * 9 * Math.sin(beat + 0.4) * weight;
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
      bones[3] = -rad * 5 * bend;
      body[0] = -rad * 3 * bend;
      body[2] = 32 * bend;
      body[3] = rad * 31 * bend;
      cloth[1] = 6 * Math.sin(2 * tau * t) * pulse;
      break;
    }
  }
  return { bones, body, cloth };
}
