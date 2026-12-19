"""Render the Girly Vibes birthday lead locally with CHiAKi v1.8.1 (DiffSinger).

Download the voicebank from https://chiaki.ch/en/character/chiaki and extract
it outside the project. The published song credits CHiAKi in the player and
MP3 tags. Models are only used offline. Requires numpy and onnxruntime.

    python scripts/birthday_voice.py /path/to/Chiaki birthday-lead.wav
    python scripts/room_music.py --vocal birthday-lead.wav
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


def phonemes():
    # Lead consonants into each beat so that the vowel lands with the note.
    # Keep the four pickups aligned with the lip cues in room/motion.js.
    segments = [(0, "SP"), (1.22, "AP"), (1.71, "SP")]
    for line, beat in enumerate(STARTS):
        phrase = [(-.16, "hh"), (.015, "ae"), (.49, "p"), (.635, "iy"),
                  (.862, "b"), (1.025, "er"), (1.72, "th"), (1.895, "d"), (2.02, "ey")]
        if line == 2:
            phrase += [(2.84, "d"), (3.01, "ih"), (3.61, "r"),
                       (3.82, "b"), (4.0, "eh"), (4.50, "s"), (4.665, "t"),
                       (4.76, "f"), (4.91, "r"), (5.06, "eh"), (5.54, "n"), (5.73, "d")]
        else:
            phrase += [(2.85, "t"), (3.015, "uw"), (3.835, "y"), (4.015, "uw")]
            if line < 2:
                phrase += [(5.52, "SP"), (5.60, "AP")]
            else:
                phrase += [(5.96, "SP")]
        segments.extend((beat + at, phone) for at, phone in phrase)
    positions = [round(beat * BEAT * RATE / HOP) for beat, _ in segments] + [FRAMES]
    durations = np.diff(positions).astype(np.int64)
    assert durations.min() > 0 and durations.sum() == FRAMES
    phones = [p if p in ("SP", "AP", "hh") else "en/" + p for _, p in segments]
    return phones, durations[None, :]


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
        starts = [0, .625, 1, 2, 3, 4, 5][:len(notes)]
        ends = starts[1:] + [[5.53, 5.53, 5.82, 5.98][line]]
        for i, (beat, end, pitch) in enumerate(zip(starts, ends, notes)):
            age = clock - beat * BEAT
            duration = (end - beat) * BEAT
            leap = pitch - notes[max(0, i - 1)]
            sweep = .122 + .008 * abs(leap)
            settle = ease((age + .55 * sweep) / sweep)
            # Slight dip on the rearticulation of the two pickup syllables.
            scoop = -.37 if i == 1 else .16 * np.sign(leap)
            attack = scoop * np.exp(-((age - .066) / .057) ** 2)
            vib = (.155 + .115 * (duration > .65)) * ease((age - .16) / .21)
            target = pitch + attack + vib * np.sin(2 * np.pi * (5.1 + line * .13) * age + i)
            if i == len(notes) - 1:
                target -= .93 * ease((age - duration + .132) / .16)
            shape = shape * (1 - settle) + target * settle
        if line == 0:
            midi = shape
        else:
            midi += (shape - midi) * ease((clock + .145) / .12)
    # Subtle pitch drift between the long, sustained vowels.
    knots = t[::5]
    midi += np.interp(t, knots, rng.normal(0, .034, len(knots)))
    return midi[None, :].astype(np.float32)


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


def perform(root, steps):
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
    ort.set_seed(112)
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
    air = variance["breathiness_pred"] + 2.4
    pressure = variance["tension_pred"] - .62 - .42 * lift
    acoustic = predict(files / "acoustic.onnx", tokens=tokens("phonemes.json"),
                       durations=durations, languages=languages, f0=f0,
                       breathiness=air, tension=pressure,
                       gender=silence + .35, velocity=np.ones_like(pitch), spk_embed=singer(root),
                       steps=np.array(steps, np.int64), depth=np.array(.3, np.float32))
    print("Rendering the lead", flush=True)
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
    parser.add_argument("--steps", type=int, default=26)
    args = parser.parse_args()
    result = perform(args.bank, args.steps)
    with wave.open(str(args.output), "wb") as stream:
        stream.setparams((1, 2, RATE, LENGTH, "NONE", ""))
        stream.writeframes(np.round(result * 31500).astype("<i2").tobytes())
