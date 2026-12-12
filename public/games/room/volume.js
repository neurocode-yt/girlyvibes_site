import { makeOrbit } from "./orbit.js";
import { W, H } from "./wardrobe.js";

// Cross sections in wardrobe coordinates: height, axis, horizontal radius,
// front-to-back radius, and distance forward. Limbs follow the crossed pose.
const sections = [
  [
    [0, 463, 42, 30, 0],
    [72, 464, 126, 104, 0],
    [161, 467, 141, 125, 0],
    [235, 476, 119, 106, 3],
    [301, 488, 74, 70, 7],
    [330, 483, 48, 46, 0],
    [362, 477, 54, 48, 0],
    [415, 472, 151, 75, 0],
    [500, 485, 150, 104, 0],
    [610, 502, 96, 74, 0],
    [676, 496, 112, 83, 0],
    [810, 495, 157, 104, 0],
    [905, 496, 142, 95, 0],
    [998, 496, 100, 58, 0],
  ],
  [
    [390, 370, 37, 35, 0],
    [466, 348, 43, 43, 0],
    [630, 324, 33, 31, 2],
    [800, 276, 25, 27, 15],
    [926, 243, 43, 26, 34],
    [997, 234, 30, 12, 29],
  ],
  [
    [401, 573, 36, 33, 0],
    [547, 604, 34, 33, 1],
    [636, 621, 34, 32, 5],
    [821, 717, 26, 26, 20],
    [888, 765, 42, 31, 42],
    [975, 776, 19, 13, 39],
  ],
  [
    [823, 410, 72, 68, 4],
    [1001, 452, 73, 62, 20],
    [1138, 484, 54, 50, 43],
    [1266, 413, 62, 48, 28],
    [1390, 350, 42, 41, 13],
    [1500, 299, 34, 34, 4],
    [1580, 297, 42, 48, 10],
    [1655, 322, 52, 36, 54],
    [1672, 325, 52, 18, 44],
  ],
  [
    [823, 567, 72, 68, 3],
    [993, 545, 75, 64, -2],
    [1140, 525, 57, 49, -15],
    [1300, 504, 58, 55, -9],
    [1504, 475, 28, 29, 0],
    [1570, 472, 45, 44, 12],
    [1638, 516, 58, 42, 44],
    [1672, 520, 48, 22, 32],
  ],
];
function profile(rows, y) {
  const i = rows.findIndex((r) => r[0] >= y);
  if (i < 1) return null;
  const a = rows[i - 1],
    b = rows[i];
  return a.map((v, j) => v + ((b[j] - v) * (y - a[0])) / (b[0] - a[0]));
}
const cols = 209,
  rows = 373,
  dx = W / (cols - 1),
  dy = H / (rows - 1);
function coverage(parts) {
  const sample = document.createElement("canvas");
  sample.width = cols;
  sample.height = rows;
  const g = sample.getContext("2d", { willReadFrequently: true });
  const silhouette = new Uint8Array(cols * rows);
  for (const part of parts) {
    g.clearRect(0, 0, cols, rows);
    g.drawImage(part.map, 0, 0, cols, rows);
    const data = g.getImageData(0, 0, cols, rows).data;
    part.active = new Uint8Array(cols * rows);
    for (let i = 0; i < silhouette.length; i++)
      if (data[4 * i + 3] > 1) {
        silhouette[i] = 1;
        // Pad the triangle coverage for lace and antialiased edges.
        for (let j = -2; j <= 2; j++)
          part.active.fill(1, Math.max(0, i + j * cols - 2), Math.max(0, i + j * cols + 3));
      }
  }
  return silhouette;
}
function envelope(parts) {
  const mask = coverage(parts),
    z = new Float32Array(mask.length);
  const skirt = parts.find(
    (p) => p.kind === "dresses" || (p.kind === "bottoms" && p.id !== "denim-flares"),
  );
  for (let j = 0; j < rows; j++) {
    const y = dy * j,
      profiles = sections.map((s) => profile(s, y)).filter(Boolean);
    for (let i = 0; i < cols; i++) {
      const k = j * cols + i,
        x = dx * i;
      if (!mask[k]) continue;
      let depth = 24;
      for (const [, axis, radius, thickness, offset] of profiles) {
        const u = (x - axis) / radius;
        if (Math.abs(u) < 1) depth = Math.max(depth, offset + thickness * Math.sqrt(1 - u * u));
      }
      if (skirt?.active[k] && y > 700) {
        const u = (x - 492) / Math.min(427, 153 + (y - 700) * 0.39);
        const fall = Math.min(1, (y - 700) / 120);
        if (Math.abs(u) < 1)
          depth = Math.max(depth, fall * (108 + Math.sin(u * 28) * 6) * Math.sqrt(1 - u * u));
      }
      z[k] = depth;
    }
  }
  // Fair the curved sections and taper to a shared seam around the silhouette.
  const temp = new Float32Array(z.length);
  for (let n = 0; n < 28; n++) {
    for (let k = cols; k < z.length - cols; k++)
      temp[k] = (z[k] * 2 + z[k - 1] + z[k + 1] + z[k - cols] + z[k + cols]) / 6;
    for (let k = cols; k < z.length - cols; k++) z[k] = mask[k] ? temp[k] : 0;
  }
  // Keep the tangent continuous at alpha edges. Otherwise individual strands
  // of hair can project outside the outline when the view turns.
  const step = dx * 2.15;
  for (let j = 0; j < rows; j++) {
    const first = j * cols;
    for (let k = first + 1; k < first + cols; k++) z[k] = Math.min(z[k], z[k - 1] + step);
    for (let k = first + cols - 2; k >= first; k--) z[k] = Math.min(z[k], z[k + 1] + step);
  }
  for (let n = 0; n < 6; n++) {
    for (let k = cols; k < z.length - cols; k++)
      temp[k] = (z[k] * 2 + z[k - 1] + z[k + 1] + z[k - cols] + z[k + cols]) / 6;
    z.set(temp);
  }
  return z;
}

