// Local +Z points toward the nose. Each species shares an indexed skin.
// Rings share their seam vertices so the curved backs catch smooth highlights.
function pelagicSkin(build) {
  const positions = [],
    colors = [],
    faces = [],
    color = new THREE.Color();
  function rings(cols, rows, point) {
    const start = positions.length / 3;
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i < cols; i++) {
        const [x, y, z, tint] = point((i * Math.PI * 2) / cols, j / rows, j);
        positions.push(x, y, z);
        color.set(tint);
        colors.push(color.r, color.g, color.b);
        if (j) {
          const k = start + j * cols + i,
            q = start + j * cols + ((i + 1) % cols);
          faces.push(k - cols, k, q, q, q - cols, k - cols);
        }
      }
  }
  function oval(x, y, z, w, h, d, tint) {
    rings(12, 8, (a, t) => {
      const v = Math.PI * t;
      return [
        x + w * Math.sin(a) * Math.sin(v),
        y + h * Math.cos(a) * Math.sin(v),
        z - d * Math.cos(v),
        tint,
      ];
    });
  }
  build(rings, oval);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(faces);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  geo.boundingSphere.radius += 1;
  return geo;
}
function dolphinSkin() {
  const { sin, cos, PI } = Math;
  return pelagicSkin((rings, oval) => {
    // Tail stock, belly, melon, then the narrower, slightly upturned beak.
    // Each row is [distance forward, half width, half height, centre height].
    const profile = [
      [-1.82, 0.012, 0.017, -0.044],
      [-1.69, 0.081, 0.055, -0.033],
      [-1.54, 0.084, 0.091, -0.02],
      [-1.34, 0.106, 0.134, 0.001],
      [-1.04, 0.166, 0.19, 0.039],
      [-0.63, 0.251, 0.279, 0.066],
      [-0.25, 0.341, 0.367, 0.073],
      [0.16, 0.392, 0.428, 0.059],
      [0.48, 0.391, 0.435, 0.047],
      [0.74, 0.36, 0.405, 0.052],
      [0.93, 0.325, 0.366, 0.065],
      [1.075, 0.278, 0.314, 0.066],
      [1.156, 0.235, 0.253, 0.039],
      [1.23, 0.195, 0.181, 0.001],
      [1.258, 0.18, 0.13, -0.037],
      [1.32, 0.159, 0.097, -0.058],
      [1.49, 0.133, 0.081, -0.056],
      [1.6, 0.114, 0.078, -0.048],
      [1.671, 0.084, 0.068, -0.042],
      [1.707, 0.044, 0.041, -0.04],
      [1.716, 0.002, 0.005, -0.039],
    ];
    const paint = new THREE.Color(),
      mix = new THREE.Color();
    rings(40, profile.length - 1, (a, t, i) => {
      const [z, w, h, y] = profile[i],
        up = cos(a);
      const edge = z > 1.26 ? -0.13 : -0.45 + 0.17 * cos(z * 3.3) + 0.28 * sin(z * 2.8);
      const flank = THREE.MathUtils.smoothstep(up, edge, 0.96);
      const cream = 1 - THREE.MathUtils.smoothstep(up, edge - 0.18, edge + 0.04);
      paint.set(0x79c3df).lerp(mix.set(0x215686), flank).lerp(mix.set(0xe8faff), cream);
      return [w * sin(a), y + h * up, z, paint];
    });
    // A swept dorsal fin and crescent flukes are part of the same skin,
    // keeping the fin roots attached throughout the stroke.
    rings(14, 14, (a, t) => {
      const r = (1 - t) ** 0.68;
      return [
        0.077 * r * sin(a),
        0.333 + 0.509 * t,
        -0.188 - 0.41 * t + 0.25 * t * (1 - t) + 0.361 * r * cos(a),
        0x295d8e,
      ];
    });
    for (const sign of [-1, 1]) {
      rings(16, 15, (a, t) => {
        const span = (1 - t) ** 0.68;
        const chord = span * (0.144 + 0.136 * sin(t * PI));
        return [
          sign * (0.012 + 0.638 * t),
          -0.018 + 0.067 * span * cos(a) - 0.055 * t,
          -1.673 - 0.32 * t * t + chord * sin(a),
          cos(a) < -0.36 ? 0x86c1db : 0x306599,
        ];
      });
      rings(14, 13, (a, t) => {
        const span = (1 - t) ** 0.57;
        return [
          sign * (0.235 + 0.51 * t + 0.09 * sin(t * PI)),
          -0.119 - 0.34 * t + 0.057 * span * cos(a),
          0.542 - 0.444 * t - 0.26 * t * t + 0.198 * span * sin(a),
          0x32628c,
        ];
      });
      // Soft eye patch, deep iris and two tiny wet glints.
      oval(sign * 0.314, 0.033, 0.915, 0.044, 0.092, 0.123, 0x234878);
      oval(sign * 0.339, 0.044, 0.931, 0.042, 0.075, 0.084, 0x101a3c);
      oval(sign * 0.358, 0.042, 0.94, 0.026, 0.06, 0.056, 0x10223e);
      oval(sign * 0.379, 0.068, 0.957, 0.012, 0.019, 0.017, 0xf1ffff);
      oval(sign * 0.38, 0.025, 0.919, 0.007, 0.009, 0.01, 0x7ee4ff);
      // Run the smile along the profile instead of bridging the snout.
      const lip = profile.slice(11);
      rings(8, lip.length - 1, (a, t, i) => {
        const [z, w, h, y] = lip[i];
        const v = -0.57 + 0.45 * t + 0.21 * Math.exp(-21 * t);
        return [
          sign * (w * Math.sqrt(1 - v * v) + 0.008 * sin(a)),
          y + h * v + 0.008 * cos(a),
          z,
          0x283459,
        ];
      });
    }
    oval(0, 0.484, 0.548, 0.044, 0.008, 0.068, 0x274677);
  });
}

