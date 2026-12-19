import { W, H } from "./wardrobe.js?v=front1";

export function blinkAt(ms, reduced) {
  if (reduced) return 0;
  const t = ms % 10700;
  const age = t < 5200 ? t - 3270 : t < 8500 ? t - 7370 : t - 9920;
  if (age < 0 || age > 204) return 0;
  const u = age < 82 ? age / 82 : (204 - age) / 122;
  return u * u * (3 - 2 * u);
}

const lids = `
// The lid slides over the unmodified iris. Each eye has its own canthus,
// lash curve and aperture, measured on the original portrait tile.
uniform float blink;
vec3 eyelid(vec3 skin,vec2 p){
 if(blink<=0. || p.y>227. || p.y<171. || p.x<409. || p.x>574.)return skin;
 bool left=p.x<500.;
 float u=left?(482.-p.x)/51.:(p.x-525.)/41.;
 if(u<-.05||u>1.4)return skin;
 float t=clamp(u,0.,1.);
 float arc=sin(3.14159*t);
 float corner=left?mix(212.,211.,t):mix(206.,191.,t);
 float bottom=corner+arc*(left?7.:6.);
 float top=corner-arc*(left?15.:14.)-3.*t;
 float h=mix(top,bottom,blink);
 float wing=max(u-1.,0.);
 h-=wing*(left?15.:21.);
 float height=p.y-h;
 float density=smoothstep(-.02,.104,u)*(1.-smoothstep(1.,left?1.34:1.094,u));
 float blend=smoothstep(-.075,.051,u)*(1.-smoothstep(left?1.29:1.032,left?1.43:1.192,u));
 float fold=left?mix(198.,193.,t)-7.*arc:mix(186.,173.,t)-7.*arc;
 float mask=blend*smoothstep(fold-3.,fold+3.,p.y)*(1.-smoothstep(-.8+blink*5.,1.+blink*7.,height-wing*38.-smoothstep(.8,1.,u)*1.7));
 // Shade the lid from the wearer's own skin and preserve the lash line.
 vec2 cheek=vec2(left?449.:541.,left?232.:220.);
 vec3 tone=textureLod(paint,(cheek-vec2(288.,0.))/vec2(352.,360.),0.).rgb;
 vec3 lid=tone*vec3(1.022,1.035,1.035);
 lid*=1.-vec3(.14,.25,.25)*exp(-abs(height)/4.);
 lid+=.06*arc*exp(-abs(height+9.)*.26);
 float lash=(1.-smoothstep(.5,2.2+1.45*t,abs(height+1.)))*density;
 float flick=sin(43.*u-height*.54-.03*height*height);
 lash=max(lash,smoothstep(.53,1.,flick)*smoothstep(-.5,1.,height)*(1.-smoothstep(.5,5.3,height))*smoothstep(.3,.92,u)*density*.94);
 lid*=1.-vec3(.045,.099,.11)*exp(-abs(p.y-(fold+5.))*.67)*arc;
 vec3 closed=mix(skin,lid,mask);
 closed=mix(closed,vec3(.103,.036,.035),lash);
 return mix(skin,closed,smoothstep(0.,.16,blink));
}
`;

