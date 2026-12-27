import { armMesh, elbowFrame, softwareArm, xs, ys } from "./arm.js?v=arm7";
import { W, H, leftGrip } from "./wardrobe.js?v=detail1";
import { handTile, wrist } from "./hand.js?v=arm5";
import { blinkPatch, eyeTile } from "./blink.js?v=1";
import { hairMotion, hairShader } from "./hair-motion.js?v=2";
import { ribbons, softwareHair, strandsFor } from "./hair-strands.js?v=2";

export function blinkAt(ms, reduced) {
  if (reduced) return 0;
  const t = ms % 10700;
  const age = t < 5200 ? t - 3270 : t < 8500 ? t - 7370 : t - 9920;
  if (age < 0 || age > 204) return 0;
  const u = age < 82 ? age / 82 : (204 - age) / 122;
  return u * u * (3 - 2 * u);
}

// Sing using a small strip from the current portrait. The smile corners
// stay anchored. The lower lip moves down by up to six studio pixels.
const lipFrames = 16;
function singingFrames(head) {
  const bounds = [474, 254, 72, 42],
    scale = head.map.width / head.bounds[2];
  const strip = document.createElement("canvas");
  const w = 216,
    h = 126;
  strip.width = w;
  strip.height = h * lipFrames;
  const g = strip.getContext("2d");
  // Each tone has slightly different paint. Follow the darkest point in
  // a narrow band around the smile rather than drawing a second outline.
  g.drawImage(
    head.map,
    (bounds[0] - head.bounds[0]) * scale,
    bounds[1] * scale,
    bounds[2] * scale,
    bounds[3] * scale,
    0,
    0,
    w,
    h,
  );
  const pixels = g.getImageData(0, 0, w, h).data;
  const line = [];
  for (let j = 0; j < w; j++) {
    const x = j / 3;
    const center = Math.round(
      3 * (19.25 - 0.085 * (x - 31) - 0.0042 * (x - 31) ** 2 - 0.5 * Math.cos((x - 32) * 0.21)),
    );
    let best = Infinity;
    for (let row = center - 9; row <= center + 9; row++) {
      const n = (row * w + j) * 4;
      const shade = pixels[n] + pixels[n + 1] + pixels[n + 2];
      if (shade < best) {
        best = shade;
        line[j] = (row + 0.5) / 3;
      }
    }
  }
  const seam = (x) => {
    const j = Math.round(x * 3);
    return (
      (line[j - 3] +
        line[j - 2] +
        line[j - 1] +
        line[j] +
        line[j + 1] +
        line[j + 2] +
        line[j + 3]) /
      7
    );
  };
  g.clearRect(0, 0, w, h);
  for (let i = 1; i < lipFrames; i++) {
    const open = i / (lipFrames - 1);
    g.save();
    g.translate(0, i * h);
    g.scale(3, 3);
    g.beginPath();
    g.rect(0, 0, 72, 42);
    g.clip();
    // Trace the painted lip line. Copy the lower lip back through a tapered
    // opening, fading the displacement to zero at the chin and corners.
    const depth = (x) => 6.3 * open * Math.max(0, 1 - ((x - 35) / 26) ** 2);
    const gap = new Path2D();
    for (let x = 9; x <= 61; x++) gap.lineTo(x, seam(x) - 0.3);
    for (let x = 61; x >= 9; x--) gap.lineTo(x, seam(x) + depth(x) + 1.05);
    gap.closePath();
    const shade = g.createLinearGradient(35, 17, 36, 25);
    shade.addColorStop(0, "#5a1a25");
    shade.addColorStop(0.65, "#902937");
    shade.addColorStop(1, "#dc6e70");
    g.fillStyle = shade;
    g.fill(gap);
    g.save();
    g.clip(gap);
    const teeth = g.createLinearGradient(12, 0, 57, 0);
    teeth.addColorStop(0, "#f8c6b100");
    teeth.addColorStop(0.27, "#ffeedb");
    teeth.addColorStop(0.72, "#fff4e6");
    teeth.addColorStop(1, "#ffd3b500");
    g.fillStyle = teeth;
    g.globalAlpha = Math.min(1, open * 1.9);
    g.beginPath();
    for (let x = 12; x <= 57; x++) g.lineTo(x, seam(x) + depth(x) * 0.34 - 0.12);
    g.lineTo(57, 8);
    g.lineTo(12, 8);
    g.fill();
    g.restore();
    for (let column = 27; column < 183; column++) {
      const x = column / 3;
      const y = seam(x) + 0.6,
        delta = depth(x);
      // Narrow columns avoid bending the rest of the face as she sings.
      g.drawImage(
        head.map,
        (bounds[0] - head.bounds[0] + x) * scale,
        (bounds[1] + y) * scale,
        scale / 3,
        (40 - y) * scale,
        x,
        y + delta,
        1 / 3,
        40 - y - delta,
      );
    }
    g.restore();
  }
  return { kind: "voice", map: strip, bounds };
}
const lips = new WeakMap();
function withVoice(parts) {
  const stack = [];
  for (const part of parts) {
    stack.push(part);
    if (part.kind === "head") {
      if (!lips.has(part.map)) lips.set(part.map, singingFrames(part));
      stack.push(lips.get(part.map));
    }
  }
  return stack;
}

