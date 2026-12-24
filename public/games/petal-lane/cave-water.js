function cavernWater(art, light, rock, park = false) {
  const { tau, root, mesh, surface, position: p } = art;
  const rng = Art.random(91345);
  // Advect several scales of noise at different speeds. The sheets accelerate
  // along parabolic profiles, while the broad lagoon carries expanding rings.
  const noise = Art.texture(256, 256, (c, w, h) => {
    const image = c.createImageData(w, h);
    for (let i = 0; i < image.data.length; i += 4)
      image.data.set([rng() * 255, rng() * 255, rng() * 255, 255], i);
    c.putImageData(image, 0, 0);
  });
  noise.wrapS = noise.wrapT = THREE.RepeatWrapping;
  noise.colorSpace = THREE.NoColorSpace;
  noise.anisotropy = 1;
  const uniforms = { time: light.time, noiseMap: { value: noise } };
  const shader = `
    varying vec2 vUv;
    varying vec3 xyz;
    varying float depth;
    uniform sampler2D noiseMap;
    uniform float time;
    float n(vec2 p){return texture2D(noiseMap,p/256.).x;}
    vec3 mist(vec3 color){return mix(color,vec3(.015,.03,.10),smoothstep(24.,145.,depth)*.78);}
  `;
  const vertexShader = `
    varying vec2 vUv;
    varying vec3 xyz;
    varying float depth;
    void main(){
      vUv=uv;
      xyz=(modelMatrix*vec4(position,1.)).xyz;
      vec4 cam=modelViewMatrix*vec4(position,1.);
      depth=-cam.z;
      gl_Position=projectionMatrix*cam;
    }`;
  const lagoon = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader:
      shader +
      `
      void main(){
        vec2 q=xyz.xz;
        vec2 v=vUv*2.-1.;
        float edge=length(v);
        vec3 eye=normalize(cameraPosition-xyz);
        float a=n(q*vec2(1.,3.)+time*.51),b=n(q*vec2(1.7,5.)-time*.65);
        float wave=a+b-1.;
        float r=length(v-vec2(0.,-.19));
        float rings=sin(r*91.+wave*1.7-time*4.3);
        float foam=1.-smoothstep(.0,.045,1.-edge-.024*wave);
        vec3 color=mix(vec3(.009,.089,.32),vec3(.002,.52,.65),smoothstep(.1,.93,edge+.21*wave));
        float line=abs(sin(q.x*1.6+2.*b+time*.77)+cos(q.y*2.4+time*.43+a*3.)+sin(dot(q,vec2(.6,1.1))-time*.62));
        color+=vec3(.014,.23,.24)*pow(max(0.,1.-line*.67),4.)*(.3+edge*.65);
        // Broken reflection of the falling curtains, projected from the eye.
        float reach=(v.y+.22)/max(.001,eye.z);
        float x=v.x-reach*eye.x+.15*wave+.032*rings;
        float shine=(1.-smoothstep(.09,.47,abs(x)))*step(0.,reach)*smoothstep(0.,.28,eye.z);
        color+=shine*vec3(.13,.58,.61)*(.81+wave*.57);
        color+=vec3(.06,.09,.24)*pow(1.-abs(eye.y),3.);
        float flecks=smoothstep(.58,.91,wave+max(0.,rings)*.13);
        color+=vec3(.58,.95,1.)*(flecks+.67*foam+smoothstep(.90,1.,rings)*.11);
        gl_FragColor=vec4(mist(color),1.);
        #include <colorspace_fragment>
      }`,
  });
  for (const { x, d, r } of park ? [] : Cavern.pools) {
    const g = new THREE.CircleGeometry(r, 128);
    g.rotateX(-Math.PI * 0.5);
    // Match the local +Z direction used in the reflection projection.
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
    const lake = mesh(g, lagoon);
    lake.position.copy(p(x, 0.136, d));
    for (let i = 0; i < r * 6; i++) {
      const a = (tau * i) / (r * 6),
        rad = 0.31 + 0.86 * rng();
      rock(
        x + Math.cos(a) * r,
        0.065,
        d + Math.sin(a) * r,
        rad,
        0.24 + 0.72 * rng(),
        rad * 0.8,
        i % 3 ? 0x426593 : 0x7171a0,
        a,
      );
    }
  }
  const falls = surface(),
    spray = [],
    speeds = [];
  function curtain(x, d, w, h, reach) {
    const top = h + 0.14;
    const n = Math.ceil(w * 12),
      steps = 32;
    const tint = new THREE.Color();
    for (let j = 0; j <= steps; j++) {
      const t = j / steps;
      for (let i = 0; i <= n; i++) {
        const u = i / n,
          f = u - 0.5;
        const channels =
          Math.cos(17 * u + x) * 0.19 + Math.sin(54 * u) * 0.16 + Math.sin(119 * u + x) * 0.094;
        const dx = x + w * f * (1 + 0.099 * t * t) + channels * t * 0.44;
        const y = top - (h + 0.25) * t * t + 0.1 * Math.sin(25 * u + t);
        const z = d - reach * t + channels * (0.39 + 0.55 * t) + f * f * 2;
        tint.setRGB(0.51 + 0.27 * Math.cos(29 * u), 0.85 + 0.19 * Math.sin(15 * u), 1);
        falls.point(p(dx, y, z), tint, u, t);
        falls.join(j, i, n + 1);
      }
    }
    const foot = d - reach;
    light.spill(x, foot, w + 7, 0x2adfff, 0.79);
    light.halo(p(x, top, d - 0.42), w, 0x69ecff, 0.46, 0.54);
    for (let i = 0; i < w * 2.5; i++) {
      const u = rng() - 0.5;
      light.halo(
        p(x + u * w * 1.1, 0.38 + rng(), foot + 2 * u * u - rng() * 0.75),
        1.7 + rng() * 2.3,
        0x84edff,
        0.41,
        0.52 + rng() * 0.46,
      );
    }
    for (let i = 0; i < w * 58; i++) {
      const f = rng() - 0.5;
      const v = p(x + w * f * 1.11, 0.14, foot + f * f * 2 - 0.15 - rng() * 0.82);
      spray.push(v.x, v.y, v.z);
      speeds.push((rng() - 0.5) * 3.4, 2 + rng() * 6.36, rng() * 4.7 - 0.8, rng());
    }
  }
  // Basalt overhangs give each curtain a clear source and an uninterrupted
  // drop into the water. Keep the entire island inside the solid shore.
  function ledge(x, d, w, h, reach) {
    const levels = Math.ceil(h / 2.7);
    for (let j = 0; j < levels; j++) {
      const f = j / levels;
      for (let k = -2; k <= 2; k++) {
        const y = h * f;
        const dx = x + k * w * 0.25;
        rock(
          dx,
          y,
          d + 2.93,
          w * (0.27 + rng() * 0.1),
          3.94,
          2.82 + 1.32 * rng(),
          j % 2 ? 0x364574 : 0x295179,
        );
        if (Math.abs(k) === 2) {
          rock(dx, y + 1.38, d + 1.84, w * 0.23, 0.51, 2.57, j % 2 ? 0x218783 : 0x286a78);
        }
      }
    }
    rock(x, h - 0.82, d + 2.25, w * 0.81, 1.38, 2.77, 0x387b88);
    rock(x, h + 0.03, d + 2.27, w * 0.77, 0.48, 2.6, 0x5dd1bf);
    curtain(x, d, w, h, reach);
  }
  if (park) {
    ledge(0, 327.7, 14, 16.4, 4.19);
    Town.barrier(0, Cavern.zAt(330), 22, 7, 1.5, 18);
  } else {
    ledge(-0.8, 135, 12.9, 24.4, 6.69);
    ledge(-10.61, 130, 5.37, 13.9, 4.28);
    ledge(10.44, 131, 6.9, 17.6, 4.75);
    ledge(-43, 113, 5.7, 9.1, 3.6);
    ledge(43, 136.3, 6.8, 11.62, 4.1);
  }
  falls.finish(
    new THREE.ShaderMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      forceSinglePass: true,
      uniforms,
      vertexShader:
        'varying vec3 paint; uniform float time;\n' +
        vertexShader
          .replace('xyz=(modelMatrix', 'paint=color; xyz=(modelMatrix')
          .replace('vec4 cam=', `xyz.z+=.14*uv.y*sin(position.x*4.+uv.y*17.-time*7.);vec4 cam=`),
      fragmentShader:
        shader +
        `
      varying vec3 paint;
      void main(){
        float u=vUv.x,t=vUv.y;
        float s=t-time*.38;
        float broad=n(vec2(u*39.,s*4.1));
        float small=n(vec2(u*173.+broad*.69,s*12.7));
        float detail=n(vec2(u*350.,(t-time*.48)*27.));
        float flow=broad*.47+small*.31+detail*.22;
        float froth=smoothstep(.72,1.09,t+.22*(flow-.3))+(1.-smoothstep(.0,.26,t))*.37;
        float lit=clamp(smoothstep(.26,.91,flow)+froth,0.,1.);
        vec3 color=mix(vec3(.015,.35,.74),vec3(.78,1.,1.19),lit)*paint;
        color+=vec3(.34,.47,.48)*smoothstep(.65,.82,small);
        float alpha=smoothstep(0.,.13,min(u,1.-u)+.12*(flow-.56))*(.62+.31*lit);
        gl_FragColor=vec4(mist(color),alpha);
        #include <colorspace_fragment>
      }`,
    }),
  ).renderOrder = 2;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(spray, 3));
  g.setAttribute('velocity', new THREE.Float32BufferAttribute(speeds, 4));
  const sprayMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms,
    vertexShader: `
      attribute vec4 velocity;uniform float time;varying float opacity;
      void main(){
        float life=velocity.y/8.3;
        float t=fract(velocity.w+time/life);
        vec3 point=position+velocity.xyz*(t*life);
        point.y-=8.3*t*t*life*life;
        vec4 cam=modelViewMatrix*vec4(point,1.);
        opacity=1.-t;
        gl_PointSize=clamp((58.+velocity.w*164.)/max(.1,-cam.z),1.,42.);
        gl_Position=projectionMatrix*cam;
      }`,
    fragmentShader: `
      varying float opacity;
      void main(){
        float r=length(gl_PointCoord-.5);
        gl_FragColor=vec4(.79,1.,1.,opacity*(1.-smoothstep(.08,.50,r)));
      }`,
  });
  const sprayMesh = new THREE.Points(g, sprayMat);
  sprayMesh.renderOrder = 3;
  root.add(sprayMesh);
}
