// Rasterize the same world-space routes used by the 3D ground once. The HUD
// samples a small window of that chart as the player moves.
function createMap(view) {
  const s = Town.state;
  const mini = document.getElementById('mini');
  const full = document.getElementById('chart');
  const map = document.createElement('canvas');
  const units = 8;
  map.width = 200 * units;
  map.height = 176 * units;
  const ctx = map.getContext('2d');
  ctx.scale(units, units);
  ctx.translate(100, 112);
  ctx.fillStyle = '#96d5d3';
  ctx.fillRect(-100, -112, 200, 176);
  ctx.lineJoin = ctx.lineCap = 'round';
  const rng = Art.random(123);
  function dot(x, z, r, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(x, z, r, 0, 2 * Math.PI);
    ctx.fill();
  }
  function patch(x, z, w, h, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, z, w, h, r);
    ctx.fill();
  }
  patch(-96, -108, 192, 168, 9, '#f7edbc');
  patch(-93, -105, 186, 162, 7, '#badd91');
  for (let i = 0; i < 500; i++) {
    const x = rng() * 180 - 90,
      z = rng() * 156 - 102;
    dot(x, z, rng() * 3.4 + 0.5, i % 3 ? '#b1d988' : '#c7e697');
  }
  for (const o of Town.cameraObstacles) {
    if (!o.canopy) continue;
    dot(o.x, o.z + 0.71, 2.41, '#7fb881');
    dot(o.x, o.z, 2.34, o.x < -29 && o.z > 0 ? '#ff9cb3' : '#68b57e');
    dot(o.x - 0.49, o.z - 0.8, 1.46, o.x < -29 && o.z > 0 ? '#ffc2c7' : '#8acb80');
  }
  for (const { width, points } of Valley.roads) {
    ctx.beginPath();
    for (const p of points) ctx.lineTo(p.x, p.z);
    ctx.lineWidth = width;
    ctx.strokeStyle = '#ffe6b9';
    ctx.stroke();
  }
  patch(-11, -4, 22, 43, 2, '#fff0d0');
  patch(-7.8, -4, 15.6, 43, 1, '#ffa5b5');
  dot(0, 0, 10, '#ffd4bb');
  for (const [x, z, r] of [
    [58, -30, 13.4],
    [0, -29.8, 4.6],
    [0, 0, 3.6],
  ]) {
    dot(x, z, r + 0.8, '#fff3c6');
    dot(x, z, r, '#58c6cd');
    dot(x, z, r * 0.81, '#7edbe2');
  }
  for (const o of Town.cameraObstacles) {
    if (o.w < 1.6 || o.d < 1.5 || o.bottom || o.canopy) continue;
    ctx.save();
    ctx.translate(o.x, o.z);
    ctx.rotate(-Math.atan2(o.s, o.c));
    patch(-o.w, -o.d, o.w * 2, o.d * 2, 0.9, '#c37174');
    patch(-o.w, -o.d, o.w * 2, o.d * 2 - 0.76, 0.9, '#ff9986');
    ctx.restore();
  }
  function landmark(x, z, kind) {
    ctx.save();
    ctx.translate(x, z);
    ctx.lineWidth = 0.77;
    ctx.strokeStyle = '#a65558';
    if (kind === 'wheel') {
      for (let i = 0; i < 10; i++) {
        ctx.rotate(Math.PI / 5);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -6.6);
        ctx.stroke();
        dot(0, -6.6, 1.48, i % 2 ? '#e55487' : '#ffc14c');
      }
      dot(0, 0, 2.1, '#fff5cb');
    } else if (kind === 'mill') {
      dot(0, 0, 6.4, '#cb775d');
      dot(0, 0, 5.3, '#ffce7a');
      ctx.rotate(0.57);
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        patch(-1.5, -8.6, 2.8, 7.9, 0.45, '#985748');
        patch(-0.96, -7.92, 1.72, 6.8, 0.38, '#fff9db');
      }
      dot(0, 0, 1.5, '#e47158');
    } else if (kind === 'palace') {
      for (const dx of [-7, 0, 7]) {
        const h = dx === 0 ? 9 : 6;
        patch(dx - 2.4, -h + 2, 4.8, h, 0.4, '#fff3d6');
        ctx.fillStyle = '#d85979';
        ctx.beginPath();
        ctx.moveTo(dx - 3, -h + 2);
        ctx.lineTo(dx, -h - 3);
        ctx.lineTo(dx + 3, -h + 2);
        ctx.fill();
      }
      dot(0, -4.2, 1.55, '#9b5464');
      dot(0, -4.2, 1.07, 'white');
    } else if (kind === 'lake') {
      patch(-2, -5, 4, 10, 0.6, '#fff5da');
      for (const z of [-3, 1]) patch(-2, z, 4, 2, 0, '#f67670');
      dot(0, -5, 3, '#e35562');
      dot(0, -5, 1.65, '#fff6a0');
    } else {
      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        dot(0, -3.4, 3, '#e97592');
        dot(0, -3.25, 2.45, '#ffafbd');
      }
      dot(0, 0, 2.4, '#fff190');
    }
    ctx.restore();
  }
  landmark(3, -80, 'palace');
  landmark(-58, -31, 'mill');
  landmark(58, -30, 'lake');
  landmark(-56, 16, 'bloom');
  landmark(56, 16, 'wheel');
  const names = [
    ['Clock Gardens', 3, -98],
    ['Honeywind Mill', -59, -16],
    ['Pearl Lake', 58, -48],
    ['Cherry Grove', -56, 30],
    ['Starfall Fair', 56, 30],
    ['Petal Lane', 0, 22],
    ['Lily Market', 0, -36],
    ['Rose Garden', 0, -15],
    ['Picnic Way', 0, 51],
  ];
  function draw(canvas, wide) {
    const c = canvas.getContext('2d');
    const scale = canvas.width / (wide ? 200 : 57);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = '#96d5d3';
    c.fillRect(0, 0, canvas.width, canvas.height);
    c.translate(canvas.width / 2, canvas.height / 2);
    c.scale(scale, scale);
    c.translate(wide ? 0 : -s.x, wide ? 24 : -s.z);
    c.drawImage(map, -100, -112, 200, 176);
    function marker(x, z, r, fill, border) {
      c.fillStyle = fill;
      c.strokeStyle = border;
      c.lineWidth = r * 0.35;
      c.beginPath();
      c.arc(x, z, r, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }
    Town.coins.forEach(({ x, z }, id) => {
      if (!s.collected.has(id)) marker(x, z, wide ? 0.76 : 0.88, '#ffce38', '#d68420');
    });
    for (const id of s.opened) {
      const { x, z } = Valley.secrets[id];
      marker(x, z, 2.1, '#a75a3c', '#fff6bf');
      c.fillStyle = '#ffe9a5';
      c.fillRect(x - 1.9, z - 0.5, 3.8, 1);
    }
    if (wide) {
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineJoin = 'round';
      c.font = '1000 5.4px Nunito, sans-serif';
      for (const [name, x, z] of names) {
        c.lineWidth = 1.98;
        c.strokeStyle = '#fffbec';
        c.strokeText(name, x, z);
        c.fillStyle = '#68394c';
        c.fillText(name, x, z);
      }
    }
    c.translate(s.x, s.z);
    c.rotate(-view.rotation.y);
    const r = wide ? 4.1 : 3.68;
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(0, -r * 1.4);
    c.lineTo(r, r);
    c.lineTo(0, r * 0.57);
    c.lineTo(-r, r);
    c.closePath();
    c.lineWidth = 1.31;
    c.strokeStyle = '#fff';
    c.stroke();
    c.fillStyle = '#e53470';
    c.fill();
  }
  let last = -1;
  function update() {
    if (s.time - last < 0.075) return;
    last = s.time;
    draw(mini, false);
  }
  function show() {
    draw(full, true);
    document.getElementById('found').textContent =
      s.opened.size + ' / ' + Valley.secrets.length + ' chests';
    const clue = Valley.secrets.find((p, i) => !s.opened.has(i));
    document.getElementById('clue').textContent = clue ? clue.hint : 'You found every hidden chest!';
  }
  return { update, show };
}