const lids = `
uniform float blink, mouth;
uniform sampler2D eyePaint;
vec3 eyelid(vec3 skin,vec2 p){
 vec2 uv=(p-vec2(${eyeTile.x},${eyeTile.y}))*${eyeTile.scale}/vec2(${eyeTile.width}.,${eyeTile.height}.);
 if(any(lessThan(uv,vec2(0.))) || any(greaterThanEqual(uv,vec2(1.))))return skin;
 vec4 lid=textureLod(eyePaint,uv,log2(${eyeTile.scale}/scale));
 return skin*(1.-lid.a)+lid.rgb;
}
`;

// The stage uses a single front projection. Coordinates, joint pivots and
// all textures share the wardrobe canvas. Only the sleeve rigs can lift
// away from the torso. The head moves as a rigid unit down to the jaw.
const vertex = `#version 300 es
layout(location=0) in vec2 uv;
layout(location=1) in vec3 armField;
layout(location=2) in vec4 fiber;
out vec4 tint;
${hairShader}
uniform vec4 bounds, joints, elbow;
uniform bool crossing;
out vec3 fold;
uniform vec3 body;
uniform vec2 viewport;
uniform float scale, floorY, centerX, hem, breeze, reach;
uniform highp int piece;
out vec2 tex;
centroid out vec2 coveredTex;
vec2 pivot(vec2 p,vec2 origin,float a){
  float c=cos(a),s=sin(a);
  return origin+mat2(c,s,-s,c)*(p-origin);
}

void main(){
  tex=uv;
  coveredTex=uv;
  tint=fiber;
  vec2 base=piece==10 ? uv : bounds.xy+uv*bounds.zw;
  vec2 p=base+armField.xy;
  vec2 d=p-elbow.xy;
  fold=vec3(dot(d,elbow.zw),dot(d,vec2(-elbow.w,elbow.z)),smoothstep(1.2,1.95,joints.y));
  float y=base.y,x=base.x,arm=armField.z;
  // The far arm is partly hidden behind the waist. Keep the upper
  // sleeve rooted and let its forearm counterbalance the dance.
  if((piece==6||piece==2)&&x>568.&&y>560.&&y<958.){
    float free=smoothstep(580.,627.,x)*smoothstep(578.,699.,y);
    p=pivot(p,vec2(608.,626.),-reach*free);
    arm=max(arm,free);
  }
  if(piece==8){
    // Move the entire bag with the far hand. Counter-rotate about the grip
    // so gravity keeps the bag nearly vertical as the elbow swings.
    p=pivot(p,vec2(${leftGrip[0]}.,${leftGrip[1]}.),.85*(reach+body.x));
    p=pivot(p,vec2(608.,626.),-reach);
    arm=1.;
  }
  if(piece==4||piece==3)p.x+=hem*smoothstep(692.,1050.,y);
  if(piece==5){
    // Let the ends of the hair respond independently of the face.
    float ends=(1.-smoothstep(389.,429.,x))*smoothstep(251.,315.,y);
    float crown=(1.-smoothstep(40.,114.,y))*.23;
    p.x+=breeze*(ends+crown);
  }
  float neck=1.-smoothstep(321.,376.,y);
  if(piece==9 || piece==10){
    vec2 delta=hairOffset(base);
    p+=delta;
    // The reflection shifts slightly as a lock turns under the lights.
    // Follow the bend of the lock and the tilt of the head.
    float bend=(hairOffset(base+vec2(0.,32.)).x-delta.x)/32.;
    float slope=bend+body.x+joints.w*neck;
    float arc=y+0.00135*(x-470.)*(x-470.);
    float phase=arc*.024+(x-470.)*.003;
    if(piece==9)tint.x=clamp(0.11*(sin(phase+2.9*slope)-sin(phase)), -.115,.115);
    // Spread the head rotation into the lengths, without shearing the
    // outline at the narrow neck joint used by the face.
    float outer=smoothstep(95.,230.,abs(x-480.));
    neck=mix(neck,1.-smoothstep(252.,540.,y),outer);
  }
  p=pivot(p,vec2(480.,346.),-joints.w*neck);
  float upper=max(arm,1.-smoothstep(622.,955.,y));
  p=pivot(p,vec2(487.,739.),-body.x*upper);
  p+=body.yz*max(arm,1.-smoothstep(670.,1410.,y));
  vec2 screen=vec2(viewport.x*.5+(p.x-centerX)*scale,floorY+(p.y-1672.)*scale);
  // The hand and cuff sweep in front of the hanging hair during a lift.
  float raised=crossing ? smoothstep(1.02,1.67,joints.y) : 0.;
  float depth=-armField.z*smoothstep(490.,610.,y)*raised;
  if(piece==9 || piece==10)depth=-0.5;
  gl_Position=vec4(screen/viewport*vec2(2.,-2.)+vec2(-1.,1.),depth,1.);
}`;
const fragment = `#version 300 es
precision highp float;
in vec2 tex;
centroid in vec2 coveredTex;
in vec3 fold;
in vec4 tint;
uniform sampler2D paint, handPaint;
uniform bool turning;
uniform float scale;
uniform highp int piece;
uniform vec4 bounds;
out vec4 color;
${lids}
void main(){
  if(piece==10){
    color=vec4(tint.rgb*tint.a,tint.a);
    return;
  }
  // A heavily bent elbow compresses its inner edge. Implicit UV
  // derivatives there would sample a distant mip, leaking through
  // the border. Filter at the actual painted resolution of the doll.
  vec2 sampleAt=piece==7 ? vec2(tex.x,(tex.y+mouth)/${lipFrames}.) : tex;
  // A fractional mip bias keeps fine stitches and patterns readable when
  // downsampling fabric. Do not sharpen skin, hair or the animated mouth.
  float lod=log2(float(textureSize(paint,0).x)/(bounds.z*scale));
  bool fabric=piece==0||piece==2||piece==3||piece==4;
  vec4 ink=textureLod(paint,sampleAt,fabric ? max(0.,lod-.32) : lod);
  if(piece==9){
    float value=dot(ink.rgb,vec3(.25,.6,.15));
    float sheen=smoothstep(.04,.57,value)*(1.-smoothstep(.78,1.,value));
    ink.rgb+=tint.x*sheen*ink.a*vec3(1.,.94,.88);
  }
  if(piece==1 && turning){
    vec2 tile=(bounds.zw*tex-vec2(${wrist.x},${wrist.y}))/vec2(${wrist.width},${wrist.height});
    if(all(greaterThanEqual(tile,vec2(0.))) && all(lessThan(tile,vec2(1.))))
      ink=textureLod(handPaint,tile,log2(1./scale));
  }
  // Only solid arm pixels occlude the hair. A transparent sleeve fringe
  // must not punch a pale halo into the lock behind it.
  if(ink.a<.001 || (gl_FragCoord.z<.25 && ink.a<.5))discard;
  if(piece==1 && fold.z>0. && fold.y>-24. && fold.y<39. && abs(fold.x)<26.){
    float v=fold.y, u=fold.x+.005*v*v;
    // Thin triangles can extrapolate a skin texel into empty space
    // under MSAA. Reject it if the covered portion is transparent.
    if(textureLod(paint,coveredTex,0.).a<.001) discard;
    float fade=fold.z*(1.-smoothstep(0.,39.,v))*smoothstep(-8.,-2.,v);
    float shade=fade*(.54*exp(-u*u/1.1)+.17*exp(-(u-3.)*(u-3.)/57.));
    ink.rgb*=1.-vec3(.66,1.,.95)*shade;
  }
  if(piece==5 && blink>0.) ink.rgb=eyelid(ink.rgb, bounds.xy + bounds.zw*tex);
  color=ink;
}`;

