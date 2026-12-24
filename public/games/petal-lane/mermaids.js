// River residents use local coordinates, with +Z facing out of each model.
function riverFamily(root) {
  const { PI, sin, cos } = Math,
    tau = PI * 2;
  const group = (parent, x = 0, y = 0, z = 0) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  };
  const material = new THREE.MeshPhongMaterial({
    vertexColors: true,
    shininess: 27,
    specular: 0x49314e,
    emissive: 0x090514,
  });
  const sphere = new THREE.SphereGeometry(1, 14, 10).toNonIndexed();
  const bead = new THREE.SphereGeometry(1, 8, 6).toNonIndexed();
  // Bake each rigid set of details together. Only joints need separate draws.
  function sculpt(parent, build) {
    const positions = [],
      normals = [],
      colors = [],
      m = new THREE.Matrix4(),
      n = new THREE.Matrix3(),
      v = new THREE.Vector3(),
      q = new THREE.Quaternion();
    function oval(x, y, z, w, h, d, tint, rz = 0, rx = 0, ry = 0) {
      const attrs = (Math.max(w, h, d) < 0.16 ? bead : sphere).attributes;
      m.compose(
        v.set(x, y, z),
        q.setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')),
        new THREE.Vector3(w, h, d),
      );
      n.getNormalMatrix(m);
      const c = new THREE.Color(tint);
      for (let i = 0; i < attrs.position.count; i++) {
        v.fromBufferAttribute(attrs.position, i).applyMatrix4(m);
        positions.push(v.x, v.y, v.z);
        v.fromBufferAttribute(attrs.normal, i).applyNormalMatrix(n);
        normals.push(v.x, v.y, v.z);
        colors.push(c.r, c.g, c.b);
      }
    }
    build(oval);
    const geom = new THREE.BufferGeometry();
    for (const [name, data] of Object.entries({ position: positions, normal: normals, color: colors }))
      geom.setAttribute(name, new THREE.Float32BufferAttribute(data, 3));
    const mesh = new THREE.Mesh(geom, material);
    parent.add(mesh);
    return mesh;
  }
  const gold = 0xffc24a,
    white = 0xfff6e8,
    ink = 0x331c44;
  function star(draw, x, y, z, r, color) {
    for (let j = 0; j < 5; j++) {
      const a = (tau * j) / 5;
      draw(x + sin(a) * r * 0.52, y + cos(a) * r * 0.52, z, 0.22 * r, 0.61 * r, 0.15 * r, color, -a);
    }
    draw(x, y, z + 0.023, r * 0.27, r * 0.27, r * 0.24, white);
  }
  function mermaid(i) {
    const body = group(root),
      head = group(body, 0, 0.99, 0.02),
      eyes = group(head, 0, -0.03, 0);
    const skin = [0xffbf94, 0xdf946f, 0xffc59c][i],
      hair = [0xa52d53, 0x542c59, 0xcf502a][i],
      light = [0xf25670, 0xac648c, 0xff9a41][i];
    const scales = [0x0bb1ab, 0x8960e5, 0xf46a97][i],
      fin = [0x75ffdf, 0xea9dff, 0xffb484][i];
    body.scale.setScalar([1.16, 0.79, 0.69][i]);
    head.scale.setScalar(i ? 1.12 : 1);
    sculpt(head, (d) => {
      d(0, 0.01, -0.14, 0.595, 0.62, 0.48, hair);
      d(0, 0, 0.058, 0.515, 0.5, 0.454, skin);
      d(0, 0.33, -0.02, 0.55, 0.31, 0.47, hair);
      for (const k of [-1, 1]) {
        d(k * 0.47, -0.08, 0.075, 0.092, 0.126, 0.074, skin);
        d(k * 0.47, -0.16, 0.19, 0.044, 0.068, 0.046, white);
        d(k * 0.32, -0.145, 0.395, 0.082, 0.036, 0.018, 0xff7780, 0, 0, k * 0.6);
        d(k * 0.476, 0.08, 0.218, 0.105, 0.308, 0.115, hair, k * 0.22);
        d(k * 0.21, 0.119, 0.48, 0.083, 0.014, 0.018, hair, -k * 0.13);
        d(k * 0.21, 0.34, 0.37, 0.31, 0.15, 0.134, hair, -k * 0.46);
        d(k * 0.22, 0.39, 0.47, 0.157, 0.019, 0.018, light, -k * 0.46);
      }
      for (let j = -5; j <= 5; j++)
        d(j * 0.015, -0.195 + 0.0014 * j * j, 0.477, 0.014, 0.015, 0.015, 0x982450);
      if (!i)
        for (let j = -3; j <= 3; j++) {
          d(j * 0.116, 0.546, 0.216, 0.075, 0.17 - 0.026 * Math.abs(j), 0.05, gold, -j * 0.17);
          d(j * 0.135, 0.71 - 0.03 * Math.abs(j), 0.221, 0.035, 0.036, 0.033, white);
        }
      star(d, 0.394, 0.312, 0.408, 0.144, gold);
    });
    sculpt(eyes, (d) => {
      for (const k of [-1, 1]) {
        d(k * 0.207, 0, 0.473, 0.068, 0.098, 0.044, ink, 0, 0, k * 0.32);
        d(k * 0.21, -0.036, 0.506, 0.045, 0.045, 0.018, 0x83364a);
        d(k * 0.19, 0.036, 0.515, 0.024, 0.027, 0.014, white);
        d(k * 0.267, 0.048, 0.463, 0.042, 0.011, 0.012, ink, k * 0.55);
      }
    });
    const locks = group(head, 0, 0.12, -0.39);
    sculpt(locks, (d) => {
      for (let j = -2; j <= 2; j++) {
        const x = j * 0.187;
        d(x, -0.36, -0.15, 0.191, 0.63, 0.23, hair, -j * 0.078, 0.29);
        d(x * 1.33, -0.813, -0.37, 0.149, 0.45, 0.18, j % 2 ? hair : light, j * 0.125, 0.62);
        d(x * 1.07, -0.355, -0.348, 0.047, 0.46, 0.046, light, 0, 0.28);
      }
    });
    // One-piece, high-neck pearl tunic and matching cap sleeves.
    sculpt(body, (d) => {
      d(0, 0.279, 0, 0.314, 0.431, 0.253, scales);
      d(0, 0.56, 0, 0.17, 0.22, 0.16, skin);
      d(0, 0.441, 0.01, 0.324, 0.187, 0.248, fin);
      d(0, 0.002, 0, 0.32, 0.093, 0.263, gold);
      for (let j = -4; j <= 4; j++)
        d(j * 0.06, 0.377 + 0.005 * j * j, 0.255 - j * j * 0.006, 0.033, 0.033, 0.033, white);
      star(d, 0, 0.24, 0.267, 0.103, gold);
    });
    const arms = [-1, 1].map((k) => {
      const a = group(body, k * 0.307, 0.445, 0);
      sculpt(a, (d) => {
        d(0, -0.261, 0, 0.083, 0.309, 0.098, skin);
        d(0, -0.035, 0, 0.126, 0.15, 0.147, fin);
        d(0, -0.478, 0.019, 0.094, 0.042, 0.101, gold);
        d(0, -0.565, 0.041, 0.088, 0.113, 0.099, skin);
        d(-k * 0.07, -0.55, 0.091, 0.04, 0.066, 0.043, skin);
      });
      return a;
    });
    const tail = [];
    let link = body;
    for (let j = 0; j < 7; j++) {
      link = group(link, 0, j ? -0.193 : -0.04, 0);
      const r = 0.322 - 0.034 * j;
      sculpt(link, (d) => {
        d(0, -0.115, 0, r, 0.242, r * 0.86, scales);
        for (let k = 0; k < 9; k++) {
          const a = (tau * (k + j * 0.5)) / 9;
          d(
            0.937 * r * sin(a),
            -0.087,
            0.819 * r * cos(a),
            r * 0.32,
            0.071,
            0.022,
            k % 3 ? scales : fin,
            0,
            0,
            a,
          );
        }
        if (j === 6)
          for (const k of [-1, 1]) {
            d(k * 0.21, -0.39, 0, 0.173, 0.402, 0.073, fin, k * 0.604);
            d(k * 0.32, -0.513, 0.026, 0.073, 0.322, 0.052, scales, k * 0.68);
            d(k * 0.202, -0.389, 0.065, 0.017, 0.314, 0.021, white, k * 0.6);
          }
      });
      tail.push(link);
    }
    return { body, head, eyes, arms, tail, locks };
  }
  const family = [0, 1, 2].map(mermaid);
  // A closed patrol with a gentle rest outside the shell house. The little
  // ones sample the same wake later, each on a different side of their mother.
  const route = new THREE.CatmullRomCurve3(
    [
      [-1, -3.85, 0],
      [4, -2.85, 2],
      [6, -2.95, 9],
      [4, -3, 17],
      [0, -4, 12],
      [-1.5, -4, 3],
      [-3, -3, -7],
      [-6, -2.91, -16],
      [0, -2.8, -12],
      [3, -3, -6],
    ].map((v) => new THREE.Vector3(...v)),
    true,
  );
  const point = new THREE.Vector3(),
    heading = new THREE.Vector3(),
    target = new THREE.Vector3();
  function swim(t, dt, s) {
    family.forEach(({ body, head, eyes, arms, tail, locks }, i) => {
      const side = [0, -1, 1][i],
        phase = t * 3.45 + i * 1.6;
      const lap = (t + 44 - i * 0.51) % 44;
      const u = THREE.MathUtils.smoothstep(lap, 10, 44);
      const move = Math.min(1, u * 14, (1 - u) * 14);
      route.getPointAt(u, point);
      route.getTangentAt(u, heading);
      const lane = side * (1.94 + 0.21 * sin(phase * 0.46));
      point.z += lane * (1 - move + heading.x * move);
      point.x -= lane * heading.z * move;
      point.x += i ? 0.57 * (1 - move) : 0;
      point.y += 0.136 * sin(phase * 0.61) + side * 0.24;
      // Keep the inner child outside the cottage on the tight return bend.
      const radius = Math.hypot(point.x + 8, point.z);
      if (radius < 5.4) {
        point.x = ((point.x + 8) * 5.4) / radius - 8;
        point.z *= 5.4 / radius;
      }
      body.position.copy(point);
      target.set(s.x - Swimming.pearl.x - point.x, 0, s.z - Swimming.pearl.z - point.z).normalize();
      const yaw = Math.atan2(heading.x, heading.z),
        rest = Math.atan2(target.x, target.z);
      const angle = rest + Math.atan2(sin(yaw - rest), cos(yaw - rest)) * move;
      body.rotation.y +=
        Math.atan2(sin(angle - body.rotation.y), cos(angle - body.rotation.y)) * (1 - Math.exp(-dt * 5));
      body.rotation.x = 0.09 + 0.63 * move + 0.047 * sin(phase);
      body.rotation.z = 0.057 * cos(phase * 0.71);
      head.rotation.x = -body.rotation.x * 0.71;
      head.rotation.z = 0.086 * sin(phase * 0.49);
      eyes.scale.y =
        0.06 + 0.94 * THREE.MathUtils.smoothstep(Math.abs(((t + i * 0.68) % 3.95) - 1), 0, 0.119);
      locks.rotation.x = 0.17 + 0.13 * sin(phase * 0.72);
      arms.forEach((a, k) => {
        a.rotation.z =
          (k ? 1 : -1) *
          (0.6 +
            0.25 * sin(phase * 0.76 + k) +
            (!i && k ? (1 - move) * (1.58 + 0.24 * sin(phase * 1.2)) : 0));
        a.rotation.x = 0.35 * move - 0.14 * cos(phase + k);
      });
      tail.forEach((a, j) => {
        a.rotation.x = (j === 0 ? 0.24 : 0) + 0.13 * sin(phase - 0.65 * j) + 0.041 * move;
        a.rotation.z = 0.099 * cos(phase * 0.7 - j * 0.48);
      });
    });
  }

  const turtles = [-1, 1].map((k) => {
    const turtle = group(root);
    sculpt(turtle, (d) => {
      d(0, 0, 0, 0.48, 0.244, 0.66, 0x427659);
      for (let j = -1; j <= 1; j++)
        for (let i = -1; i <= 1; i++)
          d(
            j * 0.248,
            0.23 - 0.047 * (i * i + j * j),
            i * 0.327,
            0.15,
            0.051,
            0.189,
            (i + j) % 2 ? 0x94ac47 : 0x628939,
          );
      d(0, -0.105, 0, 0.47, 0.139, 0.639, 0xffd18a);
      d(0, 0.02, 0.708, 0.195, 0.18, 0.242, 0x7ec55a);
      for (const side of [-1, 1]) {
        d(side * 0.129, 0.072, 0.86, 0.047, 0.056, 0.051, ink);
        d(side * 0.132, 0.09, 0.904, 0.015, 0.015, 0.015, white);
        d(side * 0.315, -0.07, -0.499, 0.123, 0.062, 0.284, 0x76b853, 0, 0, -side * 0.54);
      }
    });
    const fins = [-1, 1].map((side) => {
      const fin = group(turtle, side * 0.37, 0, 0.25);
      sculpt(fin, (d) => d(side * 0.272, 0, 0, 0.389, 0.053, 0.159, 0x86cb77, 0, 0, side * 0.38));
      return fin;
    });
    return (t) => {
      const a = k * t * 0.187 + k;
      turtle.position.set(5 * sin(a), -2.7 + 0.8 * sin(2 * a), k * 10 + 5 * cos(a));
      turtle.rotation.y = Math.atan2(k * 5 * cos(a), -k * 5 * sin(a));
      fins.forEach((f, i) => (f.rotation.z = (i ? 1 : -1) * 0.61 * sin(t * 2.6 + k)));
    };
  });
  const jellies = Array.from({ length: 12 }, (_, j) => {
    const jelly = group(root);
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.39, 18, 10, 0, tau, 0, 1.78),
      new THREE.MeshPhongMaterial({
        color: j % 2 ? 0xe491ff : 0x87eaff,
        emissive: 0x464297,
        transparent: true,
        opacity: 0.69,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    jelly.add(cap);
    sculpt(jelly, (d) => {
      for (let k = 0; k < 9; k++) {
        const a = (k * tau) / 9;
        d(0.31 * sin(a), -0.07, 0.31 * cos(a), 0.076, 0.084, 0.076, 0xffcaf6);
        d(
          0.22 * sin(a),
          -0.36,
          0.22 * cos(a),
          0.019,
          0.38 + 0.18 * sin(k),
          0.019,
          0xeda5ff,
          0.127 * sin(k),
        );
      }
      d(0, 0.067, 0, 0.215, 0.128, 0.215, 0xff9be4);
    });
    return (t) => {
      const a = j * 2.4 + t * 0.33,
        z = (j - 5.5) * 12 + 2 * cos(a);
      jelly.position.set(Swimming.bend(z) + 6 * sin(a), -3.45 + 1.2 * cos(a) + 0.31 * sin(t * 2 + j), z);
      jelly.scale.setScalar(0.67 + 0.34 * (j % 3));
      cap.scale.y = 0.76 + 0.27 * sin(t * 2 + j);
      jelly.rotation.z = 0.25 * cos(a);
    };
  });
  let elapsed = 0,
    last;
  return (s, eye) => {
    const dt = last === undefined || s.time - last > 0.4 ? 0.016 : Math.max(0, s.time - last);
    last = s.time;
    elapsed += dt;
    swim(elapsed, dt, s);
    for (const f of turtles) f(elapsed);
    for (const f of jellies) f(elapsed);
    // Give the lens room when a swimmer approaches a resident.
    for (const m of root.children) {
      if (!m.isGroup) continue;
      const p = m.position,
        dx = p.x + Swimming.pearl.x - eye.x,
        dz = p.z + Swimming.pearl.z - eye.z;
      const distance = Math.hypot(dx, dz);
      if (distance < 2.1 && Math.abs(p.y - eye.y) < 2.25) {
        const step = (2.1 - distance) / Math.max(0.001, distance);
        p.x += dx * step;
        p.z += dz * step;
      }
    }
  };
}
