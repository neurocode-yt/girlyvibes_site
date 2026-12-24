const Art = (() => {
  const PI = Math.PI;
  function random(seed) {
    return () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function texture(w, h, paint) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    paint(canvas.getContext('2d'), w, h);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    return map;
  }

  const shadeMap = texture(64, 64, (ctx) => {
    const fade = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    fade.addColorStop(0, '#66204773');
    fade.addColorStop(0.42, '#66204748');
    fade.addColorStop(1, '#66204700');
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, 64, 64);
  });

  function heartGeometry() {
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.49);
    shape.bezierCurveTo(-0.12, -0.36, -0.52, -0.08, -0.52, 0.19);
    shape.bezierCurveTo(-0.52, 0.54, -0.16, 0.57, 0, 0.34);
    shape.bezierCurveTo(0.16, 0.57, 0.52, 0.54, 0.52, 0.19);
    shape.bezierCurveTo(0.52, -0.08, 0.12, -0.36, 0, -0.49);
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: 0.16,
      bevelThickness: 0.06,
      bevelSize: 0.04,
      bevelSegments: 2,
      curveSegments: 7,
    });
    geometry.center();
    return geometry;
  }

  // Wrap the sky light around silhouettes for a soft, candy-like finish.
  function satin(material, strength) {
    material.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
        float rim = pow(1.0 - max(dot(normal,normalize(vViewPosition)),0.),2.8);
        outgoingLight += rim * vec3(1.0,.73,.66) * ${strength.toFixed(3)};
        #include <opaque_fragment>
      `,
      );
    };
    material.customProgramCacheKey = () => String(strength);
    return material;
  }

  const distant = {
    ball: new THREE.SphereGeometry(1, 6, 4),
    ring: new THREE.TorusGeometry(1, 0.06, 4, 16),
    post: new THREE.CylinderGeometry(1, 1, 1, 6),
  };
  // One draw per shape and material per neighborhood, with individual transforms and tints.
  function scenery(scene) {
    const geometries = {
      box: new THREE.BoxGeometry(),
      ball: new THREE.SphereGeometry(1, 10, 7),
      petal: new THREE.CircleGeometry(1, 6),

      post: new THREE.CylinderGeometry(1, 1, 1, 10),
      cone: new THREE.CylinderGeometry(0.01, 1, 1, 16),
      ring: new THREE.TorusGeometry(1, 0.06, 6, 32),
      heart: heartGeometry(),
      shade: new THREE.PlaneGeometry(),
    };
    const clump = new THREE.IcosahedronGeometry(1, 1);
    const vertices = clump.attributes.position;
    const colors = [];
    const normal = new THREE.Vector3();
    for (let i = 0; i < vertices.count; i++) {
      normal.fromBufferAttribute(vertices, i);
      const light = 0.97 + normal.y * 0.16;
      colors.push(light, light, light);
      normal.multiplyScalar(1 + 0.055 * Math.sin(normal.x * 12 + normal.y * 6 + normal.z * 4));
      vertices.setXYZ(i, normal.x, normal.y, normal.z);
    }
    clump.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometries.clump = clump;

    const matte = new THREE.MeshLambertMaterial();
    const materials = {
      clump: satin(new THREE.MeshLambertMaterial({ vertexColors: true }), 0.135),
      shade: new THREE.MeshBasicMaterial({ map: shadeMap, transparent: true, depthWrite: false }),
    };
    const frame = new THREE.Matrix4();
    const object = new THREE.Object3D();
    const batches = new Map();
    function local(x, y, z, turn, fn) {
      const prev = frame.clone();
      frame.multiply(new THREE.Matrix4().makeRotationY(turn).setPosition(x, y, z));
      fn();
      frame.copy(prev);
    }
    function put(type, x, y, z, w, h, d, color, rx = 0, ry = 0, rz = 0) {
      object.position.set(x, y, z);
      object.rotation.set(rx, ry, rz, 'YXZ');
      object.scale.set(w, h, d);
      object.updateMatrix();
      const transform = object.matrix.clone().premultiply(frame);
      const m = transform.elements;
      const key = type + '_' + Math.floor((m[12] + 10) / 21) + '_' + Math.floor((m[14] + 10) / 21);
      if (!batches.has(key)) batches.set(key, { type, items: [] });
      batches.get(key).items.push({ transform, color });
      if (type === 'clump') Shoreline.stone(clump, transform);
    }
    function finish() {
      for (const { type, items } of batches.values()) {
        const mesh = new THREE.InstancedMesh(geometries[type], materials[type] || matte, items.length);
        if (distant[type]) mesh.userData.distant = distant[type];
        if (type === 'shade' || type === 'heart') mesh.userData.range = 50;
        items.forEach(({ transform, color }, i) => {
          mesh.setMatrixAt(i, transform);
          mesh.setColorAt(i, new THREE.Color(color));
        });
        mesh.castShadow = type !== 'shade' && type !== 'petal';
        mesh.receiveShadow = type !== 'shade';
        scene.add(mesh);
      }
      batches.clear();
    }
    function detail(geom, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
      const mesh = new THREE.Mesh(geom, mat);
      mesh.position.set(x, y, z);
      mesh.rotation.set(rx, ry, rz, 'YXZ');
      mesh.applyMatrix4(frame);
      mesh.receiveShadow = true;
      scene.add(mesh);
      return mesh;
    }
    function beam(ax, ay, az, bx, by, bz, r, color) {
      const dx = bx - ax,
        dy = by - ay,
        dz = bz - az;
      put(
        'post',
        (ax + bx) / 2,
        (ay + by) / 2,
        (az + bz) / 2,
        r,
        Math.hypot(dx, dy, dz),
        r,
        color,
        Math.atan2(Math.hypot(dx, dz), dy),
        Math.atan2(dx, dz),
      );
    }
    return {
      put,
      local,
      point: (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(frame),
      finish,
      detail,
      beam,
      box: (...a) => put('box', ...a),
      ball: (...a) => put('ball', ...a),

      clump: (...a) => put('clump', ...a),
      post: (x, y, z, r, h, c) => put('post', x, y, z, r, h, r, c),
      cone: (x, y, z, r, h, c) => put('cone', x, y, z, r, h, r, c),
      ring: (x, y, z, r, c) => put('ring', x, y, z, r, r, r, c, PI / 2),
      heart: (x, y, z, r, c, turn = 0) => put('heart', x, y, z, r, r, r, c, 0, turn),
      shade: (x, z, w, d, y = 0.057) => put('shade', x, y, z, w, d, 1, 0xffffff, -PI / 2),
    };
  }
  return { texture, satin, random, shadeMap, heartGeometry, scenery };
})();
