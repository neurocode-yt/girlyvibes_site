// Pool the radiance of small emitters into a light map. This keeps the number
// of live Three lights fixed as hundreds of crystals and flowers come into view.
function cavernLight(art, start = 0) {
  const { root } = art;
  const time = { value: 0 };
  const lightMap = Art.texture(768, 1024, (c, w, h) => {
    c.fillStyle = '#000';
    c.fillRect(0, 0, w, h);
    c.translate(w / 2, 64 - start * 5);
    c.scale(5, 5);
    c.globalCompositeOperation = 'lighter';
  });
  lightMap.flipY = false;
  lightMap.colorSpace = THREE.NoColorSpace;
  const ctx = lightMap.image.getContext('2d');
  const halos = [],
    tint = new THREE.Color();
  const shadows = [];
  function shade(x, d, r, amount = 0.55) {
    shadows.push({ x, d, r, amount });
  }
  function spill(x, d, r, color, amount = 0.42) {
    const rgb = '#' + tint.set(color).getHexString();
    const g = ctx.createRadialGradient(x, d, 0, x, d, r);
    g.addColorStop(0, rgb);
    g.addColorStop(0.36, rgb + '88');
    g.addColorStop(0.71, rgb + '25');
    g.addColorStop(1, rgb + '00');
    ctx.globalAlpha = amount;
    ctx.fillStyle = g;
    ctx.fillRect(x - r, d - r, r * 2, r * 2);
  }
  function halo(point, r, color, power = 0.5, aspect = 1) {
    halos.push({ point, r, color: new THREE.Color(color).multiplyScalar(power), aspect });
  }
  function illuminate(material) {
    material.onBeforeCompile = (shader) => {
      shader.uniforms.caveLight = { value: lightMap };
      shader.uniforms.startDepth = { value: start };
      shader.uniforms.clockTime = time;
      shader.vertexShader =
        'varying vec3 vStone;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `
        vec4 worldStone=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          worldStone=instanceMatrix*worldStone;
        #endif
        vStone=(modelMatrix*worldStone).xyz;
        #include <project_vertex>
      `,
        );
      shader.fragmentShader =
        'varying vec3 vStone; uniform sampler2D caveLight; uniform float clockTime, startDepth;\n' +
        shader.fragmentShader
          .replace(
            '#include <color_fragment>',
            `
        #include <color_fragment>
        float depth=${Cavern.mouth.toFixed(1)}-vStone.z;
        vec2 q=vec2(vStone.x,depth);
        vec4 sampleLight=texture2D(caveLight,(q*5.+vec2(384.,64.-startDepth*5.))/vec2(768.,1024.));
        vec3 light=sampleLight.rgb;
        float above=vStone.y+clamp((depth-6.)*.47,0.,31.);
        float glow=exp(-.095*max(0.,above));
        float pattern=sin(2.*q.x+vStone.y+clockTime)+sin(q.y*1.47+clockTime*.84+sin(q.x*2.4))+sin(vStone.y*3.5+q.y-clockTime*.74);
        float caustic=pow(1.-min(1.,abs(pattern*.36)),8.);
        diffuseColor.rgb+=light*light*glow*(.28+diffuseColor.rgb*2.8)*(.91+.27*caustic);
        diffuseColor.rgb*=mix(.14+.86*sampleLight.a,1.,smoothstep(.16,2.4,above));
        float bounce=.5+.5*sin(vStone.x*.31+vStone.y*.25+q.y*.18);
        diffuseColor.rgb+=mix(vec3(.002,.03,.06),vec3(.038,.002,.079),bounce)*smoothstep(1.,20.,above);
      `,
          )
          .replace(
            '#include <fog_fragment>',
            `
        float interior=smoothstep(0.,18.,depth);
        vec3 mist=mix(fogColor,vec3(.07,.095,.245),interior);
        gl_FragColor.rgb=mix(gl_FragColor.rgb,mist,1.-exp(-.000126*vFogDepth*vFogDepth));
      `,
          );
    };
  }
  function finish() {
    // Store soft ground contact in the alpha channel of the same baked map.
    ctx.globalCompositeOperation = 'destination-out';
    for (const { x, d, r, amount } of shadows) {
      const g = ctx.createRadialGradient(x, d, 0, x, d, r);
      g.addColorStop(0, 'black');
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.globalAlpha = amount;
      ctx.fillRect(x - r, d - r, r * 2, r * 2);
    }
    shadows.length = 0;
    lightMap.needsUpdate = true;
    const geometry = new THREE.PlaneGeometry(2, 2);
    const mat = new THREE.ShaderMaterial({
      uniforms: { time },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      vertexShader: `
        uniform float time;
        varying vec2 coords;
        varying vec3 glow;
        void main(){
          vec4 origin=modelViewMatrix*vec4(instanceMatrix[3].xyz,1.);
          coords=position.xy;
          float wave=.93+.07*sin(time*1.4+instanceMatrix[3].x*6.);
          glow=instanceColor*wave*(1.-smoothstep(48.,98.,-origin.z));
          origin.xy+=coords*vec2(instanceMatrix[0].x,instanceMatrix[1].y);
          gl_Position=projectionMatrix*origin;
        }`,
      fragmentShader: `
        varying vec2 coords;
        varying vec3 glow;
        void main(){
          float r=length(coords);
          float f=pow(max(0.,1.-r),3.);
          gl_FragColor=vec4(glow,f);
          #include <colorspace_fragment>
        }`,
    });
    const mesh = new THREE.InstancedMesh(geometry, mat, halos.length);
    const matrix = new THREE.Matrix4();
    halos.forEach(({ point, r, color, aspect }, i) => {
      mesh.setMatrixAt(i, matrix.makeScale(r, r * aspect, 1).setPosition(point));
      mesh.setColorAt(i, color);
    });
    root.add(mesh);
    halos.length = 0;
  }
  return { time, spill, halo, shade, illuminate, finish };
}
