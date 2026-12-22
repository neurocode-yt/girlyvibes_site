function buildShops(art, meadow) {
  const { local, box, ball, beam, post, cone, ring, heart, detail, shade } = art;
  const cream = 0xfff6df,
    gold = 0xf4ad4d,
    frame = 0x935051;
  const pi = Math.PI;
  const colors = [
    [0xffd69a, 0xee7568, 0xb85760, 'Peach Tea'],
    [0xc1e5ef, 0x7396df, 0x527396, 'Bijou'],
    [0xffccd7, 0xf65080, 0xb93f63, 'Belle Café'],
    [0xffe4b1, 0xf69850, 0xa94849, 'Honey'],
    [0xd6c4ed, 0xab76ce, 0x85517e, 'Lavande'],
    [0xffc3ab, 0xeb715a, 0xb84a69, 'Bonbon'],
    [0xeac3e5, 0xc972b3, 0x8f5b91, 'Ribbon'],
    [0xb3e5d6, 0x3dbba5, 0x428783, 'Fleur'],
    [0xffc7c4, 0xf67385, 0xb84d68, 'Rosie'],
    [0xffdfaa, 0xff934f, 0xb06462, 'Sunrise'],
  ];

  // Painted reflections and curtains sit behind the window mullions.
  const glass = new THREE.MeshBasicMaterial({
    map: Art.texture(256, 256, (ctx, w, h) => {
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#496281');
      sky.addColorStop(0.57, '#8fc9df');
      sky.addColorStop(0.58, '#81b9d1');
      sky.addColorStop(1, '#f5c0c8');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#fff8dcaa';
      for (const side of [0, w]) {
        ctx.beginPath();
        ctx.moveTo(side, 0);
        ctx.lineTo(side ? 160 : 96, 0);
        ctx.quadraticCurveTo(side, 100, side ? 205 : 51, 256);
        ctx.lineTo(side, 256);
        ctx.fill();
      }
      ctx.transform(1, 0, -0.56, 1, 100, 0);
      ctx.fillStyle = '#fffaff38';
      for (const x of [23, 85, 210]) ctx.fillRect(x, 0, x === 23 ? 49 : 12, h);
    }),
  });
  const panes = [];
  const pane = new THREE.PlaneGeometry(1, 1);
  function windowAt(x, y, z, w, h, trim) {
    box(x, y, z, w + 0.21, h + 0.21, 0.19, trim);
    box(x, y, z + 0.095, w + 0.045, h + 0.07, 0.04, 0x7c566b);
    const windowPane = detail(pane, glass, x, y, z + 0.12);
    windowPane.scale.set(w, h, 1);
    windowPane.updateMatrix();
    panes.push(windowPane.matrix);
    windowPane.removeFromParent();
    box(x, y, z + 0.14, 0.065, h, 0.055, cream);
    box(x, y + 0.22 * h, z + 0.14, w, 0.065, 0.055, cream);
    for (const sign of [-1, 1])
      box(x, y + sign * (h / 2 + 0.105), z + 0.055, w + 0.35, 0.115, 0.33, cream);
  }
  function shopSign(name, tint) {
    const map = Art.texture(768, 160, (ctx, w, h) => {
      ctx.fillStyle = '#fff8e7';
      ctx.beginPath();
      ctx.roundRect(4, 4, w - 8, h - 8, 74);
      ctx.fill();
      ctx.strokeStyle = '#edb864';
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#' + tint.toString(16).padStart(6, '0');
      ctx.font = '1000 103px Nunito, sans-serif';
      ctx.fillText(name, w / 2, h * 0.546, w - 150);
      for (const x of [64, w - 64]) {
        ctx.save();
        ctx.translate(x, h / 2);
        ctx.rotate(pi / 4);
        ctx.fillStyle = '#eca539';
        ctx.fillRect(-11, -11, 22, 22);
        ctx.restore();
      }
    });
    detail(
      new THREE.PlaneGeometry(3.85, 0.8),
      new THREE.MeshBasicMaterial({
        map,
        alphaTest: 0.5,
      }),
      0,
      3.49,
      3.31,
    );
  }

  function shop([facade, tint, dark, name], index) {
    const h = 6.65 + (index % 3) * 0.48;
    box(0, h / 2, 0, 8.38, h, 6, facade);
    box(0, 0.23, 3, 8.4, 0.46, 0.33, dark);
    for (const y of [3.98, h]) {
      box(0, y, 3, 8.46, 0.25, 0.5, cream);
      box(0, y - 0.17, 3, 8.4, 0.08, 0.34, dark);
    }
    box(0, h + 0.42, 0, 8.3, 0.92, 5.88, dark);
    box(0, h + 0.86, 0, 8.4, 0.15, 6.12, tint);
    for (const side of [-1, 1]) {
      box(side * 3.95, h / 2, 3, 0.36, h, 0.33, cream);
      for (const y of [0.35, 3.51, 4.36, h - 0.32]) box(side * 3.95, y, 3, 0.54, 0.36, 0.49, cream);
      windowAt(side * 2.34, 1.53, 3, 2.45, 1.84, cream);
      for (const dx of [-0.79, 0.79]) box(side * 2.34 + dx, 1.53, 3.16, 0.045, 1.87, 0.07, cream);
      box(side * 2.34, 0.55, 3.35, 2.62, 0.42, 0.54, tint);
      meadow.windowBox(art, side * 2.34, 0.74, 3.47, 2.56);
      // A folded canopy with scalloped fabric along the hem.
      for (let i = -4; i <= 4; i++) {
        const x = side * 2.34 + i * 0.36;
        const stripe = i % 2 ? cream : tint;
        box(x, 2.94, 3.54, 0.361, 0.115, 1.47, stripe, 0.38);
        box(x, 2.59, 4.2, 0.36, 0.26, 0.1, stripe);
        ball(x, 2.47, 4.2, 0.181, 0.13, 0.054, stripe);
      }
    }
    box(0, 1.34, 3.1, 1.65, 2.68, 0.21, dark);
    box(0, 1.26, 3.22, 1.38, 2.5, 0.12, tint);
    windowAt(0, 1.73, 3.28, 0.93, 1.28, cream);
    ball(0.48, 1, 3.42, 0.092, 0.092, 0.1, gold);
    box(0, 0.08, 3.5, 1.82, 0.16, 0.89, cream);
    shopSign(name, dark);
    for (const x of [-2.59, 0, 2.59]) {
      windowAt(x, 5.34, 3, 1.27, 1.72, cream);
      for (const d of [-1, 1]) {
        const shutter = x + d * 0.94;
        box(shutter, 5.36, 3.08, 0.36, 1.77, 0.1, tint);
        for (let j = -3; j <= 3; j++) box(shutter, 5.36 + j * 0.21, 3.16, 0.34, 0.04, 0.08, dark);
      }
      box(x, 4.27, 3.29, 2.15, 0.19, 0.87, cream);
      for (let j = -4; j <= 4; j++) post(x + j * 0.226, 4.69, 3.65, 0.026, 0.77, frame);
      box(x, 5.065, 3.65, 1.97, 0.075, 0.085, frame);
      for (const y of [4.5, 4.9]) box(x, y, 3.65, 1.92, 0.037, 0.044, gold);
      heart(x, 6.43, 3.16, 0.35, tint);
    }
    shade(0, 3.1, 10, 3.2);
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const z = 4.45 + i * 8.4;
      local(side * 15.46, 0, z, (-side * pi) / 2, () => shop(colors[i + (side > 0 ? 5 : 0)], i));
    }
    // The fabric awnings extend only towards the street. Leave room along the back wall.
    Town.barrier(side * 15.46, 19, 6.32, 44, 0, 9, 0, { x: side * 15, w: 3.62 });
  }

  Town.barrier(3, -80, 22.6, 8.6, 0.18, 16);
  local(3, 0, -80, 0, () => {
    const walls = 0xffc7b5,
      roof = 0xcd537c;
    box(0, 3, 0, 22, 6, 5, 0xffe1b0);
    box(0, 6, 0, 22.4, 0.45, 5.4, cream);
    box(0, 2.17, 2.54, 3.38, 4.34, 0.4, frame);
    for (const side of [-1, 1]) {
      box(side * 0.72, 2.08, 2.8, 1.39, 4.15, 0.19, roof);
      ball(side * 0.22, 1.85, 2.96, 0.12, 0.12, 0.12, gold);
      for (let i = 0; i < 3; i++) {
        const x = side * (3.05 + 1.44 * i);
        for (const z of [2.58, -2.58]) {
          box(x, 3.3, z, 1.15, 3.68, 0.16, cream);
          box(x, 3.3, z, 0.9, 3.39, 0.19, 0x6998b0);
          for (const y of [2.7, 4.1]) box(x, y, z, 1.1, 0.1, 0.21, cream);
        }
      }
    }
    for (let k = -4; k <= 4; k++) windowAt(k * 2.3, 4.1, 2.56, 1.3, 2, cream);
    for (const x of [-8, -4, 0, 4, 8]) {
      const h = x === 0 ? 10.4 : Math.abs(x) === 4 ? 6.3 : 8.2;
      const r = x === 0 ? 2 : 1.54;
      post(x, h / 2, 2, r, h, walls);
      for (const y of [h, h - 2.8]) {
        post(x, y, 2, r + 0.2, 0.29, cream);
        ring(x, y - 0.2, 2, r + 0.08, gold);
      }
      for (let i = 0; i < 4; i++) {
        const a = (i - 1.5) * 0.695;
        local(x + Math.sin(a) * r, 0, 2 + Math.cos(a) * r, a, () => {
          box(0, 3.85, 0, 0.14, 7.35, 0.19, cream);
          box(0, 6.77, 0, 0.28, 0.25, 0.25, gold);
        });
      }
      if (x === 0) {
        windowAt(x, 5.57, 2 + r, 0.91, 2.1, cream);
        ring(x, 7.22, 2, r, 0xf4b461);
        for (let j = 0; j < 12; j++) {
          const a = (j * pi) / 6;
          ball(x + Math.sin(a) * 2.03, 10.83, 2 + Math.cos(a) * 2.03, 0.115, 0.115, 0.115, gold);
        }
      }
      if (x !== 0) windowAt(x, h - 1.39, 2 + r, 0.78, 1.57, cream);
      cone(x, h + 2.3, 2, r + 0.48, 5, roof);
      cone(x, h + 0.61, 2, r + 0.72, 1.36, 0xe45978);
      ball(x, h + 4.87, 2, 0.25, 0.29, 0.25, gold);
      post(x, h + 5.44, 2, 0.045, 1.17, gold);
      box(x + 0.64, h + 5.75, 2, 1.28, 0.58, 0.065, 0xff5281);
    }
    local(0, 8.95, 4.12, 0, () => {
      ball(0, 0, 0, 1.18, 1.18, 0.18, gold);
      ball(0, 0, 0.1, 1.05, 1.05, 0.17, cream);
      for (let j = 0; j < 12; j++) {
        const a = (j * pi) / 6;
        box(0.87 * Math.sin(a), 0.87 * Math.cos(a), 0.25, 0.075, 0.18, 0.06, frame, 0, 0, -a);
      }
      beam(0, 0, 0.29, -0.42, 0.32, 0.29, 0.053, frame);
      beam(0, 0, 0.29, 0.34, 0.66, 0.29, 0.05, frame);
      ball(0, 0, 0.32, 0.094, 0.094, 0.08, gold);
    });
  });
  const windows = new THREE.InstancedMesh(pane, glass, panes.length);
  panes.forEach((m, i) => windows.setMatrixAt(i, m));
  return windows;
}