function rig(part) {
  if (part.kind === "head") return 5;
  if (part.kind === "voice") return 7;
  if (part.kind === "body") return 1;
  if (part.kind === "forearm") return 6;
  if (part.kind === "bags") return 8;
  if (part.kind === "hair") return 9;
  if (part.sleeve === "long") return 2;
  if (part.id === "navy-sailor-pleated-dress") return 3;
  if (
    part.kind === "lining" ||
    part.kind === "dresses" ||
    (part.kind === "bottoms" && !part.trousers)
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
      "scale",
      "floorY",
      "centerX",
      "viewport",
      "bounds",
      "joints",
      "elbow",
      "body",
      "breeze",
      "locks[0]",
      "blink",
      "mouth",
      "handPaint",
      "eyePaint",
      "turning",
      "crossing",
      "piece",
      "hem",
      "reach",
    ].map((k) => [k, gl.getUniformLocation(program, k)]),
  );
}

// Reuse one grid for all layers. Grid vertices coincide across seams.
function grid(gl) {
  const cols = xs.length - 1,
    rows = ys.length - 1;
  const coords = new Float32Array((cols + 1) * (rows + 1) * 2);
  const indices = new Uint16Array(rows * cols * 6);
  let n = 0;
  for (let y = 0; y <= rows; y++)
    for (let x = 0; x <= cols; x++) {
      const i = y * (cols + 1) + x,
        j = i + cols + 1;
      coords[2 * i] = xs[x] / W;
      coords[2 * i + 1] = ys[y] / H;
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
  const jointBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, jointBuffer);
  gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);
  const strandGrid = gl.createVertexArray();
  const strandBuffer = gl.createBuffer();
  gl.bindVertexArray(strandGrid);
  gl.bindBuffer(gl.ARRAY_BUFFER, strandBuffer);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 24, 0);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 24, 8);
  gl.enableVertexAttribArray(2);
  gl.bindVertexArray(null);
  gl.bindBuffer(gl.ARRAY_BUFFER, jointBuffer);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  // Only rebuild the small hand's mipmaps when fingers move. Keep the
  // original body texture untouched for rest and interrupted gestures.
  const palmTexture = gl.createTexture();
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, palmTexture);
  const levels = 1 + Math.floor(Math.log2(Math.max(wrist.width, wrist.height)));
  gl.texStorage2D(gl.TEXTURE_2D, levels, gl.RGBA8, wrist.width, wrist.height);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.uniform1i(loc.handPaint, 1);
  gl.activeTexture(gl.TEXTURE2);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texStorage2D(
    gl.TEXTURE_2D,
    1 + Math.floor(Math.log2(eyeTile.width)),
    gl.RGBA8,
    eyeTile.width,
    eyeTile.height,
  );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.uniform1i(loc.eyePaint, 2);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.activeTexture(gl.TEXTURE0);
  let layers = [];
  return {
    wear(parts) {
      // Cosmetic changes replace only the portrait and singing frames.
      const previous = new Map(layers.map((item) => [item.source, item]));
      layers = withVoice(parts).map((part) => {
        const same = previous.get(part);
        if (same) {
          previous.delete(part);
          return same;
        }
        const texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, part.map);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        return {
          source: part,
          strands: strandsFor(part),
          texture,
          hand: part.kind === "body" ? handTile(part.map) : null,
          solve: armMesh(part),
          piece: rig(part),
          bounds: part.bounds ?? [0, 0, W, H],
        };
      });
      for (const item of previous.values()) gl.deleteTexture(item.texture);
    },
    draw(scale, floorY, centerX, bones, body, hem, wind, blink, lift, reach, mouth, palm, hair) {
      const { width, height } = gl.canvas;
      if (hair) gl.uniform2fv(loc["locks[0]"], hair.field);
      gl.viewport(0, 0, width, height);
      const crossing = !!hair && bones[1] > 1.02;
      gl.uniform1i(loc.crossing, crossing);
      gl.clear(gl.COLOR_BUFFER_BIT | (crossing ? gl.DEPTH_BUFFER_BIT : 0));
      gl.uniform2f(loc.viewport, width, height);
      gl.uniform1f(loc.scale, scale);
      gl.uniform1f(loc.floorY, floorY);
      gl.uniform1f(loc.centerX, centerX);
      gl.uniform4fv(loc.joints, bones);
      gl.uniform4fv(loc.elbow, elbowFrame(bones));
      gl.uniform3fv(loc.body, body);
      gl.uniform1f(loc.hem, hem);
      gl.uniform1f(loc.reach, reach);
      gl.uniform1f(loc.breeze, hair ? 0 : wind);
      gl.uniform1f(loc.blink, blink);
      gl.uniform1f(loc.mouth, mouth);
      const turning = palm?.[0] > 0;
      gl.uniform1i(loc.turning, turning);

      for (const layer of layers) {
        if (layer.piece === 7 && !mouth) continue;
        if (crossing && (layer.solve || layer.piece === 9)) {
          gl.enable(gl.DEPTH_TEST);
          gl.depthFunc(layer.solve ? gl.ALWAYS : gl.LEQUAL);
        }
        if (layer.solve) {
          gl.enableVertexAttribArray(1);
          gl.bufferData(gl.ARRAY_BUFFER, layer.solve(bones, lift, palm), gl.DYNAMIC_DRAW);
        } else gl.disableVertexAttribArray(1);
        gl.uniform4fv(loc.bounds, layer.bounds);
        gl.uniform1i(loc.piece, layer.piece);
        gl.bindTexture(gl.TEXTURE_2D, layer.texture);
        if (layer.piece === 5 && blink > 0) {
          gl.activeTexture(gl.TEXTURE2);
          gl.texSubImage2D(
            gl.TEXTURE_2D,
            0,
            0,
            0,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            blinkPatch(layer.source, blink),
          );
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.activeTexture(gl.TEXTURE0);
        }
        if (turning && layer.hand?.update(palm)) {
          gl.activeTexture(gl.TEXTURE1);
          gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, layer.hand.canvas);
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.activeTexture(gl.TEXTURE0);
        }
        gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
        if (hair?.active && layer.strands?.hairs.length) {
          const data = ribbons(layer.strands, hair, scale);
          gl.bindVertexArray(strandGrid);
          gl.bindBuffer(gl.ARRAY_BUFFER, strandBuffer);
          gl.bufferData(gl.ARRAY_BUFFER, data, gl.STREAM_DRAW);
          gl.uniform1i(loc.piece, 10);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, data.length / 6);
          gl.bindVertexArray(null);
          gl.bindBuffer(gl.ARRAY_BUFFER, jointBuffer);
        }
        if (crossing && (layer.solve || layer.piece === 9)) gl.disable(gl.DEPTH_TEST);
      }
    },
  };
}

