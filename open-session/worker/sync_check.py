#!/usr/bin/env python3
"""Open Session sync check: the audio worker's core, runnable on its own.

Two jobs:

  seed  Check a seed has a head pop and a tail pop, record their exact sample
        positions (the session's sync reference), and cut the POP_TRACK.wav
        members download.

        python3 sync_check.py seed SEED.wav --out session_dir

  part  Check a member's bounce against the session: find both pops, line the
        part up to the seed to the sample, check the pop-to-pop distance
        (catches wrong sample rate or tempo stretching), remove the pops, and
        write the aligned 44.1 kHz / 24-bit WAV.

        python3 sync_check.py part session_dir PART.wav --out aligned.wav

It never checks timing against the grid. It only checks alignment and the file.
"""
import argparse, json, math, os, sys
import numpy as np
import soundfile as sf
import soxr
from scipy.signal import correlate, resample_poly

RATE = 44100            # session rate
FRAME = 0.005           # 5 ms analysis frames
POP_MAX = 0.12          # a pop is shorter than 120 ms
QUIET_AROUND = 0.5      # and has at least 0.5 s of quiet on its outer side
DIST_TOL = 2            # pop-to-pop distance must match within 2 samples
LEAD = 64             # samples kept before the pop's sharp edge
CLEAN_MATCH = 0.97    # below this, the pop was changed by effects
MATCH_MIN = 0.6         # normalized match needed to call something a pop
PREVIEW_LUFS = -20.0    # previews start loudness-matched to this


# ---------- helpers ----------
def load(path):
    info = sf.info(path)
    x, sr = sf.read(path, dtype="float64", always_2d=True)
    notes = []
    if sr != RATE:
        x = soxr.resample(x, sr, RATE, quality="VHQ")
        notes.append(f"converted {sr/1000:g} kHz to 44.1 kHz")
    return x, info, notes


def mono(x):
    return x.mean(axis=1)


def frames_rms(m):
    n = int(FRAME * RATE)
    k = len(m) // n
    r = np.sqrt((m[: k * n].reshape(k, n) ** 2).mean(axis=1) + 1e-20)
    return r, n


def active_regions(m, floor_db=-50):
    """Runs of 5 ms frames louder than floor_db below the file's peak."""
    r, n = frames_rms(m)
    thr = r.max() * 10 ** (floor_db / 20)
    on = r > thr
    regions, i = [], 0
    while i < len(on):
        if on[i]:
            j = i
            while j < len(on) and on[j]:
                j += 1
            regions.append([i * n, j * n])
            i = j
        else:
            i += 1
    # merge regions closer than 20 ms (one pop can dip between cycles)
    merged = []
    for a, b in regions:
        if merged and a - merged[-1][1] < 0.02 * RATE:
            merged[-1][1] = b
        else:
            merged.append([a, b])
    return merged


def onset(m, a, b):
    """First sample in [a, b) above 30% of the region's peak."""
    seg = np.abs(m[a:b])
    return a + int(np.argmax(seg > 0.3 * seg.max()))


def match(sig, tmpl, lo, hi):
    """Normalized cross-correlation of tmpl inside sig[lo:hi]. Returns
    (best start sample, score 0..1, polarity)."""
    lo, hi = max(0, lo), min(len(sig), hi)
    if hi - lo < len(tmpl):
        return None, 0.0, 1
    seg = sig[lo:hi]
    c = correlate(seg, tmpl, mode="valid", method="fft")
    e_t = np.sqrt((tmpl ** 2).sum())
    win = np.convolve(seg ** 2, np.ones(len(tmpl)), mode="valid")
    ncc = c / (e_t * np.sqrt(win) + 1e-12)
    # shape decides what counts as a pop; among near-equal shapes, the loudest
    # wins (so an echo of the pop can't beat the pop itself)
    a = np.abs(ncc)
    cand = a >= 0.85 * a.max()
    i = int(np.argmax(np.where(cand, np.abs(c), -1)))
    return lo + i, float(a[i]), (1 if ncc[i] >= 0 else -1)


def true_peak_db(x):
    up = resample_poly(x, 4, 1, axis=0)
    return 20 * math.log10(np.abs(up).max() + 1e-12)


def lufs(x):
    try:
        import pyloudnorm as pyln
        v = pyln.Meter(RATE).integrated_loudness(x)
        return None if not np.isfinite(v) else float(v)
    except Exception:
        return None


def ts(samples):
    s = samples / RATE
    return f"{int(s // 60)}:{s % 60:06.3f}"


