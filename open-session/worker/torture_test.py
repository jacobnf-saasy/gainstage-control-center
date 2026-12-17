#!/usr/bin/env python3
"""Builds a fake seed and a set of good and bad member bounces with known
right answers, runs sync_check on each, and grades the results.

python3 torture_test.py   (writes into ./_torture, prints a pass/fail table)
"""
import json, os, shutil, subprocess, sys
import numpy as np
import soundfile as sf
import soxr
from scipy.signal import lfilter, butter

R = 44100
BPM = 92
BAR = 4 * 60 / BPM
rng = np.random.default_rng(7)
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "_torture")
HERE = os.path.dirname(os.path.abspath(__file__))


def bar_s(n):  # sample index of the downbeat of bar n (bar 1 = 0)
    return int(round((n - 1) * BAR * R))


def pop():
    t = np.arange(int(0.010 * R)) / R
    p = 0.5 * np.sin(2 * np.pi * 1000 * t)
    k = 22
    p[:k] *= np.linspace(0, 1, k); p[-k:] *= np.linspace(1, 0, k)
    return p


def note(freq, dur, amp=0.3):
    t = np.arange(int(dur * R)) / R
    return amp * np.exp(-t * 4) * (np.sin(2 * np.pi * freq * t) + 0.3 * np.sin(4 * np.pi * freq * t))


LAST_BAR = 82
TAIL_BAR = 85
LENGTH = bar_s(TAIL_BAR + 1)


def music(jitter_ms, base, seed_vals, pickup=False, sustain_over_tail=False):
    y = np.zeros(LENGTH)
    r = np.random.default_rng(seed_vals)
    for b in range(3, LAST_BAR + 1):
        for beat in range(4):
            s = bar_s(b) + int(beat * BAR / 4 * R) + int(r.uniform(-jitter_ms, jitter_ms) / 1000 * R)
            n = note(base * 2 ** (r.integers(0, 8) / 12), 0.6, 0.25)
            y[s:s + len(n)] += n[: max(0, LENGTH - s)]
    if pickup:  # a pickup note on beat 4 of bar 2, before the music officially starts
        s = bar_s(2) + int(3 * BAR / 4 * R)
        n = note(base, 0.3, 0.2); y[s:s + len(n)] += n
    if sustain_over_tail:  # a long ringing note that's still going when the tail pop hits
        s = bar_s(LAST_BAR)
        t = np.arange(bar_s(TAIL_BAR) + int(0.5 * R) - s) / R
        y[s:s + len(t)] += 0.15 * np.exp(-t * 0.4) * np.sin(2 * np.pi * base * 1.5 * t)
    return y


def poptrack():
    y = np.zeros(LENGTH)
    p = pop()
    y[bar_s(1):bar_s(1) + len(p)] += p
    y[bar_s(TAIL_BAR):bar_s(TAIL_BAR) + len(p)] += p
    return y


def stereo(m, w=0.8):
    return np.stack([m, w * m], axis=1)


def write(name, x, rate=R, subtype="PCM_24"):
    p = os.path.join(D, name)
    sf.write(p, x, rate, subtype=subtype)
    return p


def run(*args):
    r = subprocess.run([sys.executable, os.path.join(HERE, "sync_check.py"), *args],
                       capture_output=True, text=True)
    line, _, js = r.stdout.partition("\n")
    return line, json.loads(js)