// Keep the high-resolution portrait and the same articulated sleeve
// when WebGL is unavailable. Whole-body motion is simplified here.
function canvasRenderer(canvas) {
  const g = canvas.getContext("2d", { willReadFrequently: true });
  let stack = [];
  const pivot = (x, y, r) => {
    g.translate(x, y);
    g.rotate(r);
    g.translate(-x, -y);
  };
  return {
    wear(parts) {
      stack = withVoice(parts).map((part) => {
        if (part.kind === "hair") return { ...part, flow: softwareHair(part) };
        const solve = armMesh(part);
        const hand = part.kind === "body" ? handTile(part.map) : null;
        return solve ? { ...part, arm: softwareArm(part.map, solve, hand) } : part;
      });
    },
    draw(scale, floorY, centerX, bones, body, hem, wind, blink, lift, reach, mouth, palm, hair) {
      g.resetTransform();
      g.imageSmoothingQuality = "high";
      g.clearRect(0, 0, canvas.width, canvas.height);
      g.translate(canvas.width / 2, floorY);
      g.scale(scale, scale);
      g.translate(-centerX, -H);
      pivot(W / 2, H, -body[0] * 0.24 + body[1] / H);
      g.translate(0, body[2] * 0.35);
      const raised = hair && bones[1] > 1.345 ? [] : null;
      for (const part of stack) {
        g.save();
        if (part.kind === "head" || part.kind === "voice" || part.kind === "hair")
          pivot(480, 346, -bones[3] * 0.52);
        const moving = bones[0] || bones[1] || bones[2] || (part.kind === "body" && palm?.[0]);
        const { map, bounds = [0, 0, W, H] } =
          part.arm && moving ? part.arm(bones, lift, palm, raised) : part;
        if (part.kind === "voice") {
          const height = map.height / lipFrames;
          if (mouth) g.drawImage(map, 0, mouth * height, map.width, height, ...bounds);
        } else if (part.flow && hair?.active) part.flow(g, hair, bones[3] * 0.52);
        else g.drawImage(map, ...bounds);
        if (part.kind === "head" && blink > 0) {
          const { x, y, width, height, scale } = eyeTile;
          g.drawImage(blinkPatch(part, blink), x, y, width / scale, height / scale);
        }
        g.restore();
        if (raised?.length && part.kind === "hair") {
          // Draw only the already posed forearm above the falling locks.
          g.save();
          for (const layer of raised) g.drawImage(layer.map, layer.x, 0);
          g.restore();
        }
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
    centerX = W / 2,
    parts = [],
    closedCuff = false,
    hair,
    last;
  function draw(action, now, reduced) {
    last = [action, now, reduced];
    const breath = reduced ? 0 : Math.sin(now * 0.00165);
    const wind = reduced ? 0 : Math.sin(now * 0.0022) * 2.8 + Math.sin(now * 0.0041);
    const bones = action?.bones ?? [0, 0, 0, 0];
    const [lean, x, y] = action?.body ?? [0, 0, 0];
    const body = [lean, x, y - 2.2 * breath];
    hair?.update(now, bones, body, reduced);
    paint.draw(
      scale,
      floorY,
      centerX,
      bones,
      body,
      closedCuff ? 0 : (action?.hem ?? 0),
      wind,
      blinkAt(now, reduced),
      action?.lift ?? 0,
      closedCuff ? 0 : (action?.reach ?? 0),
      Math.round((action?.mouth ?? 0) * (lipFrames - 1)),
      action?.palm,
      hair,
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
      // These coat sleeves and skirts are painted as one continuous piece.
      // Their far wrist stays with the hip during the counter-swing.
      closedCuff = layers.some((p) => p.kind === "dresses" && p.sleeve === "long");
      hair = hairMotion(layers, hair);
      parts = layers;
      paint.wear(parts);
    },
    resize(h, foot, center = W / 2) {
      scale = h / H;
      floorY = foot;
      centerX = center;
    },
    draw,
  };
}