// The stage uses a single front projection. Coordinates, joint pivots and
// all textures share the wardrobe canvas. Only the sleeve rigs can lift
// away from the torso. The head moves as a rigid unit down to the jaw.
const vertex = `#version 300 es
layout(location=0) in vec2 uv;
uniform vec4 bounds, joints;
uniform vec3 body;
uniform vec2 viewport;
uniform float scale, floorY, hem, breeze, lift;
uniform highp int piece;
out vec2 tex;
vec2 pivot(vec2 p,vec2 origin,float a){
  float c=cos(a),s=sin(a);
  return origin+mat2(c,s,-s,c)*(p-origin);
}
void main(){
  tex=uv;
  vec2 base=bounds.xy+uv*bounds.zw;
  vec2 p=base;
  float y=base.y, x=base.x;
  float arm=0.;
  if(piece>=1 && piece<=3 && y>365. && y<1030.){
    float inner=mix(379.,piece==2?333.:311.,smoothstep(640.,835.,y));
    float border=mix(42.,5.,smoothstep(440.,540.,y));
    arm=(1.-smoothstep(inner-border,inner+border,x))*smoothstep(378.,483.,y);
    if(piece==3)arm*=1.-smoothstep(560.,615.,y);
    // Follow the anatomical joint chain from the fingers inward. A
    // continuous bend at the elbow keeps the sleeve cuff with the wrist.
    p=pivot(p,vec2(265.,842.),joints.z*smoothstep(811.,874.,y));
    // The elbow leads the wave. Project the forearm's reach while
    // lifting it, without shortening the hand or changing the camera.
    p+=vec2(21.,-84.)*lift*clamp((y-627.)/210.,0.,1.);
    p=pivot(p,vec2(324.,622.),joints.y*smoothstep(568.,677.,y));
    p=pivot(p,vec2(353.,428.),joints.x);
    p=mix(base,p,arm);
  }
  if(piece==4||piece==3)p.x+=hem*smoothstep(692.,1050.,y);
  if(piece==5){
    // Let the ends of the hair respond independently of the face.
    float ends=(1.-smoothstep(389.,429.,x))*smoothstep(251.,315.,y);
    float crown=(1.-smoothstep(40.,114.,y))*.23;
    p.x+=breeze*(ends+crown);
  }
  float neck=1.-smoothstep(321.,376.,y);
  p=pivot(p,vec2(480.,346.),-joints.w*neck);
  float upper=max(arm,1.-smoothstep(622.,955.,y));
  p=pivot(p,vec2(487.,739.),-body.x*upper);
  p+=body.yz*max(arm,1.-smoothstep(670.,1410.,y));
  vec2 screen=vec2(viewport.x*.5+(p.x-470.5)*scale,floorY+(p.y-1672.)*scale);
  gl_Position=vec4(screen/viewport*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
}`;
const fragment = `#version 300 es
precision highp float;
in vec2 tex;
uniform sampler2D paint;
uniform highp int piece;
uniform vec4 bounds;
out vec4 color;
${lids}
void main(){
  vec4 ink=texture(paint,tex);
  if(ink.a<.001)discard;
  if(piece==5 && blink>0.) ink.rgb=eyelid(ink.rgb, bounds.xy + bounds.zw*tex);
  color=ink;
}`;

function rig(part) {
  if (part.kind === "head") return 5;
  if (part.kind === "body" || part.id === "black-moto-jacket") return 1;
  if (part.id === "blue-puff") return 2;
  if (part.id === "navy-sailor-pleated-dress") return 3;
  if (
    part.kind === "lining" ||
    part.kind === "dresses" ||
    (part.kind === "bottoms" && part.id !== "denim-flares")
  )
    return 4;
  return 0;
}

function programFor(gl) {
  const program = gl.createProgram();
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  return Object.fromEntries(
    [
      "lift",
      "scale",
      "floorY",
      "viewport",
      "bounds",
      "joints",
      "body",
      "breeze",
      "blink",
      "piece",
      "hem",
    ].map((k) => [k, gl.getUniformLocation(program, k)]),
  );
}

// Reuse one grid for all layers. Grid vertices coincide across seams.
function grid(gl) {
  const cols = 152,
    rows = 264;
  const coords = new Float32Array((cols + 1) * (rows + 1) * 2);
  const indices = new Uint16Array(rows * cols * 6);
  let n = 0;
  for (let y = 0; y <= rows; y++)
    for (let x = 0; x <= cols; x++) {
      const i = y * (cols + 1) + x,
        j = i + cols + 1;
      coords[2 * i] = x / cols;
      coords[2 * i + 1] = y / rows;
      if (x < cols && y < rows) {
        indices.set([i, j, i + 1, i + 1, j, j + 1], n);
        n += 6;
      }
    }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, coords, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  return n;
}
function renderer(gl) {
  const loc = programFor(gl),
    count = grid(gl);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  let layers = [];
  return {
    wear(parts) {
      for (const item of layers) gl.deleteTexture(item.texture);
      layers = parts.map((part) => {
        const texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, part.map);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        return { texture, piece: rig(part), bounds: part.bounds ?? [0, 0, W, H] };
      });
    },
    draw(scale, floorY, bones, body, hem, wind, blink, lift) {
      const { width, height } = gl.canvas;
      gl.viewport(0, 0, width, height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(loc.viewport, width, height);
      gl.uniform1f(loc.scale, scale);
      gl.uniform1f(loc.floorY, floorY);
      gl.uniform4fv(loc.joints, bones);
      gl.uniform3fv(loc.body, body);
      gl.uniform1f(loc.hem, hem);
      gl.uniform1f(loc.breeze, wind);
      gl.uniform1f(loc.blink, blink);
      gl.uniform1f(loc.lift, lift);
      for (const layer of layers) {
        gl.uniform4fv(loc.bounds, layer.bounds);
        gl.uniform1i(loc.piece, layer.piece);
        gl.bindTexture(gl.TEXTURE_2D, layer.texture);
        gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
      }
    },
  };
}

