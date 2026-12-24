// Distance into the mountain increases northwards. Everything from the tyre
// contact patches to the map samples this same passage and shoreline.
const Cavern = (() => {
  const { clamp, smoothstep } = THREE.MathUtils;
  const mouth = Valley.bounds.north;
  const depth = (z) => mouth - z;
  const zAt = (d) => mouth - d;
  const end = 342,
    drop = 31,
    grade = drop / 66;
  function floor(d) {
    // Twelve metre easements at each end of a constant grade.
    const t = clamp(d, 0, 78);
    return -grade * (t < 12 ? (t * t) / 24 : t > 66 ? 66 - (78 - t) ** 2 / 24 : t - 6);
  }
  function width(d) {
    const gallery = smoothstep(d, 56, 96);
    return (
      9 +
      2.1 * Math.sin(d * 0.119) ** 2 +
      gallery * (51 + 4 * Math.sin(0.16 * d)) -
      43 * smoothstep(d, 148, 180) +
      56 * smoothstep(d, 180, 222) -
      31 * smoothstep(d, 318, 346)
    );
  }
  function ceiling(d) {
    return (
      13 +
      1.2 * Math.sin(d * 0.23) +
      33 * smoothstep(d, 53, 96) -
      15 * smoothstep(d, 150, 180) +
      22 * smoothstep(d, 180, 220)
    );
  }
  const pools = [
    { x: 0, d: 124, r: 21.5 },
    { x: -43, d: 111, r: 7 },
    { x: 43, d: 134, r: 8 },
  ];
  const columns = [
    [-32, 98, 3.4],
    [31, 101, 3.1],
    [-36, 142, 3.7],
    [33, 151, 3.5],
    [12, 164, 2.6],
    [-15, 160, 2.6],
  ];
  function district(x, z) {
    const d = depth(z);
    if (d < 0) return 'Moonfall Gate';
    if (d < 66) return 'Crystal Descent';
    if (d > 183) return 'Moonwave Waterpark';
    if (x < -31) return 'Glowcap Grove';
    if (x > 31) return 'Amethyst Springs';
    return 'Moonfall Cavern';
  }
  function clearance(x, z) {
    const d = depth(z);
    if (d < 0) return Infinity;
    return Math.min(width(d) - Math.abs(x), end - d);
  }
  function constrain(s) {
    let d = depth(s.z);
    if (d <= 0) return;
    if (d < 1 && Math.abs(s.x) > width(0) - s.radius) {
      s.z = mouth;
      s.vz = Math.max(0, s.vz);
      return;
    }
    if (d > end - s.radius) {
      d = end - s.radius;
      s.z = zAt(d);
      s.vz = Math.max(s.vz, 0);
    }
    const limit = width(d) - s.radius;
    if (Math.abs(s.x) <= limit) return;
    const side = Math.sign(s.x);
    const slope = (width(d + 0.05) - width(d - 0.05)) * 10;
    const approach = Math.max(0, (side * s.vx + slope * s.vz) / (1 + slope * slope));
    s.x = side * limit;
    s.vx -= side * approach;
    s.vz -= slope * approach;
  }
  function barriers() {
    for (const sign of [-1, 1]) Town.barrier(sign * 19, mouth + 1.5, 18, 3, 1, 12);
    for (const { x, d, r } of pools) Town.barrier(x, zAt(d), 0, 0, r, 9, 0, null);
    for (const [x, d, r] of columns) Town.barrier(x, zAt(d), 0, 0, r * 1.24, 48);
  }
  return {
    mouth,
    depth,
    zAt,
    end,
    drop,
    floor,
    width,
    ceiling,
    pools,
    columns,
    district,
    clearance,
    constrain,
    barriers,
  };
})();
