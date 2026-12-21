"""Render Coco's bilingual voice clips locally with the Supertonic 3 F2 preset.

Use Python 3.12 with supertonic==1.3.1, numpy, soundfile and ffmpeg on PATH.
Pass the local Supertonic 3 model directory and the output folder as arguments.
Model: https://huggingface.co/Supertone/supertonic-3/tree/3cadd1ee6394adea1bd021217a0e650ede09a323
Only the finished audio belongs in public/games/coco/voice.
"""
from pathlib import Path
import subprocess
import sys

import numpy as np
from supertonic import TTS

LINES = {
    "pet": ("Hee hee!", "هي هي!"),
    "tickle": ("That tickles!", "هَذا يُدَغْدِغُني!"),
    "roll": ("Ha ha ha! Again, again!", "ها ها ها! مَرّة ثانِيَة!"),
    "feed": ("Mmm, yummy!", "يا سَلام، لَذيذ!"),
    "sleep": ("Sweet dreams!", "أَحْلام سَعيدة!"),
    "wake": ("Good morning!", "صَباح الخَيْر!"),
    "play": ("Let's play!", "يَلّا نَلْعَب!"),
    "win": ("Yay! We did it!", "مَرْحى! نَجَحْنا!"),
    "buy": ("So cute!", "يا سَلام!"),
    "hello": ("Hi, bestie!", "أَهْلاً يا صَديقَتي!"),
    "wish": ("Make a wish!", "تَمَنَّي أُمْنِيَة!"),
}


def render(model, output):
    output.mkdir(parents=True, exist_ok=True)
    synth = TTS(model_dir=model, auto_download=False, intra_op_num_threads=4)
    voice = synth.get_voice_style(voice_name="F2")
    rate = synth.sample_rate
    for i, lang in enumerate(("en", "ar")):
        for index, (key, lines) in enumerate(LINES.items()):
            np.random.seed(2077 + 100 * i + index)
            if lang == "ar" and key == "pet":
                # Keep the wordless giggle identical across languages.
                (output / "ar-pet.mp3").write_bytes((output / "en-pet.mp3").read_bytes())
                continue
            samples, _ = synth.synthesize(lines[i], voice, lang=lang, total_steps=10,
                                          speed=.91 if key in ("sleep", "roll", "tickle") else .97)
            samples = samples.flatten()
            active = np.flatnonzero(abs(samples) > .012 * np.max(abs(samples)))
            samples = samples[max(0, active[0]-1200):active[-1]+2600]
            samples = samples / np.max(abs(samples)) * .86
            ratio = 1.12 if key == "sleep" else 1.16
            u = np.linspace(0, 1, len(samples))
            if key in ("roll", "pet"):
                ratio = ratio + .065 * np.sin(2*np.pi*(u*6 + u*u)) + .05 * (1-u)
            offsets = np.cumsum(np.broadcast_to(ratio, samples.shape))
            y = np.interp(offsets[offsets < len(samples)-1], np.arange(len(samples)), samples)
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
