// Build the fitting room only on first use. It shares the game's renderer,
// but its character has a separate pose, so trying on a look never moves the player.
function createFittingRoom(renderer) {
  const room = new THREE.Scene();
  const view = new THREE.PerspectiveCamera(31, 1, 0.1, 25);
  const model = createCharacter(room);
  const pip = createPip(room);
  const pose = {
    ...Town.state,
    x: 0,
    z: 0,
    y: 0,
    ground: 0,
    speed: 0,
    gait: 0,
    dash: 0,
    landing: 0,
    stride: 0,
    turn: 0,
    riding: false,
    swim: null,
    tower: null,
    ride: null,
    firstPerson: false,
  };
  const light = new THREE.DirectionalLight(0xfff5e6, 2.25);
  light.position.set(-3, 6, 4);
  const rim = new THREE.DirectionalLight(0xffbbd7, 2.1);
  rim.position.set(2, 2, -3);
  room.add(light, rim, new THREE.HemisphereLight(0xfffaff, 0xffcec9, 1.82));
  room.background = Art.texture(16, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#a695e4');
    g.addColorStop(0.55, '#f6b7d9');
    g.addColorStop(0.94, '#ffd5c8');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
  const stage = Art.scenery(room);
  function tier(y, r, h, color) {
    stage.detail(
      new THREE.CylinderGeometry(r, r, h, 72),
      new THREE.MeshPhongMaterial({ color }),
      0,
      y,
      0,
    );
  }
  tier(-0.095, 1.33, 0.2, 0xe76897);
  tier(-0.052, 1.344, 0.036, 0xffc356);
  tier(0.006, 1.347, 0.076, 0xfff3dc);
  tier(0.045, 1.209, 0.01, 0xffd1e1);
  stage.shade(0, 0, 1.98, 1.1, 0.055);
  for (let i = 0; i < 58; i++) {
    const a = (i * 2 * Math.PI) / 58;
    stage.ball(1.33 * Math.sin(a), -0.126, 1.33 * Math.cos(a), 0.05, 0.05, 0.05, 0xffeac7);
  }
  stage.finish();
  const backdrop = Art.texture(1024, 1024, (ctx, w, h) => {
    const glow = ctx.createRadialGradient(512, 425, 60, 512, 481, 496);
    glow.addColorStop(0, '#fff5c5');
    glow.addColorStop(0.58, '#ffe2eb');
    glow.addColorStop(1, '#e1cbff');
    ctx.beginPath();
    ctx.roundRect(154, 66, 716, 1150, 356);
    ctx.fillStyle = glow;
    ctx.fill();
    ctx.lineWidth = 32;
    ctx.strokeStyle = '#ffcb88';
    ctx.stroke();
    ctx.lineWidth = 21;
    ctx.strokeStyle = '#fffae4';
    ctx.stroke();
    const rand = Art.random(95);
    for (let i = 0; i < 85; i++) {
      const x = rand() * w,
        y = rand() * h;
      if (x > 320 && x < 704 && y > 125 && y < 835) continue;
      const r = 2 + rand() * 8;
      ctx.fillStyle = 'rgba(255,255,252,.8)';
      ctx.beginPath();
      ctx.ellipse(x, y, r, r, 0, 0, 2 * Math.PI);
      ctx.fill();
    }
    for (let i = 0; i < 19; i++) {
      const a = (i * Math.PI) / 18;
      const x = 512 + Math.cos(a) * 356,
        y = 422 - Math.sin(a) * 356;
      ctx.fillStyle = '#ffda80';
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  const arch = new THREE.Mesh(
    new THREE.PlaneGeometry(5.65, 5.65),
    new THREE.MeshBasicMaterial({ map: backdrop, transparent: true, depthWrite: false }),
  );
  arch.position.set(0, 1.05, -1.8);
  room.add(arch);
  const sparkle = Art.texture(64, 64, (ctx) => {
    ctx.fillStyle = '#fff9c8';
    ctx.beginPath();
    ctx.moveTo(32, 0);
    ctx.quadraticCurveTo(35, 29, 64, 32);
    ctx.quadraticCurveTo(35, 35, 32, 64);
    ctx.quadraticCurveTo(29, 35, 0, 32);
    ctx.quadraticCurveTo(29, 29, 32, 0);
    ctx.fill();
  });
  const stars = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(),
    new THREE.MeshBasicMaterial({ map: sparkle, transparent: true, depthWrite: false }),
    26,
  );
  stars.frustumCulled = false;
  room.add(stars);
  const point = new THREE.Object3D();
  view.position.set(0, 1.98, 6.5);
  view.lookAt(0, 1.31, 0);
  const canvas = renderer.domElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let time = 0,
    angle = 0;
  return (dt, style, turn, box) => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h || !box.width || !box.height) return;
    const scale = Math.min(box.width / 3.22, box.height / 3.62);
    const focal = 6.5 * scale;
    view.fov = (360 / Math.PI) * Math.atan(h / (2 * focal));
    view.setViewOffset(w, h, (w - box.width) / 2 - box.left, (h - box.height) / 2 - box.top, w, h);
    time += dt * (reduce ? 0.26 : 1);
    // A fresh visit starts facing forward, even after several full turns.
    angle = reduce || pose.style !== style ? turn : THREE.MathUtils.damp(angle, turn, 10, dt);
    pose.style = style;
    pose.time = time;
    pose.facing = angle + (reduce ? 0 : 0.085 * Math.sin(time * 1.27));
    model(pose);
    pip.display(time, style, angle);
    for (let i = 0; i < stars.count; i++) {
      const t = time * 1.1 + 3.74 * i;
      point.position.set(
        (i % 2 ? 1 : -1) * (0.78 + ((i * 1.35) % 1.82)),
        0.11 + ((i * 2.64) % 3.35) + 0.065 * Math.sin(t),
        -0.28,
      );
      point.scale.setScalar((0.045 + (0.11 * (i % 3)) / 2) * (0.71 + 0.29 * Math.cos(t * 1.8)));
      point.updateMatrix();
      stars.setMatrixAt(i, point.matrix);
    }
    stars.instanceMatrix.needsUpdate = true;
    renderer.render(room, view);
  };
}

function createBoutique(renderer, pause, resume) {
  const el = (id) => document.getElementById(id);
  const dialog = el('boutique'),
    mirror = el('mirror'),
    button = el('style-button');
  const s = Town.state;
  const ar = new URLSearchParams(location.search).get('lang') === 'ar';
  const name = (look) => (ar ? look.ar : look.name);
  const icons = {
    bow: '<path d="M20 19Q3 0 3 14v10q0 10 17-3 17 13 17 3V14Q37 0 20 19Z" fill="#ff78a1" stroke="#cf416d"/><path d="M19 19 10 34l6-2 3 3 3-15 4 15 2-4 6 2-12-15" fill="#eb527f" stroke="#cf416d"/><circle cx="20" cy="19" r="4.5" fill="#ffe090" stroke="#cb6d4c"/>',
    flowers:
      '<path d="M3 25q16-20 34 0" stroke="#63b168" stroke-width="5"/>' +
      [10, 20, 30]
        .map(
          (x, i) =>
            '<g transform="translate(' +
            x +
            ' ' +
            (i === 1 ? 15 : 23) +
            ')">' +
            [0, 72, 144, 216, 288]
              .map(
                (a) =>
                  '<ellipse cy="-5" rx="3" ry="4" transform="rotate(' +
                  a +
                  ')" fill="#ffc5d8" stroke="#e6779c" stroke-width="1"/>',
              )
              .join('') +
            '<circle r="3" fill="#ffc751" stroke="#e3921d"/></g>',
        )
        .join(''),
    crown:
      '<path d="m4 12 9 7 7-12 7 12 9-7-4 19H8Z" fill="#ffda58" stroke="#e69027"/><path d="M7 27h26" stroke="#fff7c0" stroke-width="3"/><path d="m20 16 4 5-4 5-4-5Z" fill="#f34689" stroke="#d14062"/><g fill="#ffe587" stroke="#e69027"><circle cx="4" cy="12" r="2.5"/><circle cx="36" cy="12" r="2.5"/><circle cx="20" cy="7" r="2.5"/></g>',
    ears: '<g fill="#fff7ed" stroke="#b4708e"><ellipse cx="11" cy="17" rx="7" ry="14" transform="rotate(-17 11 17)"/><ellipse cx="29" cy="17" rx="7" ry="14" transform="rotate(17 29 17)"/></g><path d="m9 10 4 13m18-13-4 13" stroke="#fb96ba" stroke-width="5"/><path d="M6 33q14-10 28 0" stroke="#bd7da2" stroke-width="3"/>',
  };
  const labels = ar ? ['فيونكة', 'زهور', 'تاج', 'أذنان'] : ['Bow', 'Flowers', 'Tiara', 'Ears'];
  if (ar) {
    dialog.lang = button.lang = 'ar';
    el('style-card').dir = 'rtl';
    button.querySelector('span').textContent = 'أزياء';
    button.title = 'خزانتي (G)';
    el('boutique-title').textContent = 'خزانتي';
    el('turn-look').querySelector('span').textContent = 'دوران';
    el('cancel-look').setAttribute('aria-label', 'إلغاء التغييرات');
    el('dresses').setAttribute('aria-label', 'لون الفستان');
    el('headpieces').setAttribute('aria-label', 'زينة الشعر');
    el('pip-toggle').querySelector('span').textContent = 'بيب';
  }
  let draft,
    renderRoom,
    turn = 0,
    drag = null;
  const dressButtons = Wardrobe.looks.map((look) => {
    const b = document.createElement('button');
    const [base, trim, lace] = look.colors.map((n) => '#' + n.toString(16).padStart(6, '0'));
    b.dataset.look = look.id;
    b.innerHTML = `<svg viewBox="0 0 44 44" aria-hidden="true">
       <path d="M14 5 9 7l-4 8 7 3 3-4 1 6L4 36q18 9 36 0L28 20l1-6 3 4 7-3-4-8-6-2q-6 7-15 0Z" fill="${base}" stroke="${trim}"/>
       <path d="M16 20h12M9 32q13 5 26 0" stroke="${lace}" stroke-width="3"/>
       <path d="M22 15q-8-6-2-7l2 1q5-3 5 1 0 2-5 5Z" fill="#fff" stroke="none"/>
       <path d="m17 24-4 6m14-6 4 6" stroke="#fff" opacity=".53"/>
      </svg>
      <svg class="locked" viewBox="0 0 20 20" aria-hidden="true">
        <path d="M7 9V7a3 3 0 1 1 6 0v2"/><rect x="5" y="9" width="10" height="7" rx="2"/>
      </svg>`;
    b.onclick = () => {
      draft.look = look.id;
      refresh();
    };
    el('dresses').append(b);
    return b;
  });
  const hatButtons = Wardrobe.hats.map((id, i) => {
    const b = document.createElement('button');
    b.dataset.hat = id;
    b.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true">' + icons[id] + '</svg>';
    b.append(labels[i]);
    b.onclick = () => {
      draft.hat = id;
      refresh();
    };
    el('headpieces').append(b);
    return b;
  });
  function goal(look) {
    if (look.chest) return ar ? 'افتحي صندوقًا' : 'Open a chest';
    return ar ? 'اجمعي ' + look.coins + ' عملات' : 'Collect ' + look.coins + ' coins';
  }
  function refresh() {
    for (const [i, b] of dressButtons.entries()) {
      const look = Wardrobe.looks[i];
      const active = draft.look === look.id,
        available = Wardrobe.unlocked(draft, look);
      b.querySelector('.locked').toggleAttribute('hidden', available);
      b.setAttribute('aria-pressed', String(active));
      b.setAttribute('aria-label', name(look) + (available ? '' : ', ' + goal(look)));
      if (!active) continue;
      el('look-name').textContent = name(look);
      const free = Wardrobe.looks.filter((option) => Wardrobe.unlocked(draft, option)).length;
      el('look-goal').textContent = available
        ? ar
          ? 'الأزياء ' + free + ' / ' + dressButtons.length
          : free + ' of ' + dressButtons.length + ' colors'
        : goal(look) + (look.coins ? ' · ' + draft.best + '/' + look.coins : '');
      el('save-look').disabled = !available;
      el('save-look').textContent = available
        ? ar
          ? 'ارتداء'
          : 'Wear it'
        : ar
          ? 'للتجربة فقط'
          : 'Preview only';
    }
    hatButtons.forEach((b) => b.setAttribute('aria-pressed', String(draft.hat === b.dataset.hat)));
    el('pip-toggle').setAttribute('aria-pressed', String(draft.bunny));
  }
  function close(apply = false) {
    if (!dialog.open) return;
    if (apply && !el('save-look').disabled) {
      Object.assign(s.style, draft);
      Town.save();
    }
    dialog.close();
    button.blur();
    drag = null;
    resume();
  }
  function toggle() {
    if (dialog.open) return close();
    if (!s.running) return;
    draft = { ...s.style };
    renderRoom ??= createFittingRoom(renderer);
    turn = 0;
    button.classList.remove('new-look');
    refresh();
    pause();
    dialog.showModal();
  }
  el('pip-toggle').onclick = () => {
    draft.bunny = !draft.bunny;
    refresh();
  };
  el('turn-look').onclick = () => {
    turn = Math.round(turn / Math.PI) * Math.PI + Math.PI;
  };
  mirror.onpointerdown = (e) => {
    if (e.button !== 0 || e.target !== mirror) return;
    mirror.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x: e.clientX, start: turn };
  };
  mirror.onpointermove = (e) => {
    if (drag?.id === e.pointerId)
      turn = drag.start + (Math.PI * 2 * (e.clientX - drag.x)) / mirror.clientWidth;
  };
  mirror.onlostpointercapture = () => {
    drag = null;
  };
  el('cancel-look').onclick = () => close();
  el('save-look').onclick = () => close(true);
  dialog.oncancel = (e) => {
    e.preventDefault();
    close();
  };
  function render(dt) {
    renderRoom(dt, draft, turn, mirror.getBoundingClientRect());
  }
  function reward(looks) {
    button.classList.add('new-look');
    return (ar ? 'لون جديد · ' : 'New look · ') + looks.map(name).join(' + ');
  }
  return { dialog, toggle, render, reward };
}
