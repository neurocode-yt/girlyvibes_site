"""Render the room's music and a synthetic singing voice with NumPy and ffmpeg.

Run from the repo root. No voice recordings, soundfonts, or external audio needed.
"""
from pathlib import Path
from subprocess import run
import os
import numpy as np

RATE = 44100
OUTPUT = Path("public/games/room/music")
OUTPUT.mkdir(exist_ok=True)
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
        tail = time(.83)
        ir = rng.normal(size=len(tail))*np.exp(-7*tail)*ramp(tail/.04)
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
    run([os.getenv("FFMPEG","ffmpeg"),"-loglevel","error","-y","-f","f32le","-ar",str(RATE),
         "-ac","2","-i","pipe:0","-codec:a","libmp3lame","-b:a","128k",
         str(OUTPUT / (name+".mp3"))],input=mix.astype("<f4").tobytes(),check=True)
    print(name, round(len(track)/RATE,3),flush=True)


# Resonances at the start and end of each vowel. Drive a bank of
# harmonics through these moving resonances, with a small aspirated onset.
vowels = {
    "ae": (880,1830,2920), "ih": (455,2400,3100), "ee": (350,2680,3300),
    "er": (565,1490,1790), "eh": (660,2160,2920), "ey": (515,2270,3050),
    "oo": (395,970,2530), "oh": (560,1090,2520), "ah": (850,1310,2900),
    "r": (480,1360,1670), "n": (300,1370,2650), "f": (465,1610,2540),
}
words = {
    "hap": ("h","ae","ae","p"), "py": ("p","ih","ee",""),
    "birth": ("b","er","r","th"), "day": ("d","eh","ee",""),
    "to": ("t","oh","oo",""), "you": ("y","oo","oo",""),
    "dear": ("d","ee","r",""), "best": ("b","eh","eh","st"),
    "friend": ("fr","eh","n","d"),
}
consonants = {
    "h": (.088,1600,700,.22), "p": (.033,2700,1500,.22),
    "b": (.04,1060,650,.2), "d": (.037,3300,1420,.28),
    "th": (.082,5050,2200,.08), "st": (.085,6900,1700,.18),
    "t": (.06,5300,2100,.23), "fr": (.071,3500,1840,.14)
}
B = .54


def sing(track, beat, beats, pitch, syllable, previous, backing=False):
    first, left, right, last = words[syllable]
    at = beat*B
    end = (beat+beats)*B
    duration = end-at-({"p":.05,"th":.09,"st":.1,"d":.06}.get(last,.033))
    if syllable=="py":
        duration += .015
        at -= .022
    if not backing:
        for cons, pos in [(first,at),(last,end)]:
            if cons in consonants and not (last=="p" and cons=="p"):
                length,center,width,amp=consonants[cons]
                t=time(length)
                env=ramp(t/.004)*ramp((length-t)/.015)
                if cons in ["p","b","d","t"]:
                    env*=np.exp(-28*t)
                put(track,pos-length,noise(t,center,width)*env*amp)
    t=time(duration)
    ratio=t/duration
    glide = np.clip(previous-pitch,-2.7,2.7)
    cents = (glide-.54)*(1-ramp(t/.073))-.4*ramp((ratio-.78)/.23)
    cents += .127*np.sin(tau*5.45*t+beat)*ramp((t-.085)/.18)
    cents += .025*np.sin(tau*2.15*t+beat)
    f=hz(pitch+cents)
    f*=1+.004*np.interp(t,t[::175],rng.normal(size=len(t[::175])))
    phase=tau*np.cumsum(f)/RATE
    blend=ramp((ratio-.43)/.5)
    if syllable=="day":
        blend=ramp((ratio-.53)/.45)
    formants=np.column_stack([a+(b-a)*blend for a,b in zip(vowels[left],vowels[right])])
    if first in ("y","fr"):
        w=ramp(t/.102)[:,None]
        formants=w*formants+(1-w)*np.array(vowels["ee" if first=="y" else "r"])
    onset={"d":[245,1960,3010],"b":[310,1040,2340],"p":[440,1880,2900],"t":[350,1830,2860]}
    if first in onset:
        w=ramp(t/.061)[:,None]
        formants=w*formants+(1-w)*np.array(onset[first])
    if first=="b":
        u=time(.047)
        put(track,at-.045,np.sin(tau*hz(pitch)*u)*.11*ramp(u/.025))
    formants*=(1.033 if backing else .965)*(1+.02*np.sin(ratio*np.pi*1.1))[:,None]
    signal=np.zeros(len(t))
    for k in range(1, int(6300/hz(pitch))+1):
        freq=k*f
        gain=.58/k**1.95
        for j,(width,strength) in enumerate(((114,1), (136,.33),(169,.2))):
            gain+=strength/(1+((freq-formants[:,j])/width)**2)
        gain+=.044/(1+((freq-3850)/340)**2)+.028/(1+((freq-4750)/410)**2)
        signal+=gain*np.sin(k*phase+.28*k**1.36+.04*k*np.sin(22*t))
    signal/=max(np.sqrt(np.mean(signal**2)),.001)
    signal+=(.051+.085*(1-ramp(t/.079)))*noise(t,2700,1250)
    level={"hap":.91,"py":.78,"day":.95,"to":.72,"you":.92}.get(syllable,1.)
    env=ramp(t/.03)*ramp((duration-t)/min(.123,duration*.3))
    env*=1-.29*ratio+.064*np.sin(5*tau*t)
    put(track,at,level*signal*env*(.13 if backing else .38))


def birthday():
    mix=time(30*B)*0
    phrase=["hap","py","birth","day","to","you"]
    phrases=[
        (2,phrase,[60,60,62,60,65,64]),
        (8,phrase,[60,60,62,60,67,65]),
        (14,phrase[:4]+["dear","best","friend"],[60,60,72,69,65,64,62]),
        (20,phrase,[70,70,69,65,67,65])]
    for start,lyrics,melody in phrases:
        # Two pickup syllables lead into each downbeat.
        lengths=[.63,.37,1,1,1,1.75] if start!=14 else [.63,.37,1,1,1,1,.94]
        prev=melody[0]
        pos=start
        for word,pitch,length in zip(lyrics,melody,lengths):
            sing(mix,pos,length,pitch,word,prev)
            sing(mix,pos+.029,length,pitch-.09,word,prev,True)
            note(mix,pos*B,pitch+12,.6,.147)
            pos+=length
            prev=pitch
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
    save("birthday",mix,.235)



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
    birthday()
    emotes()
