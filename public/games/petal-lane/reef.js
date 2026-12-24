// Everything here is relative to the pool centre and waterline. The same
// instanced reef stretches to the local bed, while the fish keep their own size.
function buildReef(root, clock) {
  const art = caveArt(root);
  const { put, define, stem, surface, tau } = art,
    rand = Art.random(7733);
  const p = (x, y, z) => new THREE.Vector3(x, y, z);
  const sand = surface();
  const n = 103;
  const floor = (x, z) =>
    -10 +
    0.19 * Math.sin(x * 0.61 + z * 0.98) +
    0.13 * Math.sin(z * 1.7 - x * 0.89) +
    0.07 * Math.sin(3 * z + 0.22 * x);
  for (let j = 0; j <= n; j++)
    for (let i = 0; i <= n; i++) {
      const x = 51 * (i / n - 0.5),
        z = 51 * (j / n - 0.5);
      const dune = floor(x, z);
      const tint = new THREE.Color(0xf2d7a1).lerp(
        new THREE.Color(0x6fcaba),
        0.42 + Math.sin(x * 0.56 + z * 0.27) * 0.23,
      );
      tint.multiplyScalar(1 + (dune + 10) * 0.38);
      sand.point(p(x, dune, z), tint, x * 0.15, z * 0.15);
      sand.join(j, i, n + 1);
    }
  const sandMat = new THREE.MeshBasicMaterial({
    map: art.texture,
    vertexColors: true,
    side: THREE.DoubleSide,
  });
  const coral = new THREE.MeshPhongMaterial({ shininess: 12, emissive: 0x031821 });
  const rock = new THREE.MeshPhongMaterial({ shininess: 2, map: art.texture, emissive: 0x061a26 });
  const leafMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  for (const mat of [sandMat, rock, leafMat, coral]) {
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.time = clock;
      shader.vertexShader =
        'uniform float time;varying vec3 spot;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `
        vec4 local=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          local=instanceMatrix*local;
        #endif
        spot=local.xyz;
        #ifdef SWAY
          transformed.x+=.24*position.y*sin(position.y*2.+spot.z*5.+time*1.52);
        #endif
        #include <project_vertex>
      `,
        );
      shader.fragmentShader =
        'uniform float time;varying vec3 spot;\n' +
        shader.fragmentShader.replace(
          '#include <color_fragment>',
          `
        #include <color_fragment>
        vec2 q=spot.xz+spot.y*vec2(.24,.61);
        float t=time*.85;
        float x=q.x*1.75+.56*sin(q.y*2.+t);
        float z=q.y*2.36+.63*cos(q.x*2.-t);
        float a=sin(x+t*.53)+cos(z-t*.46)+.64*sin(1.36*x-z+t);
        float b=cos(2.*x-t)+sin(z*2.3+t)+.67*cos(2.6*x+z*.5+t);
        float glint=pow(1.-min(1.,abs(a+.17*b)*.58),7.)+.29*pow(1.-min(1.,abs(b)*.59),8.);
        diffuseColor.rgb*=vec3(.4,.69,.86)*(.76+.24*cos(spot.x*.8+spot.z*.51+t))+vec3(.41,1.05,.99)*glint;
      `,
        );
    };
  }
  leafMat.defines = { SWAY: 1 };
  sand.finish(sandMat);
  const basalt = new THREE.IcosahedronGeometry(1, 1);
  define('basalt', basalt, rock);
  define('fan', new THREE.CylinderGeometry(0.56, 1, 1, 6), coral);
  define('bud', new THREE.SphereGeometry(1, 8, 6), coral);
  const leaf = surface();
  for (let i = 0; i <= 7; i++)
    for (let k = -1; k <= 1; k++) {
      const u = i / 7;
      leaf.point(
        p(0.13 * k * Math.sin(u * 3.14) + 0.093 * Math.sin(u * 6), u, 0.13 * u * u + 0.07 * Math.abs(k)),
        new THREE.Color(k ? 0x97daac : 0xd6ffb7).multiplyScalar(0.23 + 0.89 * u),
      );
      leaf.join(i, k + 1, 3);
    }
  const model = leaf.finish(leafMat);
  root.remove(model);
  define('grass', model.geometry, leafMat);
  const rocks = [0x547697, 0x635395, 0x273963, 0x557489];
  // Round reef walls cut across the corners of the two slide pools. Keep
  // both outlines outside the playable region (16 units before scaling).
  function wall() {
    const group = new THREE.Group();
    root.add(group);
    const kit = caveArt(group);
    kit.define('wall', basalt, rock);
    return { group, kit };
  }
  const round = wall(),
    square = wall();
  for (let i = 0; i < 78; i++) {
    const a = (i * tau) / 78;
    const r = 22 + rand() * 1.6;
    const u = Math.sin(a),
      v = Math.cos(a);
    const side = (r - 1.6) / Math.max(Math.abs(u), Math.abs(v));
    for (let j = 0; j < 4; j++) {
      const t = 2.6 + rand() * 1.1;
      const y = j * 3.3 - 9.8,
        color = rocks[(i + j) % 4],
        tilt = rand() * 0.46;
      round.kit.put('wall', p(r * u, y, r * v), t, 3.69, t, color, tilt, a);
      square.kit.put('wall', p(side * u, y, side * v), t, 3.69, t, color, tilt, a);
    }
  }
  round.kit.flush();
  square.kit.flush();
  function branch(pt, angle, yaw, len, width, c, level) {
    const tip = pt
      .clone()
      .add(
        p(
          Math.cos(yaw) * Math.sin(angle),
          Math.cos(angle),
          Math.sin(yaw) * Math.sin(angle),
        ).multiplyScalar(len),
      );
    stem('fan', pt, tip, width, c);
    if (level) {
      for (const side of [-1, 1])
        branch(
          tip,
          angle * 0.62 + side * (0.44 + rand() * 0.59),
          yaw + 0.29 * rand(),
          len * 0.74,
          width * 0.72,
          c,
          level - 1,
        );
    } else put('bud', tip, width, width * 1.89, width, 0xffc4aa);
  }
  const corals = [0xff699b, 0xff945e, 0x9b8afc, 0xffc15d];
  for (let i = 0; i < 206; i++) {
    const a = tau * rand(),
      r = Math.sqrt(rand()) * 19;
    const x = r * Math.sin(a),
      z = r * Math.cos(a),
      y = floor(x, z);
    const size = 0.25 + rand() * 0.68;
    put('basalt', p(x, y, z), size, size * 0.61, size * 0.8, rocks[i % 4], 0.22 * rand(), a);
    if (i % 4 === 0)
      branch(p(x, y + 0.21, z), 0, a, 0.53 + 0.46 * rand(), 0.113, corals[Math.floor(rand() * 4)], 3);
    if (i % 7 === 0) {
      for (let j = 0; j < 8; j++) {
        const u = x + Math.cos(j * 2.41) * 0.41,
          v = z + Math.sin(j * 2.41) * 0.41,
          h = 0.3 + rand() * 0.65;
        put('fan', p(u, y + h / 2, v), 0.174, h, 0.174, corals[i % 4]);
        put('bud', p(u, y + h, v), 0.114, 0.063, 0.114, 0xffedae);
        put('bud', p(u, y + h + 0.047, v), 0.072, 0.029, 0.072, 0x72104e);
      }
    }
    for (let j = 0; j < 9; j++) {
      const len = 0.48 + rand() * 1.62;
      put(
        'grass',
        p(x + Math.sin(j * 1.84) * 0.55, y - 0.12, z + Math.cos(1.84 * j) * 0.55),
        len * 0.93,
        len,
        len,
        j % 2 ? 0x16edbd : 0x5ddbc6,
        (rand() - 0.5) * 1.17,
        j * 2.34,
      );
    }
  }
  art.flush();
  const pillar = art.mesh(new THREE.CylinderGeometry(1, 1.06, 10.6, 60, 4), rock);
  pillar.position.y = -5.21;
  const bits = [],
    seeds = [];
  for (let i = 0; i < 1280; i++) {
    bits.push((rand() - 0.5) * 37, -rand() * 10, (rand() - 0.5) * 37);
    seeds.push(rand(), rand(), rand());
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(bits, 3));
  g.setAttribute('seed', new THREE.Float32BufferAttribute(seeds, 3));
  const bubbles = new THREE.Points(
    g,
    new THREE.ShaderMaterial({
      uniforms: { time: clock },
      transparent: true,
      depthWrite: false,
      vertexShader: `
      uniform float time;attribute vec3 seed;varying vec2 v;
      void main(){
        vec3 pos=position;
        pos.y=mod(pos.y+time*(.14+.56*seed.x),10.)-10.;
        pos.x+=sin(time*.83+seed.y*26.)*.37;
        vec4 eye=modelViewMatrix*vec4(pos,1.);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp((14.+seed.z*57.)/max(.5,-eye.z),1.,21.);
        v=vec2(seed.z,(1.-smoothstep(7.,24.,-eye.z))*smoothstep(.19,2.,-eye.z));
      }`,
      fragmentShader: `
      varying vec2 v;
      void main(){
        vec2 c=gl_PointCoord-.5;
        float r=length(c);
        float edge=1.-smoothstep(.0,.092,abs(r-.39));
        float shine=1.-smoothstep(.04,.166,length(c+vec2(.14,.24)));
        float alpha=mix(.4*(1.-smoothstep(.04,.47,r)),edge*.51+shine,step(.64,v.x));
        gl_FragColor=vec4(.76,.98,1.,alpha*v.y);
      }`,
    }),
  );
  root.add(bubbles);
  return (b) => {
    root.scale.set(b.w / 16, b.deep / 10, b.h / 16);
    round.group.visible = !b.rect;
    square.group.visible = !!b.rect;
    pillar.visible = b.inner > 2.5;
    if (pillar.visible) pillar.scale.x = pillar.scale.z = ((b.inner - 2.49) * 16) / b.w;
  };
}