function mantaSkin() {
  const { PI, sin, cos, pow } = Math;
  return pelagicSkin((rings, oval) => {
    // Stagger the spots across the back and the leading edge.
    const shade = new THREE.Color(),
      tip = new THREE.Color(0x259fb2);
    // The cross sections taper from a thick centre into thin lifting tips.
    function wing(t) {
      return [
        2.31 * t,
        0.245 * pow(1 - t, 0.82),
        1.14 * pow(1 - t, 0.76),
        -0.14 + 0.48 * sin(PI * t) - 0.23 * t,
      ];
    }
    rings(36, 50, (a, v) => {
      const t = Math.abs(2 * v - 1);
      const [x, h, chord, z] = wing(t);
      shade.set(0x183467).lerp(tip, t ** 3);
      if (cos(a) < -0.14) shade.set(0xbce3ef);
      return [v < 0.5 ? -x : x, 0.066 * t + h * cos(a), z + chord * sin(a), shade];
    });
    for (const sign of [-1, 1]) {
      rings(12, 14, (a, t) => [
        sign * (0.29 + 0.24 * sin(t * PI) * 0.4 + 0.057 * sin(4 * t)) + 0.13 * (1 - 0.8 * t) * sin(a),
        0.045 + 0.097 * cos(a) * (1 - t) + 0.069 * sin(t * 5),
        0.69 + 0.72 * t,
        cos(a) < -0.3 ? 0x95dbe3 : 0x214072,
      ]);
      oval(0.48 * sign, 0.097, 0.75, 0.113, 0.107, 0.19, 0x204577);
      oval(0.54 * sign, 0.109, 0.844, 0.068, 0.072, 0.071, 0x0c1939);
      oval(0.58 * sign, 0.14, 0.875, 0.023, 0.019, 0.016, 0xe5ffff);
      for (let j = 0; j < 33; j++) {
        const t = 0.13 + 0.74 * ((j * 0.618) % 1),
          a = 0.95 * sin(j * 3.89);
        const [x, h, w, z] = wing(t),
          r = 0.027 + 0.014 * cos(j * 1.77);
        oval(sign * x, 0.066 * t + h * cos(a), z + w * sin(a), r, 0.012, r, 0x7ce7ed);
      }
    }
    rings(10, 20, (a, t) => [
      0.045 * (1 - t) * sin(a),
      0.044 * (1 - t) * cos(a),
      -3.1 + 2.1 * (1 - t),
      0x103658,
    ]);
    oval(0, -0.026, 0.962, 0.259, 0.055, 0.043, 0x131933);
  });
}

