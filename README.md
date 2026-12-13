# roblox-story-code

Original blocky (R6-style) 3D story shorts, 9:16, drawn entirely in code: three.js in headless
Chrome for the picture, Kokoro for the narrator, numpy-synthesized sound effects and music,
ffmpeg for the final mix. No Blender, no accounts.

```
./setup.sh                                   # once
python3 tools/tts.py sneeze                  # voice + word timings (example video)
node tools/render.mjs sneeze cues            # shot table + sfx cues
node tools/render.mjs sneeze sheet           # contact sheet, one frame per shot
node tools/render.mjs sneeze audit           # physical-sense check (also runs with cues)
node tools/render.mjs sneeze final           # 1080x1920, supersampled 1.5x
```

Landscape 16:9 and other frame rates: add `--landscape` (1920x1080) and `--fps 24` to every
render command.

**Audit** (`audit [ids]`, and automatically after `cues`) samples each shot at 5 moments and lists:
- two characters passing through each other (torso/head boxes overlap),
- a character inside a prop (any `S.box`, house body, chair part; oriented boxes, so diagonal
  beams are measured correctly; rugs and floors under 0.3 high are ignored),
- a character in a `sit*` pose whose hips are not on a seat top (sitting on air),
- a standing character whose feet are off the ground with nothing under them (floating).
Fix every line before the final render. Helpers that avoid these by construction:
`S.chair(x, z, ry)` (seat top at hip height) + `ch.sitOn(chair)` or `ch.sitOn(seatTopY)` (works
for any character scale), and `S.crowd` now keeps members at least 2.6 x scale apart.
Houses use a roof that stays square to the walls for any width/depth.

```
python3 tools/finish.py sneeze               # voice + sfx + music -> out/final.mp4
node tools/render.mjs sneeze cover 10.3 "SNEEZE|= TELEPORT"
```

Not affiliated with Roblox. Stories, characters and sets are original.
