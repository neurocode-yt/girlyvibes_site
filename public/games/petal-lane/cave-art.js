// Small shared drawing kit for the caverns. The gallery uses metres from the
// entrance and heights above the local floor. Positions sent to Three are absolute.
function caveArt(root) {
  const tau = Math.PI * 2;
  const position = (x, h, d) => new THREE.Vector3(x, Cavern.floor(d) + h, Cavern.zAt(d));
  const texture = (caveArt.mineralTexture ??= Art.texture(512, 512, (ctx, n) => {
    const rand = Art.random(22855);
    const pixels = ctx.createImageData(n, n);
    const field = new Float32Array(n * n);
    let amplitude = 44;
    for (let grid = 4; grid <= 512; grid *= 2) {
      const points = Float32Array.from({ length: grid * grid }, () => rand() - 0.5);
      for (let j = 0; j < n; j++) {
        const y = (j * grid) / n,
          v = y % 1,
          a = Math.floor(y) * grid,
          b = (a + grid) % (grid * grid);
        for (let i = 0; i < n; i++) {
          const x = (i * grid) / n,
            u = x % 1,
            k = Math.floor(x),
            l = (k + 1) % grid;
          field[j * n + i] +=
            amplitude *
            ((1 - v) * ((1 - u) * points[a + k] + u * points[a + l]) +
              v * ((1 - u) * points[b + k] + u * points[b + l]));
        }
      }
      amplitude *= 0.83;
    }
    for (let i = 0; i < field.length; i++) {
      const q = field[i];
      const vein = Math.pow(Math.max(0, Math.cos(q * 0.45 + (Math.floor(i / n) * tau * 5) / n)), 14);
      const c = 204 + q * 1.65 + vein * 19 + rand() * 33;
      pixels.data.set([c, c, c, 255], 4 * i);
    }
    ctx.putImageData(pixels, 0, 0);
  }));
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 2;
  function mesh(g, m) {
    const obj = new THREE.Mesh(g, m);
    root.add(obj);
    return obj;
  }
  // Merge irregular ribbons and carved surfaces into indexed geometry.
  function surface() {
    const points = [],
      colors = [],
      uv = [],
      idx = [];
    function point(p, c, u = 0, v = 0) {
      points.push(p.x, p.y, p.z);
      colors.push(c.r, c.g, c.b);
      uv.push(u, v);
      return points.length / 3 - 1;
    }
    function quad(a, b, c, d) {
      idx.push(a, b, c, a, c, d);
    }
    function join(i, j, n) {
      const k = points.length / 3 - 1;
      if (i && j) quad(k - n - 1, k - n, k, k - 1);
    }
    function finish(material) {
      const g = new THREE.BufferGeometry();
      for (const [key, list, size] of [
        ['position', points, 3],
        ['color', colors, 3],
        ['uv', uv, 2],
      ])
        g.setAttribute(key, new THREE.Float32BufferAttribute(list, size));
      g.setIndex(idx);
      g.computeVertexNormals();
      return mesh(g, material);
    }
    return { point, quad, join, finish };
  }
  const groups = new Map();
  const obj = new THREE.Object3D();
  function define(key, geometry, material) {
    groups.set(key, { geometry, material, instances: [] });
  }
  function put(key, p, w, h, t, color, rz = 0, ry = 0, rx = 0) {
    obj.position.copy(p);
    obj.scale.set(w, h, t);
    obj.rotation.set(rx, ry, rz, 'YXZ');
    obj.updateMatrix();
    const group = groups.get(key),
      transform = obj.matrix.clone();
    group.instances.push([transform, new THREE.Color(color)]);
    if (key === 'rock') Shoreline.stone(group.geometry, transform);
  }
  function stem(key, a, b, r, color) {
    const axis = new THREE.Vector3().subVectors(b, a);
    obj.position.lerpVectors(a, b, 0.5);
    obj.scale.set(r, axis.length(), r);
    obj.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.normalize());
    obj.updateMatrix();
    groups.get(key).instances.push([obj.matrix.clone(), new THREE.Color(color)]);
  }
  function flush() {
    const batches = [];
    for (const [key, { geometry, material, instances }] of groups) {
      if (!instances.length) continue;
      const cost = (geometry.index?.count ?? geometry.attributes.position.count) * instances.length;
      const cells = new Map();
      for (const instance of instances) {
        const m = instance[0].elements;
        const id =
          cost > 90000 ? Math.floor((m[12] + 32) / 64) * 100 + Math.floor(Cavern.depth(m[14]) / 49) : 0;
        if (!cells.has(id)) cells.set(id, []);
        cells.get(id).push(instance);
      }
      for (const cell of cells.values()) {
        const batch = new THREE.InstancedMesh(geometry, material, cell.length);
        cell.forEach(([m, c], i) => {
          batch.setMatrixAt(i, m);
          batch.setColorAt(i, c);
        });
        batch.computeBoundingSphere();
        const range = ['stem', 'leaf', 'cap', 'paver', 'frond', 'bead'].includes(key) ? 68 : 113;
        batches.push([batch, (range + batch.boundingSphere.radius) ** 2]);
        root.add(batch);
      }
    }
    groups.clear();
    return (eye) => {
      if (!root.visible) return;
      for (const [batch, range] of batches)
        batch.visible = batch.boundingSphere.center.distanceToSquared(eye) < range;
    };
  }
  return { tau, root, texture, position, mesh, surface, define, put, stem, flush };
}
