import { useEffect, useRef } from "react";

const lines = [
  "pet",
  "tickle",
  "roll",
  "feed",
  "sleep",
  "wake",
  "play",
  "win",
  "buy",
  "hello",
  "wish",
] as const;
type Voice = (typeof lines)[number];
type Cue = Voice | "click" | "pop" | "fail" | "hop" | "level" | "light" | "star";

// Start only in response to a gesture. Keep all scheduled sounds on a room-specific
// channel so that leaving, hiding the tab or muting silences even a delayed kick.
function roomAudio(lang: "ar" | "en") {
  const clips = new Map<Voice, Promise<ArrayBuffer | null>>();
  const decodedLines = new Map<Voice, AudioBuffer>();
  const abort = new AbortController();
  let context: AudioContext | undefined;
  let output: GainNode | undefined;
  let voice: GainNode | undefined;
  let revision = 0;
  function preload(key: Voice) {
    if (!clips.has(key)) {
      clips.set(
        key,
        fetch("/games/coco/voice/" + lang + "-" + key + ".mp3", { signal: abort.signal })
          .then((res) => (res.ok ? res.arrayBuffer() : null))
          .catch(() => null),
      );
    }
    return clips.get(key)!;
  }
  lines.forEach(preload);
  function stop() {
    revision++;
    voice = undefined;
    output?.disconnect();
    output = undefined;
  }
  function dispose() {
    stop();
    abort.abort();
    void context?.close().catch(() => {});
  }
  async function speak(key: Voice, ctx: AudioContext, bus: GainNode) {
    const ticket = ++revision;
    if (voice) voice.gain.setTargetAtTime(0, ctx.currentTime, 0.012);
    const started = ctx.currentTime;
    const bytes = await preload(key);
    if (!bytes || ticket !== revision) return;
    const decoded = decodedLines.get(key) ?? (await ctx.decodeAudioData(bytes.slice(0)));
    decodedLines.set(key, decoded);
    if (ticket !== revision || ctx.currentTime - started > 0.75) return;
    voice = ctx.createGain();
    voice.gain.value = 0.84;
    voice.connect(bus);
    const source = ctx.createBufferSource();
    source.buffer = decoded;
    source.connect(voice);
    const lead = key === "roll" ? 0.32 : key === "feed" ? 0.24 : key === "win" ? 0.12 : 0;
    source.start(Math.max(ctx.currentTime, started + lead));
  }
  function play(cue: Cue) {
    if (document.hidden || !window.AudioContext) return;
    const ctx = (context ??= new AudioContext());
    if (ctx.state !== "running") void ctx.resume().catch(() => {});
    if (!output) {
      output = ctx.createGain();
      output.gain.value = 0.85;
      output.connect(ctx.destination);
    }
    const bus = output;
    const now = ctx.currentTime;
    function tone(time: number, from: number, to: number, duration: number, volume: number) {
      const src = ctx.createOscillator();
      const env = ctx.createGain();
      const at = now + time;
      src.frequency.setValueAtTime(from, at);
      src.frequency.exponentialRampToValueAtTime(to, at + duration * 0.75);
      env.gain.setValueAtTime(0, at);
      env.gain.linearRampToValueAtTime(volume, at + 0.007);
      env.gain.exponentialRampToValueAtTime(0.0001, at + duration);
      src.connect(env).connect(bus);
      src.start(at);
      src.stop(at + duration + 0.01);
    }
    function bells(notes: number[], gap = 0.11, volume = 0.07) {
      notes.forEach((hz, i) => {
        tone(i * gap, hz, hz, 0.56, volume);
        tone(i * gap, hz * 2.01, hz * 2, 0.22, volume * 0.22);
      });
    }
    function bounce(at: number, pitch: number) {
      tone(at, pitch, pitch * 2, 0.135, 0.105);
      tone(at + 0.12, pitch * 0.87, pitch * 0.3, 0.14, 0.055);
    }
    if (lines.some((line) => line === cue)) void speak(cue as Voice, ctx, bus).catch(() => {});
    switch (cue) {
      case "pet":
        tone(0, 760, 1420, 0.12, 0.055);
        break;
      case "tickle":
        bells([988, 1319], 0.09, 0.045);
        break;
      case "roll":
        tone(0.15, 890, 185, 0.44, 0.1);
        tone(0.61, 198, 68, 0.29, 0.24);
        for (let i = 0; i < 8; i++) tone(0.76 + i * 0.22, i % 2 ? 430 : 330, 145, 0.11, 0.075);
        bounce(2.43, 510);
        bellsAtLanding();
        break;
      case "hop":
        bounce(0, 380);
        bounce(0.34, 492);
        break;
      case "feed":
        tone(0, 380, 130, 0.14, 0.14);
        tone(0.14, 510, 180, 0.125, 0.115);
        break;
      case "sleep":
        bells([784, 659, 523, 392], 0.28, 0.055);
        break;
      case "pop":
        tone(0, 670 + Math.random() * 180, 95, 0.12, 0.2);
        break;
      case "fail":
        tone(0, 310, 155, 0.25, 0.13);
        tone(0.12, 200, 97, 0.22, 0.09);
        break;
      case "star":
        bells([1175, 1760], 0.06);
        break;
      case "level":
      case "win":
        bells([523, 659, 784, 1047, 1319], 0.1);
        break;
      case "buy":
        bells([1175, 1568], 0.09, 0.06);
        break;
      case "wish":
        bells([659, 988, 1319, 1568, 1976], 0.14, 0.063);
        break;
      case "light":
        bells([784, 1175], 0.14);
        break;
      case "wake":
      case "hello":
      case "play":
        bells([587, 784, 988], 0.1, 0.052);
        break;
      case "click":
        tone(0, 460, 940, 0.09, 0.115);
        break;
    }
    function bellsAtLanding() {
      tone(2.7, 987, 987, 0.32, 0.052);
      tone(2.78, 1319, 1319, 0.36, 0.047);
    }
  }
  return { play, stop, dispose };
}

export function useRoomAudio(active: boolean, ar: boolean) {
  const sound = useRef<ReturnType<typeof roomAudio> | null>(null);
  useEffect(() => {
    if (!active) return;
    const player = roomAudio(ar ? "ar" : "en");
    sound.current = player;
    const hide = () => {
      if (document.hidden) player.stop();
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      sound.current = null;
      player.dispose();
    };
  }, [active, ar]);
  return (cue: Cue) => {
    try {
      sound.current?.play(cue);
    } catch {
      /* Audio is optional on restricted devices. */
    }
  };
}
