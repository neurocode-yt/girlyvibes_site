"""Render Pookie Boba Café orders and reactions locally with Supertonic 3.

Use Python 3.12 with supertonic==1.3.1, numpy, soundfile and ffmpeg on PATH.
Pass the local Supertonic 3 model directory and the output folder as arguments.
Only the finished audio belongs in public/games/boba/voice.
"""
from pathlib import Path
import subprocess
import sys

import numpy as np
from supertonic import TTS

LINES = {
    "berry": ("Strawberry milk with boba, please!", "حليب بالفراولة مع كُرات البُوبا، لو سَمَحْتِ!"),
    "mango": ("Mango and coconut, with hearts!", "مانجو وحليب جَوْزِ الْهِنْدِ مع قلوب!"),
    "matcha": ("A matcha latte with stars, please!", "ماتشا بالحليب مع نُجوم، من فَضْلِكِ!"),
    "peach": ("Peach soda with heart jelly!", "صُودَا بالخَوْخ مع قلوب!"),
    "caramel": ("Caramel milk with whipped cream, please!", "حليب بالكراميل والكريمة، لو سَمَحْتِ!"),
    "taro": ("Taro milk with boba and ice!", "حليب التارو مع البوبا والثَّلْج!"),
    "cherry": ("Cherry soda with ice and stars!", "صُودَا الكَرَز مع الثَّلْج والنُجوم!"),
    "tea": ("Iced milk tea with boba, please!", "شاي بالحليب مع الثَّلْج والبوبا، من فَضْلِكِ!"),
    "cloud": ("Iced strawberry coconut with cream!", "فراولة وحليب جَوْزِ الْهِنْدِ مع الثَّلْج والكريمة!"),
    "sun": ("Mango soda with ice and stars!", "صُودَا المانجو مع الثَّلْج والنُجوم!"),
    "thanks": ("Aww, thank you!", "شُكراً لَكِ!"),
    "sweet": ("Mmm! So good!", "واو، لَذيذ!"),
    "love": ("I love it!", "أَحْبَبْتُهُ!"),
    "perfect": ("It's perfect!", "هذا رائِع!"),
    "cute": ("That's so cute!", "يا لَطافَتَه!"),
    "shift": ("Great job, bestie!", "أَحْسَنْتِ يا صَديقَتي!"),
}


def render(model, output):
    output.mkdir(parents=True, exist_ok=True)
    synth = TTS(model_dir=model, auto_download=False, intra_op_num_threads=4)
    voices = [synth.get_voice_style(voice_name=f"F{i}") for i in (2, 4, 1, 5, 3)]
    rate = synth.sample_rate
    for i, lang in enumerate(("en", "ar")):
        for index, (key, lines) in enumerate(LINES.items()):
            np.random.seed(2077 + 100 * i + index)
            voice = voices[index % len(voices)]
            samples, _ = synth.synthesize(lines[i], voice, lang=lang, total_steps=10,
                                          speed=.96)
            samples = samples.flatten()
            active = np.flatnonzero(abs(samples) > .012 * np.max(abs(samples)))
            samples = samples[max(0, active[0]-1200):active[-1]+2600]
            samples = samples / np.max(abs(samples)) * .86
            ratio = (1.13, 1.19, 1.22, 1.17, 1.22)[index % 5]
            y = np.interp(np.arange(0, len(samples), ratio), np.arange(len(samples)), samples)
            y[:350] *= np.linspace(0, 1, 350)
            y[-900:] *= np.linspace(1, 0, 900)
            target = output / f"{lang}-{key}.mp3"
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(rate),
                            "-ac", "1", "-i", "-", "-ar", "32000", "-b:a", "80k",
                            "-codec:a", "libmp3lame", str(target)],
                           input=y.astype("<f4").tobytes(), check=True)
            print(target.name, round(len(y)/rate, 2))


if __name__ == "__main__":
    render(Path(sys.argv[1]), Path(sys.argv[2]))
