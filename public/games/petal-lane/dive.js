// Render the submerged world into a reduced-size refraction texture when
// looking down from the surface. Underwater the same world renders directly.
function createDive(renderer, scene, exterior, view) {
  const water = new THREE.Group(),
    bed = new THREE.Group();
  water.add(bed);
  scene.add(water);
  const clock = { value: 0 };
  const fish = reefFish(water, clock),
    resizeBed = buildReef(bed, clock);
  const refraction = new THREE.WebGLRenderTarget(2, 2);
  const reach = new THREE.Group();
  water.add(reach);
  let residents;
  const reflected = new THREE.WebGLRenderTarget(2, 2);
  const mirror = new THREE.PerspectiveCamera();
  // Exclude the underside of the terrain and its backing slab from reflections.
  const floor = [];
  exterior.traverse((m) => {
    if (m.isMesh && m.geometry.parameters?.width >= 600) floor.push(m);
  });
  const resolution = new THREE.Vector2();
  const noise = Art.texture(256, 256, (ctx, w, h) => {
    const pixels = ctx.createImageData(w, h),
      rand = Art.random(449);
    for (let i = 0; i < pixels.data.length; i += 4)
      pixels.data.set([rand() * 255, rand() * 255, rand() * 255, 255], i);
    ctx.putImageData(pixels, 0, 0);
  });
  noise.wrapS = noise.wrapT = THREE.RepeatWrapping;
  noise.colorSpace = THREE.NoColorSpace;
  const uniforms = {
    channel: { value: 0 },
    riverShape: { value: Swimming.riverShape },
    twilight: { value: 0 },
    reflectionMap: { value: reflected.texture },
    noise: { value: noise },
    clock,
    frame: { value: refraction.texture },
    size: { value: resolution },
    swimmer: { value: new THREE.Vector4() },
    shape: { value: new THREE.Vector4() },
    dusk: { value: 0 },
    opacity: { value: 1 },
  };
  const plane = new THREE.PlaneGeometry(2, 2, 4, 16);
  const b = Swimming.pearl;
  const width = b.w + Swimming.riverShape.z + 1;
  const waterline = `
    uniform vec4 riverShape;
    float distanceToBank(vec2 coords){
      vec2 p=coords*vec2(riverShape.y+riverShape.z+1.,-riverShape.x-riverShape.y);
      float z=clamp(p.y,-riverShape.x,riverShape.x);
      return riverShape.y-length(vec2(p.x-riverShape.z*sin(z*riverShape.w),p.y-z));
    }`;
  const underlay = new THREE.Mesh(
    plane,
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: `varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:
        waterline +
        `varying vec2 p;uniform float clock;
      void main(){
        float bank=distanceToBank(p);
        if(bank<0.)discard;
        vec3 water=mix(vec3(.017,.34,.44),vec3(.15,.81,.67),1.-smoothstep(0.,8.,bank));
        water+=.057*sin(p.x*138.+sin(p.y*872.-clock)+clock);
        gl_FragColor=vec4(water,1.);
        #include <colorspace_fragment>
      }`,
    }),
  );
  underlay.position.set(b.x, b.y - 0.026, b.z);
  underlay.rotation.x = -Math.PI / 2;
  underlay.scale.set(width, b.h, 1);
  exterior.add(underlay);
  const vertexShader = `
    varying vec3 world;varying vec2 coords;
    void main(){
      world=(modelMatrix*vec4(position,1.)).xyz;coords=position.xy;
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`;
  const waves =
    waterline +
    `
    uniform float twilight;
    varying vec3 world;varying vec2 coords;
    uniform float clock,dusk,opacity;uniform vec4 shape,swimmer;
    uniform sampler2D noise;
    vec3 swell(vec2 p){
      float t=clock;
      vec3 wave=texture2D(noise,(p*vec2(1.27,2.46)+vec2(t*.38,-t*.63))/256.).rgb-.5;
      vec3 chop=texture2D(noise,(p.yx*vec2(5.71,2.59)+wave.xy*1.8+vec2(t,-t*.67))/256.).rgb-.5;
      vec3 ripple=texture2D(noise,(p*vec2(8.4,14.27)+chop.yx*2.2+t*1.24)/256.).rgb-.5;
      return wave*1.89+chop*1.28+ripple*.73;
    }`;
  const surface = new THREE.Mesh(
    plane,
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader,
      transparent: true,
      fragmentShader:
        waves +
        `
      uniform sampler2D frame,reflectionMap;uniform vec2 size;uniform float channel;
      void main(){
        float r=length(coords);
        float bank=14.;
        if(channel>.5){
          bank=distanceToBank(coords);
          if(bank<0.)discard;
        }else if(shape.w<.5&&(r>1.||r<shape.z))discard;
        vec2 p=world.xz;
        vec3 ripple=swell(p-vec2(.12,.72)*clock*channel);
        if(channel>.5){
          ripple.x+=.42*sin(p.y*3.8-clock*2.3+sin(p.x*2.));
          ripple.y+=.39*sin(p.x*5.7+p.y*2.2-clock*1.83);
        }
        vec2 v=p-swimmer.xy;
        float d=length(v);
        float crest=sin(d*13.-clock*6.+.42*ripple.x);
        float wake=exp(-.83*d)*swimmer.w;
        ripple.xy+=v/max(.01,d)*crest*wake*1.34;
        vec3 n=normalize(vec3(ripple.x*.092,1.,ripple.y*.083));
        vec3 ray=normalize(cameraPosition-world);
        float fresnel=pow(1.-max(0.,dot(n,ray)),3.);
        vec2 uv=gl_FragCoord.xy/size;
        vec3 through=texture2D(frame,clamp(uv+.009*ripple.xy,vec2(.001),vec2(.999))).rgb;
        float light=pow(max(0.,dot(n,normalize(ray+vec3(-.3,.57,-.68)))),49.);
        vec3 reflection=mix(vec3(.35,.74,.96),vec3(.14,.31,.64),dusk)+vec3(.04,.12,.11)*ripple.z;
        vec3 color=mix(through*vec3(.72,.97,.97)+vec3(.006,.093,.111),reflection,.14+.62*fresnel);
        color+=vec3(.31,.87,.92)*(.45*light+.33*wake*smoothstep(.5,1.,crest));
        color+=vec3(.77,.96,1.)*(smoothstep(.97,1.68,ripple.z+ripple.x*.29)*.4+smoothstep(.51,1.14,ripple.y)*wake*.42);
        if(channel>.5){
          vec3 reflected=texture2D(reflectionMap,clamp(vec2(uv.x,1.-uv.y)+ripple.xy*vec2(.013,.034),vec2(.003),vec2(.997))).rgb;
          float shallows=1.-smoothstep(.1,5.,bank);
          vec3 tint=mix(vec3(.013,.24,.29),vec3(.21,.73,.59),shallows);
          vec3 clearWater=mix(through*vec3(.76,.98,.94),tint,.33+.17*shallows);
          color=mix(clearWater,reflected,.105+.69*fresnel);
          float spark=pow(max(0.,dot(n,normalize(ray+vec3(-.84,.35,-.1)))),240.);
          float foam=(1.-smoothstep(.04,.66,bank+.15*ripple.y))*smoothstep(-.6,.42,ripple.x);
          color+=vec3(.89,.99,1.)*(spark*.97+light*.32+foam*.66+.31*wake*max(0.,crest));
        }
        gl_FragColor=vec4(color,opacity);
        #include <colorspace_fragment>
      }`,
    }),
  );
  surface.rotation.x = -Math.PI / 2;
  surface.renderOrder = 1;
  scene.add(surface);
  const roof = new THREE.Mesh(
    plane,
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader,
      side: THREE.BackSide,
      fragmentShader:
        waves +
        `
      void main(){
        vec3 v=normalize(world-cameraPosition);
        vec3 n=swell(world.xz);
        float windowLight=smoothstep(.48,.72,v.y-.055*n.y);
        vec3 c=mix(vec3(.011,.21,.35),vec3(.31,.95,.94),windowLight);
        c+=vec3(.25,.35,.32)*smoothstep(.57,1.59,n.z+n.x*.45);
        c*=.79+.27*n.x+.18*cos(world.x*.72+world.z*.84+clock*.47);
        gl_FragColor=vec4(mix(c,vec3(.003,.018,.071)+c*.056,twilight),1.);
        #include <colorspace_fragment>
      }`,
    }),
  );
  roof.rotation.x = -Math.PI / 2;
  roof.scale.setScalar(42);
  water.add(roof);
  const rays = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
      varying vec2 coords;
      void main(){coords=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader: `
      varying vec2 coords;uniform float clock,twilight;
      void main(){
        float x=(coords.x-.31)/(1.76-coords.y);
        float v=sin(x*45.+clock*.36)+.68*sin(x*83.-clock*.65)+.44*cos(x*197.+clock*.46);
        float glow=pow(max(0.,v*.45),2.)*.19+.06;
        gl_FragColor=vec4(.32,.94,1.,glow*pow(coords.y,1.9)*(1.-.89*twilight));
      }`,
    }),
  );
  rays.renderOrder = 9;
  rays.frustumCulled = false;
  water.add(rays);
  const midnight = new THREE.Color(0x07153b);
  const deep = new THREE.Color(0x075177),
    teal = new THREE.Color(0x0a8192);
  const fog = new THREE.FogExp2(0x075177, 0.05);
  const daylight = scene.fog;
  let active = null,
    underwater = false;
  function update(s) {
    const nearby = s.swim ? null : Swimming.nearby(s, s.x < -265 ? 22 : 6);
    clock.value = s.time;
    underlay.visible = s.x < -185 && Math.abs(s.z - Swimming.pearl.z) < Swimming.pearl.h + 130;
    if (!s.swim || active !== s.swim.b) underwater = false;
    active = s.swim?.b || nearby;
    surface.visible = water.visible = false;
    exterior.visible = true;
    if (!active) return;
    const b = active;
    water.position.set(b.x, b.y, b.z);
    reach.visible = !!b.channel;
    bed.visible = !b.channel;
    if (b.channel) {
      residents ??= riverBed(reach, clock);
      residents(s, view.position);
    } else resizeBed(b);
    uniforms.channel.value = b.channel ? 1 : 0;
    roof.scale.set(b.channel ? 80 : 42, b.channel ? b.h + 64 : 42, 1);
    fish(s, b, view.position);
    surface.position.copy(water.position);
    surface.scale.set(b.channel ? width : b.w, b.h, 1);
    uniforms.shape.value.set(b.w, b.h, b.inner / b.w, Number(!!b.rect));
    uniforms.swimmer.value.set(
      s.x,
      s.z,
      s.speed,
      s.swim
        ? Math.max(0, 1 - s.swim.depth) *
            (0.67 + s.swim.pace) *
            (1 - THREE.MathUtils.smoothstep(s.swim.climb?.time ?? 0, 0.52, 1.34))
        : 0,
    );
    uniforms.dusk.value = b.y < 0 ? 1 : 0;
    const margin = b.rect
      ? Math.max(Math.abs(s.x - b.x) - b.w, Math.abs(s.z - b.z) - b.h)
      : (Math.hypot((s.x - b.x) / b.w, (s.z - b.z) / b.h) - 1) * Math.min(b.w, b.h);
    uniforms.opacity.value = b.channel
      ? 1 - THREE.MathUtils.smoothstep(Swimming.bank(s.x, s.z).gap, 10, 22)
      : (b.park ? 0.81 : 1) * (s.swim ? 1 : 1 - THREE.MathUtils.smoothstep(margin, 1.4, 6));
  }
  function render(s) {
    if (!active) return renderer.render(scene, view);
    const b = active;
    // Use a narrow band around the waterline so a bob cannot rapidly
    // switch between the surface and submerged render passes.
    const under = (underwater = !!s.swim && view.position.y <= b.y + (underwater ? 0.075 : 0.012));
    const bg = scene.background;
    water.visible = true;
    exterior.visible = false;
    surface.visible = false;
    const depth = Math.max(0, b.y - view.position.y) / b.deep;
    fog.color.copy(teal).lerp(deep, 0.37 + depth * 0.63);
    const twilight = b.channel ? THREE.MathUtils.smoothstep(depth, 0.055, 0.86) : 0;
    uniforms.twilight.value = twilight;
    fog.color.lerp(midnight, twilight);
    fog.density = b.channel ? 0.034 + depth * 0.003 : 0.051 + depth * 0.022;
    scene.fog = fog;
    scene.background = fog.color;
    rays.visible = roof.visible = under;
    if (under) renderer.render(scene, view);
    else {
      renderer.getDrawingBufferSize(resolution);
      const scale = Math.min(0.64, Math.sqrt(457000 / (resolution.x * resolution.y)));
      refraction.setSize(Math.ceil(resolution.x * scale), Math.ceil(resolution.y * scale));
      renderer.setRenderTarget(refraction);
      renderer.render(scene, view);
      renderer.setRenderTarget(null);
    }
    scene.fog = daylight;
    scene.background = bg;
    water.visible = false;
    exterior.visible = true;
    if (!under) {
      if (b.channel) {
        const scale = Math.min(0.42, Math.sqrt(165000 / (resolution.x * resolution.y)));
        reflected.setSize(Math.ceil(resolution.x * scale), Math.ceil(resolution.y * scale));
        mirror.position.copy(view.position);
        mirror.position.y = 2 * b.y - view.position.y;
        mirror.rotation.set(-view.rotation.x, view.rotation.y, -view.rotation.z, 'YXZ');
        mirror.projectionMatrix.copy(view.projectionMatrix);
        underlay.visible = false;
        const visible = floor.map((m) => m.visible);
        floor.forEach((m) => (m.visible = false));
        renderer.setRenderTarget(reflected);
        renderer.render(scene, mirror);
        renderer.setRenderTarget(null);
        floor.forEach((m, i) => (m.visible = visible[i]));
        underlay.visible = true;
      }
      surface.visible = true;
      renderer.render(scene, view);
    }
  }
  water.visible = surface.visible = false;
  return { update, render };
}
