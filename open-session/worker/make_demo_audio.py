#!/usr/bin/env python3
"""Makes the fake parts for the Open Session demo mixer: a seed plus one part
per take in the demo, all 16 bars of D major at 92 BPM, sample-aligned,
loudness-matched to -20 LUFS, encoded as mono MP3 with identical settings.

python3 make_demo_audio.py   (writes ../audio/*.mp3)
"""
import os, subprocess, tempfile
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy.signal import butter, lfilter

R = 44100
BPM = 92
BEAT = 60 / BPM
BARS = 16
N = int(round(BARS * 4 * BEAT * R))
rng = np.random.default_rng(3)
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "audio")

def hz(m): return 440 * 2 ** ((m - 69) / 12)
def at(bar, beat=0.0): return int(round(((bar - 1) * 4 + beat) * BEAT * R))
def lp(x, f, o=2): b, a = butter(o, f / (R / 2), "low"); return lfilter(b, a, x)
def hp(x, f, o=2): b, a = butter(o, f / (R / 2), "high"); return lfilter(b, a, x)
def bp(x, lo, hi): b, a = butter(2, [lo / (R / 2), hi / (R / 2)], "band"); return lfilter(b, a, x)
def put(y, s, sig):
    s = int(s)
    if s >= len(y): return
    e = min(len(y), s + len(sig)); y[s:e] += sig[: e - s]
def env(n, a=0.005, d=0.3, sus=0.0, rel=None):
    t = np.arange(n) / R
    e = np.minimum(1, t / max(a, 1e-4)) * (sus + (1 - sus) * np.exp(-t / d))
    if rel:
        k = int(rel * R); e[-k:] *= np.linspace(1, 0, k)
    return e
def tone(f, dur, harm=(1,), amps=None, vib=0.0, vr=5.5):
    n = int(dur * R); t = np.arange(n) / R
    ph = 2 * np.pi * f * t + (vib * np.sin(2 * np.pi * vr * t) / vr if vib else 0)
    amps = amps or [1 / (i + 1) for i in range(len(harm))]
    return sum(a * np.sin(h * ph) for h, a in zip(harm, amps))
def saw(f, dur, detune=0.0):
    n = int(dur * R); t = np.arange(n) / R; s = 0
    for d in (-detune, 0, detune) if detune else (0,):
        s = s + 2 * ((t * f * (1 + d)) % 1) - 1
    return s
def pluck(f, dur, bright=0.6, decay=0.996):
    """Karplus-Strong, one period at a time."""
    n = int(dur * R); P = max(2, int(R / f))
    y = np.zeros(n + P + 1); y[:P] = lp(rng.uniform(-1, 1, P), 1000 + 6000 * bright, 1)
    i = P
    while i < n + 1:
        k = min(P - 1, n + 1 - i)
        y[i:i + k] = decay * 0.5 * (y[i - P:i - P + k] + y[i - P + 1:i - P + 1 + k])
        i += k
    return y[:n] * env(n, 0.001, 10, 1, 0.02)

CH = {"D": [50, 54, 57, 62, 66], "A": [45, 52, 57, 61, 64], "Bm": [47, 54, 59, 62, 66], "G": [43, 47, 50, 55, 59, 62]}
PROG = ["D", "A", "Bm", "G"] * 4
ROOT = {"D": 38, "A": 33, "Bm": 35, "G": 31}
def chord(b): return PROG[b - 1]
CHORUS = range(9, 17)

def strum(y, b, beat, ch, up=False, amp=0.18, spread=0.012, bright=0.6):
    notes = CH[ch][::-1] if up else CH[ch]
    for i, m in enumerate(notes):
        put(y, at(b, beat) + i * spread * R, amp * pluck(hz(m), 1.6, bright))

# ---------- parts ----------
def seed():
    y = np.zeros(N)
    for b in range(1, BARS + 1):
        for beat, up in ((0, 0), (1, 0), (1.5, 1), (2.5, 1), (3, 0), (3.5, 1)):
            strum(y, b, beat, chord(b), bool(up), 0.15 if up else 0.2)
    v = np.zeros(N)
    for b, bt, d, m in MELODY:
        put(v, at(b, bt), 0.12 * tone(hz(m), d * BEAT, (1, 2, 3), [1, .4, .15], vib=3) * env(int(d * BEAT * R), .05, 2, .7, .08))
    v += 0.004 * bp(rng.normal(0, 1, N), 2000, 6000) * (np.abs(v) > 0.01)
    return y + v

