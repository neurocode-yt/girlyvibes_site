function createUI(canvas, view) {
  const s = Town.state;
  const el = (id) => document.getElementById(id);
  const keys = new Set(),
    stick = el('stick'),
    knob = stick.firstElementChild;
  const menu = el('menu');
  const atlas = el('atlas');
  const chart = createMap(view);
  function bikeIcon() {
    const action = s.riding ? 'Get off bicycle' : 'Ride bicycle';
    el('bike').setAttribute('aria-pressed', String(s.riding));
    el('bike').setAttribute('aria-label', action);
    el('bike').title = action + ' (B)';
    el('bike-action').textContent = s.riding ? 'Walk' : 'Ride';
  }
  function toggleBike() {
    if (!s.running || s.stunt.launch || s.ride || s.swim) return;
    s.riding = !s.riding;
    if (s.riding) {
      s.bike = Cycling.create(s.speed);
      if (s.speed > 0.25) s.facing = Math.atan2(s.vx, s.vz);
    }
    bikeIcon();
    el('bike').blur();
  }
  el('bike').onclick = toggleBike;
  function viewIcon() {
    el('view').setAttribute('aria-pressed', String(s.firstPerson));
    el('view').setAttribute('aria-label', s.firstPerson ? 'Third-person view' : 'First-person view');
  }
  function toggleView() {
    if (!s.running || s.ride || s.swim?.climb) return;
    s.firstPerson = !s.firstPerson;
    if (!s.swim) s.yaw = view.rotation.y;
    s.pitch = THREE.MathUtils.clamp(s.pitch, -0.035, 0.86);
    viewIcon();
    el('view').blur();
  }
  el('view').onclick = toggleView;
  const rides = el('rides');
  function closeRides(spec) {
    rides.close();
    clear();
    el('ride-button').blur();
    if (spec) WavePark.board(s, spec);
    s.running = true;
    readySound();
  }
  function toggleRides() {
    if (!s.running || !WavePark.inside(s.z)) return;
    clear();
    if (s.ride) {
      WavePark.leave(s);
      el('ride-button').blur();
      return;
    }
    s.running = false;
    syncSound();
    rides.showModal();
  }
  el('ride-button').onclick = toggleRides;
  let divePointer = null,
    risePointer = null;
  function toggleSwim() {
    if (!s.running || s.ride || s.swim?.climb) return;
    clear();
    if (s.swim) Swimming.exit(s);
    else Swimming.enter(s);
    el('swim-button').blur();
  }
  el('swim-button').onclick = toggleSwim;
  el('lagoon-swim').onclick = () => {
    closeRides();
    Swimming.enter(s, Swimming.river);
  };
  for (const key of ['rise', 'dive']) {
    const button = el(key);
    button.onpointerdown = (e) => {
      e.preventDefault();
      button.setPointerCapture(e.pointerId);
      if (key === 'rise') risePointer = e.pointerId;
      else divePointer = e.pointerId;
    };
    button.onlostpointercapture = (e) => {
      if (e.pointerId === divePointer) divePointer = null;
      if (e.pointerId === risePointer) risePointer = null;
    };
  }
  el('close-rides').onclick = () => closeRides();
  rides.oncancel = (e) => {
    e.preventDefault();
    closeRides();
  };
  WavePark.rides.forEach((spec, i) => {
    const button = document.createElement('button');
    button.dataset.ride = spec.id;
    button.style.setProperty('--accent', '#' + new THREE.Color(spec.color).getHexString());
    button.innerHTML =
      '<b>' +
      (i + 1) +
      '</b><span>' +
      spec.title +
      '<small>' +
      spec.hint +
      '</small></span><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg>';
    button.onclick = () => closeRides(spec);
    el('ride-choices').append(button);
  });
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
    if (s.running) readySound();
    else syncSound();
  }
  el('open-map').onclick = el('close-map').onclick = toggleMap;
  function visit(place) {
    clear();
    Town.travel(place);
    bikeIcon();
    if (atlas.open) toggleMap();
    el('retry').blur();
  }
  for (const [id, button] of Object.entries(chart.buttons)) button.onclick = () => visit(id);
  el('retry').onclick = () => visit('park');
  atlas.oncancel = (e) => {
    e.preventDefault();
    toggleMap();
  };
  let touchX = 0,
    touchZ = 0,
    stickId = null,
    drag = null;
  let audio, music, winTimer;
  function syncSound() {
    if (!audio) return;
    const active = s.sound && s.running && !document.hidden;
    if (active && s.music) music ??= createNatureMusic(audio);
    music?.(active && s.music);
    if (!active) audio.suspend().catch(() => {});
    else if (audio.state !== 'running') audio.resume().catch(() => {});
  }
  function readySound() {
    if (!s.running || !s.sound || !window.AudioContext) return;
    audio ??= new AudioContext();
    syncSound();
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
    divePointer = risePointer = null;
    keys.clear();
    drag = null;
    s.looking = false;
    s.moveYaw = null;
    resetStick();
    input.jump = false;
  }
  function pause() {
    if (!s.running) return;
    clear();
    s.running = false;
    syncSound();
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
    readySound();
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
    bikeIcon();
    count();
    resume();
  };
  function soundIcon() {
    el('sound').classList.toggle('muted', !s.sound);
    el('sound').setAttribute('aria-label', s.sound ? 'Mute sounds' : 'Enable sounds');
    el('music').setAttribute('aria-pressed', String(s.music));
    el('music').textContent = s.music ? 'Nature music on' : 'Nature music off';
  }
  el('music').onclick = () => {
    s.music = !s.music;
    soundIcon();
    Town.save();
  };
  el('sound').onclick = () => {
    s.sound = !s.sound;
    if (s.sound) readySound();
    else syncSound();
    soundIcon();
    chime([784, 988]);
    Town.save();
    el('sound').blur();
  };
  window.addEventListener('pointerdown', readySound);
  window.addEventListener('keydown', (event) => {
    if (rides.open) {
      if (!event.repeat && !event.altKey && !event.ctrlKey && !event.metaKey) {
        if (event.code === 'KeyE') closeRides();
        if (/^Digit[1-5]$/.test(event.code))
          closeRides(WavePark.rides[Number(event.code.slice(-1)) - 1]);
      }
      return;
    }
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
    if (event.code === 'Space' && event.target.tagName === 'BUTTON' && !s.swim) return;
    if (event.code.startsWith('Arrow') || event.code === 'Space') event.preventDefault();
    if (event.repeat) return;
    readySound();
    if (event.code === 'KeyE') return toggleRides();
    if (event.code === 'KeyF' && (s.swim || Swimming.nearby(s))) return toggleSwim();
    if (event.code === 'KeyB') return toggleBike();
    if (event.code === 'KeyV') return toggleView();
    if (event.code === 'KeyR' && StarPark.inside(s.x, s.z)) return visit('park');
    keys.add(event.code);
    if (event.code === 'Space' && !s.ride && !s.swim) input.jump = true;
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  window.addEventListener('blur', clear);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clear();
    syncSound();
  });
  canvas.addEventListener('pointerdown', (e) => {
    if (drag || !s.running || s.ride || s.swim?.climb || e.button !== 0) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (drag?.id !== e.pointerId) return;
    s.looking = true;
    s.lastLook = s.time;
    const scale = e.pointerType === 'touch' ? 0.008 : 0.0055;
    const turn = (e.clientX - drag.x) * scale;
    s.yaw -= turn;
    if (s.moveYaw !== null) s.moveYaw -= turn;
    s.pitch = THREE.MathUtils.clamp(
      s.pitch + (e.clientY - drag.y) * scale * 0.72,
      s.firstPerson ? -1.25 : -0.035,
      s.firstPerson ? 1.34 : 0.86,
    );
    drag.x = e.clientX;
    drag.y = e.clientY;
  });
  canvas.onlostpointercapture = (e) => {
    if (drag?.id !== e.pointerId) return;
    drag = null;
    if (s.looking) s.lastLook = s.time;
    s.looking = false;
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
    motion() {
      const forward = down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown');
      const side = down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft');
      // Steer while moving forward. A single side key and the touch stick
      // still choose a travel direction relative to the view.
      return {
        steer: forward > 0 ? side : 0,
        right: (forward > 0 ? 0 : side) + touchX,
        forward: forward - touchZ,
        vertical:
          Number(divePointer !== null || keys.has('KeyC') || keys.has('KeyQ')) -
          Number(risePointer !== null || keys.has('Space')),
        sprint: down('ShiftLeft', 'ShiftRight') || Math.hypot(touchX, touchZ) > 0.92,
      };
    },
  };
  count();
  soundIcon();
  const district = el('district');
  let lastRide = null,
    lastClimb = false,
    lastSwim = null;
  function rideControls() {
    const show = WavePark.inside(s.z);
    if (el('ride-tools').hidden === show) el('ride-tools').hidden = !show;
    const swimming = !!s.swim;
    const climbing = !!s.swim?.climb;
    const canSwim = swimming || !!Swimming.nearby(s);
    if (el('swim-button').hidden === canSwim) el('swim-button').hidden = !canSwim;
    if (swimming) {
      const depth = s.swim.depth < 0.07 ? 'Surface' : s.swim.depth.toFixed(1) + ' m';
      if (el('depth').textContent !== depth) el('depth').textContent = depth;
    }
    if (lastRide === s.ride && lastSwim === s.swim && lastClimb === climbing) return;
    lastClimb = climbing;
    lastSwim = s.swim;
    lastRide = s.ride;
    if (!s.ride && !swimming) clear();
    el('swim-controls').hidden = !swimming || climbing;
    stick.hidden = climbing;
    el('lagoon-swim').hidden = swimming;
    el('swim-button').disabled = climbing;
    el('swim-button').querySelector('span').textContent = climbing
      ? 'Climbing…'
      : swimming
        ? 'Climb out'
        : 'Swim';
    const spec = s.ride?.spec;
    for (const key of ['bike', 'jump', 'keys']) el(key).hidden = !!spec || swimming;
    el('view').hidden = !!spec || climbing;
    viewIcon();
    bikeIcon();
    el('ride-button').querySelector('span').textContent = spec ? 'Exit ride' : 'Rides';
    const tip = el('ride-tip');
    tip.hidden = !spec;
    if (spec) {
      const touch = matchMedia('(any-pointer: coarse), (max-width:780px)').matches;
      tip.textContent = touch
        ? spec.curve
          ? 'Steer left or right'
          : 'Use the joystick'
        : spec.curve
          ? 'A / D to steer'
          : spec.id === 'river'
            ? 'W / S to paddle · A / D to steer'
            : 'W / S to drive · A / D to steer';
    }
  }
  function updatePlace() {
    chart.update();
    rideControls();
    const next = s.ride?.spec.title || Valley.district(s.x, s.z);
    if (district.textContent !== next) district.textContent = next;
    const park = StarPark.inside(s.x, s.z);
    const hud = el('stunts');
    if (hud.hidden === park) hud.hidden = !park;
    if (park) {
      const p = s.stunt;
      const text =
        s.time < p.until
          ? p.result
          : !s.riding
            ? 'Ride to try the ramps'
            : p.turnEnd
              ? '360° spin!'
              : p.launch
                ? 'In the air!'
                : s.z < 85 && p.record
                  ? 'Best jump · ' + p.record.toFixed(1) + ' m'
                  : 'Jump on pink for a 360°';
      if (el('trick').textContent !== text) el('trick').textContent = text;
    }
  }
  return { input, collected, updatePlace };
}
if (new URLSearchParams(location.search).get("lang") === "ar") {
  const arcade = document.getElementById("arcade");
  arcade.href = "/games?lang=ar";
  arcade.textContent = "العودة إلى ركن الألعاب";
  arcade.lang = "ar";
}