# ---------- seed ----------
def check_seed(path, out):
    x, info, notes = load(path)
    m = mono(x)
    regs = active_regions(m)
    problems = []
    if len(regs) < 3:
        problems.append("Couldn't find a head pop, music and a tail pop as separate sounds.")
    head = tail = None
    if regs:
        a, b = regs[0]
        gap_after = (regs[1][0] - b) / RATE if len(regs) > 1 else 0
        if (b - a) / RATE <= POP_MAX and gap_after >= QUIET_AROUND:
            head = onset(m, a, b)
        else:
            problems.append("No head pop: the first sound isn't a short beep followed by silence. "
                            "Put a pop on bar 1 and start the music on bar 3.")
        a, b = regs[-1]
        gap_before = (a - regs[-2][1]) / RATE if len(regs) > 1 else 0
        if (b - a) / RATE <= POP_MAX and gap_before >= QUIET_AROUND and len(regs) > 1:
            tail = onset(m, a, b)
        else:
            problems.append("No tail pop: the last sound isn't a short beep after silence. "
                            "Put a pop 2 bars after the last bar.")
    report = {"file": os.path.basename(path), "rate_in": info.samplerate,
              "subtype": info.subtype, "channels": info.channels, "notes": notes,
              "ok": not problems, "problems": problems}
    if problems:
        return report
    # the pop's copy starts a little before its first sharp edge and ends a
    # little after it dies away, so the whole pop can be subtracted later
    lead = min(LEAD, head)
    a0, b0 = head - lead, regs[0][1] + int(0.01 * RATE)
    tmpl = m[a0:b0].copy()
    report.update({"head_pop": head, "tail_pop": tail, "distance": tail - head,
                   "template_lead": lead,
                   "head_time": ts(head), "tail_time": ts(tail), "length": len(m)})
    os.makedirs(out, exist_ok=True)
    np.save(os.path.join(out, "pop_template.npy"), tmpl)
    poptrack = np.zeros_like(x)
    for p in (head, tail):
        poptrack[p - lead:p - lead + len(tmpl)] = x[p - lead:p - lead + len(tmpl)]
    sf.write(os.path.join(out, "POP_TRACK.wav"), poptrack, RATE, subtype="PCM_24")
    with open(os.path.join(out, "session.json"), "w") as f:
        json.dump(report, f, indent=2)
    return report