MELODY = []
_m = [(0, 1.5, 66), (1.5, .5, 64), (2, 2, 62)], [(0, 1, 64), (1, 1, 61), (2, 2, 57)], [(0, 1.5, 62), (1.5, .5, 61), (2, 2, 59)], [(0, 3, 59), (3, 1, 62)]
_c = [(0, 1, 69), (1, 1, 69), (2, 2, 66)], [(0, 1, 64), (1, 1, 66), (2, 2, 64)], [(0, 1, 66), (1, 1, 69), (2, 2, 71)], [(0, 2, 67), (2, 2, 66)]
for b in range(1, 17):
    if b in (1, 2) : continue
    for bt, d, m in (_c if b in CHORUS else _m)[(b - 1) % 4]:
        MELODY.append((b, bt, d, m))

def kick(a=0.9):
    n = int(.35 * R); t = np.arange(n) / R
    return a * np.sin(2 * np.pi * (50 * t + 60 * (1 - np.exp(-t * 30)) / 30)) * np.exp(-t * 9)
def snare(a=0.5):
    n = int(.25 * R); return a * (0.6 * hp(rng.normal(0, 1, n), 1500) + 0.4 * tone(190, .25)) * env(n, .001, .07)
def hat(a=0.15, d=.04):
    n = int(.15 * R); return a * hp(rng.normal(0, 1, n), 7000) * env(n, .001, d)
def brush(a=0.25):
    n = int(.4 * R); return a * bp(rng.normal(0, 1, n), 2000, 9000) * env(n, .03, .12)

def drums_brushes():
    y = np.zeros(N)
    for b in range(1, BARS + 1):
        for bt in range(4):
            put(y, at(b, bt), brush(.12 if bt % 2 == 0 else .25))
            put(y, at(b, bt + .66), brush(.08))
        put(y, at(b, 0), kick(.4)); put(y, at(b, 2), kick(.3))
    return y
def drums_full():
    y = np.zeros(N)
    for b in range(1, BARS + 1):
        for e in range(8):
            put(y, at(b, e / 2), hat(.12 if e % 2 else .18))
        for bt in (0, 2.5) if b not in CHORUS else (0, 1.5, 2.5):
            put(y, at(b, bt), kick())
        put(y, at(b, 1), snare()); put(y, at(b, 3), snare())
        if b in (8, 16):
            for s in range(4): put(y, at(b, 3 + s / 4), snare(.3 + s * .08))
    return y
def drums_half():
    y = np.zeros(N)
    for b in range(1, BARS + 1):
        for e in range(8): put(y, at(b, e / 2), hat(.12, .06))
        put(y, at(b, 0), kick()); put(y, at(b, 2), snare(.6))
    return y
def congas():
    y = np.zeros(N); pat = [(0, 196, .5), (.75, 262, .35), (1.5, 196, .4), (2, 262, .5), (2.75, 330, .35), (3.5, 262, .4)]
    for b in range(5, BARS + 1):
        for bt, f, a in pat:
            n = int(.3 * R); put(y, at(b, bt), a * tone(f, .3, (1, 1.6), [1, .3]) * env(n, .001, .09))
    return y

def bass_line(b):
    r = ROOT[chord(b)]; return [(0, 1.5, r), (1.5, .5, r), (2, 1, r + 7), (3, 1, r + 12 if b % 2 else r + 5)]
def bass_upright():
    y = np.zeros(N)
    for b in range(1, BARS + 1):
        for bt, d, m in bass_line(b):
            n = int(d * BEAT * R); put(y, at(b, bt), .5 * tone(hz(m), d * BEAT, (1, 2, 3), [1, .5, .2]) * env(n, .008, .35, .2, .03))
    return y
def bass_synth():
    y = np.zeros(N)
    for b in range(1, BARS + 1):
        for e in range(8):
            n = int(.5 * BEAT * R); put(y, at(b, e / 2), .35 * lp(saw(hz(ROOT[chord(b)]), .5 * BEAT), 600) * env(n, .003, .12, .4, .01))
    return y
def bass_pick():
    y = np.zeros(N)
    for b in range(1, BARS + 1):
        for e in range(8):
            put(y, at(b, e / 2), .45 * pluck(hz(ROOT[chord(b)] + 12), .5 * BEAT, .9, .99))
    return y
def bass_fingers():
    y = np.zeros(N)
    for b in CHORUS:
        n = int(3.8 * BEAT * R); put(y, at(b, 0), .5 * tone(hz(ROOT[chord(b)]), 3.8 * BEAT, (1, 2), [1, .3]) * env(n, .01, 1.2, .3, .05))
    return y

def gtr_arps():
    y = np.zeros(N)
    for b in range(1, BARS + 1):
        notes = CH[chord(b)][1:] + CH[chord(b)][1:][::-1][1:-1]
        for e in range(8):
            put(y, at(b, e / 2), .22 * pluck(hz(notes[e % len(notes)] + 12), 1.0, .5))
    return y