// The tail wave travels down the spine. Wing beats propagate outwards
// on the rays, while the long, thin tail trails behind the turn.
function riverPods(root, clock) {
  const { sin, cos, atan2, hypot } = Math,
    b = Swimming.pearl;
  const bodies = [dolphinSkin(), mantaSkin()];
  const pods = [];
  function animal(kind, scale, phase, route) {
    const mat = new THREE.MeshPhongMaterial({
      vertexColors: true,
      side: THREE.DoubleSide,
      shininess: 47,
      specular: 0x48759a,
      emissive: 0x021129,
    });
    mat.customProgramCacheKey = () => 'pod' + kind;
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.clock = clock;
      shader.uniforms.offset = { value: phase };
      const flex =
        kind === 0
          ? `
        float wave=clock*5.7+offset+position.z*2.47;
        float tail=smoothstep(.09,1.95,-position.z);
        transformed.y+=.347*tail*sin(wave);
        transformed.z+=.033*tail*cos(wave*2.);
        transformed.x+=.051*tail*cos(.47*wave);
        transformed.y-=.026*sin(clock*5.7+offset)*max(position.z,0.);
        transformed.y+=.063*position.x*sin(wave+.5);
      `
          : `
        float stroke=clock*2.03+offset;
        float fin=abs(position.x);
        float angle=.52*sin(stroke-.73*fin+position.z*.43);
        float wing=smoothstep(.24,2.92,fin);
        transformed.y+=wing*fin*sin(angle);
        transformed.x*=mix(1.,cos(angle),wing);
        transformed.x+=.337*smoothstep(1.,3.,-position.z)*sin(stroke+.91*position.z);
      `;
      shader.vertexShader =
        'uniform float clock,offset;\n' +
        shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + flex);
      shader.fragmentShader =
        'uniform float clock;\n' +
        shader.fragmentShader.replace(
          '#include <color_fragment>',
          `
        #include <color_fragment>
        vec3 rp=vViewPosition;
        float d=sin(rp.x*6.+rp.z*4.+sin(5.*rp.y+clock*.65))+cos(5.*rp.y+sin(5.*rp.x-clock*.62));
        diffuseColor.rgb*=.96+.15*pow(max(0.,1.-abs(d)),6.);
      `,
        );
    };
    const mesh = new THREE.Mesh(bodies[kind], mat);
    mesh.name = kind ? 'Spotted manta ray' : scale < 0.8 ? 'Dolphin calf' : 'Bottlenose dolphin';
    mesh.scale.setScalar(scale);
    root.add(mesh);
    pods.push({ mesh, kind, phase, route });
  }
  // Keep the loops entirely in the gaps between adjacent cave mouths.
  // A calf follows the same pod a little later on the inside of each turn.
  for (const side of [-1, 1]) {
    for (const [mid, reach, depth, heave, speed, kind] of [
      [19, 12.9, 4.2, 1.48, 0.278, 0],
      [81, 10, 6.6, 2.7, 0.266, 0],
      [81, 10, 21.2, 2.7, 0.18, 1],
      [147, 10, 30, 3.8, 0.253, 0],
      [147, 10, 46, 3.4, 0.158, 1],
      [204, 4, 64, 3.6, 0.185, 1],
    ]) {
      const start = side * (mid * 0.51 + depth);
      for (let j = 0; j < (kind ? 2 : 3); j++) {
        const phase = start + j * 1.95;
        const shift = j === 1 ? -0.39 : j === 2 ? 0.53 : 0;
        const rx = (j === 0 ? 10.1 : j === 1 ? 7.4 : 11.6) * (mid === 204 ? 0.89 : 1);
        const rz = reach * (j === 1 ? 0.82 : 1);
        animal(kind, kind ? (j ? 0.73 : 1.08) : [1.07, 0.69, 0.93][j], phase, (t, p) => {
          const a = start + t * speed + shift;
          const z = side * (mid + rz * cos(a));
          const x = Swimming.bend(z) + rx * sin(a);
          const y =
            -depth + heave * sin(2 * a + 0.79) + 0.34 * sin(t * 1.6 + phase) + [0, 0.52, -0.95][j];
          p.set(x, y, z);
        });
      }
    }
  }
  const aim = new THREE.Vector3(),
    push = new THREE.Vector3(),
    eye = new THREE.Vector3();
  return (s, lens) => {
    eye.set(lens.x - b.x, lens.y - b.y, lens.z - b.z);
    for (const { mesh, kind, phase, route } of pods) {
      const p = mesh.position;
      route(s.time, p);
      const d = p.distanceTo(eye);
      mesh.visible = d < 57;
      if (!mesh.visible) continue;
      route(s.time + 0.076, aim);
      aim.sub(p);
      mesh.rotation.set(
        -atan2(aim.y, hypot(aim.z, aim.x)),
        atan2(aim.x, aim.z),
        0.097 * sin(s.time * 1.6 + phase) + 0.12,
        'YXZ',
      );
      if (d < 5) {
        // Keep an entire body length clear of a first-person lens.
        push.subVectors(p, eye).normalize();
        const weight = 1 - THREE.MathUtils.smoothstep(d, 0.13, 4.95);
        p.addScaledVector(push, (kind ? 3.45 : 2.28) * weight);
        p.y = THREE.MathUtils.clamp(p.y, 1.23 - Swimming.floorDepth(p.z), -1.02);
      }
    }
  };
}

