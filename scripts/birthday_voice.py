"""Render the Girly Vibes birthday vocals locally with CHiAKi v1.8.1 (DiffSinger).

Download the voicebank from https://chiaki.ch/en/character/chiaki and extract
it outside the project. The published song credits CHiAKi in the player and
MP3 tags. Models are only used offline. Requires numpy and onnxruntime.

    python scripts/birthday_voice.py /path/to/Chiaki birthday-lead.wav
    python scripts/birthday_voice.py /path/to/Chiaki low.wav --harmony low
    python scripts/birthday_voice.py /path/to/Chiaki high.wav --harmony high
    python scripts/room_music.py --vocal birthday-lead.wav --harmony low.wav --upper high.wav
"""

import argparse
import json
from pathlib import Path
import wave

import numpy as np
import onnxruntime as ort

RATE = 44100
HOP = 512
BEAT = .54
BARS = 30
LENGTH = round(BARS * BEAT * RATE)
FRAMES = (LENGTH + HOP - 1) // HOP
STARTS = [2, 8, 14, 20]
MELODY = [
    [60, 60, 62, 60, 65, 64],
    [60, 60, 62, 60, 67, 65],
    [60, 60, 72, 69, 65, 64, 62],
    [70, 70, 69, 65, 67, 65],
]


def encode(segments):
    positions = [round(beat * BEAT * RATE / HOP) for beat, _ in segments] + [FRAMES]
    durations = np.diff(positions).astype(np.int64)
    assert durations.min() > 0 and durations.sum() == FRAMES
    phones = [p if p in ("SP", "AP", "hh") else "en/" + p for _, p in segments]
    return phones, durations[None, :]


def phonemes():
    # Lead consonants into each beat so that the vowel lands with the note.
    # Keep the four pickups aligned with the lip cues in room/motion.js.
    segments = [(0, "SP"), (1.22, "AP"), (1.71, "SP")]
    for line, beat in enumerate(STARTS):
        phrase = [(-.16, "hh"), (.012, "ae"), (.515, "p"), (.655, "iy"),
                  (.88, "b"), (1.015, "er"), (1.745, "th"), (1.915, "d"), (2.04, "ey")]
        if line == 2:
            phrase += [(2.84, "d"), (3.015, "iy"), (3.6, "r"),
                       (3.815, "b"), (3.97, "eh"), (4.42, "s"), (4.61, "t"),
                       (4.72, "f"), (4.87, "r"), (5.0, "eh"), (5.49, "n"), (5.7, "d")]
        else:
            phrase += [(2.82, "t"), (3.005, "uh"), (3.24, "uw"),
                       (3.825, "y"), (4.03, "uw")]
            if line < 2:
                phrase += [(5.52, "SP"), (5.60, "AP")]
            else:
                phrase += [(5.96, "SP")]
        segments.extend((beat + at, phone) for at, phone in phrase)
    return encode(segments)


