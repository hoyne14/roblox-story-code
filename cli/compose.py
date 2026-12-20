#!/usr/bin/env python3
"""Turn the raw supersampled passes into the plate layers.
  compose.py <plate dir> [full|preview]
far.webp  : sky + distant things (opaque)               -> draw at parallax ~0.6
mid.webp  : the set itself with alpha (sky cut out)      -> parallax 1 (stage)
fg.webp   : foreground occluders with alpha (optional)   -> parallax ~1.15, drawn OVER the characters
full.jpg  : everything flattened (single-layer use, previews)
"""
import json, os, sys
from PIL import Image

d = sys.argv[1]; mode = sys.argv[2] if len(sys.argv) > 2 else "full"
raw = os.path.join(d, "raw"); meta = json.load(open(os.path.join(d, "meta.json")))
W, H = meta["W"], meta["H"]
load = lambda n: Image.open(os.path.join(raw, n + ".png")).convert("RGB")
fit = lambda im: im.resize((W, H), Image.LANCZOS)

full = fit(load("full"))
full.save(os.path.join(d, "full.jpg"), quality=92)
if mode != "preview":
    fit(load("far")).save(os.path.join(d, "far.webp"), quality=88, method=4)
    mid_rgb = fit(load("nofg" if meta["hasFg"] else "full"))
    mid_a = fit(Image.open(os.path.join(raw, "maskMid.png")).convert("L"))
    mid = mid_rgb.copy(); mid.putalpha(mid_a)
    mid.save(os.path.join(d, "mid.webp"), quality=90, method=4)
    if meta["hasFg"]:
        fg = full.copy(); fg.putalpha(fit(Image.open(os.path.join(raw, "maskFg.png")).convert("L")))
        fg.save(os.path.join(d, "fg.webp"), quality=90, method=4)
for f in os.listdir(raw):
    os.remove(os.path.join(raw, f))
os.rmdir(raw)
