"""Synthesize a light, bouncy house music bed -> music/house.wav (royalty-free: made here).
python tools/music.py [--bpm 132] [--seed 3]"""
import os, argparse
import numpy as np, soundfile as sf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 44100


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--bpm", type=float, default=132); ap.add_argument("--seed", type=int, default=3); a = ap.parse_args()
    r = np.random.default_rng(a.seed); beat = 60 / a.bpm; bars = 16; n = int(bars * 4 * beat * SR); x = np.zeros(n)
    t = lambda d: np.arange(int(d * SR)) / SR
    def put(s, seg):
        i = int(s * SR); x[i:i + len(seg)] += seg[:max(0, n - i)]
    keys = [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]]  # I vi IV V in C
    root = 261.63 * 2 ** (r.integers(-3, 3) / 12)
    for b in range(bars):
        ch = keys[b % 4]
        for q in range(4):
            s = (b * 4 + q) * beat
            put(s, np.sin(2 * np.pi * np.cumsum(np.geomspace(120, 45, int(.25 * SR))) / SR) * np.exp(-t(.25) / .07) * .9)   # kick
            put(s + beat / 2, r.standard_normal(int(.05 * SR)) * np.exp(-t(.05) / .012) * .18)                                 # hat
            if q in (1, 3): put(s, r.standard_normal(int(.18 * SR)) * np.exp(-t(.18) / .05) * .25)                            # clap
            f = root / 2 * 2 ** (ch[0] / 12); put(s + beat / 2, np.sign(np.sin(2 * np.pi * f * t(beat / 2))) * np.exp(-t(beat / 2) / .12) * .18)  # bass
        for e in range(8):  # plucky arpeggio
            f = root * 2 ** (ch[e % 3] / 12) * (2 if e % 4 == 3 else 1); d = beat / 2
            put((b * 4) * beat + e * d, (np.sin(2 * np.pi * f * t(d)) + .3 * np.sin(4 * np.pi * f * t(d))) * np.exp(-t(d) / .09) * .16)
    x = x / np.max(np.abs(x)) * .8
    os.makedirs(os.path.join(ROOT, "music"), exist_ok=True); p = os.path.join(ROOT, "music", "house.wav"); sf.write(p, x.astype(np.float32), SR); print(p, f"{n / SR:.1f}s loop")


if __name__ == "__main__":
    main()
