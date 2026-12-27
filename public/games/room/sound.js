// A single music source follows the stage clock. Cache compressed files,
// and keep decoded audio for only the last two performances.
export function createSoundtrack() {
  let context, active;
  const clips = new Map(),
    buffers = new Map();
  function fetchClip(key, priority) {
    if (!clips.has(key)) {
      const url = new URL("./music/" + key + ".mp3", import.meta.url);
      if (key === "birthday") url.searchParams.set("v", "harmony1");
      const request = fetch(url, { priority })
        .then((response) => {
          if (!response.ok) throw Error("Missing soundtrack " + key);
          return response.arrayBuffer();
        })
        .catch((e) => {
          clips.delete(key);
          throw e;
        });
      clips.set(key, request);
    }
    return clips.get(key);
  }
  function warm(key, priority = "low") {
    return fetchClip(key, priority).catch(() => {}); // Retry on the next user gesture.
  }
  function stop() {
    const previous = active;
    active = null;
    if (!previous?.source) return;
    const now = context.currentTime;
    previous.volume.gain.cancelScheduledValues(now);
    previous.volume.gain.setTargetAtTime(0, now, 0.009);
    previous.source.stop(now + 0.044);
  }
  async function decode(key, token) {
    if (buffers.has(key)) return buffers.get(key);
    const compressed = await fetchClip(key, "high");
    if (active !== token) return;
    const buffer = await context.decodeAudioData(compressed.slice(0));
    if (active !== token) return;
    if (buffers.size >= 2) buffers.delete(buffers.keys().next().value);
    buffers.set(key, buffer);
    return buffer;
  }
  async function play(key, elapsed, duration) {
    stop();
    const token = {};
    active = token;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) throw Error("Audio unavailable");
    context ??= new Audio({ latencyHint: "interactive" });
    // Start unlocking audio synchronously inside the click handler.
    const [, buffer] = await Promise.all([context.resume(), decode(key, token)]);
    if (active !== token) return;
    const source = context.createBufferSource(),
      volume = context.createGain();
    source.buffer = buffer;
    source.loop = true;
    // Match the source length exactly even if the decoder adds MP3 padding.
    const length = (duration * (key === "birthday" ? 1 : 4)) / 1000;
    source.playbackRate.value = buffer.duration / length;
    volume.gain.value = 0;
    volume.gain.linearRampToValueAtTime(0.71, context.currentTime + 0.025);
    source.connect(volume).connect(context.destination);
    source.onended = () => {
      source.disconnect();
      volume.disconnect();
    };
    Object.assign(token, { source, volume });
    const startAt = context.currentTime,
      from = elapsed();
    source.start(startAt, ((from / 1000) % length) * source.playbackRate.value);
    // Audio and performance.now() can drift during a long continuous session.
    return () => from + (context.currentTime - startAt) * 1000;
  }
  return { warm, play, stop };
}
