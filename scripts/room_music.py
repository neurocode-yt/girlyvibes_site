"""Mix the room's instrumental themes and birthday song with NumPy and ffmpeg.

Run from the repo root. Use --vocal with the WAV created by birthday_voice.py
for the birthday song, or --emotes to render the six instrumental themes.
"""
import argparse
from pathlib import Path
from subprocess import run
import os
import wave
import numpy as np

RATE = 44100
OUTPUT = Path("public/games/room/music")
OUTPUT.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(32)
tau = 2 * np.pi


def hz(midi):
    return 440 * 2 ** ((midi - 69) / 12)


def ramp(frac):
    x = np.clip(frac, 0, 1)
    return x * x * (3 - 2 * x)


def time(length):
    return np.arange(round(length * RATE)) / RATE


def put(track, start, audio):
    j = round(start * RATE)
    lo, hi = max(0, j), min(j + len(audio), len(track))
    if lo < hi:
        track[lo:hi] += audio[lo-j:hi-j]


def noise(t, center, width):
    freq = np.fft.rfftfreq(len(t), 1/RATE)
    spec = np.exp(-.5*((freq-center)/width)**2)
    out = np.fft.irfft(np.fft.rfft(rng.normal(size=len(t))) * spec, len(t))
    return out / max(.0001, np.std(out))


def note(track, at, pitch, length, gain, tone="bell"):
    t = time(length)
    f = hz(pitch)
    angle = tau*f*t
    if tone == "bass":
        wave = np.sin(angle) + .24*np.sin(2*angle)+.09*np.sin(3*angle)
        env = ramp(t/.008)*np.exp(-2*t)
    elif tone == "pad":
        wave = .5*(np.sin(1.004*angle)+np.sin(.996*angle))+.16*np.sin(2*angle)
        env = ramp(t/.075)*ramp((length-t)/.18)
    elif tone == "keys":
        wave = np.sin(angle + .85*np.exp(-6*t)*np.sin(2*angle))
        wave += .21*np.sin(2.001*angle) + .07*np.sin(3.007*angle)
        env = ramp(t/.004)*np.exp(-3.8*t)
    elif tone == "pluck":
        wave = sum(np.sin(k*angle)*np.exp(-k*2*t)/k for k in range(1,7))
        env = ramp(t/.002)*np.exp(-3*t)
    else:
        wave = np.sin(angle)+.28*np.sin(angle*2.003)*np.exp(-3*t)
        wave += .19*np.sin(angle*3.99)*np.exp(-8*t)
        env = ramp(t/.004)*np.exp(-4.6*t)
    put(track, at, gain*wave*env*ramp((length-t)/.06))


def drum(track, at, kind, gain):
    t = time(.28)
    if kind == "kick":
        wave = np.sin(tau*(53*t+3.8*(1-np.exp(-32*t))))*np.exp(-13*t)
    elif kind == "snap":
        wave = (noise(t,2500,1350)*.3+.21*np.sin(tau*185*t))*np.exp(-22*t)
    else:
        wave = noise(t,8250,2350)*.23*np.exp(-43*t)
    put(track, at, gain*wave*ramp(t/.002)*ramp((.28-t)/.025))


def save(name, track, echo=.16):
    # Early reflections and a diffuse stereo tail with a clean loop boundary.
    stereo = []
    for side in (-1,1):
        song = name == "birthday"
        tail = time(1.45 if song else .83)
        decay = 5.2 if song else 7
        ir = rng.normal(size=len(tail))*np.exp(-decay*tail)*ramp(tail/.04)
        ir /= np.linalg.norm(ir)
        size = len(track)+len(ir)
        room = np.fft.irfft(np.fft.rfft(track,size)*np.fft.rfft(ir,size),size)[:len(track)]
        wet = track+room*echo
        put(wet, .083+.012*side, track*.075)
        stereo.append(wet)
    mix = np.array(stereo).T
    mix = np.tanh(mix*.15/np.sqrt(np.mean(mix**2)))
    t = time(len(track)/RATE)
    mix *= (ramp(t/.009)*ramp((t[-1]-t)/.052))[:,None]
    metadata = []
    if name == "birthday":
        metadata = ["-metadata", "title=Happy Birthday",
                    "-metadata", "artist=CHiAKi (DiffSinger)",
                    "-metadata", "album=Girly Vibes",
                    "-metadata", "comment=Vocal by CHiAKi • https://chiaki.ch/en/character/chiaki"]
    run([os.getenv("FFMPEG","ffmpeg"),"-loglevel","error","-y","-f","f32le","-ar",str(RATE),
         "-ac","2","-i","pipe:0","-codec:a","libmp3lame","-b:a","128k", *metadata,
         str(OUTPUT / (name+".mp3"))],input=mix.astype("<f4").tobytes(),check=True)
    print(name, round(len(track)/RATE,3),flush=True)


BEAT = .54


