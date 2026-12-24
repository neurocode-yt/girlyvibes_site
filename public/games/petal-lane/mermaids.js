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
  const white = 0xfff6e8,
    ink = 0x331c44;
  function star(draw, x, y, z, r, color) {
    for (let j = 0; j < 5; j++) {
      const a = (tau * j) / 5;
      draw(x + sin(a) * r * 0.52, y + cos(a) * r * 0.52, z, 0.22 * r, 0.61 * r, 0.15 * r, color, -a);
    }
    draw(x, y, z + 0.023, r * 0.27, r * 0.27, r * 0.24, white);
  }
  const family = [0, 1, 2].map((i) => pearlSiren(i, root, group, sculpt, star));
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
    family.forEach(({ body, head, pose }, i) => {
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
      pose(phase, move);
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

// Pearl River family. Build the meshes once, then animate the current and
// swimming stroke on the GPU. Model coordinates face +Z with the waist at Y=0.
function pearlSiren(i, root, group, sculpt, star) {
  const { PI, sin, cos, pow } = Math,
    tau = PI * 2,
    child = i !== 0;
  const body = group(root),
    head = group(body, 0, child ? 1.16 : 1.23, 0.035);
  body.rotation.order = 'YXZ';
  body.scale.setScalar([1.16, 0.79, 0.69][i]);
  head.scale.setScalar(child ? 1.21 : 1);
  const skin = [0xffbd96, 0xd78e6d, 0xffc49b][i],
    dark = [0x531330, 0x24133c, 0x802441][i],
    copper = [0xe34835, 0x89469c, 0xfa783c][i],
    shine = [0xff9660, 0xe59bff, 0xffc852][i],
    jade = [0x008c89, 0x7443c9, 0xe14287][i],
    mint = [0x80ffe4, 0xe3adff, 0xffbc91][i],
    silk = [0x613ea5, 0x1867a5, 0x9f398a][i],
    gold = 0xffbf43,
    pearl = 0xfff8df;
  const phase = { value: 0 },
    stroke = { value: 0 },
    blink = { value: 0 };
  const color = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), THREE.MathUtils.clamp(t, 0, 1));
  function fabric(options = {}, warp = '') {
    const m = new THREE.MeshPhongMaterial({
      vertexColors: true,
      side: THREE.DoubleSide,
      shininess: 29,
      specular: 0x594051,
      emissive: 0x100915,
      ...options,
    });
    if (warp) {
      m.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, { phase, stroke });
        shader.vertexShader =
          'uniform float phase,stroke;\n' +
          shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + warp);
      };
      m.customProgramCacheKey = () => warp;
    }
    return m;
  }
  // Indexed patches allow hair ribbons, fin rays and tapered limbs to share
  // a draw call even though each follows a different curve.
  function surface(parent, mat, build) {
    const xyz = [],
      rgb = [],
      uv = [],
      index = [];
    function grid(nx, ny, point, reverse = false) {
      const first = xyz.length / 3;
      for (let j = 0; j <= ny; j++)
        for (let k = 0; k <= nx; k++) {
          const u = k / nx,
            v = j / ny,
            [x, y, z, c, a = u, b = v] = point(u, v);
          xyz.push(x, y, z);
          rgb.push(c.r, c.g, c.b);
          uv.push(a, b);
          if (j && k) {
            const r = first + j * (nx + 1) + k,
              l = r - nx - 1;
            if (reverse) index.push(l - 1, r, l, l - 1, r - 1, r);
            else index.push(l - 1, l, r, l - 1, r, r - 1);
          }
        }
    }
    build(grid);
    const g = new THREE.BufferGeometry();
    for (const [key, a, n] of [
      ['position', xyz, 3],
      ['color', rgb, 3],
      ['uv', uv, 2],
    ])
      g.setAttribute(key, new THREE.Float32BufferAttribute(a, n));
    g.setIndex(index);
    g.computeVertexNormals();
    g.computeBoundingSphere();
    g.boundingSphere.radius += 1;
    const mesh = new THREE.Mesh(g, mat);
    parent.add(mesh);
    return mesh;
  }
  function lathe(grid, rows, c, n = 32) {
    grid(n, rows.length - 1, (u, v) => {
      const [y, w, d, z = 0, tint = c] = rows[Math.round(v * (rows.length - 1))],
        a = tau * u;
      return [w * sin(a), y, z + d * cos(a), color(tint, pearl, 0.08 * Math.max(0, cos(a)))];
    });
  }
  // Illustrate original features in face space. The same UVs wrap the cheeks,
  // shaped nose bridge, chin and jaw in profile and at three-quarter angles.
  function portrait(closed) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);
    ctx.clearRect(0, 0, 256, 256);
    function paint(path, fill) {
      ctx.fillStyle = fill;
      ctx.fill(new Path2D(path));
    }
    function dot(x, y, w, h, c) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.ellipse(x, y, w, h, 0, 0, tau);
      ctx.fill();
    }
    const blush = (x, y, r) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, '#ff508a70');
      g.addColorStop(1, '#ff707000');
      dot(x, y, r, r * 0.75, g);
    };
    for (let side of [-1, 1]) {
      ctx.save();
      ctx.translate(128, 0);
      ctx.scale(side, 1);
      if (child) {
        ctx.translate(1, -8);
        ctx.scale(0.96, 1.09);
      }
      blush(59, 160, 29);
      for (let p = 0; p < 7; p++) dot(32 + p * 5, 152 + sin(p * 2) * 4, 1.1, 1.2, '#ad42255c');
      paint('M13 110 Q29 93 53 98 Q65 99 74 106 Q45 94 19 112 Q13 114 13 110', '#5a2038');
      paint('M16 132 Q35 105 68 122 Q50 111 30 117Z', '#bd6385');
      if (closed) {
        paint('M16 135 Q43 148 73 126 Q49 155 20 140 Z', '#29152c');
      } else {
        const outline = new Path2D('M15 137 C24 113 52 113 67 128 C60 148 31 151 15 137');
        ctx.save();
        ctx.clip(outline);
        ctx.fillStyle = '#fffaff';
        ctx.fillRect(11, 108, 61, 48);
        dot(39, 132, 15.5, 17.8, '#251936');
        const iris = ctx.createLinearGradient(0, 119, 0, 148);
        iris.addColorStop(0, '#15274d');
        iris.addColorStop(0.65, i === 1 ? '#814d94' : '#058994');
        iris.addColorStop(1, '#b2ffbc');
        dot(39, 132, 13.7, 16, iris);
        dot(39, 130, 8.7, 11, '#161324');
        dot(39 - side * 5, 125, 4.4, 4.6, '#fff');
        dot(39 + side * 6, 137, 2, 2, 'white');
        ctx.restore();
        paint(
          'M14 138 Q29 106 64 122 Q71 124 77 117 Q76 124 69 127 L77 126 Q73 131 65 132 Q43 108 14 138',
          '#241126',
        );
        paint('M28 144 Q49 152 63 136 Q54 151 28 144', '#60333c');
      }
      ctx.restore();
    }
    blush(128, 162, 11);
    paint('M119 163 Q126 166 135 163 Q131 170 119 163', '#bb6352');
    dot(126, 158, 3, 2, '#fff9db');
    if (child) {
      paint('M108 178 Q128 189 148 176 Q131 198 108 178', '#ab3855');
    } else
      paint('M104 178 Q115 179 124 176 L129 178 Q136 175 143 177 L153 174 Q131 205 104 178', '#bd3956');
    paint('M110 181 Q130 184 148 177 Q131 192 110 181', '#fff3de');
    if (!child) dot(129, 188, 5, 1.4, '#ff89a3');
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }
  const face = fabric({ specular: 0x27141a, shininess: 19 });
  if (typeof document !== 'undefined') {
    face.map = portrait(false);
    const closed = portrait(true);
    face.onBeforeCompile = (shader) => {
      shader.uniforms.shut = { value: closed };
      shader.uniforms.blink = blink;
      shader.fragmentShader =
        'uniform sampler2D shut;uniform float blink;\n' +
        shader.fragmentShader.replace(
          '#include <map_fragment>',
          `
       vec4 makeup=mix(texture2D(map,vMapUv),texture2D(shut,vMapUv),blink);
       diffuseColor.rgb=mix(diffuseColor.rgb,makeup.rgb,makeup.a);
     `,
        );
    };
  }
  surface(head, face, (grid) => {
    grid(48, 36, (u, v) => {
      const a = (u - 0.5) * tau,
        lat = PI * (v - 0.5),
        y = 0.351 * sin(lat);
      const jaw = 1 - (child ? 0.194 : 0.27) * THREE.MathUtils.smoothstep(-y, 0.05, 0.334);
      const x = 0.283 * sin(a) * cos(lat) * jaw;
      const bump = (w, h, cy) => Math.exp(-((x * x) / (w * w) + (y - cy) ** 2 / (h * h)));
      const z =
        0.266 * cos(lat) * cos(a) +
        Math.max(0, cos(a)) *
          (0.044 * bump(0.035, 0.045, -0.085) +
            0.024 * bump(0.031, 0.096, -0.036) +
            0.051 * bump(0.14, 0.133, -0.219));
      const shade = THREE.MathUtils.smoothstep(Math.abs(x), 0.22, 0.28) * 0.21;
      return [x, y, z, color(skin, 0xce5b50, shade), 0.5 + x / 0.81, 0.5 + y / 0.77];
    });
  });
  sculpt(head, (d) => {
    for (const k of [-1, 1]) {
      d(k * 0.267, -0.055, 0.015, 0.051, 0.076, 0.043, skin);
      d(k * 0.287, -0.126, 0.053, 0.027, 0.027, 0.024, gold);
      d(k * 0.29, -0.173, 0.056, 0.025, 0.045, 0.026, pearl);
    }
    star(d, 0.254, 0.155, 0.19, 0.089, gold);
    for (let j = 0; j < 7; j++)
      d(0.28 - 0.01 * j, 0.098 - 0.019 * j, 0.142 + 0.016 * j, 0.016, 0.016, 0.016, pearl);
  });
  const hairFlow = `
   float f=uv.y;
   float a=phase*.53+uv.x-4.1*f;
   transformed.x+=f*(.333*sin(a)+.086*sin(1.9*a+f)-.581*f);
   transformed.y+=f*(.195*cos(a*.93)+.29*stroke+.07*sin(a*1.7));
   transformed.z-=f*(.44*stroke+.18*cos(a+1.4*f));
 `;
  surface(head, fabric({ specular: 0x663342, shininess: 41 }, hairFlow), (grid) => {
    grid(
      40,
      18,
      (u, v) => {
        const a = (u - 0.5) * tau,
          lat = 1.57 - (2.08 - 0.77 * cos(a) + 0.18 * sin(2 * a)) * v;
        return [
          0.318 * sin(a) * cos(lat),
          0.393 * sin(lat) + 0.016,
          0.31 * cos(a) * cos(lat) - 0.046,
          color(dark, copper, 0.59 + 0.25 * cos(a * 13 + v * 2) + 0.12 * cos(a * 47)),
          0,
          0,
        ];
      },
      true,
    );
    // Swept fringe and floating locks. Each strand is anchored at the scalp
    // and picks up more phase lag and lift towards its tapered end.
    function lock(path, r, seed, drift) {
      const curve = new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(...p)));
      const x = new THREE.Vector3(),
        y = new THREE.Vector3(),
        z = new THREE.Vector3(0, 0, 1);
      let p;
      grid(12, 26, (u, t) => {
        if (!u) {
          p = curve.getPoint(t);
          const tangent = curve.getTangent(t);
          if (!t) x.crossVectors(tangent, z).normalize();
          else x.addScaledVector(tangent, -tangent.dot(x)).normalize();
          y.crossVectors(tangent, x).normalize();
        }
        const a = u * tau,
          w = r * (0.49 + 0.55 * sin(PI * pow(t, 0.88))) * (1 - pow(t, 5));
        const q = p
          .clone()
          .addScaledVector(x, w * cos(a))
          .addScaledVector(y, w * 0.64 * sin(a));
        const shineBand = pow(Math.max(0, cos(a * 3 + seed + t * 3)), 9);
        const c = color(dark, copper, 0.53 + 0.24 * sin(seed * 4) + 0.25 * sin(a) + 0.21 * t);
        c.lerp(new THREE.Color(shine), 0.38 * shineBand + 0.094 * pow(sin(a * 5 + t * 4), 2));
        return [q.x, q.y, q.z, c, seed * 0.29, drift * t * t];
      });
    }
    lock(
      [
        [0.14, 0.297, 0.102],
        [-0.028, 0.302, 0.202],
        [-0.252, 0.189, 0.183],
        [-0.315, 0.042, 0.097],
        [-0.242, -0.18, 0.122],
        [-0.324, -0.34, 0.197],
      ],
      0.123,
      2,
      0.16,
    );
    lock(
      [
        [0.081, 0.313, 0.129],
        [0.23, 0.233, 0.18],
        [0.305, 0.132, 0.087],
        [0.335, -0.119, 0.012],
        [0.267, -0.267, 0.164],
        [0.344, -0.42, 0.192],
      ],
      0.084,
      5,
      0.17,
    );
    if (!child) {
      lock(
        [
          [-0.19, 0.13, -0.12],
          [-0.307, -0.094, -0.05],
          [-0.38, -0.279, 0.061],
          [-0.32, -0.54, 0.202],
          [-0.44, -0.732, 0.209],
          [-0.64, -0.762, 0.126],
          [-0.728, -0.59, 0.126],
        ],
        0.068,
        14,
        0.23,
      );
      lock(
        [
          [-0.23, 0.122, -0.089],
          [-0.349, -0.144, -0.097],
          [-0.474, -0.342, 0.074],
          [-0.457, -0.513, 0.168],
          [-0.535, -0.664, 0.216],
          [-0.63, -0.56, 0.22],
        ],
        0.035,
        7,
        0.27,
      );
    }
    for (let j = -9; j <= 9; j++) {
      const k = j / 9,
        side = Math.sign(k) || 1,
        h = child ? 0.83 : 1;
      const drop = h * (1.44 + 0.247 * sin(j * 3.9) - 0.43 * Math.abs(k));
      lock(
        [
          [k * 0.19, 0.312, -0.08],
          [k * 0.309, 0.06, -0.247 + 0.14 * k * k],
          [k * 0.369, -0.24, -0.306],
          [k * 0.685 + 0.098 * cos(j), -0.546 * h, -0.421 + 0.172 * cos(j * 3)],
          [k * 0.99 + 0.109 * sin(j), -drop * 0.79, -0.613],
          [k * 1.04 - side * 0.047, -drop, -0.82 + 0.29 * sin(j * 2)],
          [k * 1.15 + 0.18 * cos(j), -drop + 0.287, -0.96 + 0.32 * sin(j)],
        ],
        j % 3 ? 0.18 : 0.126,
        j + 9,
        h,
      );
    }
  });

  const satin = fabric();
  surface(body, satin, (grid) => {
    lathe(
      grid,
      [
        [0.71, 0.164, 0.112],
        [0.813, 0.181, 0.111],
        [0.865, 0.109, 0.101],
        [1.05, 0.099, 0.093],
        [1.11, 0.137, 0.109],
      ],
      skin,
    );
    lathe(
      grid,
      [
        [-0.069, 0.288, 0.204],
        [0.065, 0.235, 0.17],
        [0.176, 0.215, 0.143],
        [0.28, 0.228, 0.17],
        [0.497, 0.294, 0.214, 0.028],
        [0.607, 0.319, 0.236, 0.026],
        [0.712, 0.346, 0.192],
        [0.775, 0.342, 0.153],
        [0.82, 0.222, 0.142],
        [0.838, 0.131, 0.117],
      ],
      silk,
    );
    for (const k of [-1, 1])
      grid(9, 20, (u, v) => {
        const a = v * 1.43,
          r = 0.249 + 0.104 * v;
        return [
          k * r * sin(a),
          0.404 + 0.265 * v + u * 0.109,
          (0.267 - 0.039 * v) * cos(a) + 0.022 * sin(u * PI),
          color(silk, mint, 0.25 + 0.31 * sin(PI * u) + 0.19 * sin(u * 19)),
        ];
      });
  });
  sculpt(body, (d) => {
    for (let j = -9; j <= 9; j++) {
      const a = j * 0.136;
      d(0.207 * sin(a), 0.784 + 0.036 * (1 - cos(a)), 0.158 * cos(a) + 0.012, 0.015, 0.016, 0.016, gold);
      d(
        0.334 * sin(a),
        0.609 + 0.149 * (1 - cos(a)),
        0.258 * cos(a) + 0.021,
        0.018,
        0.019,
        0.017,
        pearl,
      );
      d(0.262 * sin(a), 0.015 + 0.094 * (1 - cos(a)), 0.188 * cos(a) + 0.013, 0.022, 0.022, 0.022, gold);
    }
    star(d, 0, 0.591, 0.289, 0.082, gold);
    d(0, 0.017, 0.21, 0.045, 0.074, 0.033, mint);
  });
  const arms = [-1, 1].map((k) => {
    const arm = group(body, k * 0.331, 0.733, 0),
      elbow = group(arm, 0, -0.419, 0),
      hand = group(elbow, 0, -0.36, 0);
    surface(arm, satin, (grid) => {
      lathe(
        grid,
        [
          [-0.472, 0.03, 0.036],
          [-0.421, 0.066, 0.069],
          [-0.347, 0.078, 0.075],
          [-0.187, 0.094, 0.098],
          [-0.065, 0.108, 0.11],
          [0.022, 0.088, 0.096],
        ],
        skin,
        18,
      );
      lathe(
        grid,
        [
          [-0.16, 0.108, 0.12, 0, gold],
          [-0.148, 0.116, 0.129],
          [-0.073, 0.14, 0.14],
          [0.028, 0.131, 0.124],
          [0.081, 0.097, 0.1],
          [0.103, 0.017, 0.032],
        ],
        silk,
        20,
      );
    });
    surface(elbow, satin, (grid) =>
      lathe(
        grid,
        [
          [-0.39, 0.043, 0.039],
          [-0.32, 0.055, 0.047],
          [-0.138, 0.077, 0.075],
          [-0.072, 0.08, 0.082],
          [0.013, 0.067, 0.066],
          [0.061, 0.02, 0.021],
        ],
        skin,
        16,
      ),
    );
    sculpt(elbow, (d) => d(0, -0.313, 0, 0.066, 0.024, 0.061, gold));
    sculpt(hand, (d) => {
      d(0, -0.068, 0, 0.066, 0.094, 0.041, skin);
      d(-k * 0.064, -0.087, 0.016, 0.021, 0.063, 0.021, skin, -k * 0.56);
      for (let j = 0; j < 4; j++)
        d(
          (j - 1.5) * 0.032,
          -0.157 + 0.009 * Math.abs(1 - j),
          0.01,
          0.016,
          0.072 - 0.008 * Math.abs(j - 1),
          0.017,
          skin,
          (j - 1.5) * 0.14,
          -0.2,
        );
    });
    return { arm, elbow, hand, k };
  });
  const undulate = `
   float bend=max(0.,-position.y);
   float arc=min(bend,1.85);
   transformed.x+=arc*(.156+.07*(1.-stroke))*sin(phase*.71-arc*1.53);
   transformed.x-=smoothstep(.75,2.3,bend)*.32*(1.-stroke);
   transformed.z+=bend*(.124+.154*stroke)*sin(phase-arc*2.14)-.19*bend;
   transformed.y+=.046*bend*cos(phase*.79-arc*1.4);
 `;
  const tailMat = fabric({ shininess: 52, specular: 0x8ac3aa }, undulate);
  const compile = tailMat.onBeforeCompile;
  tailMat.onBeforeCompile = (shader) => {
    compile(shader);
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <color_fragment>',
      `
     #include <color_fragment>
     vec2 uvScale=vUv*vec2(26.,34.);
     float row=floor(uvScale.y);
     vec2 tile=vec2(fract(uvScale.x+.5*mod(row,2.))-.5,fract(uvScale.y));
     float edge=tile.y-.73+tile.x*tile.x*1.7;
     float shine=(1.-smoothstep(.0,.098,abs(edge)))*.27;
     diffuseColor.rgb+=vec3(.29,.87,.79)*(shine+.074*tile.y);
   `,
    );
  };
  tailMat.defines = { USE_UV: 1 };
  surface(body, tailMat, (grid) => {
    grid(
      44,
      44,
      (u, v) => {
        const a = tau * u,
          w =
            0.265 +
            0.088 * sin(v * PI * 2.2) * Math.exp(-v * 2.5) -
            0.192 * v +
            0.027 * sin(PI * v * 3.9);
        const tint = color(jade, mint, 0.11 + 0.24 * cos(a) + 0.4 * v + 0.085 * sin(v * 9));
        return [sin(a) * w, 0.037 - 1.893 * v, 0.84 * cos(a) * w, tint];
      },
      true,
    );
  });
  surface(body, fabric({ specular: 0x84e9eb, shininess: 39 }, undulate), (grid) => {
    for (const k of [-1, 1]) {
      grid(24, 26, (u, t) => {
        const span = sin(t * PI) ** 0.72;
        const x = 0.034 + 0.735 * pow(t, 1.28) + (0.486 * u - 0.147) * span;
        const y = -1.76 - 1.03 * t + (0.372 * u - 0.127) * span + 0.057 * pow(t, 6);
        const vein = pow(0.5 + 0.5 * cos(tau * 8 * u), 7);
        return [
          k * x,
          y,
          0.094 * sin(t * 5) + 0.017 * span * sin(tau * 8 * u) + 0.155 * (u - 0.5) * span,
          color(jade, mint, 0.455 + 0.42 * t + 0.44 * vein + 0.32 * u),
        ];
      });
      grid(12, 14, (u, v) => {
        const a = v * 1.64;
        return [
          k * (0.203 + 0.15 * u) * sin(a),
          -0.072 + 0.166 * v + 0.057 * u + 0.015 * sin(v * PI * 6) * u,
          (0.154 + 0.106 * u) * cos(a),
          color(jade, mint, 0.34 + u * 0.62),
        ];
      });
    }
  });
  function pose(t, speed) {
    phase.value = t;
    stroke.value = speed;
    blink.value = 1 - THREE.MathUtils.smoothstep(Math.abs(((t / 3.45) % 3.87) - 1.32), 0.062, 0.12);
    for (const { arm, elbow, hand, k } of arms) {
      const wave = !child && k === 1 ? 1 - speed : 0;
      arm.rotation.z = k * (0.322 + 0.184 * sin(0.72 * t + k) + wave * 0.61);
      arm.rotation.x = 0.72 * speed - 0.17 * cos(0.65 * t + k);
      elbow.rotation.z = k * (0.12 + wave * (1.76 + 0.16 * sin(t * 1.37)));
      elbow.rotation.x = -0.47 + 0.24 * cos(t * 0.68 + k);
      hand.rotation.z = k * (0.082 + 0.19 * sin(t * 0.86) + wave * 0.29 * sin(t * 1.37));
    }
  }
  return { body, head, pose };
}
