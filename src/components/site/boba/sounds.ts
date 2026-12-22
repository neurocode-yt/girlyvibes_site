import { useEffect, useRef } from "react";
type Effect =
  | "tap"
  | "note"
  | "pour"
  | "ice"
  | "pearls"
  | "shake"
  | "serve"
  | "oops"
  | "cash"
  | "whisk"
  | "oven"
  | "flip"
  | "sizzle";
export function useSounds(ar: boolean, muted: boolean) {
  const context = useRef<AudioContext | null>(null);
  const line = useRef<HTMLAudioElement | null>(null);
  useEffect(() => {
    const silence = () => {
      line.current?.pause();
      line.current = null;
      void context.current?.close().catch(() => {});
      context.current = null;
    };
    const hide = () => {
      if (document.hidden) silence();
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      silence();
      document.removeEventListener("visibilitychange", hide);
    };
  }, [ar, muted]);
  function voice(key: string) {
    if (muted || document.hidden) return;
    line.current?.pause();
    const next = new Audio("/games/boba/voice/" + (ar ? "ar-" : "en-") + key + ".mp3");
    line.current = next;
    void next.play().catch(() => {});
  }
  function sound(key: Effect, pitch = 0) {
    if (muted || document.hidden || !window.AudioContext) return;
    try {
      const ctx = (context.current ??= new AudioContext());
      if (ctx.state !== "running") void ctx.resume().catch(() => {});
      const t = ctx.currentTime;
      function ring(start: number, hz: number, end: number, seconds: number, volume: number) {
        const tone = ctx.createOscillator(),
          gain = ctx.createGain();
        tone.frequency.setValueAtTime(hz, t + start);
        tone.frequency.exponentialRampToValueAtTime(end, t + start + seconds * 0.75);
        gain.gain.setValueAtTime(0, t + start);
        gain.gain.linearRampToValueAtTime(volume, t + start + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + start + seconds);
        tone.connect(gain).connect(ctx.destination);
        tone.start(t + start);
        tone.stop(t + start + seconds + 0.01);
      }
      function rush(start: number, seconds: number, freq: number) {
        const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < data.length; i++)
          data[i] = (Math.random() - 0.5) * 0.3 * Math.sin((Math.PI * i) / data.length);
        const src = ctx.createBufferSource(),
          filter = ctx.createBiquadFilter();
        src.buffer = buf;
        filter.type = "bandpass";
        filter.frequency.value = freq;
        src.connect(filter).connect(ctx.destination);
        src.start(t + start);
      }
      switch (key) {
        case "note": {
          const hz = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5][pitch];
          ring(0, hz, hz, 0.7, 0.115);
          ring(0, hz * 2, hz * 2, 0.32, 0.031);
          break;
        }
        case "whisk":
          rush(0, 0.115, 1750);
          rush(0.1, 0.15, 1180);
          ring(0.17, 1420, 1320, 0.11, 0.031);
          break;
        case "oven":
          ring(0, 1175, 1175, 0.46, 0.076);
          ring(0, 2350, 2350, 0.19, 0.012);
          ring(0.16, 1568, 1568, 0.58, 0.064);
          break;
        case "flip":
          rush(0, 0.28, 980);
          ring(0, 305, 760, 0.19, 0.058);
          ring(0.32, 360, 135, 0.13, 0.11);
          break;
        case "sizzle":
          rush(0, 0.66, 3300);
          rush(0.26, 0.65, 2080);
          for (let i = 0; i < 15; i++) {
            const hz = 900 + Math.random() * 1650;
            ring(0.05 * i + 0.03 * Math.random(), hz, hz * 0.32, 0.021, 0.018);
          }
          break;
        case "pour":
          rush(0, 0.55, 960);
          for (let i = 0; i < 24; i++) {
            const pitch = 220 + i * 16 + Math.random() * 260;
            ring(i * 0.02, pitch, pitch * 1.6, 0.065, 0.035);
          }
          break;
        case "ice":
        case "pearls":
          for (let i = 0; i < 7; i++) {
            const freq = (key === "ice" ? 1500 : 330) * (1 + Math.random() * 0.6);
            ring(i * 0.06, freq, key === "ice" ? freq : 130, 0.18, 0.077);
          }
          break;
        case "shake":
          for (let i = 0; i < 5; i++) {
            rush(i * 0.126, 0.115, 2400);
            ring(i * 0.126, 950, 400, 0.09, 0.046);
          }
          break;
        case "cash":
        case "serve":
          (key === "cash" ? [660, 880, 1109, 1320] : [784, 1175]).forEach((v, i) =>
            ring(i * 0.095, v, v, 0.4, 0.083),
          );
          break;
        case "oops":
          ring(0, 380, 260, 0.21, 0.1);
          break;
        default:
          ring(0, 510, 930, 0.11, 0.12);
      }
    } catch {
      /* Silent play still works. */
    }
  }
  return { voice, sound, stopVoice: () => line.current?.pause() };
}
