#!/usr/bin/env python3
"""Procedural background music + transition whooshes (pure numpy, no samples).

Chill electronic bed at 96 BPM: Fmaj7 - G - Em7 - Am7, warm detuned pad with
sidechain pump, plucked arpeggio with ping-pong delay, sub bass, soft kick /
clap / hats. Drums enter after the intro and drop out for the outro.

  python3 music.py <timeline.json> <out.wav>
"""
import json, sys, wave
import numpy as np

SR = 48000
BPM = 96
BEAT = 60 / BPM
BAR = BEAT * 4
rng = np.random.default_rng(7)

CHORDS = [  # (bass midi, voicing midi)
    (41, [53, 57, 60, 64]),  # Fmaj7
    (43, [55, 59, 62, 67]),  # G
    (40, [52, 55, 59, 62]),  # Em7
    (45, [57, 60, 64, 67]),  # Am7
]


def mf(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def tvec(dur):
    return np.arange(int(dur * SR)) / SR


def add(buf, start, sig, gain=1.0):
    i = int(start * SR)
    if i >= len(buf) or i + len(sig) <= 0:
        return
    if i < 0:
        sig, i = sig[-i:], 0
    j = min(len(buf), i + len(sig))
    buf[i:j] += gain * sig[: j - i]


def smooth(x, n):
    k = np.ones(n) / n
    return np.convolve(x, k, mode="same")


def pad_voice(f, dur, det):
    t = tvec(dur)
    s = np.zeros_like(t)
    for h, a in ((1, 1.0), (2, 0.32), (3, 0.12), (4, 0.05)):
        for d in (-det, det):
            s += a * np.sin(2 * np.pi * f * h * (1 + d) * t + rng.uniform(0, 6.28))
    return s


def pluck(f, dur=0.9, tau=0.22):
    t = tvec(dur)
    env = np.minimum(t / 0.004, 1) * np.exp(-t / tau)
    s = np.sin(2 * np.pi * f * t) + 0.45 * np.sin(4 * np.pi * f * t) * np.exp(-t / 0.08) + 0.15 * np.sin(6 * np.pi * f * t)
    return s * env


def kick():
    t = tvec(0.45)
    f = 45 + 95 * np.exp(-t / 0.035)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t / 0.16) * np.minimum(t / 0.002, 1)


def clap():
    t = tvec(0.3)
    n = rng.standard_normal(len(t))
    n = n - smooth(n, 24)           # crude high-pass
    n = smooth(n, 3)                # tame fizz
    return (0.8 * n * np.exp(-t / 0.07) + 0.3 * np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.04))


def hat():
    t = tvec(0.08)
    n = rng.standard_normal(len(t))
    n = np.diff(n, prepend=0)
    return n * np.exp(-t / 0.018)


def whoosh(dur=0.7):
    t = tvec(dur)
    n = rng.standard_normal(len(t))
    lo = smooth(n, 60)
    hi = smooth(n, 6) - lo
    x = t / dur
    env = np.sin(np.pi * x) ** 2
    return (lo * 2.5 * (1 - x) + hi * x) * env


def build(total, cuts):
    N = int(total * SR) + SR
    L, R = np.zeros(N), np.zeros(N)
    padL, padR = np.zeros(N), np.zeros(N)
    nbars = int(np.ceil(total / BAR)) + 1
    drums_on, drums_off = BAR * 2, total - BAR * 2.2

    for b in range(nbars):
        t0 = b * BAR
        bass, voicing = CHORDS[b % 4]
        # pad (crossfaded)
        dur = BAR + 0.8
        t = tvec(dur)
        env = np.minimum(t / 0.6, 1) * np.clip((dur - t) / 0.8, 0, 1)
        for m in voicing:
            add(padL, t0, pad_voice(mf(m), dur, 0.0035) * env, 0.05)
            add(padR, t0, pad_voice(mf(m), dur, 0.0045) * env, 0.05)
        # arpeggio, 8th notes, one octave up
        pat = [0, 1, 2, 3, 2, 1, 2, 3]
        for k, idx in enumerate(pat):
            st = t0 + k * BEAT / 2
            p = pluck(mf(voicing[idx] + 12)) * (0.9 if k % 2 == 0 else 0.65)
            add(L, st, p, 0.07); add(R, st, p, 0.06)
            # ping-pong delay (dotted 8th)
            add(R, st + BEAT * 0.75, p, 0.035); add(L, st + BEAT * 1.5, p, 0.018)
        # bass + drums
        if drums_on <= t0 < drums_off:
            for bt in (0, 2.5):
                tb = tvec(BEAT * 1.4)
                fb = mf(bass)
                s = (np.sin(2 * np.pi * fb * tb) + 0.25 * np.sin(4 * np.pi * fb * tb)) * np.minimum(tb / 0.01, 1) * np.exp(-tb / 0.5)
                add(L, t0 + bt * BEAT, s, 0.16); add(R, t0 + bt * BEAT, s, 0.16)
            for bt in (0, 2):
                k_ = kick(); add(L, t0 + bt * BEAT, k_, 0.42); add(R, t0 + bt * BEAT, k_, 0.42)
            for bt in (1, 3):
                c = clap(); add(L, t0 + bt * BEAT, c, 0.07); add(R, t0 + bt * BEAT, c, 0.08)
            for e in range(8):
                hh = hat(); g = 0.035 if e % 2 else 0.018
                add(L, t0 + e * BEAT / 2, hh, g * 0.8); add(R, t0 + e * BEAT / 2, hh, g)

    # sidechain pump on pad while drums play
    tt = np.arange(N) / SR
    since = np.mod(tt, BEAT * 2)
    pump = 1 - 0.45 * np.exp(-since / 0.18)
    active = (tt >= drums_on) & (tt < drums_off)
    pump = np.where(active, pump, 1.0)
    L += padL * pump; R += padR * pump

    # transition whooshes, peaking right at each scene cut
    for c in cuts:
        w = whoosh()
        add(L, c - 0.45, w, 0.05); add(R, c - 0.45, w, 0.05)

    # master fade in/out
    fade = np.clip(tt / 1.5, 0, 1) * np.clip((total - tt) / 3.0, 0, 1)
    L *= fade; R *= fade
    st = np.stack([L, R], 1)[: int(total * SR)]
    st = np.tanh(st * 1.2) / 1.2            # soft clip glue
    st *= 0.89 / max(1e-6, np.abs(st).max())
    return st


def main():
    tl = json.loads(open(sys.argv[1]).read())
    cuts = [s["start"] for s in tl["segments"][1:]]
    st = build(tl["total"], cuts)
    with wave.open(sys.argv[2], "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 32767).astype(np.int16).tobytes())


if __name__ == "__main__":
    main()
