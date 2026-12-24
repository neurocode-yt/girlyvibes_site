// The riding surface, tire pitch and rendered mesh all sample these profiles.
const StarPark = (() => {
  const { smoothstep, clamp, damp } = THREE.MathUtils;
  const lanes = [
    {
      x: -10,
      color: 0x46cfc1,
      trim: 0x137c8b,
      humps: [
        [112, 108, 108, 104, 0.68],
        [101, 97, 97, 93, 1.03],
        [90, 86, 86, 82, 0.75],
      ],
    },
    {
      x: 0,
      color: 0xfa648b,
      trim: 0xbf3969,
      humps: [
        [111, 103, 103, 97, 2.36],
        [96, 93, 93, 84, 1.12],
      ],
    },
    { x: 10, color: 0x9e87ef, trim: 0x684da3, humps: [[109, 103, 97, 91, 1.8]] },
  ];
  const inside = (x, z) => Math.abs(x) < 25 && z > 67 && z < 129;
  function height(x, z) {
    if (z < Valley.bounds.north) return Cavern.floor(Cavern.depth(z));
    if (z < 82 || z > 112 || Math.abs(x) > 14) return 0;
    const lane = lanes[Math.round(x / 10) + 1];
    const edge = 1 - smoothstep(Math.abs(x - lane.x), 2.35, 4);
    if (!edge) return 0;
    for (const [start, top, end, base, h] of lane.humps) {
      if (z < base || z > start) continue;
      const t = z > top ? (start - z) / (start - top) : z < end ? (z - base) / (end - base) : 1;
      // The jump face is concave, the rollers and landings ease at both ends.
      const slope = lane.x === 0 && start === 111 && z >= top ? t * t : t * t * (3 - 2 * t);
      return edge * h * slope;
    }
    return 0;
  }
  function create() {
    return {
      pitch: 0,
      spin: 0,
      launch: 0,
      turnStart: 0,
      turnEnd: 0,
      fromX: 0,
      fromZ: 0,
      record: 0,
      result: '',
      until: 0,
      queued: false,
    };
  }
  function advance(s, dt, oldZ, jump) {
    const p = s.stunt;
    const ramp = inside(s.x, s.z);
    const grounded = s.y === s.ground;
    const deck = height(s.x, s.z);
    const run = s.riding && ramp && s.vz < -4.5 && Math.abs(s.x) < 2.55;
    const approach = run && oldZ <= 116 && oldZ > 103.5;
    if (!approach) p.queued = false;
    if (jump && grounded && approach) p.queued = true;
    const takeoff = approach && grounded && s.z <= 103.5;
    if (takeoff) {
      s.vy = Math.min(8.1, 1.7 - s.vz * 0.61);
      p.launch = s.time;
      p.fromX = s.x;
      p.fromZ = s.z;
    } else if (jump && grounded && !approach) s.vy = 7;
    // Press jump on the approach or early in flight for a single full turn.
    if (p.launch && !p.turnEnd && (jump || p.queued) && s.riding) {
      const remaining = (s.vy + Math.sqrt(s.vy * s.vy + 36 * Math.max(0, s.y - 1.15))) / 18;
      if (remaining > 0.45) {
        p.turnStart = s.time;
        p.turnEnd = s.time + remaining - 0.07;
      }
    }
    s.ground = deck;
    s.landing *= Math.exp(-12 * dt);
    if (grounded && !s.vy) s.y = deck;
    else {
      s.vy -= 18 * dt;
      s.y = Math.max(deck, s.y + s.vy * dt);
      if (s.y === deck) {
        if (s.vy < -3) s.landing = 1;
        s.vy = 0;
        if (p.launch && s.riding) {
          const distance = Math.hypot(s.x - p.fromX, s.z - p.fromZ);
          const best = distance > p.record;
          p.record = Math.max(p.record, distance);
          p.result =
            (p.turnEnd ? '360° spin' : 'Jump') + ' · ' + distance.toFixed(1) + ' m' + (best ? ' ★' : '');
          p.until = s.time + 2.4;
        }
        p.turnEnd = p.launch = 0;
      }
    }
    p.spin = p.turnEnd ? 2 * Math.PI * smoothstep(s.time, p.turnStart, p.turnEnd) : 0;
    if (s.riding) {
      let pitch = 0;
      if (s.y > deck) pitch = -s.vy * (p.launch ? 0.052 : 0.029) * smoothstep(s.y - deck, 0, 0.6);
      else if (ramp || s.z < Valley.bounds.north) {
        const dx = 0.5 * Cycling.wheelbase * Math.sin(s.facing),
          dz = 0.5 * Cycling.wheelbase * Math.cos(s.facing);
        pitch = -Math.atan2(height(s.x + dx, s.z + dz) - height(s.x - dx, s.z - dz), Cycling.wheelbase);
      }
      p.pitch = damp(p.pitch, clamp(pitch, -0.55, 0.55), grounded ? 28 : 12, dt);
    } else p.pitch = 0;
  }
  return { inside, lanes, height, create, advance };
})();