def ease(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def melody():
    # Hand-shaped attacks, connected vowels, relaxed releases and vibrato
    # that develops only after the singer settles on a longer note.
    t = np.arange(FRAMES) * HOP / RATE
    midi = np.zeros_like(t)
    rng = np.random.default_rng(84)
    for line, notes in enumerate(MELODY):
        start = STARTS[line] * BEAT
        clock = t - start
        shape = np.full_like(t, notes[0] - 1.3)
        # Anticipate the climb, then settle slightly behind the last downbeat.
        starts = [
            [.02, .65, 1.03, 2.035, 3.03, 4.04],
            [-.025, .62, .99, 2.01, 2.97, 4.055],
            [.015, .63, 1.005, 2.045, 2.99, 3.965, 4.99],
            [.005, .64, 1.035, 2.04, 3.04, 4.07],
        ][line]
        ends = starts[1:] + [[5.53, 5.53, 5.82, 5.98][line]]
        for i, (beat, end, pitch) in enumerate(zip(starts, ends, notes)):
            age = clock - beat * BEAT
            duration = (end - beat) * BEAT
            leap = pitch - notes[max(0, i - 1)]
            sweep = min(.171, .1 + .012 * abs(leap))
            settle = ease((age + .55 * sweep) / sweep)
            # Slight dip on the rearticulation of the two pickup syllables.
            scoop = -.44 if i == 1 else .25 * np.sign(leap)
            attack = scoop * np.exp(-((age - .057) / .068) ** 2)
            # Ease into a gently accelerating vibrato. No repeated LFO across lines.
            held = i == len(notes) - 1
            vib = (.205 if held else .095) * ease((age - .13) / .225)
            speed = 4.77 + .12 * line + .31 * age
            target = pitch + attack + vib * np.sin(2 * np.pi * speed * age + .78 * i + line)
            if held:
                target += .09 * np.sin(4.2 * age)
                target -= .65 * ease((age - duration + .13) / .145)
            shape = shape * (1 - settle) + target * settle
        if line == 0:
            midi = shape
        else:
            midi += (shape - midi) * ease((clock + .145) / .12)
    # Subtle pitch drift between the long, sustained vowels.
    knots = t[::5]
    midi += np.interp(t, knots, rng.normal(0, .034, len(knots)))
    return midi[None, :].astype(np.float32)


def harmony(upper=False):
    # A separate, wordless part. Leave the opening solo, and answer the lead
    # in thirds and sixths before opening into a fifth on the last syllable.
    phones, durations = encode([
        (0, "SP"), (8.92, "m"), (9.15, "uw"), (11.04, "ow"), (12.07, "uw"),
        (13.38, "m"), (13.63, "SP"), (14.93, "uw"), (16.0, "ah"),
        (17.08, "uw"), (18.06, "ow"), (19.12, "uw"), (19.8, "SP"),
        (20.7, "m"), (21.06, "uw"), (22.13, "ah"), (23.06, "ow"),
        (24.12, "uw"), (25.78, "m"), (26.1, "SP")
    ])
    t = np.arange(FRAMES) * HOP / RATE
    shape = np.full_like(t, 60.)
    lower_notes = [(9, 58), (11, 64), (12.06, 60), (14.85, 69),
                   (16.04, 65), (17.08, 60), (19.03, 58), (20.35, 60),
                   (22.08, 62), (23.03, 64), (24.09, 60)]
    upper_notes = [(8.9, 65), (11, 70), (12.02, 69), (14.95, 65),
                   (16.0, 60), (17.02, 69), (18.04, 67), (19.04, 65),
                   (20.45, 65), (21.01, 72), (22.06, 70), (24.03, 69)]
    for beat, pitch in (upper_notes if upper else lower_notes):
        shape += (pitch - shape) * ease((t - beat * BEAT + .1) / .2)
    rate = 5.37 if upper else 4.94
    shape += .106 * np.sin(2*np.pi*rate*t) + .052 * np.sin(2*np.pi*1.82*t)
    return phones, durations, shape[None, :].astype(np.float32)


def predict(file, **features):
    options = ort.SessionOptions()
    options.intra_op_num_threads = 4
    options.inter_op_num_threads = 1
    model = ort.InferenceSession(str(file), options, providers=["CPUExecutionProvider"])
    feed = {port.name: features[port.name] for port in model.get_inputs()}
    values = model.run(None, feed)
    if not all(np.isfinite(x).all() for x in values):
        raise ValueError(f"Invalid samples in {file.name}")
    return dict(zip((port.name for port in model.get_outputs()), values))


def perform(root, steps, backing):
    if backing:
        phones, durations, pitch = harmony(upper=(backing == "high"))
    else:
        phones, durations = phonemes()
        pitch = melody()
    f0 = 440 * np.exp2((pitch - 69) / 12)
    files = root / "files"
    langs = json.loads((files / "languages.json").read_text(encoding="utf-8"))
    languages = np.array([[langs.get(p.partition("/")[0], 0) for p in phones]], dtype=np.int64)

    def tokens(name):
        ids = json.loads((files / name).read_text(encoding="utf-8"))
        return np.array([[ids[p] for p in phones]], dtype=np.int64)

    def singer(folder):
        emb = np.fromfile(folder / "embeds/chiaki.emb", dtype="<f4")
        return np.tile(emb, (1, FRAMES, 1))

    print("Rendering expressive timing", flush=True)
    ort.set_seed(713 if backing else 112)
    encoder = predict(files / "linguistic-variance.onnx",
                      tokens=tokens("phonemes-variance.json"), languages=languages,
                      ph_dur=durations)
    silence = np.zeros_like(pitch)
    variance = predict(files / "variance.onnx", encoder_out=encoder["encoder_out"],
                       ph_dur=durations, pitch=pitch, breathiness=silence, tension=silence,
                       spk_embed=singer(root / "dsvariance"), steps=np.array(steps, np.int64),
                       retake=np.ones((1, FRAMES, 2), bool))
    print("Singing the melody", flush=True)
    # A lighter attack for the high notes and a softer release at the end of a line.
    lift = np.clip((pitch - 65) / 7, 0, 1)
    beats = np.arange(FRAMES) * HOP / (BEAT * RATE)
    release = sum(ease((beats - end + 1.42)/1.19) * ease((end+.12-beats)/.17)
                  for end in (7.52, 13.52, 19.72, 25.96)).astype(np.float32)
    air = variance["breathiness_pred"] + 1.2 + 3.4 * release
    pressure = variance["tension_pred"] - .34 - .5 * lift - .48 * release
    if backing:
        air += 3.0
        pressure -= .85
    acoustic = predict(files / "acoustic.onnx", tokens=tokens("phonemes.json"),
                       durations=durations, languages=languages, f0=f0,
                       breathiness=air, tension=pressure,
                       gender=silence + (1.05 if backing else .18),
                       velocity=np.ones_like(pitch), spk_embed=singer(root),
                       steps=np.array(steps, np.int64), depth=np.array(.3, np.float32))
    print("Rendering", backing or "lead", "vocal", flush=True)
    vocal = predict(root / "dsvocoder/chiaki_vocoder_2026.12.1.onnx",
                    mel=acoustic["mel"], f0=f0)
    audio = next(iter(vocal.values())).ravel()[:LENGTH]
    if len(audio) != LENGTH or np.max(np.abs(audio)) < .001:
        raise ValueError("Incomplete vocal")
    return audio / np.max(np.abs(audio))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("bank", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--steps", type=int, default=30)
    parser.add_argument("--harmony", choices=["low", "high"], help="Sing a wordless backing part")
    args = parser.parse_args()
    result = perform(args.bank, args.steps, args.harmony)
    with wave.open(str(args.output), "wb") as stream:
        stream.setparams((1, 2, RATE, LENGTH, "NONE", ""))
        stream.writeframes(np.round(result * 31500).astype("<i2").tobytes())
