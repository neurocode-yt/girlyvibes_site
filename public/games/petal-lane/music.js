// A slow, eight-bar theme. Schedule against the audio clock so rendering a
// busy part of the valley never changes the tempo.
function createNatureMusic(audio) {
  const volume = audio.createGain();
  volume.gain.value = 0;
  volume.connect(audio.destination);
  const echo = audio.createDelay();
  const reflection = audio.createGain();
  echo.delayTime.value = 0.375;
  reflection.gain.value = 0.19;
  echo.connect(reflection).connect(volume);
  reflection.connect(echo);

  // Soft rustling leaves. Offset the two noise channels and slowly vary
  // the filter cutoff so that the breeze swells and recedes.
  const noise = audio.createBuffer(2, audio.sampleRate * 5, audio.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const samples = noise.getChannelData(channel);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }
  const breeze = audio.createBufferSource();
  breeze.buffer = noise;
  breeze.loop = true;
  const leaves = audio.createBiquadFilter();
  leaves.type = 'bandpass';
  leaves.frequency.value = 680;
  leaves.Q.value = 0.65;
  const wind = audio.createGain();
  wind.gain.value = 0.016;
  breeze.connect(leaves).connect(wind).connect(volume);
  const swell = audio.createOscillator();
  const depth = audio.createGain();
  swell.frequency.value = 0.063;
  depth.gain.value = 260;
  swell.connect(depth).connect(leaves.frequency);
  swell.start();
  breeze.start();

  // Bass, open voicing, then the picked notes. Rests leave room for birdsong.
  const score = [
    [
      [48, 55, 64],
      [72, 76, 79, 83],
    ],
    [
      [43, 55, 62],
      [81, 79, 74],
    ],
    [
      [45, 52, 60],
      [76, 72, 69, 72],
    ],
    [
      [41, 53, 60],
      [67, 69],
    ],
    [
      [40, 52, 59],
      [71, 76, 79, 74],
    ],
    [
      [41, 53, 60],
      [72, 69, 67],
    ],
    [
      [38, 50, 57],
      [65, 69, 72, 76],
    ],
    [
      [43, 55, 62],
      [74, 67],
    ],
  ];
  const hz = (note) => 440 * 2 ** ((note - 69) / 12);
  function tone(start, frequency, level, attack, duration, endFrequency = frequency) {
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.frequency.setValueAtTime(frequency, start);
    osc.frequency.exponentialRampToValueAtTime(endFrequency, start + duration);
    amp.gain.setValueAtTime(0, start);
    amp.gain.linearRampToValueAtTime(level, start + attack);
    amp.gain.exponentialRampToValueAtTime(0.00001, start + duration);
    osc.connect(amp);
    amp.connect(volume);
    amp.connect(echo);
    osc.start(start);
    osc.stop(start + duration);
  }
  function bar(index, start) {
    const [chord, notes] = score[index % score.length];
    chord.forEach((note, i) => {
      const f = hz(note);
      tone(start + i * 0.12, f, 0.029, 1.45, 8.1);
      tone(start + i * 0.12, f * 1.003, 0.014, 1.8, 7.2);
    });
    const beats = index % 16 < 8 ? [0, 1.5, 2, 3.5] : [0.5, 1, 2.5, 3];
    notes.forEach((note, i) => {
      const time = start + beats[i] + 0.02;
      const f = hz(note);
      tone(time, f, i ? 0.036 : 0.045, 0.023, 4.3);
      tone(time, f * 2, 0.013, 0.009, 1.6);
      tone(time, f * 3.002, 0.005, 0.007, 0.76);
    });
    if (index % 4 === 3) {
      const time = start + 2.35 + Math.random() * 0.6;
      const f = 1500 + Math.random() * 400;
      tone(time, f, 0.009, 0.064, 0.18, f * 1.52);
      tone(time + 0.19, f * 1.32, 0.008, 0.026, 0.23, f * 0.7);
      if (index % 8 === 3) tone(time + 0.52, f, 0.006, 0.045, 0.16, f * 1.36);
    }
  }
  let index = 0,
    next = 0,
    timer;
  function schedule() {
    const now = audio.currentTime;
    if (next < now) next = now + 0.04;
    if (next <= now + 1) {
      bar(index++, next);
      next += 4;
    }
  }
  return function play(enabled) {
    if (enabled === (timer !== undefined)) return;
    volume.gain.setTargetAtTime(enabled ? 0.68 : 0, audio.currentTime, enabled ? 0.38 : 0.04);
    if (enabled) {
      schedule();
      timer = setInterval(schedule, 500);
    } else {
      clearInterval(timer);
      timer = undefined;
    }
  };
}
