"""Narrator voice with Kokoro, clause by clause, plus word timings.
python tools/tts.py <slug> [--voice am_puck] [--wpm 265] [--speed 1.15]
Writes videos/<slug>/audio/raw.wav and audio/words.json ([{w, s, e}])."""
import json, os, re, sys, argparse, urllib.request
import numpy as np, soundfile as sf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODELS = os.path.join(ROOT, "models")
URL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"


def model():
    os.makedirs(MODELS, exist_ok=True)
    for f, src in (("kokoro.onnx", "kokoro-v1.0.onnx"), ("voices.bin", "voices-v1.0.bin")):
        p = os.path.join(MODELS, f)
        if not os.path.exists(p):
            print("downloading", src); urllib.request.urlretrieve(URL + src, p)
    from kokoro_onnx import Kokoro
    return Kokoro(os.path.join(MODELS, "kokoro.onnx"), os.path.join(MODELS, "voices.bin"))


def script_words(slug):
    txt = open(os.path.join(ROOT, "videos", slug, "script.txt"), encoding="utf-8").read()
    txt = " ".join(l for l in txt.splitlines() if not l.strip().startswith("#"))
    return txt.split()


def chunks(words):
    out, cur = [], []
    for i, w in enumerate(words):
        cur.append(i)
        end = re.search(r"[.!?]['\"”’)]*$", w)
        if end or re.search(r"[,;:—–]['\"”’]*$", w) or w in ("—", "-"):
            out.append((cur, "s" if end else "c")); cur = []
    if cur: out.append((cur, "s"))
    return out


def trim(x, sr, thr=0.012, keep_in=0.08, max_in=0.12):
    a = np.abs(x); idx = np.where(a > thr)[0]
    if not len(idx): return x[:0]
    x = x[max(0, idx[0] - int(.01 * sr)): idx[-1] + int(.03 * sr)]
    # shorten long silences inside the clause
    win = int(.01 * sr); env = np.convolve(np.abs(x), np.ones(win) / win, "same") > thr * .7
    out, i, n = [], 0, len(x)
    while i < n:
        if not env[i]:
            j = i
            while j < n and not env[j]: j += 1
            seg = x[i:j]
            if (j - i) > max_in * sr: seg = np.concatenate([seg[:int(keep_in * sr / 2)], seg[-int(keep_in * sr / 2):]])
            out.append(seg); i = j
        else:
            j = i
            while j < n and env[j]: j += 1
            out.append(x[i:j]); i = j
    return np.concatenate(out) if out else x


def syl(w):
    w = re.sub(r"[^a-z]", "", w.lower())
    return max(1, len(re.findall(r"[aeiouy]+", w)) - (1 if w.endswith("e") and len(w) > 3 else 0)) + .35


def build(k, words, voice, speed, sr=24000):
    audio, timing, t = [], [], 0.0
    for idx, kind in chunks(words):
        text = " ".join(words[i] for i in idx)
        s, sr = k.create(text, voice=voice, speed=speed, lang="en-us")
        s = trim(np.asarray(s, dtype=np.float32), sr)
        d = len(s) / sr; wts = [syl(words[i]) for i in idx]; tot = sum(wts); acc = 0.0
        for i, wt in zip(idx, wts):
            timing.append({"i": i, "s": round(t + d * acc / tot, 3), "e": round(t + d * (acc + wt) / tot, 3)}); acc += wt
        gap = .16 if kind == "s" else .07
        audio += [s, np.zeros(int(gap * sr), np.float32)]; t += d + gap
    return np.concatenate(audio), sr, timing


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("slug"); ap.add_argument("--voice", default=None)
    ap.add_argument("--wpm", type=float, default=265); ap.add_argument("--speed", type=float, default=1.15)
    a = ap.parse_args()
    cfgp = os.path.join(ROOT, "config.json"); cfg = json.load(open(cfgp)) if os.path.exists(cfgp) else {}
    voice = a.voice or cfg.get("tts_voice", "am_puck")
    words = script_words(a.slug); k = model(); speed = a.speed
    best = None
    for _ in range(4):
        x, sr, tm = build(k, words, voice, speed)
        dur = len(x) / sr; wpm = len(words) / dur * 60
        print(f"speed {speed:.2f}: {dur:.1f}s, {wpm:.0f} wpm")
        if best is None or abs(wpm - a.wpm) < abs(best[3] - a.wpm): best = (x, sr, tm, wpm, dur)
        if 252 <= wpm <= 280: break
        speed = float(np.clip(speed * (a.wpm / wpm) ** .8, .8, 1.7))
    x, sr, tm, wpm, dur = best
    vd = os.path.join(ROOT, "videos", a.slug, "audio"); os.makedirs(vd, exist_ok=True)
    peak = np.max(np.abs(x)) or 1; sf.write(os.path.join(vd, "raw.wav"), x / peak * .89, sr)
    out = [{"w": re.sub(r"^[\"'“‘(]+|[\"'”’),.;:]+$", "", words[t["i"]]) or words[t["i"]], "s": t["s"], "e": t["e"]} for t in tm]
    json.dump(out, open(os.path.join(vd, "words.json"), "w"), indent=0)
    early = sum(1 for w in out if w["s"] < 15); gaps = [b["s"] - a_["e"] for a_, b in zip(out, out[1:])]
    print(f"{len(out)} words, {dur:.1f}s, {wpm:.0f} wpm, {early} words before 15s, longest gap {max(gaps or [0]):.2f}s")


if __name__ == "__main__":
    main()
