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
  // One set of texture objects per river. Each character has its own expression uniforms.
  function texture(src) {
    if (typeof document === 'undefined') return null;
    const map = new THREE.TextureLoader().load(src);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    return map;
  }
  const materials = {
    atlas: texture(pearlAtlas),
    open: texture(pearlSmile),
    happy: texture(pearlLaugh),
  };
  const family = [0, 1, 2].map((i) => pearlSiren(i, root, group, sculpt, star, materials));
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
  let gazePitch = 0;
  function swim(t, dt, s, eye) {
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
      if (i) head.rotation.x += 0.085 * (1 - move);
      if (!i) {
        const dx = eye.x - Swimming.pearl.x - point.x,
          dz = eye.z - Swimming.pearl.z - point.z;
        const dy = point.y + head.position.y * body.scale.y + Swimming.pearl.y - eye.y;
        const pitch = THREE.MathUtils.clamp(
          Math.atan2(dy, Math.max(2.1, Math.hypot(dx, dz))),
          -0.2,
          0.28,
        );
        gazePitch += (pitch - gazePitch) * (1 - Math.exp(-4 * dt));
        head.rotation.x += (1 - move) * (0.071 + gazePitch * 0.82);
        head.rotation.y = (0.084 + 0.093 * move) * sin(phase * 0.41) + move * 0.12 * cos(phase * 0.28);
      }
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
    swim(elapsed, dt, s, eye);
    for (const f of turtles) f(elapsed);
    for (const f of jellies) f(elapsed);
    // Give the lens room when a swimmer approaches a resident.
    for (const m of root.children) {
      if (!m.isGroup) continue;
      const p = m.position,
        dx = p.x + Swimming.pearl.x - eye.x,
        dz = p.z + Swimming.pearl.z - eye.z;
      const distance = Math.hypot(dx, dz);
      m.visible = distance < 50;
      if (distance < 2.1 && Math.abs(p.y - eye.y) < 2.25) {
        const step = (2.1 - distance) / Math.max(0.001, distance);
        p.x += dx * step;
        p.z += dz * step;
      }
    }
  };
}

// The portrait is painted on the front of a closed, sculpted head. At the
// temples and under the chin the paint fades into the same warm skin tone.
function pearlExpression(head, { open, happy }, surface, blink, laugh, i) {
  const { sin, cos, PI, exp, abs } = Math;
  const child = i !== 0;
  const face = new THREE.MeshPhongMaterial({
    map: open,
    vertexColors: true,
    specular: 0x190d0b,
    shininess: 36,
  });
  if (open)
    face.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, {
        happy: { value: happy },
        blink,
        laugh,
        skinTone: { value: new THREE.Color([0xffffff, 0xd2ad99, 0xfff9e8][i]) },
        irisTone: { value: new THREE.Color([0xffffff, 0xc684ff, 0x69b9ff][i]) },
      });
      shader.fragmentShader =
        'uniform sampler2D happy; uniform float blink, laugh; uniform vec3 skinTone,irisTone;\n' +
        shader.fragmentShader
          .replace('#include <map_fragment>', '')
          .replace(
            '#include <color_fragment>',
            `
      vec2 st=vMapUv;
      vec3 smile=texture2D(map,st).rgb;
      vec3 joy=texture2D(happy,st).rgb;
      // Independent eye and mouth expressions. Both maps share the same features.
      float lid=smoothstep(.45,.49,st.y)*(1.-smoothstep(.74,.8,st.y));
      // Sweep the upper lids over the irises instead of dissolving the pupils.
      float arc=.63-3.9*pow(abs(abs(st.x-.5)-.215),2.);
      float edge=mix(.82,.449,blink);
      lid*=smoothstep(edge-.025,edge+.025,st.y+.29*(.6-arc));
      float mouth=1.-smoothstep(.32,.36,st.y);
      vec3 portrait=mix(smile,joy,lid+laugh*mouth);
      vec3 base=mix(vec3(.96,.383,.235),portrait,vColor.r);
      // Keep whites and specular flecks untinted. Only recolour the aqua irises.
      float aqua=smoothstep(.018,.09,base.g-base.r);
      vec3 iris=mix(base,irisTone*base.g,smoothstep(.0,.11,1.-irisTone.r));
      float neutral=smoothstep(.61,.92,base.g);
      diffuseColor.rgb=mix(base*mix(skinTone,vec3(1.),neutral),iris,aqua)*vColor.g;
    `,
          )
          .replace(
            '#include <opaque_fragment>',
            `
      // Soft fill keeps the smile and eye highlights readable in the deep river.
      outgoingLight=outgoingLight*.47+diffuseColor.rgb*.68;
      #include <opaque_fragment>
    `,
          );
    };
  const ease = THREE.MathUtils.smoothstep;
  const mesh = surface(head, face, (grid) =>
    grid(child ? 60 : 104, child ? 44 : 72, (u, v) => {
      const a = (u - 0.5) * 2 * PI,
        lat = (v - 0.5) * PI;
      const y = 0.343 * sin(lat) + 0.014;
      const jaw = 1 - (child ? 0.072 : 0.14) * ease(-y, 0.096, 0.317);
      const x = 0.324 * sin(a) * cos(lat) * jaw;
      const front = Math.max(0, cos(a));
      const hill = (cx, cy, w, h) => exp(-(((abs(x) - cx) / w) ** 2 + ((y - cy) / h) ** 2));
      const z =
        0.296 * cos(lat) * cos(a) +
        0.018 +
        front *
          (0.04 * hill(0, -0.108, 0.044, 0.032) +
            0.021 * hill(0, -0.066, 0.042, 0.069) +
            0.029 * hill(0.157, -0.096, 0.088, 0.063) +
            0.018 * hill(0.13, -0.011, 0.073, 0.071) +
            0.047 * hill(0, -0.207, 0.168, 0.122) +
            0.015 * hill(0, -0.276, 0.097, 0.057));
      const s = 0.5 + x / [0.608, 0.631, 0.642][i],
        t = (child ? 0.642 : 0.618) + y / [0.494, 0.492, 0.505][i];
      // Mask off the source edges before the profile bends towards the ears.
      const bound = 0.454 - 0.13 * ease(t, 0.73, 0.99) - 0.26 * ease(1 - t, 0.683, 1);
      const mask =
        (1 - ease(abs(s - 0.5), bound - 0.055, bound)) *
        ease(t, 0.018, 0.091) *
        (1 - ease(t, 0.92, 0.995)) *
        ease(front, 0.24, 0.56);
      const shade = 1 - 0.34 * ease(-y, 0.206, 0.33) - 0.19 * ease(y, 0.099, 0.256);
      return [x, y, z, new THREE.Color(mask, shade, 1), s, t];
    }),
  );
  if (child) mesh.scale.set(0.9, 0.976, 0.893);
  mesh.name = ['Pearl', 'Violet', 'Coral'][i] + ' • smile';
}

