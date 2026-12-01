"""Mix voice + SFX cues + ducked music under the rendered video.
python tools/finish.py <slug> [--music music/house.wav] [--no-music] [--music-db -20]
Needs videos/<slug>/out/video.mp4 (render final), audio/raw.wav, audio/cues.json.
Writes out/final.mp4 (1080x1920) and out/final_phone.mp4 (720p)."""
import json, os, subprocess, argparse
import numpy as np, soundfile as sf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 44100


def load(p):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", p, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("slug"); ap.add_argument("--music", default=None); ap.add_argument("--no-music", action="store_true")
    ap.add_argument("--music-db", type=float, default=-19); ap.add_argument("--sfx-db", type=float, default=-5); a = ap.parse_args()
    vd = os.path.join(ROOT, "videos", a.slug); video = os.path.join(vd, "out", "video.mp4")
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", video], capture_output=True, text=True).stdout)
    n = int(dur * SR); mixv = np.zeros(n, np.float32)
    voice = load(os.path.join(vd, "audio", "raw.wav"))[:n]; mixv[:len(voice)] += voice
    pack = json.load(open(os.path.join(ROOT, "sfx", "pack.json")))
    cp = os.path.join(vd, "audio", "cues.json"); cues = json.load(open(cp)) if os.path.exists(cp) else []
    fx = np.zeros(n, np.float32); cache = {}
    for c in cues:
        p = os.path.join(ROOT, "sfx", c["name"] + ".wav")
        if not os.path.exists(p): print("no sound for", c["name"], "- skipped"); continue
        if p not in cache: cache[p] = load(p)
        s = cache[p] * pack.get(c["name"], {}).get("gain", .8) * c.get("gain", 1)
        i = int((c["t"] - pack.get(c["name"], {}).get("lead", 0)) * SR)
        if i < 0: s = s[-i:]; i = 0
        m = min(len(s), n - i)
        if m > 0: fx[i:i + m] += s[:m]
    mixv += fx * 10 ** (a.sfx_db / 20)
    if not a.no_music:
        mp = a.music or os.path.join(ROOT, "music", "house.wav")
        if not os.path.exists(mp): subprocess.run(["python3", os.path.join(ROOT, "tools", "music.py")], check=True)
        mu = load(mp); mu = np.tile(mu, n // len(mu) + 1)[:n]
        # duck under the voice: -6 dB while it talks, smoothed
        e = np.abs(np.pad(voice, (0, n - len(voice)))); k = int(.15 * SR); e = np.convolve(e, np.ones(k) / k, "same")
        duck = np.where(e > .02, 10 ** (-6 / 20), 1.0); k2 = int(.25 * SR); duck = np.convolve(duck, np.ones(k2) / k2, "same")
        fade = np.minimum(1, np.minimum(np.arange(n) / (.3 * SR), (n - np.arange(n)) / (1.2 * SR)))
        mixv += mu * 10 ** (a.music_db / 20) * duck * fade
    mixv = mixv / max(1e-6, np.max(np.abs(mixv))) * .93
    wav = os.path.join(vd, "audio", "mix.wav"); sf.write(wav, mixv, SR)
    out = os.path.join(vd, "out", "final.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", video, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out], check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", out, "-vf", "scale=720:1280", "-c:v", "libx264", "-preset", "veryfast", "-crf", "24", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", os.path.join(vd, "out", "final_phone.mp4")], check=True)
    print(out, f"{dur:.1f}s, {len(cues)} sfx cues")


if __name__ == "__main__":
    main()
