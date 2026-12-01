"""Synthesize the sound-effect pack into sfx/*.wav (44.1 kHz mono) + sfx/pack.json (lead, gain).
python tools/sfx.py          (re-run any time; a wav you drop into sfx/ yourself is never overwritten)"""
import json, os
import numpy as np, soundfile as sf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 44100; R = np.random.default_rng(7)
t_ = lambda d: np.arange(int(d * SR)) / SR
env = lambda d, a=.005, r=None: np.minimum(1, t_(d) / a) * np.exp(-t_(d) / (r or d / 4))
noise = lambda d: R.standard_normal(int(d * SR))


def lp_fast(x, cutoff):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (f / cutoff) ** 4), len(x))


def hp_fast(x, cutoff):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X * (1 - 1 / (1 + (f / cutoff) ** 4)), len(x))


def sweep(f0, f1, d, shape=np.sin):
    f = np.geomspace(f0, f1, int(d * SR)); return shape(2 * np.pi * np.cumsum(f) / SR)


def band(x, lo, hi): return hp_fast(lp_fast(x, hi), lo)


def S():
    d = {}
    n = noise(.55); d["whoosh"] = (band(n, 300, 3000) * np.sin(np.pi * t_(.55) / .55) ** 2, .28, .7)
    d["poof"] = (band(noise(.45), 200, 2500) * env(.45, .004, .12) + .4 * sweep(500, 120, .45) * env(.45, .002, .08), .02, .9)
    d["pop"] = (sweep(900, 300, .09) * env(.09, .001, .03), .0, .8)
    d["bonk"] = ((sweep(420, 180, .3) + .5 * sweep(840, 360, .3)) * env(.3, .001, .07) + .3 * band(noise(.3), 1000, 5000) * env(.3, .001, .01), .0, .9)
    tb = t_(.6); d["boing"] = (np.sin(2 * np.pi * np.cumsum(180 + 90 * np.sin(2 * np.pi * 14 * tb) * np.exp(-tb * 4)) / SR) * env(.6, .003, .25), .0, .7)
    d["ding"] = ((np.sin(2 * np.pi * 1320 * t_(1)) + .4 * np.sin(2 * np.pi * 2640 * t_(1)) + .2 * np.sin(2 * np.pi * 3960 * t_(1))) * env(1, .002, .3), .0, .6)
    d["boom"] = ((sweep(110, 35, 1.4) + .8 * lp_fast(noise(1.4), 400)) * env(1.4, .003, .35), .02, 1.0)
    d["thud"] = ((sweep(150, 50, .35) + .3 * lp_fast(noise(.35), 600)) * env(.35, .002, .07), .0, 1.0)
    sp = np.zeros(int(.9 * SR))
    for i, f in enumerate([1760, 2217, 2637, 3520, 2960, 4186]):
        s = int(i * .09 * SR); seg = np.sin(2 * np.pi * f * t_(.35)) * env(.35, .002, .08); sp[s:s + len(seg)] += seg[:len(sp) - s]
    d["sparkle"] = (sp, .05, .5)
    d["rise"] = (band(noise(1.5), 500, 6000) * (t_(1.5) / 1.5) ** 2 + .3 * sweep(200, 1200, 1.5) * (t_(1.5) / 1.5) ** 2, 1.45, .55)
    d["sting"] = ((sweep(70, 70, 1.2) + sweep(104, 104, 1.2) + sweep(147, 140, 1.2)) * env(1.2, .002, .5) + .5 * band(noise(1.2), 2000, 8000) * env(1.2, .001, .06), .0, .7)
    d["click"] = (band(noise(.03), 2000, 9000) * env(.03, .0005, .004), .0, .5)
    d["confetti"] = (np.concatenate([band(noise(.6), 2000, 9000) * env(.6, .001, .2) * .3 + (sweep(1200, 1200, .6) * env(.6, .001, .04)) * .3]), .0, .6)
    d["splat"] = (band(noise(.35), 150, 1800) * env(.35, .001, .08) + .5 * sweep(300, 90, .35) * env(.35, .001, .05), .0, .9)
    tb = t_(.7); d["buzzer"] = (np.sign(np.sin(2 * np.pi * 150 * tb)) * .5 * (tb < .65), .0, .45)
    d["teleport"] = (sweep(300, 2400, .4) * env(.4, .01, .2) * (1 + .5 * np.sin(2 * np.pi * 30 * t_(.4))), .1, .6)
    g = np.zeros(int(.5 * SR))
    for i in range(10):
        s = int(R.uniform(0, .45) * SR); seg = np.sign(np.sin(2 * np.pi * R.uniform(200, 2000) * t_(.04))) * .5; g[s:s + len(seg)] += seg[:len(g) - s]
    d["glitch"] = (g, .0, .45)
    d["gasp"] = (band(noise(.45), 800, 4000) * np.sin(np.pi * t_(.45) / .45) ** .7, .1, .6)
    c = np.zeros(int(2 * SR))
    for i in range(40):
        s = int(R.uniform(0, .6) * SR); f = R.uniform(250, 600); seg = np.sin(2 * np.pi * (f * t_(1.3) + 6 * np.sin(2 * np.pi * R.uniform(4, 8) * t_(1.3)))) * env(1.3, .1, .6); c[s:s + len(seg)] += seg[:len(c) - s] / 12
    d["cheer"] = (c + .35 * band(noise(2), 400, 3000) * env(2, .2, .8), .1, .8)
    fs = np.zeros(int(1.2 * SR))
    for i in range(5):
        s = int(i * .22 * SR); seg = lp_fast(noise(.08), 900) * env(.08, .001, .02); fs[s:s + len(seg)] += seg
    d["footsteps"] = (fs, .0, .8)
    rs = np.zeros(int(1.0 * SR))
    for s0, f in [(0, 200), (.15, 200), (.45, 0)]:
        s = int(s0 * SR); seg = (np.sin(2 * np.pi * f * t_(.5)) if f else band(noise(.5), 3000, 10000)) * env(.5, .001, .1 if f else .2); rs[s:s + len(seg)] += seg[:len(rs) - s]
    d["rimshot"] = (rs, .45, .6)
    d["zap"] = (np.sign(sweep(1800, 200, .25)) * .4 * env(.25, .001, .08), .0, .5)
    d["slip"] = (sweep(1200, 300, .3) * env(.3, .01, .15), .0, .6)
    d["sneeze"] = (np.concatenate([band(noise(.35), 600, 3000) * np.linspace(0, .5, int(.35 * SR)), band(noise(.25), 1500, 7000) * env(.25, .002, .06)]), .35, .9)
    return d


def main():
    out = os.path.join(ROOT, "sfx"); os.makedirs(out, exist_ok=True)
    pj = os.path.join(out, "pack.json"); pack = json.load(open(pj)) if os.path.exists(pj) else {}
    for k, (x, lead, gain) in S().items():
        p = os.path.join(out, k + ".wav")
        if not os.path.exists(p) or pack.get(k, {}).get("synth"):
            x = x / (np.max(np.abs(x)) or 1) * .9; sf.write(p, x.astype(np.float32), SR)
            pack[k] = {"lead": lead, "gain": gain, "synth": True}
    json.dump(pack, open(pj, "w"), indent=1); print(len(pack), "sounds in", out)


if __name__ == "__main__":
    main()