// Pulse a fluted bell and let the same contraction travel down the thin
// tentacles. Soft transparent edges reveal the brighter radial canals.
function seaNettles(root, clock) {
  const { sin, cos, PI } = Math;
  const geo = pelagicSkin((rings) => {
    rings(80, 25, (a, v) => {
      const t = v * 1.97;
      const rim = 0.036 * v * v * cos(a * 10);
      const r = sin(t) * (0.74 + rim);
      return [r * sin(a), 0.61 * cos(t) + rim, r * cos(a), cos(a * 10) > 0.96 ? 0x86deff : 0x3b569d];
    });
    for (let k = 0; k < 16; k++) {
      const angle = (k * PI) / 8;
      const radius = k % 2 ? 0.24 : 0.6;
      const length = k % 2 ? 1.57 : 2.27 + 0.56 * sin(k * 4.37);
      rings(6, 21, (a, t) => {
        const r = radius * (1 - 0.21 * t) + 0.065 * sin(t * 12 + angle);
        const w = (1 - 0.81 * t) * (k % 2 ? 0.078 + 0.045 * cos(t * 32) : 0.012);
        return [
          r * sin(angle) + w * sin(a),
          -0.05 - t * length,
          r * cos(angle) + w * cos(a),
          k % 2 ? 0xf47dcc : 0xcefaff,
        ];
      });
    }
    rings(16, 10, (a, t) => {
      const w = sin(PI * t) * 0.28;
      return [w * cos(a), 0.21 * cos(PI * t), w * sin(a), 0xffce87];
    });
  });
  const blooms = [];
  for (const side of [-1, 1]) {
    for (const [d, depth, n] of [
      [82, 12, 3],
      [146, 36, 5],
      [205, 38, 6],
      [205, 68, 9],
    ]) {
      for (let j = 0; j < n; j++) {
        const phase = j * 2.399 + side * d;
        const mat = new THREE.MeshBasicMaterial({
          vertexColors: true,
          side: THREE.DoubleSide,
          depthWrite: false,
          transparent: true,
          blending: THREE.AdditiveBlending,
        });
        mat.forceSinglePass = true;
        mat.onBeforeCompile = (shader) => {
          shader.uniforms.clock = clock;
          shader.uniforms.phase = { value: phase };
          shader.vertexShader =
            'uniform float clock,phase;varying float glow;\n' +
            shader.vertexShader.replace(
              '#include <begin_vertex>',
              `
            #include <begin_vertex>
            float beat=clock*2.56+phase;
            float skirt=smoothstep(.06,1.01,-position.y);
            float wave=beat+position.y*3.4;
            transformed.xz*=1.+.108*sin(wave);
            transformed.y*=1.-.153*cos(beat);
            transformed.xz+=skirt*vec2(.24*sin(wave*.66+position.z),.11*cos(wave+position.x));
            vec3 eye=normalize(-(modelViewMatrix*vec4(position,1.)).xyz);
            float rim=pow(max(0.,1.-abs(dot(normalize(normalMatrix*normal),eye))),2.);
            glow=.18+.65*rim+.06*cos(wave)+skirt*.39;
          `,
            );
          shader.fragmentShader =
            'varying float glow;\n' +
            shader.fragmentShader.replace(
              '#include <opaque_fragment>',
              `
            diffuseColor.a*=glow*(1.-smoothstep(15.,48.,gl_FragCoord.z/gl_FragCoord.w));
            #include <opaque_fragment>
          `,
            );
        };
        const m = new THREE.Mesh(geo, mat);
        m.name = 'Lantern jelly';
        m.scale.setScalar(0.54 + 0.63 * (0.5 + 0.5 * cos(j * 7.8 + side)));
        root.add(m);
        blooms.push({ m, side, d, depth, j, phase });
      }
    }
  }
  const viewer = new THREE.Vector3(),
    delta = new THREE.Vector3();
  return (s, eye) => {
    const b = Swimming.pearl;
    viewer.set(eye.x - b.x, eye.y - b.y, eye.z - b.z);
    for (const { m, side, d, depth, j, phase } of blooms) {
      const a = s.time * 0.148 + phase;
      const z = side * (d + sin(a) * (d > 200 ? 4 : 7)),
        x = Swimming.bend(z) + (7 + 2 * cos(j * 4.5)) * cos(a);
      const y = -depth + 1.72 * sin(a * 3) + 0.28 * sin(s.time * 2.56 + phase) + 0.64 * (j % 4);
      m.position.set(x, y, z);
      m.rotation.z = 0.16 * sin(a * 3);
      delta.subVectors(m.position, viewer);
      const dist = delta.length();
      m.visible = dist < 49;
      if (dist < 4)
        m.position.addScaledVector(
          delta.normalize(),
          2.24 * (1 - THREE.MathUtils.smoothstep(dist, 0, 4)),
        );
    }
  };
}
