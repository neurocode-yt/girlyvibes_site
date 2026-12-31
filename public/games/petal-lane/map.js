// Rasterize the same world-space routes used by the 3D ground once. The HUD
// samples a small window of that chart as the player moves.
function createMap(view) {
  const s = Town.state;
  const mini = document.getElementById('mini');
  const full = document.getElementById('chart');
  const ar = new URLSearchParams(location.search).get('lang') === 'ar';
  const trackButton = document.getElementById('track');
  let target = null;
  const map = document.createElement('canvas');
  const units = 4;
  const width = 716,
    height = (536 * width) / 600,
    top = Valley.centerZ - height / 2;
  map.width = width * units;
  const extra = 405;
  map.height = (height + extra) * units;
  const ctx = map.getContext('2d');
  ctx.scale(units, units);
  ctx.translate(width / 2, extra - top);
  ctx.fillStyle = '#27214a';
  ctx.fillRect(-width / 2, top - extra, width, extra + 18);
  ctx.fillStyle = '#96d5d3';
  ctx.fillRect(-width / 2, top, width, height);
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
  const { west, east, north, south } = Valley.bounds;
  patch(west - 5, north - 5, east - west + 10, south - north + 10, 18, '#f7edbc');
  patch(west - 1, north - 1, east - west + 2, south - north + 2, 14, '#badd91');
  for (let i = 0; i < 4600; i++) {
    const x = rng() * (east - west - 9) + west + 4.5,
      z = rng() * (south - north - 9) + north + 4.5;
    dot(x, z, rng() * 3.4 + 0.5, i % 3 ? '#b1d988' : '#c7e697');
  }
  for (const side of [-1, 1])
    for (const x of [20, 52]) {
      for (const sign of [-1, 1]) {
        const cx = x * side,
          cz = -187 + sign * (x === 20 ? 39 : 21);
        for (let i = 0; i < 6; i++)
          dot(
            cx + 6 * Math.cos((i * Math.PI) / 3),
            cz + 6 * Math.sin((i * Math.PI) / 3),
            4.1,
            sign === 1 ? '#ff989e' : '#ffbfda',
          );
        dot(cx, cz, 3.1, '#ffeb7d');
      }
    }
  for (let i = -8; i <= 8; i++) {
    if (Math.abs(i) < 2) continue;
    patch(-180 + i * 2.6, -64, 2, 33, 1, '#aa87da');
    patch(-175 + i * 2.6, 115, 2, 31, 1, '#ffbd39');
  }
  patch(-17.5, 71, 35, 52, 5, '#78d7d0');
  for (const lane of StarPark.lanes) {
    patch(lane.x - 4.5, 74, 9, 48, 1, '#fff4cb');
    patch(lane.x - 3.8, 74, 7.6, 48, 1, '#' + lane.color.toString(16));
    for (const [, z] of lane.humps) patch(lane.x - 3.8, z, 7.6, 1.3, 0, '#fff4cb');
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
  const river = Swimming.pearl;
  const pointOnRiver = (z, r, tint) => dot(river.x + Swimming.bend(z), river.z + z, r, tint);
  for (const [radius, color] of [
    [river.w + 1, '#ffedcc'],
    [river.w, '#30b4ae'],
    [river.w - 4, '#4de0da'],
    [river.w - 8, '#2c98c1'],
  ]) {
    for (let z = -river.span; z <= river.span; z++) pointOnRiver(z, radius, color);
  }
  for (const c of Swimming.tunnels) {
    for (const radius of [c.radius + 1, 3.6])
      for (let d = c.from; d <= c.to; d++) {
        const z = d * c.side;
        dot(
          river.x + Swimming.axis(c, z),
          river.z + z,
          radius > 4 ? Swimming.vault(c, z) + 1 : radius,
          radius > 4 ? ['#336795', '#384279', '#3c2a67'][c.tier] : '#63dded',
        );
      }
    for (const d of [c.from, c.to]) {
      pointOnRiver(d * c.side, 3.1, '#603967');
      pointOnRiver(d * c.side, 1.98, '#fff1ad');
    }
  }
  pointOnRiver(0, 5, '#fff2bc');
  pointOnRiver(0, 3, '#f47596');
  patch(-11, -4, 22, 43, 2, '#fff0d0');
  patch(-7.8, -4, 15.6, 43, 1, '#ffa5b5');
  dot(0, 0, 10, '#ffd4bb');
  for (const [x, z, r] of [...Valley.ponds, [58, -30, 13.4], [0, -29.8, 4.6], [0, 0, 3.6]]) {
    dot(x, z, r + 0.8, '#fff3c6');
    dot(x, z, r, '#58c6cd');
    dot(x, z, r * 0.81, '#7edbe2');
  }
  for (const o of Town.cameraObstacles) {
    if (o.z < north + 4 || o.w < 1.6 || o.d < 1.5 || o.bottom || o.canopy) continue;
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
  // The north edge opens into a second chart. Join both charts in world
  // coordinates so the same minimap works in both directions at the mouth.
  ctx.fillStyle = '#27214a';
  ctx.fillRect(-120, north - 200, 240, 200);
  for (let i = 0; i < 340; i++)
    dot(rng() * 215 - 107, north - rng() * 199, 0.25 + rng() * 0.46, i % 2 ? '#7166aa' : '#453e79');
  ctx.beginPath();
  for (let d = 0; d <= Cavern.end; d++) ctx.lineTo(-Cavern.width(d), north - d);
  for (let d = Cavern.end; d >= 0; d--) ctx.lineTo(Cavern.width(d), north - d);
  ctx.closePath();
  ctx.strokeStyle = '#665292';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.strokeStyle = '#9180bf';
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.fillStyle = '#615486';
  ctx.fill();
  ctx.strokeStyle = '#b8a6d5';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, north + 1);
  ctx.lineTo(0, north - 97);
  ctx.stroke();
  for (const [x, r] of [
    [0, 28],
    [-40, 19],
    [40, 19],
  ]) {
    ctx.beginPath();
    ctx.arc(x, north - 124, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const [x, d, r] of Cavern.columns) dot(x, north - d, r, '#322554');
  for (const { x, d, r } of Cavern.pools) {
    dot(x, north - d, r + 0.88, '#9cffff');
    dot(x, north - d, r, '#32bfcf');
    dot(x, north - d, r * 0.71, '#428cc6');
    for (let i = -1; i <= 1; i++)
      patch(x + i * r * 0.26 - r * 0.1, north - d - r * 0.45, r * 0.2, r * 0.72, 0.9, '#c1ffff');
  }
  for (const [x, d, w, h] of WavePark.pools) {
    ctx.fillStyle = '#2edbea';
    ctx.fillRect(x - w, north - d - h, 2 * w, 2 * h);
  }
  dot(0, north - 252, 23, '#5ae5ee');
  dot(0, north - 252, 15, '#349f98');
  dot(0, north - 304, 20, '#49bef9');
  for (const spec of WavePark.rides) {
    if (!spec.curve) continue;
    ctx.strokeStyle = '#' + new THREE.Color(spec.color).getHexString();
    ctx.lineWidth = 3.45;
    ctx.beginPath();
    for (const pt of spec.curve.getSpacedPoints(112)) ctx.lineTo(pt.x, pt.z);
    ctx.stroke();
  }
  for (let i = 0; i < 105; i++) {
    const d = i * 3.24;
    dot((Cavern.width(d) - 1.24) * (i % 2 ? 1 : -1), north - d, 1.25, i % 3 ? '#5bf0ff' : '#ff93f3');
  }
  if (Valley.house) {
    const {x, z, fork, gate} = Valley.house;
    patch(x-30,z-24,60,45,6,'#badd91');
    patch(x-25, z-18, 50, 56, 4, '#ffedc8');
    patch(x-3, gate-1, 6, fork-gate+2, 2, '#ffe6b9');
    patch(x-22, z-15, 44, 31, 3, '#e682a7');
    patch(x-5, z+9, 10, 7, 1, '#fff5ec');
    for (const side of [-1, 1]) dot(x+18*side, z+13, 5, '#9d477f');
    dot(x+7, z+26, 3.3, '#55c6cc');
  }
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
  let zoomed = false;
  const positions = {
    home: [0, 24, 'Town'],
    park: [0, 91, 'Bike park'],
    ...(Valley.house ? {house: [-162, -279, ar ? 'بيت مريم' : 'Maryam']} : {}),
    cavern: [Valley.house ? -8 : -89, Valley.house ? -266 : -254, 'Cavern'],
    waterpark: [Valley.house ? 154 : 80, -254, 'Waterpark'],
    garden: [0, -165, 'Garden'],
    tower: [-246, -126, 'Dive'],
    pearl: [-225, -63, 'River'],
    lavender: [-193, 12, 'Lavender'],
    lakes: [195, 12, 'Lakes'],
    sun: [-192, 184, 'Farm'],
    orchard: [192, -184, 'Orchard'],
    pines: [-192, -184, 'Pines'],
    race: [195, 184, 'Circuit'],
    meadow: [0, 165, 'Meadow'],
    road: [0, 241, 'Drive'],
  };
  const buttons = {};
  for (const [key, [x, z, short]] of Object.entries(positions)) {
    const button = document.createElement('button');
    const name = Valley.destinations[key].name;
    button.innerHTML = '<span>' + name + '</span><small>' + short + '</small>';
    button.setAttribute('aria-label', ar && key === 'house' ? 'زيارة بيت مريم' : 'Visit ' + name);
    button.style.left = 50 + (x / width) * 100 + '%';
    button.style.top = ((z - top) / height) * 100 + '%';
    button.dataset.place = key;
    document.getElementById('trips').append(button);
    buttons[key] = button;
  }
  function distanceTo(chest) {
    return Math.hypot(chest.x - s.x, chest.z - s.z);
  }
  function nearest() {
    let best = null;
    Valley.secrets.forEach((chest, id) => {
      if (!s.opened.has(id) && (!best || distanceTo(chest) < distanceTo(best))) best = chest;
    });
    return best;
  }
  // Keep the selected chest fixed as the player moves past other secrets.
  function guide(c, wide, overview) {
    const d = distanceTo(target);
    const radius = overview ? 14 : wide ? 5 : 4.4;
    const k = wide ? 1 : THREE.MathUtils.clamp(d, 8, 21) / Math.max(d, 0.01);
    const dx = (target.x - s.x) * k, dz = (target.z - s.z) * k;
    c.save();
    c.translate(s.x, s.z);
    c.strokeStyle = '#ae2268';
    c.lineWidth = radius * 0.39;
    c.lineCap = c.lineJoin = 'round';
    c.setLineDash([0.1, radius * 0.88]);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(dx, dz);
    c.stroke();
    c.setLineDash([]);
    c.translate(dx, dz);
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5;
      const r = radius * (i % 2 ? 0.52 : 1);
      c.lineTo(Math.sin(a) * r, -Math.cos(a) * r);
    }
    c.closePath();
    c.strokeStyle = '#fff';
    c.lineWidth = radius * 0.76;
    c.stroke();
    c.strokeStyle = '#c12b70';
    c.lineWidth = radius * 0.38;
    c.stroke();
    c.fillStyle = '#ffef78';
    c.fill();
    c.restore();
  }
  function draw(canvas, wide) {
    const c = canvas.getContext('2d');
    const overview = wide && !zoomed;
    const underground = s.z < north;
    const caveChart = wide && zoomed && underground;
    const size = caveChart ? 226 : wide ? (zoomed ? 200 : width) : 57;
    const scale = canvas.width / size;
    const cx = overview || caveChart ? 0 : s.x,
      cz = caveChart ? north - (WavePark.inside(s.z) ? 260 : 84) : overview ? Valley.centerZ : s.z;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = underground ? '#27214a' : '#96d5d3';
    c.fillRect(0, 0, canvas.width, canvas.height);
    c.translate(canvas.width / 2, canvas.height / 2);
    c.scale(scale, scale);
    c.translate(-cx, -cz);
    c.drawImage(map, -width / 2, top - extra, width, height + extra);
    function marker(x, z, r, fill, border) {
      c.fillStyle = fill;
      c.strokeStyle = border;
      c.lineWidth = r * 0.35;
      c.beginPath();
      c.arc(x, z, r, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }
    function coin(id) {
      const { x, z } = Town.coins[id];
      if (Math.abs(x - cx) > size / 2 + 2 || Math.abs(z - cz) > size / 2 + 2) return;
      if (!s.collected.has(id)) marker(x, z, overview ? 1.48 : 0.88, '#ffce38', '#d68420');
    }
    if (wide) Town.coins.forEach((_, id) => coin(id));
    else for (const id of Town.nearbyCoins()) coin(id);
    for (const id of s.opened) {
      const { x, z } = Valley.secrets[id];
      marker(x, z, 2.1, '#a75a3c', '#fff6bf');
      c.fillStyle = '#ffe9a5';
      c.fillRect(x - 1.9, z - 0.5, 3.8, 1);
    }
    if (wide && zoomed) {
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineJoin = 'round';
      c.font = '1000 5.4px Nunito, sans-serif';
      const caveNames = WavePark.inside(s.z)
        ? [
            ['Moonfall Cavern', 0, north - 173],
            ['Lagoon Drift', 0, north - 252],
            ['Bumper Boats', 0, north - 304],
            ['Coral Spiral', -50, north - 278],
            ['Azure Drop', 34, north - 320],
            ['Sunburst Run', 70, north - 273],
          ]
        : [
            ['Waterpark', 0, north - 177],
            ['Moonfall', 0, north - 129],
            ['Glowcap Grove', -75, north - 92],
            ['Amethyst Springs', 73, north - 112],
            ['Crystal Descent', 32, north - 43],
            ['Garden exit', 0, north + 9],
          ];
      for (const [name, x, z] of caveChart
        ? caveNames
        : [
            ...names,
            ...Swimming.tunnels.map((c) => [c.name, river.x, river.z + (c.side * (c.to + c.from)) / 2]),
            ...Object.entries(positions)
              .filter(([key]) => key !== 'home')
              .map(([key, [x, z]]) =>
                key === 'pearl'
                  ? ['Mermaid River', river.x, river.z - 10]
                  : key === 'tower' ? ['Dive Tower', Valley.destinations.tower.x, Valley.destinations.tower.z]
                  : [Valley.destinations[key].name, x, z],
              ),
          ]) {
        c.lineWidth = 1.98;
        c.strokeStyle = caveChart ? '#332044' : '#fffbec';
        c.strokeText(name, x, z);
        c.fillStyle = caveChart ? '#fff8ed' : '#68394c';
        c.fillText(name, x, z);
      }
    }
    if (target && !underground) guide(c, wide, overview);
    c.translate(overview && underground ? 0 : s.x, overview && underground ? north + 1 : s.z);
    c.rotate(-view.rotation.y);
    const r = overview ? 9.6 : wide ? 4.1 : 3.68;
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(0, -r * 1.4);
    c.lineTo(r, r);
    c.lineTo(0, r * 0.57);
    c.lineTo(-r, r);
    c.closePath();
    c.lineWidth = overview ? 3.5 : 1.31;
    c.strokeStyle = '#fff';
    c.stroke();
    c.fillStyle = '#e53470';
    c.fill();
  }
  let last = -1,
    lastX = Infinity,
    lastZ = Infinity;
  function update() {
    if (target && (s.z < north || s.opened.has(Valley.secrets.indexOf(target)))) stop();
    if (s.time - last < 0.075 && Math.hypot(s.x - lastX, s.z - lastZ) < 2) return;
    last = s.time;
    lastX = s.x;
    lastZ = s.z;
    draw(mini, false);
  }
  function changeZoom(on) {
    zoomed = on;
    document.getElementById('trips').hidden = on;
    const button = document.getElementById('zoom');
    const cave = s.z < north;
    button.textContent = ar
      ? on ? 'الخريطة كاملة' : cave ? 'خريطة الكهف' : 'تكبير'
      : on ? 'Full map' : cave ? 'Cave map' : 'Zoom in';
    document.getElementById('map-heading').textContent =
      cave && on ? (WavePark.inside(s.z) ? 'Moonwave Waterpark' : 'Moonfall Cavern') : 'Treasure Valley';
    button.setAttribute('aria-pressed', String(on));
    document.getElementById('travel-hint').textContent = on
      ? Valley.district(s.x, s.z)
      : ar ? 'اضغطي على اسم للسفر' : 'Tap a name to travel';
    draw(full, true);
  }
  document.getElementById('zoom').onclick = () => changeZoom(!zoomed);
  function show() {
    changeZoom(s.z < north);
    document.getElementById('found').textContent =
      s.opened.size + ' / ' + Valley.secrets.length + (ar ? ' صندوقًا' : ' chests');
    const clue = target || nearest();
    const text = document.getElementById('clue-text');
    text.dir = ar ? 'rtl' : 'ltr';
    if (!clue) text.textContent = ar ? 'وجدتِ كل الكنوز!' : 'You found every hidden chest!';
    else if (s.z < north) text.textContent = ar ? 'عودي إلى الوادي للبحث عن الكنوز.' : 'Return to the valley to track a chest.';
    else text.textContent = ar ? clue.ar : clue.hint;
    trackButton.hidden = !clue || s.z < north;
    trackButton.textContent = target
      ? (ar ? 'إيقاف التتبع' : 'Stop tracking')
      : (ar ? 'تتبّعي الصندوق' : 'Track chest');
  }
  function stop() {
    target = null;
    last = -1;
  }
  function track() {
    if (target) return stop();
    target = nearest();
    last = -1;
  }
  function distance() {
    if (!target) return '';
    const meters = Math.round(distanceTo(target));
    return ar ? 'الصندوق · ' + meters + ' م' : 'Chest · ' + meters + ' m';
  }
  return { update, show, buttons, track, stop, distance };
}