// Add garment-specific ease over the shared anatomical surface. Keep the
// displacement small at seams so layered pieces still meet at either turn limit.
function ease(id, x, y) {
  const bell = (center, width) => Math.exp(-(((y - center) / width) ** 2));
  const sleeve = Math.min(1, Math.max(0, (Math.abs(x - 476) - 88) / 46));
  const fold = (n) => 1 + Math.cos(Math.atan2(x - 490, Math.max(y - 525, 100)) * n);
  switch (id) {
    case "blue-puff":
      return sleeve * (7 * bell(445, 58) + 6 * bell(790, 64));
    case "black-moto-jacket":
      return 3 + 3 * bell(484, 95);
    case "wine-wrap":
      return 2 + 2 * Math.cos((y + x * 0.25) / 24);
    case "denim-flares":
      return 2 + 6 * bell(1512, 106);
    case "pink-tiered-mini":
      return 7 * bell(838, 34) + 7 * bell(937, 40);
    case "blue-plaid-mini":
      return 4 * fold(43) * bell(897, 170);
    case "navy-sailor-pleated-dress":
      return 4 * fold(38) * bell(892, 160) + 6 * bell(438, 38);
    case "black-button-pinafore":
      return 3 * fold(29) * bell(890, 175);
    case "pink-gown":
      return (6 + 5 * fold(33)) * bell(1300, 460);
    case "black-patent-strap-mary-janes":
      return 5 * bell(1626, 45);
    case "burgundy-sneakers":
      return 7 * bell(1608, 66);
    case "mint-pearl-bow-kitten-heels":
      return 3 * bell(1640, 34);
    case "white-ruffle-cuff-knee-socks":
      return 4 * bell(1198, 50);
    case "pastel-pink-white-striped-bow-thigh-highs":
      return 3 * bell(967, 47);
    case "black-fishnet-tights":
      return 0.3;
    default:
      return 0;
  }
}
// Front and rear shell halves taper at the contour. UVs are orthographic,
// so a zero-degree view retains every feature in the original drawing.
function geometry({ active, id }, z, level) {
  const vertices = [],
    indices = [];
  const vertexIndex = new Uint32Array(active.length);
  for (let k = 0, count = 0; k < active.length; k++) if (active[k]) vertexIndex[k] = count++;
  for (let side of [1, -1]) {
    const base = vertices.length / 5;
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const k = j * cols + i;
        if (!active[k]) continue;
        vertices.push(
          dx * i - W / 2,
          H / 2 - dy * j,
          side * (z[k] + (level + ease(id, i * dx, j * dy)) * Math.min(1, z[k] / 70)),
          i / (cols - 1),
          j / (rows - 1),
        );
        if (
          j === rows - 1 ||
          i === cols - 1 ||
          !active[k + 1] ||
          !active[k + cols] ||
          !active[k + cols + 1]
        )
          continue;
        const a = base + vertexIndex[k],
          b = base + vertexIndex[k + cols];
        if (side > 0) indices.push(a, b, a + 1, b, b + 1, a + 1);
        else indices.push(a, a + 1, b, b, a + 1, b + 1);
      }
  }
  return { vertices: new Float32Array(vertices), indices: new Uint32Array(indices) };
}