# ---------- part ----------
def check_part(session_dir, path, out):
    ref = json.load(open(os.path.join(session_dir, "session.json")))
    tmpl = np.load(os.path.join(session_dir, "pop_template.npy"))
    x, info, notes = load(path)
    m = mono(x)
    rep = {"file": os.path.basename(path), "rate_in": info.samplerate,
           "subtype": info.subtype, "channels": info.channels, "notes": notes,
           "problems": [], "warnings": []}
    P = rep["problems"]
    if info.subtype in ("PCM_16",):
        rep["warnings"].append("16-bit file. It works, but 24-bit is better.")
    if info.channels > 2:
        P.append(f"{info.channels} channels. Bounce mono or stereo.")

    # head pop: anywhere in the first 2 bars' worth plus up to 15 s of slack
    search_end = ref["head_pop"] + int(15 * RATE) + 2 * len(tmpl)
    lead = ref.get("template_lead", 0)
    h, h_score, pol = match(m, tmpl, 0, search_end)
    if h is None or h_score < MATCH_MIN:
        for k, label in ((48000 / 44100, "the seed was played back at 48 kHz without converting it, so it ran slow"),
                         (44100 / 48000, "the seed was played back in a 48 kHz session without converting it, so it ran fast")):
            alt = soxr.resample(tmpl, RATE, int(round(RATE * k)), quality="VHQ")
            _, sc, _ = match(m, alt, 0, int(search_end * 1.1))
            if sc >= MATCH_MIN:
                P.append(f"Found the pops, but at the wrong speed: {label}. "
                         "Set your session to 44.1 kHz (or let your DAW convert the seed on import) and re-bounce.")
                rep["ok"] = False
                return rep
        P.append("No head pop found. Bounce from bar 1 with POP_TRACK on and unmuted.")
        rep["ok"] = False
        return rep
    h += lead
    rep["head_found"] = h
    rep["head_match"] = round(h_score, 3)
    rep["offset_samples"] = h - ref["head_pop"]
    if pol < 0:
        rep["warnings"].append("The pop came back upside down (polarity flipped). Fine, just noting it.")

    # tail pop: where it should be, +/- 0.5 s; if missing, look wider to diagnose
    exp = h + ref["distance"]
    w = int(0.5 * RATE)
    t, t_score, _ = match(m, tmpl, exp - lead - w, exp - lead + w + len(tmpl))
    if t is not None:
        t += lead
    if t is None or t_score < MATCH_MIN:
        t2, s2, _ = match(m, tmpl, h + len(tmpl) + int(RATE), len(m))
        if t2 is not None and s2 >= MATCH_MIN:
            t, t_score = t2 + lead, s2
        else:
            P.append("No tail pop found. Bounce all the way past the tail pop at the end.")
            rep["ok"] = False
            return rep
    rep["tail_found"] = t
    rep["tail_match"] = round(t_score, 3)
    dist = t - h
    err = dist - ref["distance"]
    rep["distance_error_samples"] = err
    if abs(err) > DIST_TOL:
        ratio = dist / ref["distance"]
        why = "your session or the seed was at the wrong speed"
        for k, label in ((48000 / 44100, "the seed was played at 48 kHz without converting"),
                         (44100 / 48000, "the seed was played at 44.1 kHz in a 48 kHz session without converting")):
            if abs(ratio - k) < 0.002:
                why = label
        if 0.98 < ratio < 1.02:
            why = "tempo stretching (flex/elastic audio) was on, or the session tempo wasn't exactly the seed's"
        P.append(f"The pops are {abs(err)} samples ({abs(err)/RATE*1000:.1f} ms) "
                 f"{'too far apart' if err > 0 else 'too close together'}. Likely cause: {why}. Please re-bounce.")
        rep["ok"] = False
        return rep

    # align: shift so the head pop lands on the seed's head pop, fit to seed length
    shift = ref["head_pop"] - h
    y = np.zeros((ref["length"], x.shape[1]))
    src_a, dst_a = max(0, -shift), max(0, shift)
    n = min(len(x) - src_a, ref["length"] - dst_a)
    y[dst_a: dst_a + n] = x[src_a: src_a + n]
    if len(x) - src_a > n:
        tail_extra = np.abs(x[src_a + n:]).max()
        if tail_extra > 10 ** (-60 / 20):
            rep["warnings"].append(f"Audio after the seed's end was cut ({ts(len(x)-src_a-n)} of it, "
                                   "e.g. a long reverb tail).")

    # remove the pops by subtracting the pop itself (leaves any playing underneath intact)
    for pos in (ref["head_pop"] - lead, ref["head_pop"] + ref["distance"] - lead):
        L = len(tmpl)
        for ch in range(y.shape[1]):
            seg = y[pos:pos + L, ch]
            g = float(seg @ tmpl[:len(seg)]) / float(tmpl @ tmpl)
            seg -= g * tmpl[:len(seg)]
        resid = np.abs(y[pos:pos + L]).max()
        if resid > 0.25 * np.abs(tmpl).max():
            # pop was changed by effects; fall back to a fast fade-out over the pop
            fade = np.ones(L)
            k = min(64, L // 4)
            fade[:k] = np.linspace(1, 0, k)
            fade[k:-k] = 0
            fade[-k:] = np.linspace(0, 1, k)
            y[pos:pos + L] *= fade[:, None]
            rep["warnings"].append("The pop had effects on it, so it was muted instead of subtracted.")

    # file health
    peak = np.abs(x).max()
    clips = int((np.abs(x) >= 0.999).sum())
    if clips > 10:
        rep["warnings"].append(f"{clips} clipped samples. Worth a look before mixing.")
    rep["true_peak_dbtp"] = round(true_peak_db(y), 2)
    L_ = lufs(y)
    rep["lufs"] = None if L_ is None else round(L_, 1)
    rep["preview_gain_db"] = None if L_ is None else round(PREVIEW_LUFS - L_, 1)
    if min(h_score, t_score) < CLEAN_MATCH:
        rep["warnings"].append("The pop sounds changed (effects on the pop track?). Lined up within a "
                               "couple of samples, but please bounce the pop track dry next time.")
    rep["ok"] = not P
    sf.write(out, y, RATE, subtype="PCM_24")
    rep["aligned_file"] = os.path.basename(out)
    return rep


def verdict(r):
    r["warnings"] = list(dict.fromkeys(r.get("warnings", [])))
    if r.get("ok") and "tail_time" in r and "offset_samples" not in r:
        return f"PASS · head pop {r['head_time']} · tail pop {r['tail_time']} · this seed is the sync reference"
    if r.get("ok"):
        bits = ["Lined up ✓"]
        if "offset_samples" in r:
            bits.append(f"moved {r['offset_samples']:+d} samples")
        bits += r["notes"] + r.get("warnings", [])
        return "PASS · " + " · ".join(bits)
    return "SENT BACK · " + " ".join(r["problems"])


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("seed"); s.add_argument("wav"); s.add_argument("--out", required=True)
    p = sub.add_parser("part"); p.add_argument("session"); p.add_argument("wav"); p.add_argument("--out", required=True)
    a = ap.parse_args()
    r = check_seed(a.wav, a.out) if a.cmd == "seed" else check_part(a.session, a.wav, a.out)
    print(verdict(r))
    print(json.dumps(r, indent=2))
    sys.exit(0 if r.get("ok") else 1)


if __name__ == "__main__":
    main()