function buildStarPark(art, meadow) {
  const { box, post, ball, beam, shade, detail } = art;
  const { PI: pi } = Math;
  const gold = 0xffb52c,
    white = 0xfff4cf,
    pink = 0xfa4682,
    navy = 0x265476;
  function star(ctx, x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (pi * i) / 5,
        d = i % 2 ? r * 0.53 : r;
      ctx.lineTo(x + d * Math.sin(a), y - d * Math.cos(a));
    }
    ctx.closePath();
    ctx.fill();
  }
  // A mint apron surrounds the three coloured courses.
  const apron = Art.texture(1024, 1536, (c, w, h) => {
    for (const [i, color] of ['#ffe9b5', '#68cbbc', '#edfff2', '#9addd7'].entries()) {
      c.fillStyle = color;
      c.beginPath();
      const d = i * 10;
      c.roundRect(d, d, w - 2 * d, h - 2 * d, 170 - d);
      c.fill();
    }
    for (let i = 0; i < 8; i++)
      for (const x of [83, w - 83]) {
        star(c, x, 210 + i * 160, 15, '#e8fff0');
      }
  });
  const ground = detail(
    new THREE.PlaneGeometry(35, 52),
    new THREE.MeshLambertMaterial({ map: apron, alphaTest: 0.4 }),
    0,
    0.016,
    97,
    -pi / 2,
  );
  ground.castShadow = false;
  for (const { x, color, trim } of StarPark.lanes) {
    const texture = Art.texture(512, 3072, (c, w, h) => {
      const ink = '#' + color.toString(16),
        edge = '#' + trim.toString(16);
      const y = (z) => (z - 74) * 64;
      c.fillStyle = edge;
      c.fillRect(0, 0, w, h);
      c.fillStyle = ink;
      c.fillRect(64, 0, w - 128, h);
      c.fillStyle = '#fff6d5';
      for (const left of [60, 442]) c.fillRect(left, 0, 10, h);
      for (let i = 0; i < 48; i++) {
        const v = i * 64;
        for (const left of [0, w - 48]) {
          c.fillStyle = i % 2 ? '#ffdd6b' : '#fff7e9';
          c.fillRect(left, v, 48, 64);
        }
        c.fillStyle = '#ffffff21';
        c.fillRect(70, v, w - 140, 2);
      }
      for (const z of [78, 116]) {
        for (let i = 0; i < 12; i++)
          for (let j = 0; j < 2; j++) {
            c.fillStyle = (i + j) % 2 ? '#fff6dc' : edge;
            c.fillRect(70 + i * 31, y(z) + j * 31, 31, 31);
          }
      }
      for (const z of [81, 87, 96, 104, 106, 108, 113]) {
        c.fillStyle = z >= 104 && z <= 108 ? '#fff5ac' : '#ffffffa3';
        c.beginPath();
        for (const [u, v] of [
          [-119, 36],
          [0, -31],
          [119, 36],
          [119, 80],
          [0, 14],
          [-119, 80],
        ])
          c.lineTo(w / 2 + u, y(z) + v);
        c.closePath();
        c.fill();
      }
      for (const z of [91, 100, 119]) {
        star(c, 256, y(z), 113, edge);
        star(c, 256, y(z) - 8, 107, '#fff9e0');
        star(c, 256, y(z) - 8, 84, '#ffd254');
      }
    });
    const surface = new THREE.PlaneGeometry(8, 48, 32, 192);
    surface.rotateX(-pi / 2);
    surface.translate(x, 0, 98);
    const p = surface.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, 0.032 + StarPark.height(p.getX(i), p.getZ(i)));
    surface.computeVertexNormals();
    detail(surface, new THREE.MeshLambertMaterial({ map: texture }), 0, 0, 0);
  }

  // Stars and marquee bulbs form an open aerial target over the landing.
  function hoop(r, thickness, color, z) {
    detail(
      new THREE.TorusGeometry(r, thickness, 10, 72),
      new THREE.MeshPhongMaterial({ color, shininess: 55 }),
      0,
      4.82,
      z,
    );
  }
  hoop(3.38, 0.185, 0xff9825, 99.5);
  hoop(3.26, 0.1, 0xffdc41, 99.6);
  hoop(3.56, 0.055, white, 99.5);
  for (let i = 0; i < 28; i++) {
    const a = (2 * pi * i) / 28;
    ball(3.4 * Math.cos(a), 4.82 + 3.4 * Math.sin(a), 99.66, 0.094, 0.094, 0.094, white);
  }
  function flag(x, z, color) {
    shade(x, z, 1.6, 1.6);
    post(x, 2.04, z, 0.068, 4.08, white);
    ball(x, 4.12, z, 0.14, 0.14, 0.14, gold);
    box(x, 2.91, z, 0.084, 2.04, 0.72, color);
    box(x, 3.75, z, 0.088, 0.12, 0.73, white);
    Town.barrier(x, z, 0, 0, 0.13, 4.1);
  }
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const z = 77 + i * 5.7;
      flag(17.82 * sign, z, [pink, 0x16b8ae, 0x9863e6, gold][i % 4]);
      for (let j = 0; j < 6; j++) meadow.plant((j + i) % 4, 18.4 * sign, 0, z + j * 0.81, 1.35, 0.97);
      if (i % 2 === 0) {
        meadow.tree(sign * 22.6, z, 1.12, i % 4 === 0);
        shade(sign * 22.6, z, 6, 6);
      }
    }
    for (const z of [79, 114]) {
      const x = sign * 4.98;
      post(x, 2.72, z, 0.16, 5.45, navy);
      post(x, 0.45, z, 0.28, 0.9, pink);
      for (const y of [0.96, 4.1, 5.45]) post(x, y, z, 0.23, 0.15, gold);
      ball(x, 5.7, z, 0.27, 0.32, 0.27, gold);
      Town.barrier(x, z, 0, 0, 0.23, 5.85);
    }
    for (const z of [84, 104]) {
      const x = 20.5 * sign;
      for (let i = 0; i < 3; i++) {
        const y = 0.26 + 0.32 * i;
        box(x + sign * i * 0.7, y, z, 0.8, y * 2, 6, i % 2 ? pink : navy);
        box(x + sign * i * 0.7, y * 2, z, 0.85, 0.1, 6, white);
      }
      Town.barrier(x + sign * 0.7, z, 2, 5.9, 0.12, 1.9);
    }
  }
  function banner(z, text, color) {
    const map = Art.texture(1024, 176, (c, w, h) => {
      c.fillStyle = color;
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#fff6d6';
      c.fillRect(0, 7, w, 5);
      c.fillRect(0, h - 12, w, 5);
      for (const x of [81, w - 81]) star(c, x, h / 2, 55, '#ffdf5a');
      c.font = '1000 93px Nunito, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#913458';
      c.fillText(text, w / 2, h / 2 + 7, 715);
      c.fillStyle = '#fff9ef';
      c.fillText(text, w / 2, h / 2 + 1, 715);
    });
    box(0, 5.14, z, 10.3, 1.65, 0.22, navy);
    for (const side of [-1, 1])
      detail(
        new THREE.PlaneGeometry(10.22, 1.61),
        new THREE.MeshBasicMaterial({ map }),
        0,
        5.14,
        z + side * 0.12,
        0,
        side < 0 ? pi : 0,
      );
    Town.cameraBarrier(0, z, 10.5, 0.4, 6.1, 4.3);
  }
  banner(114, 'Star Jump Park', '#ea4478');
  banner(79, 'Finish', '#218b9c');
  for (const x of [-10, 10])
    for (const z of [114, 79]) {
      beam(x - 4.9, 4, z, x + 4.9, 4, z, 0.043, navy);
      for (const side of [-1, 1]) if (Math.abs(x + side * 4.9) > 10) flag(x + side * 4.9, z, 0xff727f);
      for (let i = -4; i <= 4; i++) {
        const geometry = new THREE.ConeGeometry(0.44, 0.65, 3);
        detail(
          geometry,
          new THREE.MeshLambertMaterial({ color: [pink, gold, white, 0x18bdb7][(i + 4) % 4] }),
          x + i,
          3.68,
          z,
          pi,
          pi / 2,
        );
      }
    }
}
