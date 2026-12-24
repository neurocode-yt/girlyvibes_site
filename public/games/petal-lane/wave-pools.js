// Ceramic deck with small, glazed mosaic insets at the corners of the large tiles.
function poolDeck(light) {
  const map = Art.texture(512, 512, (c, w) => {
    const rand = Art.random(112);
    c.fillStyle = '#5977a5';
    c.fillRect(0, 0, w, w);
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 8; i++) {
        const b = 228 + rand() * 25;
        c.fillStyle = 'rgb(' + b + ',' + b + ',255)';
        c.fillRect(i * 64 + 1, j * 64 + 1, 62, 62);
        c.fillStyle = 'rgba(255,255,255,.63)';
        c.fillRect(i * 64 + 1, j * 64 + 1, 62, 2);
      }
    for (let i = 0; i <= 8; i += 4)
      for (let j = 0; j <= 8; j += 4) {
        c.save();
        c.translate(i * 64, j * 64);
        c.rotate(Math.PI / 4);
        for (const [r, color] of [
          [19, '#596491'],
          [17, '#fff2df'],
          [13, '#1faeca'],
          [8, '#acfff9'],
        ]) {
          c.fillStyle = color;
          c.fillRect(-r, -r, 2 * r, 2 * r);
        }
        c.restore();
      }
    c.fillStyle = 'rgba(79,74,114,.12)';
    for (let i = 0; i < 32000; i++) c.fillRect(rand() * w, rand() * w, 1, 1);
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 4;
  const deck = new THREE.MeshBasicMaterial({ map, vertexColors: true, side: THREE.DoubleSide });
  light.illuminate(deck);
  return deck;
}
// Flow coordinates run along the channel, independently of its grade or bank.
// Pool normals come from the same continuous wave field on adjoining tiles.
function waveWater(light, flume = false) {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    transparent: flume,
    depthWrite: !flume,
    uniforms: {
      clock: light.time,
      flow: { value: flume ? 1 : 0 },
      hulls: { value: Array.from({ length: 5 }, () => new THREE.Vector4(0, 0, 0, 0)) },
    },
    vertexShader: `
      varying vec3 world;
      varying vec2 flowUV;
      void main(){
        world=(modelMatrix*vec4(position,1.)).xyz;
        flowUV=uv;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader: `
      varying vec3 world; varying vec2 flowUV;
      uniform float clock, flow;
      uniform vec4 hulls[5];
      void main(){
        vec2 q=mix(world.xz,vec2(flowUV.x*1.6,flowUV.y*.35),flow);
        float t=clock;
        q.y-=flow*3.5*t;
        vec3 ray=normalize(cameraPosition-world);
        float a=q.x*2.4+sin(q.y*1.65+t)+sin(q.x*3.7-t)*.53;
        float b=q.y*3.1+sin(q.x*2.9+t*.64)+cos(q.y*2.7+t);
        float swell=sin(a+b+t)*.4+sin(a*2.9-b*1.2-t*1.85)*.29+sin(b*4.8+a+t*2.)*.16;
        float u=cos(a*1.6+b*.7+t)+sin(b*3.6-a*.7-t*2.);
        vec3 norm=normalize(vec3(.27*swell,1.,.11*u));
        float fres=pow(1.-clamp(dot(ray,norm),.0,1.),3.);
        float threads=pow(clamp(1.-abs(sin(a)+cos(b)+.63*swell)*.49,0.,1.),7.);
        float glint=pow(max(0.,dot(norm,normalize(ray+normalize(vec3(.21,.7,-.58))))),89.);
        vec3 col=mix(vec3(.003,.18,.48),vec3(.013,.88,.84),.5+.28*swell+.16*sin(q.x*.62+q.y*.7+t*.33));
        col+=vec3(.38,.92,1.)*(.45*threads+glint*.85);
        col=mix(col,vec3(.38,.65,1.),fres*.69);
        float foam=flow*smoothstep(.72,1.02,abs(flowUV.x)+.09*u);
        col+=foam*.85;
        if(flow<.5){
          // Refracted grout lines beneath the pool and disturbed water around
          // each hull. Do the ring calculations only near the craft.
          vec2 uv=fract((q+vec2(swell,u)*.043)*2.);
          float seam=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
          col*=1.-.22*(1.-smoothstep(.01,.06,seam))*(1.-fres)*(1.-smoothstep(4.,16.,distance(cameraPosition,world)));
          for(int i=0;i<5;++i){
            vec4 hull=hulls[i];
            float r=distance(world.xz,hull.xy)-hull.z;
            if(r<1.6){
              float d=r+.064*swell;
              col*=.24+.76*smoothstep(-.33,.51,d);
              float ripple=pow(max(0.,cos(d*15.-t*5.)),7.)*(1.-smoothstep(.0,1.42,r));
              float bow=1.-smoothstep(.03,.19,abs(d));
              col+=vec3(.66,.97,1.)*(bow*.47+ripple*.24)*(.5+.28*u+hull.w*.46);
            }
          }
        }
        col=mix(col,vec3(.009,.022,.102),smoothstep(25.,117.,distance(cameraPosition,world)));
        gl_FragColor=vec4(col,mix(1.,.63+.16*threads+.26*foam,flow));
        #include <colorspace_fragment>
      }`,
  });
}
function fillPools(art, light) {
  const { mesh, put, tau, define, stem } = art,
    { at: p } = WavePark;
  const water = waveWater(light);
  const hulls = water.uniforms.hulls.value;
  function wake(s) {
    const r = s.ride;
    for (let i = 0; i < 4; i++) {
      const b = WavePark.traffic(i, s.time);
      hulls[i].set(b.x, Cavern.zAt(b.d), 1.45, 0.57);
    }
    if (r) hulls[4].set(s.x, s.z, r.spec.id === 'boats' ? 1.45 : 0.92, Math.min(s.speed * 0.11, 1.7));
    else hulls[4].set(0, 0, 0, 0);
  }
  const mint = 0xa9fff0,
    cream = 0xfff7e9,
    navy = 0x14568a;
  function fill(g, x, d) {
    const m = mesh(g, water);
    m.rotation.x = -Math.PI / 2;
    m.position.copy(p(x, 0.146, d));
  }
  define('rim', new THREE.BoxGeometry(), new THREE.MeshBasicMaterial());
  const tile = (i) => (i % 8 === 0 ? 0xff6986 : i % 2 ? mint : cream);
  function circle(d, r) {
    const n = Math.ceil((r * tau) / 0.86);
    for (let i = 0; i < n; i++) {
      const a = (i * tau) / n;
      put(
        'rim',
        p(Math.sin(a) * r, 0.127, d - Math.cos(a) * r),
        (r * tau) / n + 0.02,
        0.26,
        0.56,
        tile(i),
        0,
        a,
      );
      if (i % 6 === 0) light.spill(Math.sin(a) * r, d - Math.cos(a) * r, 5.6, 0x0cdbc8, 0.37);
    }
    light.spill(0, d, r * 1.56, 0x12ccff, 0.54);
  }
  fill(new THREE.RingGeometry(14.87, 23.2, 160), 0, 252);
  circle(252, 23);
  circle(252, 15);
  fill(new THREE.CircleGeometry(20.13, 128), 0, 304);
  circle(304, 20);
  Town.barrier(0, Cavern.zAt(252), 0, 0, 23.27, 5, 0, null);
  Town.barrier(0, Cavern.zAt(304), 0, 0, 20.27, 5, 0, null);
  for (const [x, d, w, h] of WavePark.pools) {
    fill(new THREE.PlaneGeometry(w * 2, h * 2), x, d);
    Town.barrier(x, Cavern.zAt(d), w * 2, h * 2, 0.29, 6, 0, null);
    light.spill(x, d, w * 2.1, 0x12e1ff, 0.82);
    for (const side of [-1, 1]) {
      for (let i = -w; i < w; i++)
        put('rim', p(x + i + 0.5, 0.123, d + side * h), 0.99, 0.26, 0.57, tile(i));
      for (let i = -h; i < h; i++)
        put('rim', p(x + side * w, 0.123, d + i + 0.5), 0.57, 0.26, 0.99, tile(i));
      // Polished grab rails and paired rungs at the shallow end.
      const cx = x + side * (w - 3);
      for (const off of [-0.5, 0.5]) {
        let prev = p(cx + off, 0.23, d - h - 0.18);
        for (let i = 0; i <= 12; i++) {
          const a = (Math.PI * i) / 12;
          const pt = p(cx + off, 0.55 + 0.49 * Math.sin(a), d - h + 0.31 - 0.49 * Math.cos(a));
          stem('pole', prev, pt, 0.054, cream);
          prev = pt;
        }
        stem('pole', prev, p(cx + off, 0, d - h + 0.8), 0.054, cream);
      }
      for (let i = 0; i < 2; i++)
        put('block', p(cx, 0.24 + 0.23 * i, d - h + 0.8), 1, 0.072, 0.21, navy);
    }
  }
  // The buoys divide the two run-outs before the common rim.
  for (let i = 0; i < 39; i++)
    put('bead', p(40, 0.16, 223.5 + 0.65 * i), 0.19, 0.18, 0.31, i % 2 ? 0xff5757 : cream);
  return wake;
}