def vocal_track(file):
    with wave.open(str(file), "rb") as stream:
        if (stream.getnchannels(), stream.getsampwidth(), stream.getframerate()) != (1, 2, RATE):
            raise ValueError("Expected a mono 16-bit 44.1 kHz lead")
        audio = np.frombuffer(stream.readframes(stream.getnframes()), "<i2").astype(float) / 32768
    if len(audio) != round(30 * BEAT * RATE) or np.max(np.abs(audio)) < .001:
        raise ValueError("Expected a 30-beat birthday vocal")
    t = time(30 * BEAT)
    # Keep the intro and music-box ending free of vocoder noise.
    audio *= ramp((t-.46)/.17) * ramp((14.38-t)/.23)
    # Clear the sub-bass and keep the sibilants gentle.
    freq = np.fft.rfftfreq(len(audio), 1/RATE)
    eq = ramp((freq-80)/100) * (1 - .19 * ramp((freq-5200)/3200))
    audio = np.fft.irfft(np.fft.rfft(audio) * eq, len(audio))
    # Level loud notes over a 100 ms window, preserving consonant attacks.
    half = RATE // 20
    power = np.cumsum(np.pad(audio**2, (half, half)))
    rms = np.sqrt(np.maximum(0, (power[2*half:] - power[:-2*half]) / (half*2)))
    ref = np.quantile(rms, .83)
    if ref < .0001:
        raise ValueError("Vocal track is silent")
    audio *= (ref / np.maximum(.54 * ref, rms)) ** .30
    # Tuck the intake of breath behind each pickup, keeping the opening H.
    for onset in (2, 8, 14):
        start = onset * BEAT
        duration = .51 if onset == 2 else .245
        duck = ramp((t-start+duration)/.045) * ramp((start-.045-t)/.063)
        audio *= 1 - .79 * duck
    for end in (7.52, 13.52, 25.96):
        to_end = end * BEAT - t
        release = ramp((.245-to_end)/.245) * ramp((to_end+.058)/.058)
        audio *= 1 - .48 * release
    return audio * (.192 / np.sqrt(np.mean(audio**2)))


def birthday(lead):
    B = BEAT
    mix = vocal_track(lead)
    chords=[(41,57,60,65),(41,57,60,65),(36,55,58,64),(36,55,58,64),
            (41,57,60,65),(41,57,60,65),(46,53,58,62),(41,57,60,65),
            (41,57,60,65),(41,57,60,65)]
    for bar,chord in enumerate(chords):
        start=bar*3*B
        note(mix,start,chord[0],1.36,.31,"bass")
        for i,pitch in enumerate(chord[1:]):
            note(mix,start+i*.026,pitch,B*3.4,.088,"pad")
            for beat in (1,2):
                note(mix,start+beat*B+i*.014,pitch,.78,.135,"keys")
        for beat in (1,2):
            drum(mix,start+beat*B,"hat",.16)
    for pos,pitch in [(0,65),(.5,69),(1,72),(1.5,77),(26.5,65),(27,69),(27.5,72),(28,77),(28.5,81)]:
        note(mix,pos*B,pitch,1.1,.28)
    save("birthday",mix,.26)



def emotes():
    # Each clip covers four motion cycles. The first resolves by itself
    # for Once. The following phrases answer it during continuous play.
    themes = {
        "wave": (2.6, "bell", [72,76,79,84,0,79,76,72], [48,53,45,55]),
        "dance": (3.95, "pluck", [76,0,79,81,0,79,74,76,72,0,74,76,79,0,72,0], [48,45,41,43]),
        "disco": (4.2, "keys", [69,0,72,76,0,79,76,0,74,0,76,0,72,71,69,0], [45,41,50,52]),
        "sway": (4.8, "keys", [74,0,78,81,0,83,81,0,76,0,78,74], [50,47,43,45]),
        "love": (2.5, "bell", [76,79,83,0,81,79,76,0], [48,45,41,43]),
        "bow": (2.45, "pluck", [79,78,74,71,69,0,67,0], [43,47,48,50]),
    }
    for name, (length, instrument, tune, bass) in themes.items():
        mix = time(4*length)*0
        step = length/len(tune)
        for cycle, root in enumerate(bass):
            start = cycle*length
            third = 3 if root in [45,47] or (root==50 and name=="disco") else 4
            chord = [root+12,root+12+third,root+19]
            if name=="love":
                chord.append(root+23 if third==4 else root+22)
            for j, pitch in enumerate(chord):
                note(mix,start+j*.035,pitch,length*.88,.152,"pad")
            for j,pitch in enumerate(tune):
                if not pitch:
                    continue
                at=start+j*step
                if cycle==1 and j%3==0:
                    pitch=chord[j%len(chord)]+12
                if cycle==2 and j%4==0:
                    note(mix,at+step*.53,pitch+12,.53,.115,"bell")
                if cycle==3 and j>=len(tune)-3:
                    pitch=chord[(len(tune)-j-1)%3]+12
                note(mix,at,pitch,min(.89,length-j*step),.32 if j%2==0 else .245,instrument)
            if name in ("dance","disco"):
                for beat in range(8):
                    at=start+2*beat*step
                    if name=="disco" or beat%4 in (0,2,3):
                        drum(mix,at,"kick",.57)
                    if beat%2:
                        drum(mix,at+.008,"snap",.59)
                    drum(mix,at+step,"hat",.43)
                    note(mix,at+(step if name=="disco" else 0),root+(12 if beat%4==3 else 0),
                         step*.95,.36,"bass")
                    if beat%2==0:
                        for pitch in chord:
                            note(mix,at+step,pitch,.2,.11,"keys")
            else:
                note(mix,start,root,.85,.31,"bass")
                note(mix,start+length/2,root+7,.64,.22,"bass")
                if name=="sway":
                    for i in range(4):
                        drum(mix,start+step*(3*i+1),"hat",.21)
                        note(mix,start+step*(3*i+2),chord[i%3],.6,.18,"pluck")
                if name=="love":
                    for beat in [0, .21, 1.25, 1.46]:
                        drum(mix,start+beat,"kick",.19)
        save(name,mix)


if __name__=="__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--vocal", type=Path)
    mode.add_argument("--emotes", action="store_true")
    args = parser.parse_args()
    if args.vocal:
        birthday(args.vocal)
    else:
        emotes()
