#!/usr/bin/env python3
"""Pack rendered plates into self-contained JS files for the Bridge engine (data URLs, safe on file:// pages).

  python3 cli/embed.py plates/street/day [more plate dirs...] --out film/
  -> film/s3d-street-day.js   (call it with <script src=s3d-street-day.js></script> after set3d.js)
"""
import base64, json, os, sys

args = sys.argv[1:]
out = "."
if "--out" in args:
    i = args.index("--out"); out = args[i + 1]; del args[i:i + 2]
os.makedirs(out, exist_ok=True)
for d in args:
    d = d.rstrip("/")
    meta = json.load(open(os.path.join(d, "meta.json")))
    name = f"{os.path.basename(os.path.dirname(d))}-{os.path.basename(d)}"
    url = lambda f, mime: ("data:%s;base64," % mime + base64.b64encode(open(os.path.join(d, f), "rb").read()).decode()) if os.path.exists(os.path.join(d, f)) else None
    data = {"meta": meta, "far": url("far.webp", "image/webp"), "mid": url("mid.webp", "image/webp"), "fg": url("fg.webp", "image/webp")}
    if not data["mid"]:
        data["mid"] = url("full.jpg", "image/jpeg")
    p = os.path.join(out, f"s3d-{name}.js")
    open(p, "w").write(f"S3D.add({json.dumps(name)},{json.dumps(data)});\n")
    print(p, f"{os.path.getsize(p) / 1e6:.1f} MB")