const vertex = `#version 300 es
in vec3 position;
in vec2 uv;
uniform float yaw;
uniform vec2 size;
out vec2 tex;
out vec3 world;
uniform vec4 bones,body,cloth;
uniform int piece;
vec2 pivot(vec2 point,vec2 joint,float angle){
 float c=cos(angle),s=sin(angle);
 return joint+mat2(c,s,-s,c)*(point-joint);
}
void main(){
 vec3 p=position;
 float y=836.-position.y;
 float x=position.x+470.5;
 float neck=1.-smoothstep(321.,385.,y);
 // Bind skin and the three garments that actually have a left sleeve.
 // The torso, sash and skirts must stay behind when the hand swings away.
 if(piece==1||piece==2||piece==4){
 float inside=piece==4?mix(382.,338.,smoothstep(685.,863.,y)):mix(382.,315.,smoothstep(638.,817.,y));
 float border=mix(47.,5.,smoothstep(450.,550.,y));
 float arm=(1.-smoothstep(inside-border,inside+border,x))*smoothstep(382.,492.,y)*(1.-smoothstep(1000.,1025.,y));
 if(piece==2)arm*=1.-smoothstep(585.,640.,y);
 if(y>351.&&y<1026.){
 vec2 wrist=vec2(-204.,-9.);
 vec2 elbow=vec2(-147.,213.);
 vec2 shoulder=vec2(-115.,407.);
 p.xy=pivot(p.xy,wrist,-bones.z*smoothstep(807.,874.,y));
 float flex=smoothstep(580.,664.,y);
 // Swing the forearm in depth around the elbow before lifting the hand.
 p.yz=pivot(p.yz,vec2(elbow.y,24.),-cloth.x*flex);
 p.xy=pivot(p.xy,elbow,-bones.y*flex);
 p.xy=pivot(p.xy,shoulder,-bones.x);
 p=mix(position,p,arm);
 // Round the transition from sleeve to bodice under a lifted arm.
 float seam=smoothstep(335.,389.,x)*(1.-smoothstep(390.,447.,x));
 float pit=smoothstep(440.,505.,y)*(1.-smoothstep(520.,625.,y));
 p.y+=bones.x*seam*pit*44.;
 }
 }
 // Head and hair are a single rigid part. Rotate at the neck, keeping
 // the original facial proportions even at the deepest point of a bow.
 p.xy=pivot(p.xy,vec2(9.,490.),bones.w*neck);
 float torso=1.-smoothstep(626.,944.,y);
 float lift=1.-smoothstep(790.,1510.,y);
 p.xy=pivot(p.xy,vec2(16.,96.),body.x*torso);
 float bend=body.w*torso;
 float hinge=min(p.y,493.);
 p.y-= (hinge-96.)*(1.-cos(bend));
 p.z+=(hinge-96.)*sin(bend);
 p.x+=body.y*lift;
 p.y-=body.z*lift;
 if(piece==3)p.x+=cloth.y*smoothstep(694.,1080.,y);
 float a=(yaw+cloth.z*torso)*(1.-neck);
 float c=cos(a),s=sin(a);
 world=vec3(c*p.x+s*p.z+neck*sin(yaw+cloth.z)*24.,p.y,c*p.z-s*p.x);
 gl_Position=vec4(world.xy/size,-world.z/1300.,1.);
 tex=uv;
}`;
const fragment = `#version 300 es
precision highp float;
in vec2 tex;
in vec3 world;
uniform sampler2D fabric;
uniform float yaw;
out vec4 color;
void main(){
 vec4 ink=texture(fabric,tex);
 if(ink.a<.004)discard;
 vec3 normal=normalize(cross(dFdx(world),dFdy(world)));
 float light=dot(normal,normalize(vec3(-.7,.35,.65)));
 float shade=1.+abs(sin(yaw))*(light-.65)*.39*(1.-smoothstep(453.,515.,world.y));
 color=vec4(ink.rgb*shade,ink.a);
}`;