function pearlPolish() {
  const mat = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 42, specular: 0xa99780 });
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
     vec3 n=normalize(normal);
     float highlight=max(0.,dot(n,normalize(vec3(-.37,.48,.84))));
     outgoingLight+=diffuseColor.rgb*(.16+.4*highlight)+vec3(1.,.96,.9)*pow(highlight,15.);
     #include <opaque_fragment>
    `,
    );
  };
  return mat;
}
function reefComb(head, sculpt) {
  const { PI, sin, cos } = Math;
  const cream = 0xfff7e1,
    peach = 0xffad53;
  const gems = sculpt(head, (d) => {
    for (const k of [-1, 1]) {
      d(0.305 * k, -0.078, 0.046, 0.048, 0.069, 0.044, 0xffa077);
      d(0.308 * k, -0.121, 0.157, 0.022, 0.022, 0.018, peach);
      d(0.312 * k, -0.161, 0.168, 0.022, 0.029, 0.021, cream);
    }
    function blossom(x, y, z, r, angle, tint) {
      for (let j = 0; j < 5; j++) {
        const a = j * PI * 0.4 + angle;
        d(
          x + r * 0.5 * sin(a),
          y + r * 0.5 * cos(a),
          z,
          r * 0.335,
          r * 0.56,
          r * 0.233,
          tint,
          -a + 0.26,
        );
      }
      d(x, y, z + 0.21 * r, 0.32 * r, 0.32 * r, 0.26 * r, peach);
      d(x - 0.046 * r, y + 0.043 * r, z + 0.38 * r, 0.155 * r, 0.155 * r, 0.149 * r, cream);
    }
    blossom(0.314, 0.16, 0.257, 0.089, 0.1, cream);
    blossom(0.244, 0.231, 0.286, 0.051, 0.61, 0x68f6e3);
    blossom(0.354, 0.061, 0.213, 0.049, 0.35, 0xffbe90);
    for (let j = 0; j < 7; j++) {
      const q = j / 6,
        r = 0.013 + 0.003 * cos(j * 2);
      d(0.228 - 0.123 * q, 0.268 + 0.043 * q + 0.01 * sin(q * PI), 0.289 + 0.004 * q, r, r, r, cream);
    }
    // Three seed pearls nestle on the opposite side of the part.
    for (let j = 0; j < 3; j++) {
      const r = 0.012 + 0.005 * (1 - (j % 2));
      d(-0.262 - 0.026 * j, 0.197 - 0.026 * j, 0.297 - 0.021 * j, r, r, r, cream);
    }
  });
  gems.name = 'Pearl • tideflowers';
  gems.material = pearlPolish();
}

function royalHair(head, atlas, fabric, surface, sculpt, i) {
  const child = i !== 0;
  const { PI, sin, cos } = Math,
    tau = 2 * PI;
  // The roots stay attached to the scalp. Only the ends lift with a stroke.
  const hair = fabric(
    { map: atlas, shininess: 32, specular: 0x61273b, emissive: 0x140108 },
    `
    // Each ring bends as a unit, even when a tip curls up above its root.
    float back=sweep.x;
    float f=sweep.y;
    float lag=phase*.55+sweep.z;
    float angle=stroke*back*(.64+.056*sin(lag));
    float c=cos(angle),s=sin(angle);
    vec2 pivot=vec2(.0,-.14);
    transformed.yz=pivot+mat2(c,s,-s,c)*(position.yz-pivot);
    transformed.x+=f*(.14*sin(lag)+.05*sin(1.57*lag)-.088);
    transformed.z+=f*(.106*cos(lag)-.16*stroke);
    float tip=stroke*back*(1.-smoothstep(.511,.757,uv.y));
    transformed.z-=tip*(.46+.128*sin(lag));
    transformed.y-=tip*(.306+.123*cos(lag));
    transformed.y+=f*.115*sin(lag*.82);
    float curl=(1.-smoothstep(.0,.1,back))*smoothstep(.15,.64,-position.y);
    transformed.x+=curl*.041*sin(phase*.63+position.x*3.);
    transformed.y+=curl*.039*cos(phase*.57-position.x);
    transformed.z+=curl*(.034+.022*cos(phase*.55));
  `,
  );
  const flow = hair.onBeforeCompile;
  hair.onBeforeCompile = (shader) => {
    flow(shader);
    shader.vertexShader = 'attribute vec3 sweep;\n' + shader.vertexShader;
    shader.uniforms.strandColor = { value: new THREE.Color([0xffffff, 0x8d46d7, 0xff872f][i]) };
    shader.uniforms.tintAmount = { value: child ? 1 : 0 };
    shader.fragmentShader =
      'uniform vec3 strandColor; uniform float tintAmount;\n' +
      shader.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
       vec3 fiber=texture2D(map,vMapUv).rgb;
       diffuseColor.rgb*=mix(fiber,strandColor*(fiber.r*.84+1.35*fiber.g),tintAmount);
    `,
        )
        .replace(
          '#include <opaque_fragment>',
          `
     float rim=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
     vec3 key=normalize(vec3(-.38,.72,.65));
     float shine=max(0.,dot(normal,key));
     float silky=pow(max(0.,dot(normal,normalize(vec3(-.34,.42,.87)))),12.);
     outgoingLight=outgoingLight*.59+diffuseColor.rgb*(.12+.46*shine)+vec3(.43,.184,.12)*silky;
     outgoingLight+=vec3(.26,.052,.048)*pow(rim,3.);
     #include <opaque_fragment>
    `,
        );
  };
  const sweep = [];
  const mesh = surface(head, hair, (grid) => {
    // A continuous cap under the curls protects the hairline in profile.
    grid(
      64,
      28,
      (u, v) => {
        sweep.push(0, 0, 0);
        const a = u * tau,
          lat = PI / 2 - v * (2.095 - 1.02 * cos(a));
        return [
          0.354 * sin(a) * cos(lat),
          0.373 * sin(lat) + 0.04,
          0.365 * cos(a) * cos(lat) - 0.042,
          new THREE.Color(0.63, 0.38, 0.6),
          0.009 + 0.48 * u,
          0.99 - 0.48 * v,
        ];
      },
      true,
    );
    // Parallel-transport a rounded cross section along each designed curl.
    // Vary the width at each control point to sculpt waves, parting and tips.
    const V = THREE.Vector3;
    function curl(rows, seed, depth = 0.75, light = 1, fine = false, trail = 0) {
      const path = new THREE.CatmullRomCurve3(rows.map(([x, y, z]) => new V(x, y, z)));
      const across = new V(),
        normal = new V(),
        front = new V(0, 0, 1);
      let center, r;
      grid(fine ? 8 : child ? 10 : 16, (rows.length - 1) * (fine || child ? 4 : 6), (u, v) => {
        if (!u) {
          center = path.getPoint(v);
          const tangent = path.getTangent(v);
          if (v === 0) across.crossVectors(tangent, front).normalize();
          else across.addScaledVector(tangent, -across.dot(tangent)).normalize();
          normal.crossVectors(tangent, across).normalize();
          const t = v * (rows.length - 1),
            j = Math.min(rows.length - 2, Math.floor(t));
          r = THREE.MathUtils.lerp(rows[j][3], rows[j + 1][3], t - j);
        }
        const weight = trail * THREE.MathUtils.smoothstep(v, 0.21, 0.81);
        sweep.push(weight, weight * weight, seed * 0.74 - 4.1 * v);
        const a = tau * u,
          angle = a + 0.23 * sin(seed + 5 * v);
        const p = center
          .clone()
          .addScaledVector(across, r * cos(angle))
          .addScaledVector(normal, r * depth * sin(angle));
        const groove = 0.5 + 0.5 * sin(5 * a + v * 2 + seed);
        const sheen = 0.5 + 0.5 * cos(v * 15 + seed * 0.7 + 0.42 * sin(a * 2));
        const band = 0.48 + 0.18 * groove + 0.26 * sheen + 0.29 * Math.max(0, -sin(angle));
        const tint = new THREE.Color(1.19, 0.59 + 0.89 * v, 0.74 + 0.49 * v).multiplyScalar(
          light * band,
        );
        const hairU = 0.012 + 0.128 * (1 + cos(seed)) + (fine ? 0.06 : 0.208) * (0.5 - 0.5 * cos(a));
        return [p.x, p.y, p.z, tint, hairU, 0.992 - 0.481 * v];
      });
    }
    // Sheets of overlapping S waves around the nape sweep into buoyant curls.
    if (!child)
      for (let j = -7; j <= 7; j++) {
        const k = j / 7,
          m = Math.abs(k),
          sign = Math.sign(k) || 1;
        const w = 0.149 + 0.029 * sin(3.8 * j),
          d = 1.39 - 0.46 * m * m + 0.17 * cos(j * 3.78);
        const z = -0.73 + 0.36 * m + 0.153 * cos(3.9 * j);
        curl(
          [
            [k * 0.16, 0.316, -0.046, 0.076],
            [k * 0.279, 0.204, -0.271 + 0.147 * m, 0.133],
            [k * 0.353, -0.018, -0.342 + 0.278 * m * m, 0.137],
            [k * 0.414 + 0.044 * sin(j), -0.228, -0.458 + 0.254 * m, w],
            [k * 0.627, -0.44, -0.52 + 0.27 * m, w * 1.11],
            [k * 0.82 + 0.06 * sin(j), -d * 0.76, z, w * 1.08],
            [k * 0.99 + 0.09 * cos(j), -d, z - 0.116, w * 0.86],
            [k * 1.12 + 0.082 * cos(j * 2), -d - 0.052, z - 0.305, w * 0.57],
            [k * 1.15 + sign * 0.101, -d - 0.031, z - 0.4, w * 0.35],
            [k * 1.08 + sign * 0.063, -d + 0.058, z - 0.432, 0.026],
            [k * 0.99 + sign * 0.045, -d + 0.09, z - 0.407, 0.001],
          ],
          j + 23,
          0.77,
          0.43 + 0.2 * m,
          false,
          1,
        );
      }
    if (child) {
      // A short flared bob for Coral and twin space buns for Violet.
      for (let j = -5; j <= 5; j++) {
        const k = j / 5,
          drop = (i === 1 ? 0.56 : 0.81) + 0.072 * cos(j * 3);
        curl(
          [
            [0.19 * k, 0.29, -0.06, 0.091],
            [0.283 * k, 0.16, -0.251 + 0.1 * k * k, 0.125],
            [0.344 * k, -0.079, -0.324 + 0.26 * k * k, 0.149],
            [0.397 * k, -0.289, -0.368 + 0.253 * k * k, 0.147],
            [0.542 * k, -drop + 0.088, -0.38 + 0.142 * k * k, 0.118],
            [0.594 * k, -drop, -0.493, 0.069],
            [0.666 * k, -drop + 0.14, -0.6, 0.017],
            [0.61 * k, -drop + 0.203, -0.624, 0.001],
          ],
          14 + j,
          0.91,
          0.83,
          false,
          0.79,
        );
      }
      if (i === 1)
        for (const k of [-1, 1]) {
          grid(32, 16, (u, v) => {
            sweep.push(0, 0, 0);
            const a = u * tau,
              b = (v - 0.5) * PI;
            const r = 0.177 * (1 + 0.061 * cos(8 * a + 3 * b)) * cos(b);
            return [
              k * 0.306 + r * sin(a),
              0.287 + 0.178 * sin(b),
              -0.088 + r * cos(a),
              new THREE.Color(0.78, 0.85, 1),
              0.01 + 0.477 * u,
              0.991 - 0.48 * v,
            ];
          });
        }
    }
    for (const side of [-1, 1]) {
      if (!child)
        for (let j = 0; j < 4; j++) {
          const d = 0.98 + 0.135 * cos(j * 4.1 + side) + 0.047 * side;
          const reach = 0.87 + 0.09 * sin(5 * j + side) + 0.052 * j;
          const z = -0.45 + 0.084 * j;
          curl(
            [
              [0.09, 0.321, -0.055, 0.047],
              [side * (0.24 + 0.018 * j), 0.292, -0.102 + 0.044 * j, 0.102],
              [side * (0.329 + 0.013 * j), 0.096, -0.136 + 0.059 * j, 0.113],
              [side * (0.372 + 0.023 * j), -0.148, -0.199 + 0.051 * j, 0.118],
              [side * (0.518 + 0.036 * j), -0.368, -0.324 + 0.044 * j, 0.129],
              [side * (0.615 + 0.068 * j), -0.54, z + 0.05, 0.124],
              [side * (reach - 0.24), -d + 0.135, z + 0.073, 0.1],
              [side * (reach - 0.12), -d + 0.036, z + 0.091, 0.086],
              [side * reach, -d + 0.123, z + 0.049, 0.056],
              [side * (reach + 0.019), -d + 0.245, z - 0.066, 0.035],
              [side * (reach - 0.073), -d + 0.313, z - 0.105, 0.017],
              [side * (reach - 0.138), -d + 0.265, z - 0.091, 0.001],
            ],
            8 + j + side,
            0.76,
            0.71 + 0.109 * j,
            false,
            0.87,
          );
        }
      // Shorter glossy ringlets tuck behind the ears and lift near the shoulders.
      curl(
        [
          [side * 0.236, 0.255, 0.112, 0.065],
          [side * 0.346, 0.118, 0.105, 0.089],
          [side * 0.353, -0.091, 0.102, 0.07],
          [side * 0.423, -0.217, 0.113, 0.081],
          [side * 0.467, -0.327, 0.147, 0.063],
          [side * 0.429, -0.409, 0.192, 0.052],
          [side * 0.358, -0.484, 0.231, 0.041],
          [side * 0.382, -0.574, 0.25, 0.019],
          [side * 0.44, -0.566, 0.255, 0.001],
        ],
        41 + side,
        0.77,
        1.11,
      );
      curl(
        [
          [side * 0.259, 0.164, 0.099, 0.027],
          [side * 0.327, 0.037, 0.133, 0.024],
          [side * 0.312, -0.095, 0.125, 0.017],
          [side * 0.356, -0.202, 0.165, 0.011],
          [side * 0.382, -0.267, 0.201, 0.001],
        ],
        19 - side,
        0.85,
        1.28,
        true,
      );
    }
    // The part sits off centre above the right brow.
    for (let j = 0; j < 4; j += child ? 3 : 1) {
      const f = j / 3;
      curl(
        [
          [0.106, 0.241 + 0.062 * f, 0.172 - 0.114 * f, 0.032],
          [0.019, 0.268 + 0.089 * f, 0.288 - 0.159 * f, 0.099],
          [-0.143, 0.246 + 0.087 * f, 0.276 - 0.143 * f, 0.095],
          [-0.279, 0.165 + 0.108 * f, 0.197 - 0.092 * f, 0.094],
          [-0.349, 0.062 + 0.052 * f, 0.139 - 0.086 * f, 0.069],
          [-0.362, -0.099, 0.119 - 0.119 * f, 0.052],
          [-0.515, -0.236, 0.035 - 0.191 * f, 0.045],
          [-0.541, -0.327, 0.036 - 0.161 * f, 0.019],
          [-0.493, -0.384, 0.052 - 0.17 * f, 0.001],
        ],
        1 + j * 0.77,
        0.78,
        1.17 - f * 0.16,
      );
      curl(
        [
          [0.063, 0.262 + 0.041 * f, 0.181 - 0.107 * f, 0.049],
          [0.167, 0.26 + 0.077 * f, 0.207 - 0.153 * f, 0.093],
          [0.288, 0.192 + 0.045 * f, 0.166 - 0.122 * f, 0.092],
          [0.353, 0.059, 0.122 - 0.11 * f, 0.076],
          [0.377, -0.087, 0.079 - 0.11 * f, 0.066],
          [0.512, -0.192, 0.017 - 0.16 * f, 0.048],
          [0.562, -0.309, -0.051 - 0.175 * f, 0.025],
          [0.485, -0.389, -0.078 - 0.153 * f, 0.001],
        ],
        14 + j,
        0.85,
        1.04 - 0.07 * f,
      );
    }
    curl(
      [
        [0.097, 0.243, 0.26, 0.01],
        [-0.01, 0.193, 0.316, 0.04],
        [-0.15, 0.159, 0.286, 0.019],
        [-0.229, 0.139, 0.255, 0.012],
        [-0.296, 0.099, 0.198, 0.001],
      ],
      15,
      0.72,
      1.3,
      true,
    );
    if (child) return;
    // A few delicate strands break up the silhouette at the fringe and ears.
    for (let j = 0; j < 3; j++) {
      const d = j * 0.017;
      curl(
        [
          [0.109, 0.247, 0.239, 0.013],
          [-0.031, 0.193 + d, 0.316, 0.028],
          [-0.179, 0.157 + d, 0.307 - d, 0.021],
          [-0.274, 0.128 + d, 0.248 - d, 0.023],
          [-0.316, 0.045, 0.198 - d, 0.027],
          [-0.31, -0.048, 0.16 - d, 0.014],
          [-0.343, -0.138, 0.166 - d, 0.009],
          [-0.397, -0.191, 0.167 - d, 0.001],
        ],
        3 + j * 0.8,
        0.92,
        1.08,
        true,
      );
    }
    for (const side of [-1, 1]) {
      curl(
        [
          [side * 0.341, 0.134, 0.036, 0.025],
          [side * 0.391, 0.019, 0.034, 0.019],
          [side * 0.463, -0.116, 0.06, 0.022],
          [side * 0.56, -0.196, 0.046, 0.014],
          [side * 0.598, -0.297, 0.034, 0.01],
          [side * 0.551, -0.396, 0.027, 0.001],
        ],
        0.7 + side,
        0.72,
        1.31,
        true,
      );
    }
  });
  mesh.geometry.setAttribute('sweep', new THREE.Float32BufferAttribute(sweep, 3));
  if (child) mesh.scale.set(i === 1 ? -0.91 : 0.92, 0.979, 0.9);
  else reefComb(head, sculpt);
  mesh.name = ['Pearl', 'Violet', 'Coral'][i] + ' • curls';
}

