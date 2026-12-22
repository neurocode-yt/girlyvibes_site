function createUI(canvas, view) {
  const s = Town.state;
  const el = (id) => document.getElementById(id);
  const keys = new Set(),
    stick = el('stick'),
    knob = stick.firstElementChild;
  const menu = el('menu');
  const atlas = el('atlas');
  const chart = createMap(view);
  function toggleView() {
    if (!s.running) return;
    s.firstPerson = !s.firstPerson;
    s.yaw = view.rotation.y;
    s.pitch = THREE.MathUtils.clamp(s.pitch, -0.035, 0.86);
    el('view').setAttribute('aria-pressed', String(s.firstPerson));
    el('view').setAttribute('aria-label', s.firstPerson ? 'Third-person view' : 'First-person view');
    el('view').blur();
  }
  el('view').onclick = toggleView;
  function toggleMap() {
    if (atlas.open) {
      atlas.close();
      el('open-map').blur();
      s.running = true;
    } else if (s.running) {
      clear();
      s.running = false;
      chart.show();
      atlas.showModal();
    }
  }
  el('open-map').onclick = el('close-map').onclick = toggleMap;
  atlas.oncancel = (e) => {
    e.preventDefault();
    toggleMap();
  };
  let touchX = 0,
    touchZ = 0,
    stickId = null,
    drag = null;
  let audio, winTimer;
  function readySound() {
    if (!s.sound || !window.AudioContext) return;
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
  }
  function chime(notes) {
    if (!s.sound || !audio) return;
    notes.forEach((freq, i) => {
      const osc = audio.createOscillator(),
        gain = audio.createGain();
      const start = audio.currentTime + i * 0.083;
      osc.frequency.value = freq;
      osc.connect(gain);
      gain.connect(audio.destination);
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.103, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.44);
      osc.start(start);
      osc.stop(start + 0.45);
    });
  }
  function count() {
    el('amount').textContent = s.amount;
    el('total').textContent = Town.total;
  }
  function collected(treasure) {
    count();
    el('counter').animate([{ scale: 1 }, { scale: 1.14, offset: 0.34 }, { scale: 1 }], {
      duration: 300,
    });
    const complete = s.amount === Town.total;
    chime(complete || treasure ? [523, 659, 784, 1046, 1318, 1568] : [880, 1318]);
    if (complete || treasure) {
      clearTimeout(winTimer);
      el('win').textContent = complete
        ? 'All coins and treasures found!'
        : 'Treasure! +' + Valley.reward + ' coins';
      el('win').hidden = false;
      winTimer = setTimeout(() => (el('win').hidden = true), 4200);
    }
  }
  function resetStick() {
    touchX = touchZ = 0;
    stickId = null;
    knob.style.transform = '';
  }
  function clear() {
    keys.clear();
    drag = null;
    resetStick();
    input.jump = false;
  }
  function pause() {
    if (!s.running) return;
    clear();
    s.running = false;
    el('summary').textContent =
      s.amount +
      ' / ' +
      Town.total +
      ' coins · ' +
      s.opened.size +
      ' / ' +
      Valley.secrets.length +
      ' chests';
    el('visit').textContent = s.z < 0 ? 'Visit Petal Lane' : 'Visit Rose Garden';
    menu.showModal();
  }
  function resume() {
    menu.close();
    document.activeElement.blur();
    s.running = true;
  }
  const pauseButton = el('pause');
  pauseButton.onclick = pause;
  // Some touch browsers suppress the first synthetic click after a look gesture.
  // Accept a release on the button itself. pause() also guards against a second click.
  pauseButton.onpointerup = (event) => {
    if (event.pointerType !== 'touch') return;
    if (pauseButton.contains(document.elementFromPoint(event.clientX, event.clientY))) pause();
  };
  el('resume').onclick = resume;
  menu.oncancel = (e) => {
    e.preventDefault();
    resume();
  };
  el('visit').onclick = () => {
    Town.travel(s.z < 0);
    resume();
  };
  el('restart').onclick = () => {
    clearTimeout(winTimer);
    el('win').hidden = true;
    Town.restart();
    count();
    resume();
  };
  function soundIcon() {
    el('sound').classList.toggle('muted', !s.sound);
    el('sound').setAttribute('aria-label', s.sound ? 'Mute sounds' : 'Enable sounds');
  }
  el('sound').onclick = () => {
    s.sound = !s.sound;
    readySound();
    soundIcon();
    chime([784, 988]);
    Town.save();
    el('sound').blur();
  };
  window.addEventListener('pointerdown', readySound);
  window.addEventListener('keydown', (event) => {
    if (event.code === 'KeyM' && !event.ctrlKey && !event.metaKey && !event.altKey) {
      if (!event.repeat) toggleMap();
      return;
    }
    if (!s.running || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.code === 'Escape') {
      event.preventDefault();
      if (!event.repeat) pause();
      return;
    }
    if (event.code === 'Space' && event.target.tagName === 'BUTTON') return;
    if (event.code.startsWith('Arrow') || event.code === 'Space') event.preventDefault();
    if (event.repeat) return;
    readySound();
    if (event.code === 'KeyV') return toggleView();
    keys.add(event.code);
    if (event.code === 'Space') input.jump = true;
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  window.addEventListener('blur', clear);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clear();
  });
  canvas.addEventListener('pointerdown', (e) => {
    if (drag || !s.running || e.button !== 0) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (drag?.id !== e.pointerId) return;
    const scale = e.pointerType === 'touch' ? 0.008 : 0.0055;
    s.yaw -= (e.clientX - drag.x) * scale;
    s.pitch = THREE.MathUtils.clamp(
      s.pitch + (e.clientY - drag.y) * scale * 0.72,
      s.firstPerson ? -1.25 : -0.035,
      s.firstPerson ? 1.34 : 0.86,
    );
    drag.x = e.clientX;
    drag.y = e.clientY;
  });
  canvas.onlostpointercapture = (e) => {
    if (drag?.id === e.pointerId) drag = null;
  };
  function moveStick(e) {
    if (e.pointerId !== stickId) return;
    const rect = stick.getBoundingClientRect(),
      radius = rect.width * 0.36;
    const x = e.clientX - rect.x - rect.width / 2,
      y = e.clientY - rect.y - rect.height / 2;
    const scale = Math.max(radius, Math.hypot(x, y));
    touchX = x / scale;
    touchZ = y / scale;
    knob.style.transform = 'translate(' + touchX * radius + 'px,' + touchZ * radius + 'px)';
  }
  stick.onpointerdown = (e) => {
    if (stickId !== null) return;
    stickId = e.pointerId;
    stick.setPointerCapture(stickId);
    moveStick(e);
  };
  stick.onpointermove = moveStick;
  stick.onlostpointercapture = (e) => {
    if (e.pointerId === stickId) resetStick();
  };
  el('jump').onpointerdown = () => {
    input.jump = true;
  };
  const down = (key, alt) => Number(keys.has(key) || keys.has(alt));
  const input = {
    jump: false,
    motion: () => ({
      right: down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft') + touchX,
      forward: down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown') - touchZ,
      sprint: down('ShiftLeft', 'ShiftRight') || Math.hypot(touchX, touchZ) > 0.92,
    }),
  };
  count();
  soundIcon();
  const district = el('district');
  function updatePlace() {
    chart.update();
    const next = Valley.district(s.x, s.z);
    if (district.textContent !== next) district.textContent = next;
  }
  return { input, collected, updatePlace };
}
if (new URLSearchParams(location.search).get("lang") === "ar") {
  const arcade = document.getElementById("arcade");
  arcade.href = "/games?lang=ar";
  arcade.textContent = "العودة إلى ركن الألعاب";
  arcade.lang = "ar";
}