// Near straight-on, ease into the original detailed illustration. Blend
// complete premultiplied frames so sheer edges and layered seams stay intact.
function frontBlend(gl) {
  const program = gl.createProgram();
  for (const [type, code] of [
    [
      gl.VERTEX_SHADER,
      `#version 300 es
 out vec2 uv;
 void main(){
 uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(uv*2.-1.,0.,1.);
 }`,
    ],
    [
      gl.FRAGMENT_SHADER,
      `#version 300 es
 precision highp float;
 uniform sampler2D portrait;
 in vec2 uv;
 out vec4 color;
 void main(){color=texture(portrait,uv);}`,
    ],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  const frame = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, frame);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  return {
    capture() {
      gl.bindTexture(gl.TEXTURE_2D, frame);
      gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 0, 0, gl.canvas.width, gl.canvas.height, 0);
    },
    overlay(weight) {
      gl.useProgram(program);
      gl.disable(gl.DEPTH_TEST);
      gl.bindVertexArray(null);
      gl.bindTexture(gl.TEXTURE_2D, frame);
      gl.blendColor(0, 0, 0, weight);
      gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.enable(gl.DEPTH_TEST);
    },
  };
}

export function createModel(canvas) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  if (!gl) return flatModel(canvas);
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
  const angle = gl.getUniformLocation(program, "yaw"),
    size = gl.getUniformLocation(program, "size");
  const idle = new Float32Array(4);
  const joints = ["bones", "body", "cloth"].map((key) => [
    key,
    gl.getUniformLocation(program, key),
  ]);
  const piece = gl.getUniformLocation(program, "piece");
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.enable(gl.CULL_FACE);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  let meshes = [],
    orbit,
    pending,
    blend;
  function wear(parts, look, tone) {
    pending = [parts, { ...look }, tone];
    const depth = envelope(parts);
    for (const m of meshes) {
      gl.deleteVertexArray(m.vao);
      gl.deleteBuffer(m.vbo);
      gl.deleteBuffer(m.ibo);
      gl.deleteTexture(m.map);
    }
    meshes = parts.map((part, index) => {
      const { vertices, indices } = geometry(part, depth, index * 1.2);
      const vao = gl.createVertexArray(),
        vbo = gl.createBuffer(),
        ibo = gl.createBuffer(),
        map = gl.createTexture();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
      for (const [name, count, offset] of [
        ["position", 3, 0],
        ["uv", 2, 12],
      ]) {
        const loc = gl.getAttribLocation(program, name);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, count, gl.FLOAT, false, 20, offset);
      }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
      gl.bindTexture(gl.TEXTURE_2D, map);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, part.map);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      const rig =
        part.id === "blue-puff"
          ? 4
          : part.kind === "body" || part.id === "black-moto-jacket"
            ? 1
            : part.id === "navy-sailor-pleated-dress"
              ? 2
              : part.kind === "dresses" ||
                  part.kind === "lining" ||
                  (part.kind === "bottoms" && part.id !== "denim-flares")
                ? 3
                : 0;
      return { vao, vbo, ibo, map, rig, n: indices.length };
    });
  }
  function draw(degrees, h, pose) {
    const angleFromFront = Math.abs(degrees);
    const turning = angleFromFront > 1 && meshes.length;
    if (turning) {
      orbit ??= makeOrbit(gl);
      if (pending) {
        orbit.wear(...pending);
        pending = null;
      }
      if (angleFromFront >= 10) {
        orbit.draw(degrees, h, pose);
        return;
      }
      blend ??= frontBlend(gl);
    }
    gl.useProgram(program);
    for (const [key, location] of joints) gl.uniform4fv(location, pose?.[key] ?? idle);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(angle, (degrees * Math.PI) / 180);
    gl.uniform2f(size, ((H / 2) * canvas.width) / h, ((H / 2) * canvas.height) / h);
    // Preserve the original wear order, even under a raised ruffle or boot.
    // Each garment still depth-tests its own folds within its range.
    for (const [index, mesh] of meshes.entries()) {
      gl.depthRange(1 - (index + 1) / meshes.length, 1 - index / meshes.length);
      gl.uniform1i(piece, mesh.rig);
      gl.bindVertexArray(mesh.vao);
      gl.bindTexture(gl.TEXTURE_2D, mesh.map);
      gl.drawElements(gl.TRIANGLES, mesh.n, gl.UNSIGNED_INT, 0);
    }
    if (turning) {
      blend.capture();
      orbit.draw(degrees, h, pose);
      const t = (10 - angleFromFront) / 9;
      blend.overlay(t * t * (3 - 2 * t));
    }
  }
  return { wear, draw, canTurn: true };
}

function flatModel(canvas) {
  const g = canvas.getContext("2d");
  let stack = [];
  return {
    canTurn: false,
    wear(parts) {
      stack = parts;
    },
    draw(_, h) {
      g.clearRect(0, 0, canvas.width, canvas.height);
      const w = (W * h) / H;
      for (const p of stack)
        g.drawImage(p.map, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
    },
  };
}
