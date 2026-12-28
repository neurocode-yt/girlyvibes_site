// Paint a seamless strip of billowing clouds once. The red channel stores how
// much skylight each puff catches, so the same clouds can turn pink at dusk.
function valleyClouds() {
  const random = Art.random(587);
  const map = Art.texture(2048, 512, (ctx, width, height) => {
    for (let i = 0; i < 21; i++) {
      const x = ((i + random() * 0.45) * width) / 21;
      const y = height * (0.23 + random() * 0.63);
      const size = 19 + 22 * random();
      const light = ctx.createLinearGradient(0, y - 1.6 * size, 0, y + size * 0.45);
      light.addColorStop(0, '#fff');
      light.addColorStop(0.52, '#dadada');
      light.addColorStop(0.87, '#777');
      light.addColorStop(1, '#444');
      ctx.fillStyle = light;
      for (const wrap of [-width, 0, width]) {
        ctx.beginPath();
        ctx.ellipse(x + wrap, y, 2.02 * size, 0.43 * size, 0, 0, 2 * Math.PI);
        ctx.fill();
      }
      for (let j = -4; j <= 4; j++) {
        const r = size * (0.36 + random() * 0.65) * (1 - 0.17 * Math.abs(j));
        for (const wrap of [-width, 0, width]) {
          ctx.beginPath();
          ctx.ellipse(x + j * size * 0.45 + wrap, y - r * 0.5, r, r * 1.24, 0, 0, 2 * Math.PI);
          ctx.fill();
        }
      }
    }
  });
  map.colorSpace = THREE.NoColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  return map;
}