// Canvas-only devices still use the same layered art and emote clock.
// Isolate the hand and its sleeve together so the cuffs follow the wrist.
function canvasRenderer(canvas) {
  const g = canvas.getContext("2d");
  let stack = [];
  const pivot = (x, y, r) => {
    g.translate(x, y);
    g.rotate(r);
    g.translate(-x, -y);
  };
  function drawPart({ map, bounds = [0, 0, W, H] }) {
    g.drawImage(map, ...bounds);
  }
  return {
    wear(parts) {
      stack = parts.map((part) => {
        const type = rig(part);
        if (type < 1 || type > 3) return part;
        // The circular caps overlap at the shoulder, elbow and wrist.
        // Cut the background with the path itself, including edge alpha.
        const edge = type === 2 ? 332 : 312;
        const limb = new Path2D(
          `M165 432L305 432Q326 395 356 400Q387 403 386 436L379 544L371 635L${edge} 821L305 1013H165Z`,
        );
        const sleeve = document.createElement("canvas");
        sleeve.width = W;
        sleeve.height = H;
        const ctx = sleeve.getContext("2d");
        const extent = type === 3 ? 580 : 1015;
        ctx.clip(limb);
        ctx.drawImage(part.map, 0, 0, W, extent, 0, 0, W, extent);
        const torso = document.createElement("canvas");
        torso.width = W;
        torso.height = H;
        const rest = torso.getContext("2d");
        rest.drawImage(part.map, 0, 0);
        rest.beginPath();
        rest.rect(0, 0, W, extent);
        rest.clip();
        rest.globalCompositeOperation = "destination-out";
        rest.fill(
          new Path2D(
            `M165 426L303 426Q340 447 355 466 Q365 479 379 515L386 567L371 635L${edge} 821L305 1013H165Z`,
          ),
        );
        return { ...part, original: part.map, map: torso, sleeve };
      });
    },
    draw(scale, floorY, bones, body, hem, wind, blink, lift) {
      g.resetTransform();
      g.clearRect(0, 0, canvas.width, canvas.height);
      g.translate(canvas.width / 2, floorY);
      g.scale(scale, scale);
      g.translate(-W / 2, -H);
      pivot(W / 2, H, -body[0] * 0.24 + body[1] / H);
      g.translate(0, body[2] * 0.35);
      for (const part of stack) {
        g.save();
        if (part.kind === "head") pivot(480, 346, -bones[3] * 0.52);
        if (part.sleeve && bones[0]) {
          drawPart(part);
          function section(path, top, h) {
            g.save();
            g.clip(new Path2D(path));
            g.drawImage(part.sleeve, 145, top, 258, h, 145, top, 258, h);
            g.restore();
          }
          pivot(353, 428, bones[0]);
          section("M160 351H400V589H362C362 675 286 675 286 589H160Z", 355, 310);
          pivot(324, 622, bones[1]);
          g.save();
          g.translate(324, 627);
          g.transform(1, 0, lift * 0.1, 1 - lift * 0.4, 0, 0);
          g.translate(-324, -627);
          section("M284 639C284 568 364 568 364 639L313 828Q260 902 217 825Z", 573, 312);
          g.restore();
          g.translate(21 * lift, -84 * lift);
          pivot(265, 842, bones[2]);
          section("M230 851C230 808 305 808 305 851V1010H168V851Z", 810, 206);
        } else if (part.sleeve) g.drawImage(part.original, 0, 0);
        else drawPart(part);
        g.restore();
      }
    },
  };
}

export function createModel(canvas) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  let paint = gl ? renderer(gl) : canvasRenderer(canvas);
  let scale = 1,
    floorY = H,
    parts = [],
    last;
  function draw(action, now, reduced) {
    last = [action, now, reduced];
    const breath = reduced ? 0 : Math.sin(now * 0.00165);
    const wind = reduced ? 0 : Math.sin(now * 0.0022) * 2.8 + Math.sin(now * 0.0041);
    const bones = action?.bones ?? [0, 0, 0, 0];
    const [lean, x, y] = action?.body ?? [0, 0, 0];
    paint.draw(
      scale,
      floorY,
      bones,
      [lean, x, y - 2.2 * breath],
      action?.hem ?? 0,
      wind,
      blinkAt(now, reduced),
      action?.lift ?? 0,
    );
  }
  if (gl) {
    canvas.addEventListener("webglcontextlost", (e) => e.preventDefault());
    canvas.addEventListener("webglcontextrestored", () => {
      paint = renderer(gl);
      paint.wear(parts);
      if (last) draw(...last);
    });
  }
  return {
    wear(layers) {
      parts = layers;
      paint.wear(parts);
    },
    resize(h, foot) {
      scale = h / H;
      floorY = foot;
    },
    draw,
  };
}