def gtr_slide():
    y = np.zeros(N)
    for b in range(4, BARS + 1, 2):
        m = CH[chord(b)][3] + 12; d = 1.5 * BEAT; n = int(d * R); t = np.arange(n) / R
        f = hz(m - 2) * (2 ** ((2 * np.minimum(1, t / .12)) / 12))
        ph = 2 * np.pi * np.cumsum(f) / R
        sig = (np.sin(ph) + .3 * np.sin(2 * ph) + .1 * np.sin(3 * ph)) * env(n, .01, 1, .4, .05)
        put(y, at(b, 2.5), .25 * sig)
    return y
def gtr_acoustic():
    y = np.zeros(N)
    for b in range(1, BARS + 1):
        for bt, up in ((0, 0), (.75, 1), (1.5, 0), (2, 1), (2.75, 0), (3.5, 1)):
            strum(y, b, bt, chord(b), bool(up), .13, .008, .85)
    return y

def wurli():
    y = np.zeros(N)
    for b in range(1, BARS + 1):
        for bt in (1, 3):
            n = int(.9 * BEAT * R); t = np.arange(n) / R
            c = sum(tone(hz(m + 12), .9 * BEAT, (1, 2), [1, .25]) for m in CH[chord(b)][1:4])
            put(y, at(b, bt), .12 * c * env(n, .005, .5, .3, .05) * (1 + .3 * np.sin(2 * np.pi * 5.5 * t)))
    return y
def pads():
    y = np.zeros(N)
    for b in range(1, BARS + 1):
        n = int(4 * BEAT * R); c = sum(saw(hz(m + 12), 4 * BEAT, .004) for m in CH[chord(b)][1:4])
        put(y, at(b, 0), .05 * lp(c, 1800) * env(n, .6, 10, 1, .4))
    return y

def voice(m, d, a, vib=4.5):
    n = int(d * BEAT * R)
    v = tone(hz(m), d * BEAT, (1, 2, 3, 4), [1, .5, .3, .1], vib=vib)
    return a * bp(v, 200, 3500) * env(n, .04, 3, .8, .08)
def vox_lead():
    y = np.zeros(N)
    for b, bt, d, m in MELODY: put(y, at(b, bt), voice(m + 12 if m < 64 else m, d, .3))
    return y
def vox_harm():
    y = np.zeros(N)
    for b, bt, d, m in MELODY:
        if b in CHORUS: put(y, at(b, bt), voice(m + 4 if (m % 12) in (2, 7, 9) else m + 3, d, .25))
    return y
def bgv():
    y = np.zeros(N)
    for b in CHORUS:
        for m in CH[chord(b)][2:5]: put(y, at(b, 0), voice(m + 12, 3.8, .12, 3))
    return y

def cello():
    y = np.zeros(N)
    for b in range(5, BARS + 1):
        m = CH[chord(b)][1] - 12 + 12; n = int(3.9 * BEAT * R); t = np.arange(n) / R
        put(y, at(b, 0), .3 * lp(saw(hz(m), 3.9 * BEAT), 2200) * env(n, .35, 10, 1, .3) * (1 + .05 * np.sin(2 * np.pi * 5 * t)))
    return y
def shaker():
    y = np.zeros(N)
    for b in range(1, BARS + 1):
        for s in range(16): put(y, at(b, s / 4), hat(.1 if s % 2 else .16, .03))
        for bt in (1, 3):
            n = int(.2 * R); put(y, at(b, bt), .2 * bp(rng.normal(0, 1, n), 5000, 11000) * env(n, .001, .06))
    return y

PARTS = {"seed": seed, "drums0": drums_brushes, "drums1": drums_full, "drums2": drums_half, "drums3": congas,
         "bass0": bass_upright, "bass1": bass_synth, "bass2": bass_pick, "bass3": bass_fingers,
         "gtr0": gtr_arps, "gtr1": gtr_slide, "gtr2": gtr_acoustic, "keys0": wurli, "keys1": pads,
         "vox0": vox_lead, "vox1": vox_harm, "bgv0": bgv, "other0": cello, "other1": shaker}

def main():
    os.makedirs(OUT, exist_ok=True)
    meter = pyln.Meter(R)
    tmp = tempfile.mkdtemp()
    for name, fn in PARTS.items():
        y = fn()[:N]
        y = np.pad(y, (0, N - len(y)))
        g = 10 ** ((-20 - meter.integrated_loudness(y)) / 20)
        y = y * g
        pk = np.abs(y).max()
        if pk > 0.89: y *= 0.89 / pk
        w = os.path.join(tmp, name + ".wav"); sf.write(w, y, R, subtype="PCM_24")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", w, "-ac", "1", "-ar", str(R),
                        "-c:a", "libmp3lame", "-b:a", "96k", os.path.join(OUT, name + ".mp3")], check=True)
        print(name, round(meter.integrated_loudness(y), 1), "LUFS", os.path.getsize(os.path.join(OUT, name + ".mp3")) // 1024, "KB")

if __name__ == "__main__":
    main()