function valleyDome(uniforms) {
  const material = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 direction;
      void main(){
        direction = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
        gl_Position.z = gl_Position.w;
      }`,
    fragmentShader: `
      varying vec3 direction;
      uniform sampler2D clouds;
      uniform vec3 horizon, middle, zenith, sunDir, moonDir;
      uniform float night, gold, cloud, storm, drift, rainbow, motion, meteors;
      float disk(float r, float radius){
        return 1.-smoothstep(radius-.0013,radius+.0013,r);
      }
      void main(){
        vec3 ray = normalize(direction);
        float up = max(0.,ray.y);
        vec3 sky = mix(horizon,middle,smoothstep(-.02,.32,up));
        sky = mix(sky,zenith,smoothstep(.18,.76,up));
        float ds = distance(ray,sunDir);
        float dm = distance(ray,moonDir);
        float sun = smoothstep(-.085,.035,sunDir.y);
        float moon = smoothstep(-.06,.075,moonDir.y);
        float light = sun * (1.-.8*storm);
        float rays = atan(ray.y-sunDir.y,ray.x-sunDir.x);
        vec3 warm = mix(vec3(1.,.84,.38),vec3(1.,.36,.09),gold);
        sky += light * warm * (.36*exp(-4.*ds)+.58*exp(-12.*ds));
        sky += light * (.042+.038*cos(rays*14.)) * exp(-4.*ds) * vec3(1.,.85,.54);
        sky += moon * vec3(.39,.48,1.) * (.28*exp(-5.*dm)+.64*exp(-21.*dm));
        // The aurora follows the dome, so it stays in place during a camera turn.
        if(night>.1 && up>.10 && cloud<.99) {
          float a=atan(ray.x,-ray.z);
          float fold=sin(6.*a+.18*motion)+.41*sin(13.*a-.23*motion);
          float base=.27+.062*fold+.04*sin(3.*a+motion*.1);
          float arc=up-base;
          float shimmer=.78+.12*sin(a*131.+fold*9.)+.1*sin(47.*a+3.*fold);
          vec3 silk=mix(vec3(.075,.45,.48),vec3(.39,.10,.49),.5+.5*sin(5.*a+motion*.21));
          float veil=smoothstep(-.042,.017,arc)*(1.-smoothstep(.01,.27,arc));
          float dark=smoothstep(.38,.98,night)*(1.-cloud);
          sky+=silk*veil*dark*shimmer*.52;

          // A short, infrequent trail with a white head and a peach tail.
          float cycle=mod(motion+1.5,12.);
          if(meteors>.5 && cycle<1.65 && ray.z<-.45){
            float flip=mod(floor((motion+1.5)/12.),2.)*2.-1.;
            vec2 p=vec2(flip*ray.x,ray.y);
            vec2 delta=p-mix(vec2(-.38,.46),vec2(.37,.18),cycle/1.65);
            vec2 dir=normalize(vec2(.75,-.28));
            float tail=-dot(delta,dir);
            float d=length(delta+dir*clamp(tail,0.,.205));
            float streak=(1.-smoothstep(.0004,.0035,d))*(1.-smoothstep(0.,.205,tail));
            float power=smoothstep(0.,.17,cycle)*(1.-smoothstep(1.22,1.65,cycle));
            sky+=vec3(1.,.79,.54)*power*dark*(.95*streak+1.9*exp(-length(delta)*156.));
          }
        }

        // Refraction through the last drops of a sun shower.
        if(rainbow > .001) {
          float arc = length(ray.xy-vec2(.035,-.21));
          vec3 band = .55+.45*cos((arc-.58)*80.+vec3(-1.6,0.,1.6));
          sky = mix(sky,band, .38*rainbow*(1.-smoothstep(.023,.049,abs(arc-.58)))
            *smoothstep(.0,.15,up)*smoothstep(.35,.6,-ray.z));
        }
        float radius = .049+.009*gold;
        sky = mix(sky,vec3(1.,.82,.43),.32*light*disk(ds,radius+.01));
        sky = mix(sky,vec3(1.,.98,.78)+vec3(.0,.11,.34)*(ray.y-sunDir.y)/radius,
                  (1.-.62*storm)*sun*disk(ds,radius));

        // Pearl crescent with faint reflected light on the dark limb.
        vec2 p = (ray.xy-moonDir.xy)/.058;
        float shade = 1.-smoothstep(.89,.93,length(p-vec2(.37,.27)));
        vec3 pearl = mix(vec3(1.,.94,.67),middle*.68+sky*.12,shade);
        sky = mix(sky,pearl,moon*disk(dm,.058)*(1.-.48*storm));

        // Two wind speeds and different cloud scales give the sky depth.
        vec2 uv = vec2(atan(ray.x,-ray.z)/6.2831853+.5,asin(min(up,1.))*.95);
        vec4 high = texture2D(clouds,uv*vec2(2.,1.7)+vec2(drift*.62+.33,.08));
        vec4 low = texture2D(clouds,uv+vec2(drift,.03));
        vec3 base = mix(vec3(.56,.69,.96),vec3(.98,.29,.47),gold);
        vec3 rim = mix(vec3(1.,.99,.96),vec3(1.,.84,.56),gold);
        base = mix(base,vec3(.035,.042,.155),night);
        rim = mix(rim,vec3(.31,.24,.65),night);
        float gap = smoothstep(.058,.146,min(ds,dm));
        float veil = mix(.12,1.,gap)+storm*.36;
        float mask = smoothstep(.01,.095,up)*(1.-smoothstep(.78,1.,up));
        float alpha = mask * min(1.,veil);
        sky = mix(sky,mix(base,rim,high.r),alpha*high.a*(.20+.64*cloud));
        sky = mix(sky,mix(base,rim,low.r),alpha*low.a*(.80+.19*cloud));
        sky = mix(sky,mix(vec3(.38,.47,.69),vec3(.045,.055,.16),night),.45*storm);
        gl_FragColor = vec4(sky,1.);
        #include <colorspace_fragment>
      }`,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(150, 40, 24), material);
  // Draw behind all solid scenery, shading only pixels where sky is visible.
  dome.renderOrder = 1;
  return dome;
}

function valleyStars(uniforms) {
  const rand = Art.random(197);
  const stars = new THREE.BufferGeometry();
  const positions = [],
    seeds = [];
  for (let i = 0; i < 2100; i++) {
    const a = rand() * Math.PI * 2,
      y = rand(),
      r = Math.sqrt(1 - y * y);
    positions.push(130 * r * Math.sin(a), 130 * y, 130 * r * Math.cos(a));
    seeds.push(rand());
  }
  stars.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  stars.setAttribute('seed', new THREE.Float32BufferAttribute(seeds, 1));
  const material = new THREE.ShaderMaterial({
    uniforms,
    depthWrite: false,
    transparent: true,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float night, cloud, motion;
      uniform vec3 moonDir;
      attribute float seed;
      varying float sparkle, shine;
      void main(){
        vec3 dir = normalize(position);
        sparkle = step(.88,seed);
        float twinkle = .77+.23*sin(2.*motion+seed*184.);
        shine = night*(1.-.81*cloud)*smoothstep(.06,.19,dir.y)*twinkle
          *smoothstep(.058,.09,distance(dir,moonDir));
        gl_PointSize = (1.6+seed*2.1+sparkle*9.)*twinkle;
        gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying float sparkle, shine;
      void main(){
        vec2 q=abs(gl_PointCoord-.5)*2.;
        float r=length(q);
        float crossLight=pow(max(0.,1.-min(q.x,q.y)*6.),2.)*max(0.,1.-r);
        float core=1.-smoothstep(.02,mix(.95,.43,sparkle),r);
        gl_FragColor=vec4(1.,.91,.79,shine*(core+sparkle*crossLight));
      }`,
  });
  const points = new THREE.Points(stars, material);
  points.renderOrder = -2;
  return points;
}

