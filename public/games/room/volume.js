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
void main(){
 // Turn through the neck so she keeps looking toward the player.
 // The portrait stays in its original projection, even with the body angled.
 float turn=smoothstep(836.-383.,836.-321.,position.y);
 float a=yaw*(1.-turn);
 float c=cos(a),s=sin(a);
 world=vec3(c*position.x+s*position.z+turn*sin(yaw)*24.,position.y,c*position.z-s*position.x);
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
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.enable(gl.CULL_FACE);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  let meshes = [];
  function wear(parts) {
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
      return { vao, vbo, ibo, map, n: indices.length };
    });
  }
  function draw(degrees, h) {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(angle, (degrees * Math.PI) / 180);
    gl.uniform2f(size, ((H / 2) * canvas.width) / h, ((H / 2) * canvas.height) / h);
    // Preserve the original wear order, even under a raised ruffle or boot.
    // Each garment still depth-tests its own folds within its range.
    for (const [index, mesh] of meshes.entries()) {
      gl.depthRange(1 - (index + 1) / meshes.length, 1 - index / meshes.length);
      gl.bindVertexArray(mesh.vao);
      gl.bindTexture(gl.TEXTURE_2D, mesh.map);
      gl.drawElements(gl.TRIANGLES, mesh.n, gl.UNSIGNED_INT, 0);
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
