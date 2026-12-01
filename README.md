# roblox-story-code

Original blocky (R6-style) 3D story shorts, 9:16, drawn entirely in code: three.js in headless
Chrome for the picture, Kokoro for the narrator, numpy-synthesized sound effects and music,
ffmpeg for the final mix. No Blender, no accounts.

```
./setup.sh                                   # once
python3 tools/tts.py sneeze                  # voice + word timings (example video)
node tools/render.mjs sneeze cues            # shot table + sfx cues
node tools/render.mjs sneeze sheet           # contact sheet, one frame per shot
node tools/render.mjs sneeze final           # 1080x1920, supersampled 1.5x
python3 tools/finish.py sneeze               # voice + sfx + music -> out/final.mp4
node tools/render.mjs sneeze cover 10.3 "SNEEZE|= TELEPORT"
```

Not affiliated with Roblox. Stories, characters and sets are original.