// One camera-facing batch. Wrap a volume of world-space drops around the
// viewer rather than sticking a rain layer to the screen as the camera turns.
function valleyParticles(uniforms, reduced) {
  const geometry = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(2, 2));
  const count = reduced ? 550 : 2600;
  const random = Art.random(231);
  const seeds = Float32Array.from({ length: count * 4 }, random);
  geometry.setAttribute('seed', new THREE.InstancedBufferAttribute(seeds, 4));
  geometry.instanceCount = count;
  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      attribute vec4 seed;
      uniform float motion, rain, snow, fireflies;
      uniform vec2 weatherOrigin;
      varying vec2 uvDrop;
      varying vec4 tint;
      void main(){
        float t = motion, phase = seed.w*63.;
        bool drop = seed.w < .5;
        bool glow = seed.w > .95;
        vec3 center = seed.xyz * vec3(24.,15.,24.);
        float drift = sin(.86*t+phase);
        center.y -= t * (drop ? 9.6+seed.z*3. : 1.22+.54*seed.x);
        center.x += drop ? -t*1.55 : .42*drift-.33*t;
        vec3 size = vec3(24.,15.,24.);
        center.xz -= weatherOrigin;
        vec3 delta = mod(center-cameraPosition+size*.5,size)-size*.5;
        if(glow){
          delta.y = .35+seed.y*2.1+.24*drift-cameraPosition.y;
          delta.xz = mod(seed.xz*24.+vec2(.72*drift,cos(.58*t+phase))
            -cameraPosition.xz-weatherOrigin+12.,24.)-12.;
        }
        vec3 world = delta + cameraPosition;
        float d = length(delta);
        float alpha = smoothstep(1.1,3.4,d)*(1.-smoothstep(7.,11.8,d));
        if(!glow) alpha *= 1.-smoothstep(6.,7.5,abs(delta.y));
        vec4 eye = viewMatrix*vec4(world,1.);
        uvDrop = position.xy;
        vec2 corner = position.xy;
        if(drop) {
          corner *= vec2(.018,.145)*(.78+.48*seed.y);
          corner.x += corner.y*.16*viewMatrix[0][0];
          tint = vec4(.78,.91,1.,.74*rain);
        } else if(glow) {
          corner *= .072 + seed.x*.048;
          tint = vec4(1.,.89,.44,fireflies*(.7+.3*sin(t*1.9+phase)));
        } else {
          corner *= .028+.043*seed.z;
          tint = vec4(.97,.97,1.,.94*snow);
        }
        tint.a *= alpha;
        eye.xy += corner;
        gl_Position = tint.a < .002 ? vec4(2.,2.,2.,1.) : projectionMatrix*eye;
      }`,
    fragmentShader: `
      varying vec2 uvDrop;
      varying vec4 tint;
      void main(){
        float r = length(uvDrop);
        float edge = 1.-smoothstep(.45,1.,r);
        if(tint.b < .5) edge = 1.-smoothstep(.09,.26,r)+.48*edge;
        gl_FragColor = vec4(tint.rgb,tint.a*edge);
      }`,
  });
  const particles = new THREE.Mesh(geometry, material);
  particles.renderOrder = 7;
  particles.frustumCulled = false;
  return particles;
}

function createValleySky(scene, street, { fill, sun, road = false }, clouds = valleyClouds()) {
  const { smoothstep, lerp, damp } = THREE.MathUtils;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const uniforms = {
    clouds: { value: clouds },
    weatherOrigin: { value: new THREE.Vector2() },
  };
  uniforms.meteors = { value: reduced ? 0 : 1 };
  for (const name of ['sunDir', 'moonDir']) uniforms[name] = { value: new THREE.Vector3() };
  for (const name of [
    'night',
    'gold',
    'cloud',
    'storm',
    'rain',
    'snow',
    'motion',
    'fireflies',
    'drift',
    'rainbow',
  ])
    uniforms[name] = { value: 0 };

  // Interpolate the sky, mist, ambient light, key light and painted plants
  // together in linear colour space. Keep the street's cached shadow map.
  const colours = {
    horizon: new THREE.Color(),
    middle: new THREE.Color(),
    zenith: new THREE.Color(),
    haze: scene.fog.color,
    top: fill.color,
    bounce: fill.groundColor,
    key: sun.color,
    plants: new THREE.Color(),
  };
  for (const name of ['horizon', 'middle', 'zenith']) uniforms[name] = { value: colours[name] };
  const palette = (values) => values.map((value) => new THREE.Color(value));
  const midnight = palette([
    0x9d67b8, 0x393375, 0x0e1138, 0x534678, 0x8996e7, 0x995c98, 0x768ce2, 0x777fc4,
  ]);
  const twilight = palette([
    0xffa8a2, 0xa564b6, 0x393684, 0xbb7b9d, 0xc6aff7, 0xdc83a0, 0xff9992, 0xc286b2,
  ]);
  const dawn = palette([
    0xffeab3, 0xffadba, 0x8586ed, 0xffcebc, 0xffdaeb, 0xf8a694, 0xffd29a, 0xffc9bf,
  ]);
  const daylight = palette([
    0xffefec, 0x86cfff, 0x438af2, 0xffefec, 0xe3efff, 0xffdbbf, 0xffefd2, 0xffffff,
  ]);
  const sunset = palette([
    0xffdf94, 0xff839e, 0x7654cd, 0xffb595, 0xffcedb, 0xff987b, 0xffbc72, 0xffb896,
  ]);
  const grey = palette([
    0xe1e3fc, 0x9caed7, 0x7288be, 0xc1c6e6, 0xd6dfff, 0xe6cce4, 0xbdbddd, 0xd6d9f3,
  ]);
  const stops = [
    [0, midnight],
    [295, midnight],
    [350, twilight],
    [414, dawn],
    [525, daylight],
    [920, daylight],
    [1050, sunset],
    [1095, sunset],
    [1145, twilight],
    [1210, midnight],
    [1440, midnight],
  ];
  const plants = new Set();
  street.traverse(({ material }) => {
    if (material?.isMeshBasicMaterial && material.vertexColors) plants.add(material);
  });
  const sky = new THREE.Group();
  const stars = valleyStars(uniforms);
  const particles = valleyParticles(uniforms, reduced);
  // Road landmarks extend much farther than the valley camera's far plane.
  if (road) stars.scale.setScalar(4.4);
  sky.add(valleyDome(uniforms), stars, particles);
  scene.add(sky);

  function orbit(dir, minute, rise, set, height) {
    const angle = (Math.PI * (minute - rise)) / (set - rise);
    const x = -0.222 * Math.cos(angle),
      y = height * Math.sin(angle) * (1 + 0.55 * Math.cos(angle) ** 2);
    dir.set(x, y, -Math.sqrt(1 - x * x - y * y));
  }
  let lastWeather,
    afterRain = 0,
    movement = 0;
  const tunnelLight = new THREE.Color(0xaccfff);
  function update(clock, eye, dt, preview = false, cover = 0, lightEffects = false) {
    const t = clock.minute;
    const weather = ValleyClock.condition(clock);
    if (weather === 'clear' && lastWeather === 'rain') afterRain = 24;
    if (weather !== 'clear') afterRain = 0;
    afterRain = Math.max(0, afterRain - dt);
    const blend = (key, target) => {
      const u = uniforms[key];
      u.value = preview || !lastWeather ? +target : damp(u.value, +target, 0.68, dt);
      return u.value;
    };
    const rain = blend('rain', weather === 'rain');
    const snow = blend('snow', weather === 'snow');
    const cloud = blend('cloud', weather !== 'clear');
    const storm = rain + snow * 0.51;
    const night = 1 - smoothstep(t, 295, 417) + smoothstep(t, 1090, 1200);
    const gold =
      smoothstep(t, 320, 395) * (1 - smoothstep(t, 415, 510)) +
      smoothstep(t, 915, 1050) * (1 - smoothstep(t, 1095, 1165));
    lastWeather = weather;
    const index = stops.findIndex(([minute]) => minute > t);
    const [start, a] = stops[index - 1],
      [end, b] = stops[index];
    const f = smoothstep(t, start, end);
    const overcast = (0.5 * cloud + 0.46 * storm) * (1 - night * 0.94);
    let i = 0;
    for (const key in colours) {
      colours[key].copy(a[i]).lerp(b[i], f).lerp(grey[i], overcast);
      i++;
    }
    if (road && cover > 0) {
      fill.color.lerp(tunnelLight, cover * 0.73);
      sun.color.lerp(tunnelLight, cover * 0.45).multiplyScalar(1 - 0.56 * cover);
      scene.fog.color.lerp(tunnelLight, cover * 0.62);
    }
    scene.fog.density = 0.0155 + 0.002 * cloud + 0.005 * (rain + snow);
    if (road) scene.fog.density *= 0.28;
    sun.shadow.intensity = lerp(0.84, 0.36, Math.max(night, cloud));
    for (const plant of plants) plant.color.copy(colours.plants);
    orbit(uniforms.sunDir.value, t, 346, 1130, 0.298);
    orbit(uniforms.moonDir.value, t < 720 ? t + 1440 : t, 1100, 1814, 0.263);
    movement += dt * (reduced ? 0.3 : 1);
    uniforms.drift.value = movement * 0.00165;
    uniforms.motion.value = movement;
    uniforms.night.value = night;
    uniforms.gold.value = gold;
    uniforms.storm.value = storm;
    uniforms.rainbow.value = (1 - night) * smoothstep(afterRain, 0, 6) * (1 - rain);
    uniforms.fireflies.value = road ? 0 : night * (1 - cloud);
    sky.position.copy(eye);
    const depth = road || (typeof Valley !== "undefined" && Valley.house && Math.abs(eye.x-Valley.house.x)<40 && eye.z > Valley.house.z-38)
      ? -1 : Cavern.depth(eye.z);
    sky.visible = depth < 54;
    stars.visible = night > 0.01;
    // The house can request a lighter shower. Restore the valley density on exit.
    const totalParticles = particles.geometry.getAttribute('seed').count;
    particles.geometry.instanceCount = lightEffects ? Math.ceil(totalParticles / 4) : totalParticles;
    particles.visible = cover < 0.5 && depth < 0 && rain + snow + uniforms.fireflies.value > 0.01;
    scene.background = sky.visible ? null : scene.fog.color;
  }
  return { update, uniforms };
}

// Reuse the existing path materials and lighting pass. World coordinates align
// ripples and snow across the circular plaza, the brickwork and the meadow.
function weatherSurface(material, sky, lamps = null) {
  const compile = material.onBeforeCompile;
  const cacheKey = material.customProgramCacheKey();
  material.customProgramCacheKey = () => cacheKey + (lamps ? '-road' : '-weather');
  material.onBeforeCompile = (shader, renderer) => {
    compile.call(material, shader, renderer);
    if (lamps) {
      shader.defines = { ...shader.defines, PETAL_ROAD: 1 };
      shader.uniforms.lamps = { value: lamps };
      shader.uniforms.night = sky.night;
    }
    Object.assign(shader.uniforms, {
      skyTint: sky.middle,
      wet: sky.rain,
      frost: sky.snow,
      windTime: sky.motion,
      weatherOrigin: sky.weatherOrigin,
    });
    shader.vertexShader =
      'varying vec2 pavement; uniform vec2 weatherOrigin;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\n pavement=(modelMatrix*vec4(transformed,1.)).xz+weatherOrigin;',
      );
    shader.fragmentShader =
      `varying vec2 pavement; uniform float wet,frost,windTime; uniform vec3 skyTint;
       #ifdef PETAL_ROAD
         uniform vec2 weatherOrigin;
         uniform vec4 lamps;
         uniform float night;
       #endif
       ` +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
        if(wet+frost>.01) {
          vec2 p=pavement;
          float nearPath=1.-smoothstep(8.,28.,length(vViewPosition));
          float patchMask=.5+.24*sin(1.4*p.x+sin(p.y*2.1))+.24*cos(p.y*1.3-.9*p.x);
          if(frost>.01) {
            float powder=smoothstep(.07,.88,patchMask);
            vec3 snowLight=vec3(.84,.9,1.)*(.48+.38*skyTint+.26*outgoingLight);
            outgoingLight=mix(outgoingLight,snowLight,frost*(.17+.58*powder));
          }
          if(wet>.01) {
            float puddle=smoothstep(.41,.8,patchMask);
            outgoingLight=mix(outgoingLight,outgoingLight*.66+.1*skyTint,wet);
            outgoingLight=mix(outgoingLight,skyTint,wet*puddle*.24);
            if(nearPath>.0){
              vec2 cell=p*1.45;
              float seed=fract(sin(dot(floor(cell),vec2(22.9,31.7)))*1743.);
              float t=fract(windTime*.84+seed*17.);
              vec2 center=.5+.19*sin(vec2(68.,47.)*seed);
              float r=length(fract(cell)-center);
              float wave=abs(r-.3*t);
              float ring=1.-smoothstep(.006,.016+fwidth(r),wave);
              #ifdef PETAL_ROAD
                ring *= .6*smoothstep(.28,.5,seed);
              #endif
              outgoingLight+=vec3(.38,.51,.63)*wet*nearPath*ring*(1.-t)*(.46+.54*puddle);
            }
          }
        }
        #ifdef PETAL_ROAD
          // Twin beams turn with the car. Wet asphalt catches the brake lights.
          vec2 offset = pavement-weatherOrigin;
          float ahead = dot(offset,lamps.xy);
          float side = abs(dot(offset,vec2(-lamps.y,lamps.x)));
          float reach = clamp(ahead,0.,26.);
          float spread = .42+reach*.193;
          float beam = exp(-pow(abs(side-.84)/spread,2.));
          beam *= smoothstep(1.9,3.6,ahead)*(1.-smoothstep(5.,26.,ahead));
          float tail = exp(-5.*(side-.82)*(side-.82))*smoothstep(2.,2.65,-ahead)
                       * (1.-smoothstep(2.7,4.3+wet*1.6,-ahead));
          outgoingLight += vec3(.84,.86,.71)*beam*(.24*night+.09*wet)*lamps.z;
          outgoingLight += vec3(.62,.016,.054)*tail*(.2*night+.33*wet)*lamps.z*lamps.w;
        #endif
        #include <opaque_fragment>
        `,
      );
  };
}