// Pearl River family. Build the meshes once, then animate the current and
// swimming stroke on the GPU. Model coordinates face +Z with the waist at Y=0.
function pearlSiren(i, root, group, sculpt, star, materials) {
  const { PI, sin, cos, pow } = Math,
    tau = PI * 2,
    child = i !== 0;
  const body = group(root),
    head = group(body, 0, child ? 1.215 : 1.247, 0.035);
  body.rotation.order = 'YXZ';
  body.scale.setScalar([1.16, 0.79, 0.69][i]);
  head.scale.setScalar(child ? 1.21 : 1);
  const skin = [0xf8b88e, 0xd78e6d, 0xffc49b][i],
    jade = [0x008c89, 0x7443c9, 0xe14287][i],
    mint = [0x80ffe4, 0xe3adff, 0xffbc91][i],
    silk = [0x613ea5, 0x1867a5, 0x9f398a][i],
    gold = 0xffbf43,
    pearl = 0xfff8df;
  const phase = { value: 0 },
    stroke = { value: 0 },
    blink = { value: 0 },
    laugh = { value: 0 };
  const color = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), THREE.MathUtils.clamp(t, 0, 1));
  const atlas = child ? null : materials.atlas;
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
      if (!child && c === silk)
        return [
          w * sin(a),
          y,
          z + d * cos(a),
          color(0xbfc8ed, 0xffffff, v),
          0.25 + (0.49 * Math.asin(sin(a))) / PI,
          0.008 + 0.483 * v,
        ];
      return [w * sin(a), y, z + d * cos(a), color(tint, pearl, 0.08 * Math.max(0, cos(a)))];
    });
  }
  pearlExpression(head, materials, surface, blink, laugh, i);
  royalHair(head, materials.atlas, fabric, surface, sculpt, i);
  if (child) {
    sculpt(head, (d) => {
      for (const k of [-1, 1]) {
        d(k * 0.267, -0.055, 0.015, 0.051, 0.076, 0.043, skin);
        d(k * 0.287, -0.126, 0.053, 0.027, 0.027, 0.024, gold);
        d(k * 0.29, -0.173, 0.056, 0.025, 0.045, 0.026, pearl);
      }
      const sign = i === 1 ? -1 : 1;
      star(d, sign * 0.284, 0.157, 0.262, 0.102, gold);
      for (let j = 0; j < 7; j++)
        d(sign * (0.295 - 0.012 * j), 0.086 - 0.012 * j, 0.2 + 0.009 * j, 0.012, 0.012, 0.012, pearl);
    }).material = pearlPolish();
  }
  const satin = fabric({ emissive: child ? 0x160c16 : 0x662719 }),
    brocade = child
      ? satin
      : fabric({
          map: atlas,
          specular: 0x514032,
          shininess: 52,
          emissiveMap: atlas,
          emissive: 0x898099,
        });
  surface(body, satin, (grid) => {
    lathe(
      grid,
      [
        [0.71, 0.164, 0.112],
        [0.813, 0.181, 0.111],
        [0.865, 0.109, 0.101],
        [0.917, 0.098, 0.098, 0, child ? skin : 0xee9273],
        [1.05, 0.099, 0.093, 0, child ? skin : 0xab6859],
        [1.11, 0.137, 0.109],
      ],
      skin,
    );
  });
  surface(body, brocade, (grid) => {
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
    if (child)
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
  const jewelry = sculpt(body, (d) => {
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
      d(
        (child ? 0.262 : 0.29) * sin(a),
        0.015 + 0.094 * (1 - cos(a)),
        (child ? 0.188 : 0.22) * cos(a) + 0.013,
        0.022,
        0.022,
        0.022,
        gold,
      );
      if (!child && j < 9) {
        const next = (j + 0.5) * 0.136;
        d(
          0.334 * sin(next),
          0.609 + 0.149 * (1 - cos(next)),
          0.258 * cos(next) + 0.021,
          0.009,
          0.009,
          0.009,
          gold,
        );
      }
    }
    if (child) star(d, 0, 0.591, 0.289, 0.082, gold);
    else {
      d(0, 0.587, 0.29, 0.041, 0.059, 0.014, gold);
      d(0, 0.587, 0.301, 0.034, 0.05, 0.016, 0x07888d);
      d(-0.01, 0.604, 0.314, 0.007, 0.011, 0.004, pearl);
    }
    d(0, 0.017, child ? 0.21 : 0.237, 0.045, 0.066, 0.033, mint);
  });
  jewelry.material = pearlPolish();
  const arms = [-1, 1].map((k) => {
    const arm = group(body, k * 0.331, 0.733, 0),
      elbow = group(arm, 0, -0.419, 0),
      hand = group(elbow, 0, -0.36, 0);
    surface(arm, child ? satin : brocade, (grid) => {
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
        child ? skin : silk,
        18,
      );
    });
    surface(arm, brocade, (grid) => {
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
    surface(elbow, child ? satin : brocade, (grid) =>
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
        child ? skin : silk,
        16,
      ),
    );
    sculpt(elbow, (d) => {
      d(0, -0.313, 0, 0.066, 0.021, 0.061, gold);
      if (!child)
        for (let j = 0; j < 13; j++) {
          const a = (j * tau) / 13;
          d(sin(a) * 0.057, -0.335, cos(a) * 0.049, 0.012, 0.012, 0.012, pearl);
        }
    }).material = jewelry.material;
    if (!child)
      surface(hand, satin, (grid) => {
        for (let j = 0; j < 4; j++) {
          const x = k * (j - 1.5),
            length = [0.119, 0.131, 0.12, 0.099][j];
          grid(
            10,
            12,
            (u, v) => {
              const a = u * tau,
                r = (0.0164 - 0.00075 * j) * (1 - 0.19 * v) * Math.sqrt(1 - v ** 10);
              return [
                0.03 * x + x * 0.013 * v + r * sin(a),
                -0.105 - length * v,
                0.003 + 0.026 * v * v + r * cos(a),
                color(skin, 0xd57862, 0.3 * v),
              ];
            },
            true,
          );
        }
      });
    const palm = sculpt(hand, (d) => {
      if (!child) {
        d(0, -0.022, 0, 0.044, 0.057, 0.036, skin);
        d(0, -0.075, 0, 0.063, 0.071, 0.032, skin);
        d(-k * 0.036, -0.063, 0.016, 0.033, 0.053, 0.019, skin, -k * 0.35);
        d(-k * 0.067, -0.087, 0.023, 0.017, 0.046, 0.016, skin, -k * 0.61);
        d(-k * 0.091, -0.124, 0.03, 0.014, 0.03, 0.014, skin, -k * 0.39);
        return;
      }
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
    if (!child) palm.material = satin;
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
  const tailMat = fabric(
    {
      map: atlas,
      shininess: 52,
      specular: 0x668995,
      emissiveMap: atlas,
      emissive: child ? 0x100915 : 0x109ab3,
    },
    undulate,
  );
  const compile = tailMat.onBeforeCompile;
  if (child)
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
    for (let tile = 0; tile < (child ? 1 : 4); tile++)
      grid(
        child ? 44 : 64,
        child ? 44 : 16,
        (u, local) => {
          const v = child ? local : (tile + local) / 4;
          const a = tau * u,
            w =
              0.265 +
              0.088 * sin(v * PI * 2.2) * Math.exp(-v * 2.5) -
              0.192 * v +
              0.027 * sin(PI * v * 3.9);
          const tint = color(jade, mint, 0.11 + 0.24 * cos(a) + 0.4 * v + 0.085 * sin(v * 9));
          if (!child)
            return [
              sin(a) * w,
              0.037 - 1.893 * v,
              0.84 * cos(a) * w,
              color(0x48edeb, 0x46baf4, v * v),
              0.507 + 0.486 * (1 - Math.abs(2 * ((u * 2) % 1) - 1)),
              0.994 - 0.488 * local,
            ];
          return [sin(a) * w, 0.037 - 1.893 * v, 0.84 * cos(a) * w, tint];
        },
        true,
      );
  });
  surface(
    body,
    fabric(
      {
        map: atlas,
        transparent: !child,
        opacity: child ? 1 : 0.91,
        specular: 0x84e9eb,
        shininess: 39,
        emissiveMap: atlas,
        emissive: child ? 0x100915 : 0xa7b6cb,
      },
      undulate,
    ),
    (grid) => {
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
            child
              ? color(jade, mint, 0.455 + 0.42 * t + 0.44 * vein + 0.32 * u)
              : color(0x44c6c9, 0xffffff, 0.3 + t * 0.7 + 0.4 * vein),
            0.506 + 0.487 * u,
            0.493 - 0.484 * t,
          ];
        });
        if (!child) {
          // Scalloped side fins grow from the hip, with pleated, translucent tips.
          grid(32, 14, (u, v) => {
            const a = u * PI;
            const width = 0.263 + 0.12 * v + 0.051 * sin(a * 5) * v;
            return [
              k * width * sin(a),
              0.054 - 0.24 * v + 0.075 * sin(a) - 0.043 * cos(5 * a) * v,
              (0.18 + 0.118 * v) * cos(a),
              color(0x87dfed, 0xffeffc, v),
              0.506 + 0.484 * u,
              0.49 - 0.48 * v,
            ];
          });
          continue;
        }
        grid(12, 14, (u, v) => {
          const a = v * 1.64;
          return [
            k * (0.203 + 0.15 * u) * sin(a),
            -0.072 + 0.166 * v + 0.057 * u + 0.015 * sin(v * PI * 6) * u,
            (0.154 + 0.106 * u) * cos(a),
            color(jade, mint, 0.34 + u * 0.62),
            0.506 + 0.486 * v,
            0.49 - 0.48 * u,
          ];
        });
      }
    },
  );
  function pose(t, speed) {
    phase.value = t;
    stroke.value = speed;
    blink.value = 1 - THREE.MathUtils.smoothstep(Math.abs(((t / 3.45) % 3.87) - 1.32), 0.062, 0.12);
    laugh.value = (1 - speed) * THREE.MathUtils.smoothstep(cos(t * 0.38 + i * 1.95), 0.12, 0.37);
    for (const { arm, elbow, hand, k } of arms) {
      const wave =
        !child && k === 1 ? (1 - speed) * THREE.MathUtils.smoothstep(cos(t * 0.38), -0.67, 0.27) : 0;
      arm.rotation.z = k * (0.322 + 0.184 * sin(0.72 * t + k) + wave * 0.61);
      arm.rotation.x = 0.72 * speed - 0.17 * cos(0.65 * t + k);
      elbow.rotation.z = k * (0.12 + wave * (1.76 + 0.16 * sin(t * 1.37)));
      elbow.rotation.x = -0.47 + 0.24 * cos(t * 0.68 + k);
      if (!child) hand.rotation.y = k * (0.72 * (1 - wave) + 0.14 * sin(0.77 * t));
      hand.rotation.z = k * (0.082 + 0.19 * sin(t * 0.86) + wave * 0.29 * sin(t * 1.37));
    }
  }
  return { body, head, pose };
}