def main():
    shutil.rmtree(D, ignore_errors=True); os.makedirs(D)
    seed = music(0, 196, 1) + poptrack()
    seed_p = write("seed.wav", stereo(seed, 1.0))
    sess = os.path.join(D, "session")
    line, s = run("seed", seed_p, "--out", sess)
    rows = [("Seed with both pops", "pass", line)]
    assert abs(s["head_pop"] - bar_s(1)) < 30 and s["distance"] == bar_s(TAIL_BAR) - bar_s(1), s

    # seeds that should be refused
    write("seed_nohead.wav", stereo(seed[bar_s(2):], 1.0))
    rows.append(("Seed missing its head pop", "fail", run("seed", os.path.join(D, "seed_nohead.wav"), "--out", os.path.join(D, "s2"))[0]))
    nt = seed.copy(); nt[bar_s(TAIL_BAR) - 10:] = 0
    write("seed_notail.wav", stereo(nt, 1.0))
    rows.append(("Seed missing its tail pop", "fail", run("seed", os.path.join(D, "seed_notail.wav"), "--out", os.path.join(D, "s3"))[0]))

    pt = poptrack()
    bass = music(40, 55, 2, pickup=True, sustain_over_tail=True)
    truth = stereo(bass, 0.7)

    cases = []
    cases.append(("Good bounce, off-grid playing, pickup in bar 2, note ringing over the tail pop",
                  "pass", write("A_good.wav", stereo(bass + pt, 0.7)), 0, truth))
    late = np.concatenate([np.zeros(int(0.731 * R)) + rng.normal(0, 1e-5, int(0.731 * R)), bass + pt])
    cases.append(("Bounce started 0.731 s early (extra silence at front)", "pass",
                  write("B_late.wav", stereo(late, 0.7)), int(0.731 * R), truth))
    cut = (bass + pt)[int(1.1 * R):]
    cases.append(("Bounce started after the head pop", "fail", write("C_nohead.wav", stereo(cut, 0.7)), None, None))
    x48 = soxr.resample(stereo(bass + pt, 0.7), R, 48000, quality="VHQ")
    cases.append(("Bounced at 48 kHz (properly converted)", "pass", write("D_48k.wav", x48, 48000), 0, truth))
    cases.append(("Session at the wrong sample rate", "fail", write("E_wrongrate.wav", stereo(bass + pt, 0.7), 48000), None, None))
    st = soxr.resample(stereo(bass + pt, 0.7), R, int(R * 1.004), quality="VHQ")
    cases.append(("Tempo stretching left on (0.4% off)", "fail", write("F_stretch.wav", st), None, None))
    cases.append(("Bounce stopped before the tail pop", "fail",
                  write("G_notail.wav", stereo((bass + pt)[: bar_s(TAIL_BAR) - R], 0.7)), None, None))
    b_, a_ = butter(2, 4000 / (R / 2), "low")
    fx = lfilter(b_, a_, pt)
    fx = fx + 0.3 * np.concatenate([np.zeros(441), fx[:-441]])
    cases.append(("Effects left on the pop track (EQ + slapback): pass with a warning, within 2 samples", "pass",
                  write("H_fxpop.wav", stereo(bass + fx, 0.7)), 0, truth))
    cases.append(("Pop 12 dB quieter, polarity flipped, 16-bit", "pass",
                  write("I_quiet_flip.wav", stereo(bass - 0.25 * pt, 0.7), subtype="PCM_16"), 0, truth))
    loose = music(90, 82, 3)
    cases.append(("Very loose, way off-grid playing (±90 ms)", "pass",
                  write("J_loose.wav", stereo(loose + pt, 0.9)), 0, stereo(loose, 0.9)))

    for name, want, path, off, tr in cases:
        out = path.replace(".wav", "_aligned.wav")
        line, r = run("part", sess, path, "--out", out)
        got = "pass" if r.get("ok") else "fail"
        extra = ""
        if got == "pass" and tr is not None:
            y, _ = sf.read(out, always_2d=True)
            n = min(len(y), len(tr))
            # where does the aligned file sit against the truth? (lag of best match)
            a = y[:n, 0]; t = tr[:n, 0]
            seg = slice(bar_s(3), bar_s(20))
            best = max(range(-3, 4), key=lambda L: float(np.dot(np.roll(a, L)[seg], t[seg])))
            err = np.abs(y[:n] - tr[:n])
            pop_zone = np.r_[bar_s(1):bar_s(1) + 600, bar_s(TAIL_BAR):bar_s(TAIL_BAR) + 600]
            extra = (f" | sample error {best:+d} | pop left behind {20*np.log10(err[pop_zone].max()+1e-12):.0f} dB"
                     f" | playing changed by {20*np.log10(np.delete(err,pop_zone,axis=0).max()+1e-12):.0f} dB")
            limit = 2 if path.endswith("H_fxpop.wav") else 0
            if abs(best) > limit:
                got = "WRONG ALIGNMENT"
        rows.append((name, want, ("✓ " if got == want else "✗ ") + line + extra))

    ok = all(r[2].startswith("✓") or (r[0].startswith("Seed") and ((r[1] == "pass") == r[2].startswith("PASS")) ) for r in rows)
    for n, w, l in rows:
        print(f"- {n} [expect {w}]\n    {l}")
    print("\nALL AS EXPECTED" if ok else "\nSOMETHING UNEXPECTED")


if __name__ == "__main__":
    main()
