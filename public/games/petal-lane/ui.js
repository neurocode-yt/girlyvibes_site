function createUI(canvas, view, renderer) {
  const s = Town.state;
  const el = (id) => document.getElementById(id);
  const keys = new Set(),
    stick = el('stick'),
    knob = stick.firstElementChild;
  const menu = el('menu');
  const atlas = el('atlas');
  const chart = createMap(view);
  // A swipe or a held joystick can suppress the next touch-generated click.
  // Handle touch on release and leave mouse and keyboard activation to click.
  function bindTap(id, action) {
    const button = el(id);
    let touchRelease = false;
    button.onpointerup = (e) => {
      touchRelease = e.pointerType === 'touch';
      if (touchRelease && button.contains(document.elementFromPoint(e.clientX, e.clientY))) action();
    };
    button.onclick = (e) => {
      if (!touchRelease || e.detail === 0) action();
    };
  }
  function style(index) {
    if (!s.running || s.tower?.phase !== 'stairs') return;
    s.tower.style = index ?? (s.tower.style + 1) % HighDive.styles.length;
    el('tower-style').blur();
  }
  bindTap('tower-style', () => style());
  function showTower() {
    const t = s.tower;
    const button = el('tower-style');
    const hidden = t?.phase !== 'stairs';
    if (button.hidden !== hidden) button.hidden = hidden;
    if (hidden) return;
    const label = HighDive.styles[t.style].name + '  ›';
    if (button.textContent !== label) button.textContent = label;
  }
  function bikeIcon() {
    const action = s.riding ? 'Get off bicycle' : 'Ride bicycle';
    el('bike').setAttribute('aria-pressed', String(s.riding));
    el('bike').setAttribute('aria-label', action);
    el('bike').title = action + ' (B)';
    el('bike-action').textContent = s.riding ? 'Walk' : 'Ride';
  }
  function toggleBike() {
    if (s.tower || !s.running || s.stunt.launch || s.ride || s.swim) return;
    s.riding = !s.riding;
    s.moveYaw = null;
    s.tapTurn = s.walkRate = 0;
    if (s.riding) {
      s.bike = Cycling.create(s.speed);
      if (s.speed > 0.25) s.facing = Math.atan2(s.vx, s.vz);
    }
    bikeIcon();
    el('bike').blur();
  }
  bindTap('bike', toggleBike);
  function viewIcon() {
    el('view').setAttribute('aria-pressed', String(s.firstPerson));
    el('view').setAttribute('aria-label', s.firstPerson ? 'Third-person view' : 'First-person view');
  }
  function tiltView(delta) {
    if (s.swim?.climb) return;
    if (s.ride) {
      // The ride steers its own camera. Looking around cannot steer the raft.
      s.ride.lookPitch = THREE.MathUtils.clamp(s.ride.lookPitch + delta, -0.94, 0.86);
      return;
    }
    s.pitch = THREE.MathUtils.clamp(
      s.pitch + delta,
      s.firstPerson ? -1.25 : -0.94,
      s.firstPerson ? 1.34 : 0.86,
    );
  }
  function toggleView() {
    if (s.tower || !s.running || s.ride || s.swim?.climb) return;
    s.firstPerson = !s.firstPerson;
    s.moveYaw = null;
    s.tapTurn = s.walkRate = 0;
    if (!s.swim) s.yaw = view.rotation.y;
    tiltView(0);
    viewIcon();
    el('view').blur();
  }
  bindTap('view', toggleView);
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
  bindTap('ride-button', toggleRides);
  let divePointer = null,
    risePointer = null;
  function toggleSwim() {
    if (s.tower || !s.running || s.ride || s.swim?.climb) return;
    clear();
    if (s.swim) Swimming.exit(s);
    else Swimming.enter(s);
    el('swim-button').blur();
  }
  bindTap('swim-button', toggleSwim);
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
  bindTap('open-map', toggleMap);
  el('close-map').onclick = toggleMap;
  el('track').onclick = () => {
    chart.track();
    toggleMap();
  };
  function visit(place) {
    clear();
    chart.stop();
    Town.travel(place);
    if (place === "road") input.driveRequested = true;
    bikeIcon();
    if (atlas.open) toggleMap();
    el('retry').blur();
  }
  for (const [id, button] of Object.entries(chart.buttons)) button.onclick = () => visit(id);
  const canRetryDive = () => s.running && !s.swim?.climb && s.time < s.swim?.retryUntil;
  bindTap('dive-again', () => {
    if (canRetryDive()) visit('tower');
    el('dive-again').blur();
  });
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
  let lastPlunge;
  function waterSound() {
    const t = s.tower;
    if (t?.phase !== 'glide' || lastPlunge === t) return;
    lastPlunge = t;
    if (!audio || !s.sound) return;
    // Brief broadband impact gives way to a low, muffled rush and bubbles.
    const now = audio.currentTime;
    const noise = audio.createBuffer(1, Math.floor(audio.sampleRate * 1.8), audio.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = 2 * Math.random() - 1;
    const source = audio.createBufferSource(), filter = audio.createBiquadFilter();
    const volume = audio.createGain();
    source.buffer = noise;
    filter.frequency.setValueAtTime(5800, now);
    filter.frequency.exponentialRampToValueAtTime(320, now + 0.56);
    volume.gain.setValueAtTime(0, now);
    volume.gain.linearRampToValueAtTime(0.27, now + 0.023);
    volume.gain.exponentialRampToValueAtTime(0.001, now + 1.74);
    source.connect(filter).connect(volume).connect(audio.destination);
    source.start();
    for (let i = 0; i < 12; i++) {
      const start = now + 0.18 + i * 0.098 + Math.random() * 0.06;
      const bubble = audio.createOscillator(), gain = audio.createGain();
      const frequency = 270 + Math.random() * 430;
      bubble.frequency.setValueAtTime(frequency, start);
      bubble.frequency.exponentialRampToValueAtTime(frequency * 1.56, start + 0.073);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.028, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.09);
      bubble.connect(gain).connect(audio.destination);
      bubble.start(start);
      bubble.stop(start + 0.1);
    }
  }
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
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  function coinFlight() {
    if (reducedMotion.matches) return;
    const rect = el('coin-art').getBoundingClientRect();
    // Reuse the counter artwork, including its gold gradient.
    const coin = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    coin.setAttribute('aria-hidden', 'true');
    coin.setAttribute('viewBox', '0 0 56 56');
    coin.innerHTML = '<use href="#coin-art"/>';
    coin.style.cssText = 'top:0;left:0;width:32px;height:32px;pointer-events:none';
    el('hud').append(coin);
    const x = innerWidth * 0.5 - 16, y = innerHeight * 0.55 - 16;
    const endX = rect.left + rect.width / 2 - 16, endY = rect.top + rect.height / 2 - 16;
    const flight = coin.animate([
      { transform: `translate(${x}px, ${y}px) scale(.4)`, opacity: 0 },
      { transform: `translate(${x * 0.9}px, ${y * 0.65}px) scale(1.15)`, opacity: 1, offset: 0.32 },
      { transform: `translate(${endX}px, ${endY}px) scale(.8)`, opacity: 1 },
    ], { duration: 480, easing: 'ease-in' });
    flight.onfinish = flight.oncancel = () => coin.remove();
    el('counter').animate([{ scale: 1 }, { scale: 1.14, offset: 0.34 }, { scale: 1 }], {
      duration: 300,
      delay: 380,
    });
  }
  function collected(treasure, rewards) {
    count();
    coinFlight();
    const complete = s.amount === Town.total;
    chime(complete || treasure ? [523, 659, 784, 1046, 1318, 1568] : [880, 1318]);
    if (complete || treasure || rewards.length) {
      clearTimeout(winTimer);
      const ar = new URLSearchParams(location.search).get('lang') === 'ar';
      const prize = treasure ? (ar ? 'كنز! +' + Valley.reward : 'Treasure! +' + Valley.reward + ' coins') : '';
      const unlocked = rewards.length ? boutique.reward(rewards) : '';
      el('win').textContent = complete
        ? (ar ? 'جمعتِ كل العملات والكنوز!' : 'All coins and treasures found!')
        : [prize, unlocked].filter(Boolean).join(' · ');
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
    s.tapTurn = s.walkRate = 0;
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
    if(Town.saveIssue)el('summary').textContent+=new URLSearchParams(location.search).get('lang')==='ar'
      ? ' · تعذّر الحفظ. تحقّقي من مساحة التخزين أو من تبويب آخر للعبة.'
      : ' · Progress not saved. Check device storage or another game tab.';
    menu.showModal();
  }
  function resume() {
    menu.close();
    document.activeElement.blur();
    s.running = true;
    readySound();
  }
  const sensitivity = el('sensitivity');
  function showSensitivity() {
    const label = s.sensitivity + '%';
    el('turn-value').textContent = label;
    sensitivity.setAttribute('aria-valuetext', label);
  }
  sensitivity.value = String(s.sensitivity);
  showSensitivity();
  sensitivity.oninput = () => {
    s.sensitivity = Number(sensitivity.value);
    showSensitivity();
  };
  sensitivity.onchange = () => Town.save();
  function pausePreview() {
    clear();
    s.running = false;
    syncSound();
  }
  function resumePreview() {
    s.running = true;
    readySound();
  }
  const skyUI = createSkyUI(s.sky, pausePreview, resumePreview);
  const boutique = createBoutique(renderer, pausePreview, resumePreview);
  bindTap('style-button', boutique.toggle);
  bindTap('sky-button', skyUI.toggle);
  bindTap('pause', pause);
  el('resume').onclick = resume;
  const houseButton = el('visit-house');
  if (Valley.house && houseButton) {
    houseButton.hidden = false;
    if (new URLSearchParams(location.search).get('lang') === 'ar') {
      houseButton.lang = 'ar';
      houseButton.textContent = 'زيارة بيت مريم';
    }
    houseButton.onclick = () => {
      visit('house');
      resume();
    };
  }
  menu.oncancel = (e) => {
    e.preventDefault();
    resume();
  };
  el('visit').onclick = () => {
    chart.stop();
    Town.travel(s.z < 0);
    resume();
  };
  el('restart').onclick = () => {
    clearTimeout(winTimer);
    el('win').hidden = true;
    chart.stop();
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
  bindTap('sound', () => {
    s.sound = !s.sound;
    if (s.sound) readySound();
    else syncSound();
    soundIcon();
    chime([784, 988]);
    Town.save();
    el('sound').blur();
  });
  window.addEventListener('pointerdown', readySound);
  window.addEventListener('keydown', (event) => {
    if (s.inHouse) return;
    if (event.code === 'KeyG' && !event.altKey && !event.ctrlKey && !event.metaKey) {
      if (!event.repeat) boutique.toggle();
      return;
    }
    if (event.code === 'KeyT' && !event.altKey && !event.ctrlKey && !event.metaKey) {
      if (!event.repeat) skyUI.toggle();
      return;
    }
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
    if (
      event.code.startsWith('Arrow') ||
      event.code === 'Space' ||
      event.code === 'PageUp' ||
      event.code === 'PageDown'
    )
      event.preventDefault();
    if (event.repeat) return;
    readySound();
    if (s.tower && /^Digit[123]$/.test(event.code)) return style(Number(event.code.at(-1)) - 1);
    if (event.code === 'KeyE') return toggleRides();
    if (event.code === 'KeyF' && (s.swim || Swimming.nearby(s))) return toggleSwim();
    if (event.code === 'KeyB') return toggleBike();
    if (event.code === 'KeyV') return toggleView();
    if (event.code === 'KeyR' && canRetryDive()) return visit('tower');
    if (event.code === 'KeyR' && StarPark.inside(s.x, s.z)) return visit('park');
    if (!s.firstPerson && !s.riding && !s.swim && !s.tower && !s.ride) Valley.turnKey(s, event.code);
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
    if (s.tower || drag || !s.running || s.swim?.climb || e.button !== 0) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, turning: false };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (drag?.id !== e.pointerId) return;
    const touch = e.pointerType === 'touch';
    const scale = touch ? 0.008 : 0.0055;
    // Ignore sideways finger drift at the start of a vertical swipe.
    // Deliberate horizontal movement takes over from automatic follow.
    let dx = e.clientX - drag.x;
    if (!drag.turning) {
      const slop = touch ? 10 : 3;
      dx = Math.sign(dx) * Math.max(0, Math.abs(dx) - slop);
    }
    if (dx && !s.ride) {
      const turn = dx * scale * (s.sensitivity / 100);
      drag.turning = true;
      drag.x = e.clientX;
      s.looking = true;
      s.lastLook = s.time;
      s.yaw -= turn;
      if (s.moveYaw !== null) s.moveYaw -= turn;
    }
    tiltView((e.clientY - drag.y) * scale * 0.72);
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
  function updateLook(dt) {
    const vertical = Number(keys.has('PageDown')) - Number(keys.has('PageUp'));
    if (vertical) tiltView(1.35 * vertical * dt);
  }
  const input = {
    reset: clear,
    keys,
    syncSound,
    driveRequested: false,
    jump: false,
    motion() {
      const forward = down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown');
      const side = down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft');
      const gain = s.sensitivity / 100;
      const reach = Math.hypot(touchX, touchZ);
      let x = touchX, z = touchZ;
      if (s.swim || s.ride) {
        // In water the horizontal axis steers independently of propulsion.
        x *= gain;
      } else if (!s.tower && reach > 0 && gain !== 1) {
        // Change the stick angle without changing its length or sprint trigger.
        // Near vertical, soften thumb drift at lower settings.
        const precision = Math.max(0, 1 - gain) * Math.abs(z) * 0.16;
        x = Math.sign(x) * Math.max(0, Math.abs(x) - precision) * gain;
        const normalize = reach / Math.hypot(x, z);
        x *= normalize;
        z *= normalize;
      }
      const steering = forward > 0 && !s.inHouse && (s.riding || s.firstPerson || s.swim || s.tower || s.ride);
      return {
        stick: reach > 0,
        steer: steering ? side * gain : 0,
        right: (steering ? 0 : side) + x,
        forward: forward - z,
        vertical:
          Number(divePointer !== null || keys.has('KeyC') || keys.has('KeyQ')) -
          Number(risePointer !== null || keys.has('Space')),
        sprint: down('ShiftLeft', 'ShiftRight') || reach > 0.92,
      };
    },
  };
  count();
  soundIcon();
  const district = el('district');
  let lastTower = null, lastRide = null,
    lastClimb = false,
    lastSwim = null;
  function rideControls() {
    const show = WavePark.inside(s.z);
    if (el('ride-tools').hidden === show) el('ride-tools').hidden = !show;
    const swimming = !!s.swim;
    const climbing = !!s.swim?.climb;
    showTower();
    waterSound();
    const canSwim = !s.tower && (swimming || !!Swimming.nearby(s));
    if (el('swim-button').hidden === canSwim) el('swim-button').hidden = !canSwim;
    if (swimming) {
      const depth = s.swim.depth < 0.07 ? 'Surface' : s.swim.depth.toFixed(1) + ' m';
      if (el('depth').textContent !== depth) el('depth').textContent = depth;
    }
    const again = el('dive-again');
    if (again.hidden === canRetryDive()) again.hidden = !again.hidden;
    if (lastTower === s.tower && lastRide === s.ride && lastSwim === s.swim && lastClimb === climbing) return;
    lastTower = s.tower;
    lastClimb = climbing;
    lastSwim = s.swim;
    lastRide = s.ride;
    if (s.tower) {
      drag = null;
      s.looking = false;
    } else if (!s.ride && !swimming) clear();
    el('swim-controls').hidden = !!s.tower || !swimming || climbing;
    stick.hidden = climbing;
    el('lagoon-swim').hidden = swimming;
    el('swim-button').disabled = climbing;
    el('swim-button').querySelector('span').textContent = climbing
      ? 'Climbing…'
      : swimming
        ? 'Climb out'
        : 'Swim';
    const spec = s.ride?.spec;
    for (const key of ['bike', 'jump', 'keys']) el(key).hidden = !!s.tower || !!spec || swimming;
    el('view').hidden = !!s.tower || !!spec || climbing;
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
    skyUI.refresh();
    chart.update();
    rideControls();
    const next =
      (s.tower && 'Dive Tower') || s.ride?.spec.title || chart.distance() ||
      (s.swim?.b.channel ? Swimming.area(s) : Valley.district(s.x, s.z));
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
  return { input, collected, bikeIcon, viewIcon, updatePlace, updateLook, skyPanel: skyUI.panel, boutique };
}
if (new URLSearchParams(location.search).get("lang") === "ar") {
  const arcade = document.getElementById("arcade");
  arcade.href = "/games?lang=ar";
  arcade.textContent = "العودة إلى ركن الألعاب";
  arcade.lang = "ar";
}
