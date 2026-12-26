// Scaled bodies, fins and eyes share one deforming mesh per species.
// The bending wave grows toward the tail, leaving eyes and snout rigid.
function reefFish(root, clock) {
  const rand = Art.random(8442),
    tau = Math.PI * 2;
  const palettes = [
    [0xff7424, 0xfff5c7, 0x392844, 0xffac2c],
    [0x2299e7, 0x52faff, 0x1b3476, 0xffda32],
    [0xff577d, 0xffcf97, 0x8d2462, 0xff849b],
    [0xffde34, 0xffffde, 0x3d3261, 0xff9435],
  ];
  const schools = [];
  // Schools at each open shelf, in the vaults and in the water above.
  const shoals = [{ mid: 0, reach: 7 }];
  for (const side of [-1, 1])
    for (const [mid, reach] of [
      [17, 9],
      [83, 5],
      [148, 5],
      [216, 5],
    ])
      shoals.push({ mid: side * mid, reach });
  for (const cave of Swimming.tunnels) {
    const mid = cave.side * (cave.from + cave.to) * 0.5;
    const reach = (cave.to - cave.from) * 0.43;
    shoals.push({ mid, reach, cave }, { mid, reach, high: true });
  }
  const schoolSize = 3;

  for (const [kind, [body, stripe, rim, fin]] of palettes.entries()) {
    const xyz = [],
      colors = [],
      faces = [];
    function point(x, y, z, c, gain = 1) {
      const paint = new THREE.Color(c).multiplyScalar(gain);
      colors.push(paint.r, paint.g, paint.b);
      xyz.push(x, y, z);
      return xyz.length / 3 - 1;
    }
    function fill(i, j, cols) {
      const k = xyz.length / 3 - 1;
      if (i && j) faces.push(k - cols - 1, k - cols, k, k - cols - 1, k, k - 1);
    }
    // A tapered peduncle, full breast, rounded forehead and pale belly.
    const height = [0.253, 0.279, 0.209, 0.34][kind];
    for (let i = 0; i <= 43; i++) {
      const u = i / 43,
        z = u - 0.52;
      const shape = Math.pow(Math.sin(Math.PI * u), 0.54) * (0.39 + 0.95 * u) + 0.13 * (1 - u);
      for (let j = 0; j <= 22; j++) {
        const a = (tau * j) / 22,
          h = Math.cos(a),
          x = Math.sin(a) * shape * 0.167;
        const y = h * height * shape + 0.029 * Math.sin(u * Math.PI);
        const shine = 0.98 + 0.26 * h + ((i + j) % 2 ? 0.055 : 0);
        point(x, y, z, body, shine);
        fill(i, j, 23);
      }
    }
    // Paired pectorals, fan tail and translucent-looking fin rays.
    for (let i = 0; i <= 18; i++) {
      const t = i / 9 - 1;
      for (let j = 0; j <= 6; j++) {
        const u = j / 6;
        point(
          0.014 * Math.cos(13 * t) * u,
          t * (0.054 + 0.164 * u),
          -0.454 - u * (0.244 + 0.079 * t * t),
          j === 6 ? rim : fin,
          i % 2 ? 0.77 : 1.14,
        );
        fill(i, j, 7);
      }
    }
    for (const sign of [-1, 1]) {
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        for (let j = 0; j <= 4; j++) {
          const v = j / 4;
          point(
            0,
            sign * height * (0.46 + t * 0.27 + Math.sin(t * Math.PI) * (0.39 + 0.43 * v)) + 0.021,
            -0.39 + t * 0.57 - v * 0.129,
            j === 4 ? rim : fin,
            i % 2 ? 0.88 : 1.1,
          );
          fill(i, j, 5);
        }
      }
      for (let i = 0; i <= 8; i++)
        for (let j = 0; j <= 4; j++) {
          const u = i / 8,
            v = j / 4;
          point(
            sign * (0.129 + v * (0.09 + 0.062 * Math.sin(Math.PI * u))),
            0.071 - 0.153 * u - 0.071 * v,
            0.081 - v * (0.156 + 0.07 * Math.sin(u * Math.PI)),
            j === 4 ? stripe : fin,
            i % 2 ? 0.8 : 1.05,
          );
          fill(i, j, 5);
        }
      function eye(x, y, z, r, color) {
        for (let i = 0; i <= 7; i++)
          for (let j = 0; j <= 10; j++) {
            const a = (tau * j) / 10,
              v = (Math.PI * i) / 7;
            point(
              sign * (x + r * 0.62 * Math.sin(v) * Math.cos(a)),
              y + r * Math.cos(v),
              z + r * Math.sin(v) * Math.sin(a),
              color,
            );
            fill(i, j, 11);
          }
      }
      eye(0.136, 0.061, 0.302, 0.075, 0xffefbc);
      eye(0.156, 0.061, 0.317, 0.06, 0x161831);
      eye(0.185, 0.083, 0.327, 0.019, 0xffffff);
      eye(0.146, -0.006, 0.242, 0.029, 0xff97a5);
    }
    const g = new THREE.BufferGeometry();
    const uv = new Float32Array((xyz.length / 3) * 2).fill(-2);
    for (let i = 0; i < 44 * 23; i++) {
      uv[i * 2] = Math.floor(i / 23) / 43;
      uv[i * 2 + 1] = Math.cos((tau * (i % 23)) / 22);
    }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    g.setIndex(faces);
    g.computeVertexNormals();
    const m = new THREE.MeshPhongMaterial({
      vertexColors: true,
      side: THREE.DoubleSide,
      specular: 0x526e7b,
      shininess: 26,
      emissive: 0x120e16,
    });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.fishTime = clock;
      shader.uniforms.mark = { value: new THREE.Color(stripe) };
      shader.uniforms.trim = { value: new THREE.Color(rim) };
      shader.uniforms.species = { value: kind };
      shader.fragmentShader =
        'varying vec2 patternUV; uniform vec3 mark,trim; uniform float species;\n' +
        shader.fragmentShader.replace(
          '#include <color_fragment>',
          `
        #include <color_fragment>
        if(patternUV.x>=0.){
          float u=patternUV.x,h=patternUV.y;
          float v=u+.047*cos(3.*h+species);
          float band=min(abs(v-.19),min(abs(v-.46),abs(v-.724)));
          if(species==1.)band=abs(h-.34*sin(6.*u))*.31;
          float aa=clamp(fwidth(band),.003,.035);
          diffuseColor.rgb=mix(trim,diffuseColor.rgb,smoothstep(.058-aa,.058+aa,band));
          diffuseColor.rgb=mix(mark,diffuseColor.rgb,smoothstep(.043-aa,.043+aa,band));
          diffuseColor.rgb=mix(diffuseColor.rgb,mark,1.-smoothstep(-.98,-.64,h));
          float scales=cos(143.*u+1.8*cos(31.*h));
          diffuseColor.rgb+=vec3(.12,.099,.065)*smoothstep(.66,.99,scales)*(1.-smoothstep(.012,.04,fwidth(u)));
        }`,
        );
      shader.vertexShader =
        'uniform float fishTime; varying vec2 patternUV;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
        #include <begin_vertex>
        patternUV=uv;
        float wave=fishTime*7.9+instanceMatrix[3].y*3.+position.z*4.6;
        float tail=max(0.,.29-position.z);
        transformed.x+=sin(wave)*tail*tail*.142;
        transformed.y+=.013*tail*cos(wave*.5);
        if(abs(position.x)>.19) transformed.y+=.039*cos(wave);
      `,
        );
    };
    const count = shoals.length * schoolSize;
    const fish = new THREE.InstancedMesh(g, m, count + 2);
    fish.frustumCulled = false;
    root.add(fish);
    schools.push({
      fish,
      kind,
      curious: [0, 1].map(() => ({ position: new THREE.Vector3(), heading: new THREE.Vector3() })),
      swimmers: Array.from({ length: count }, (_, i) => ({
        size: 0.71 + rand() * 0.49,
        phase: (tau * i) / (kind === 0 ? 10 : 8) + rand() * 0.39,
        offset: rand() - 0.5,
        radius: 0.31 + 0.61 * rand(),
        avoid: new THREE.Vector3(),
      })),
    });
  }
  const sample = new THREE.Vector3(),
    ahead = new THREE.Vector3(),
    sep = new THREE.Vector3();
  const obj = new THREE.Object3D();
  let last = 0,
    previous = null;
  // Give fish a little room to pass the lens, even when the chase
  // camera has to move quickly in front of a wall.
  const lens = new THREE.Vector3(),
    away = new THREE.Vector3();
  function clearLens() {
    away.subVectors(obj.position, lens);
    const distance = away.length();
    if (distance >= 2.65) return;
    const push = 1 - THREE.MathUtils.smoothstep(distance, 0, 2.65);
    obj.position.addScaledVector(away.normalize(), 1.76 * push);
  }
  function clearBed(b) {
    const p = obj.position;
    const depth = b.channel ? Swimming.floorDepth(p.z) : b.deep;
    p.y = THREE.MathUtils.clamp(p.y, 1.34 - depth, -0.36);
    if (!b.channel) return;
    const c = Swimming.tunnelAt(p.z, 0.65);
    if (!c) return;
    const h = Swimming.section(c, p.x, p.z, -p.y);
    if (Math.max(h.inner, h.outer) >= 0.65) return;
    const correction = (h.inner > h.outer ? h.inner - 0.65 : 0.65 - h.outer) / h.radius;
    p.x += correction * h.dx;
    p.y += correction * h.up;
  }
  return (s, b, eye) => {
    lens.set(eye.x - b.x, eye.y - b.y, eye.z - b.z);
    const dt = Math.min(0.1, Math.max(0, s.time - last));
    last = s.time;
    for (const { fish, swimmers, kind, curious } of schools) {
      const count = b.channel
        ? swimmers.length
        : Math.min(kind === 0 ? 10 : 8, Math.max(4, Math.round(b.w * 0.67)));
      fish.count = 0;
      for (let i = 0; i < count; i++) {
        const zone = shoals[Math.floor(i / schoolSize)];
        if (b.channel && Math.abs(zone.mid - lens.z) > zone.reach + 44) continue;
        const f = swimmers[i],
          dir = kind % 2 === 0 ? 1 : -1;
        function at(t, target) {
          const a = (dir * t * (1.38 + 0.14 * kind)) / Math.max(3, b.w * 0.61) + f.phase + kind * 1.71;
          const drift = Math.sin(a * 3 + f.phase + t * 0.286);
          const level = 0.16 + 0.187 * kind + 0.14 * f.offset;
          const bob = 0.32 * Math.sin(t * 0.74 + f.phase);
          if (b.channel) {
            const z = zone.mid + zone.reach * Math.cos(a);
            const c = zone.cave;
            const bed = Swimming.floorDepth(z);
            const h = c
              ? bed - 2.8 - level * (c.radius - 2)
              : zone.high
                ? Math.max(0.82, bed - 21) * level
                : bed * level;
            const rx = c ? c.radius * 0.58 : Math.abs(zone.mid) > 210 ? 13 : 21;
            const axis = c ? Swimming.axis(c, z) : Swimming.bend(z);
            target.set(axis + rx * f.radius * Math.sin(a), -Math.max(0.85, h + bob), z);
            return;
          }
          const h = b.deep * level + bob;
          const u = b.inner
            ? b.inner + 1.04 + (b.w - b.inner - 2.08) * f.radius + drift * 0.36
            : (b.w - 1.09) * f.radius + drift * 0.36;
          const rx = Math.max(0.56, u),
            rz = (rx * b.h) / b.w;
          const z = rz * Math.cos(a);
          target.set(rx * Math.sin(a), -Math.max(0.64, h), z);
        }
        at(s.time, sample);
        if (b.channel && sample.distanceToSquared(lens) > 32 * 32) continue;
        at(s.time + 0.054, ahead);
        ahead.sub(sample);
        sep.set(b.x + sample.x - s.x, b.y + sample.y - s.y, b.z + sample.z - s.z);
        const proximity = 1 - THREE.MathUtils.smoothstep(sep.length(), 0.44, 2.63);
        sep.normalize().multiplyScalar(proximity * 1.49);
        f.avoid.lerp(sep, 1 - Math.exp(-dt * 4));
        obj.position.copy(sample).add(f.avoid);
        if (b.channel && Math.abs(obj.position.z) < 5) obj.position.x = Math.max(-3.6, obj.position.x);
        clearLens();
        clearBed(b);
        const speed = Math.hypot(ahead.x, ahead.z);
        obj.rotation.set(
          -Math.atan2(ahead.y, speed),
          Math.atan2(ahead.x, ahead.z),
          0.077 * Math.sin(s.time * 2 + f.phase),
          'YXZ',
        );
        obj.scale.setScalar(f.size * (b.w < 7 ? 0.68 : 1));
        obj.updateMatrix();
        fish.setMatrixAt(fish.count++, obj.matrix);
      }
      // A small pair investigates the swimmer, crossing her path and
      // turning away. Limit pursuit speed so she can swim past them.
      if (s.swim && b.w > 6 && (!b.channel || kind === 0)) {
        for (let j = 0; j < 2; j++) {
          const f = curious[j],
            side = kind % 2 ? 1 : -1;
          const phase = kind * 2.37 + s.time * 0.78 + j * 0.51;
          const radius = side * ((b.channel ? 2.75 : 1.27) + j * 0.74 + 0.94 * Math.sin(phase));
          const lead = 2.91 + Math.cos(phase) * 1.75 + 0.93 * j;
          const yaw = s.yaw;
          sample.set(
            s.x + Math.cos(yaw) * radius - Math.sin(yaw) * lead,
            s.y + 0.74 + 1.01 * Math.sin(phase * 0.85) - 0.56 * j,
            s.z - Math.sin(yaw) * radius - Math.cos(yaw) * lead,
          );
          Swimming.confine(b, sample, 0.46);
          const depth = b.channel ? Swimming.floorDepth(sample.z - b.z) : b.deep;
          sample.y = THREE.MathUtils.clamp(sample.y, b.y - depth + 1.35, b.y - 0.59);
          if (previous !== s.swim) {
            f.position.copy(sample);
            f.heading.set(side * Math.cos(yaw), 0, -side * Math.sin(yaw));
          }
          ahead.subVectors(sample, f.position);
          if (ahead.lengthSq() > 0.002) {
            f.heading.lerp(sep.copy(ahead).normalize(), 1 - Math.exp(-dt * 4.2));
            f.position.addScaledVector(
              ahead,
              Math.min(1 - Math.exp(-2.8 * dt), (dt * 2.71) / ahead.length()),
            );
          }
          obj.position.set(f.position.x - b.x, f.position.y - b.y, f.position.z - b.z);
          clearLens();
          clearBed(b);
          obj.rotation.set(
            -0.41 * f.heading.y,
            Math.atan2(f.heading.x, f.heading.z),
            0.08 * Math.cos(phase),
            'YXZ',
          );
          obj.scale.setScalar((j ? 0.69 : 0.9) * (b.w < 10 ? 0.8 : 1));
          obj.updateMatrix();
          fish.setMatrixAt(fish.count++, obj.matrix);
        }
      }
      fish.instanceMatrix.needsUpdate = true;
    }
    previous = s.swim;
  };
}
