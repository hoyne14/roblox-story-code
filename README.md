# bridge-3d-sets

Detailed 3D background sets in a US setting, rendered with three.js, for stickman films that use the **Bridge** style
(`nguoi-que-bridge-style`, `/nguoi-que-toonflow`, `người-que-vip`). The sets have no characters: the Bridge stickmen
are drawn on top of them by the 2D engine.

*Bộ bối cảnh 3D chi tiết kiểu Mỹ (đường phố, trường học, công viên, hành lang, lớp học, phòng ngủ, phòng khách + bếp) để ghép người que Bridge lên. Không có nhân vật.*

![all sets](docs/all-sets.jpg)

Test in the người-que-vip engine (Bridge stickmen walking on the street plate, standing in the bedroom at night):

![bridge test](docs/bridge-test.jpg)

## Also: 2D vector sets

The [`2d/`](2d/README.md) folder has the same kind of detailed US backgrounds drawn as vectors in the Bridge ink look (Main Street with 11 shops, suburb, basketball court, football field, gas station, 12 vehicles), sharp at any zoom, with day / golden / night. See [2d/README.md](2d/README.md).

![2d](docs/2d-scenes-day.jpg)

## Sets (3D)

| set | type | lights | what's in it |
|---|---|---|---|
| `street` | exterior | day, golden, night | 5 houses across the road (siding, shingles, porches, shutters, garages), parked cars, street lights, hydrant, bins, mailboxes, stop sign, street sign, power poles + wires, crosswalk |
| `school` | exterior | day, golden, night | brick elementary school, entrance canopy, US flag on a pole, yellow school bus, bike rack + bikes, bench, school sign, school-zone sign |
| `park` | exterior | day, golden, night | path, benches, park lamps, flower bed, playground (slide, swings, climber), picnic tables, pond, chain-link fence, trees + pines |
| `hallway` | interior | day, night | lockers (blue/red), classroom doors, trophy case, GO TIGERS! banner, bulletin boards, water fountain, exit sign, fluorescent panels, checker floor |
| `classroom` | interior | day, night | whiteboard with writing, alphabet strip, US flag, clock, 18 student desks, teacher desk, bookshelves + globe, bulletin board, windows with blinds |
| `bedroom` | interior | day, night | bed with quilt, nightstand + lamp, gaming desk + PC + chair, dresser, bookshelf, posters, window with curtains, rug, ceiling fan |
| `living` | interior | day, night | sofa, coffee table, TV, floor lamp, rug, dining set, glass back door, kitchen (cabinets, sink, stove, hood, fridge), island + stools, pendants |

Lights follow the Bridge palette: `day` (blue sky, warm sun), `golden` (late sun, violet shadows), `night` (moon, lit windows, street/porch lamps; lamps on indoors).

## Plates

Every set + light is rendered into `plates/<set>/<light>/`:

| file | what | draw it |
|---|---|---|
| `far.webp` | sky and distant things, opaque | parallax ≈ 0.6 |
| `mid.webp` | the set itself, with alpha | parallax 1 (the stage) |
| `fg.webp` | foreground occluders (bushes, hydrant), with alpha; outdoor sets only | parallax ≈ 1.12, **over** the characters |
| `full.jpg` | everything flattened | single-layer use / preview |
| `meta.json` | `W, H, S, floorY, x0, x1, d, light` | |

Geometry, so the stickmen fit by numbers:
- 16:9 plates are 1080 px tall (width 2400–3840 px, so the camera can pan).
- The floor meets the stage at **y = 930** (`floorY`), the same as the engine's `GY`.
- On the stage, **1 m = 270 px** (`S`). The camera looks straight ahead (no tilt), so verticals stay vertical.
- A Bridge adult 1.7 m tall is `s ≈ 0.66` (`S3D.s(1.7)`). A child of 1.2 m is `S3D.s(1.2)`.

## Using a plate in a Bridge film

```bash
cp bridge/set3d.js film/
python3 cli/embed.py plates/street/day plates/bedroom/night --out film/   # -> film/s3d-street-day.js, film/s3d-bedroom-night.js
```

`film/index.html`: add the scripts after `core.js` (before `film.js`), and boot once the images have loaded:
```html
<script src=set3d.js></script><script src=s3d-street-day.js></script><script src=s3d-bedroom-night.js></script>
<script src=film.js></script>
<script>S3D.ready.then(()=>{renderAt(0);renderAt(1);bootFilm()})</script>
```
(With `fonts.js` from nguoi-que-toonflow: `Promise.all([fontsReady,S3D.ready]).then(...)`.)

`film.js`:
```js
enableBridgeStyle();
const P = () => S3D.use('street-day'), s66 = S3D.s(1.7);
FILM = { dur: 6, cuts: [0, 180],
  cam(s, u) { return { x: P().camX(lerp(0.3, 0.5, ease(u))), y: 540, z: 1 }; },   // camX(0..1) pans across the plate
  draw(t, cam) {
    S3D.back(P(), cam);                                                         // far + mid layers
    const a = layer('people', cam);
    actor(a, 'hero', HOODIE_VANG, { x: 1800, y: standY(P().GY, s66), s: s66, face: 1, breath: t * 2 }, cam);
    S3D.front(P(), cam);                                                        // foreground layer
    comp([['s3d_far'], ['s3d_mid'], ['people'], ['s3d_fg']]);
  } };
```
World x is plate pixels (0 … `P.W`); `P.x(metres)` converts stage metres. Zooming (`cam.z` up to ~1.15) is fine; much more shows pixels, so render a bigger plate instead (below).

Plates are images, so the camera can pan and zoom but not orbit. Characters always stand on the stage line (z = 0), not deeper in the set.

## Rendering plates yourself

Needs Node ≥ 20, Python 3 + Pillow, and Chrome/Chromium (set `CHROME=/path` if it is not found).
```bash
npm install
node cli/render.mjs list
node cli/render.mjs street day --preview        # quick half-size full.jpg
node cli/render.mjs all all                     # every set and light (~30 s each on CPU)
node cli/render.mjs park night --w 5760         # wider plate (longer pan)
node cli/render.mjs street day --aspect 9:16    # tall plate 2160×1920, floor at y 1560 (for a 1080×1920 canvas)
```
Options: `--w --h` plate size, `--S` px per metre, `--floorY`, `--d` camera distance (m), `--x0` left edge (m), `--ss` supersampling (2), `--ao` ambient occlusion (off by default: it made rectangular artefacts on CPU rendering).

## Adding a set

Write `web/sets/<name>.js` exporting `{ title, lights, plate: { w, cx }, interior?, build(K) }` and add it to `web/sets/index.js`.
In `build(K)` put things in `K.far` (backdrop), `K.mid` (the set) or `K.fg` (occluders in front of the stage, z ≈ 1–1.6).
Prop libraries: `web/props/common.js` (windows, doors, roofs, fences, trees, bushes), `urban.js`, `school.js`, `park.js`, `home.js`.
`K.lamp(...)` adds a light that turns on at night, `K.fill(...)` a soft always-on fill. Keep the stage (z = 0, x within the plate) clear.

## Layout

```
web/      three.js page: core.js (lights, camera, passes), tex.js (procedural textures), props/, sets/
cli/      render.mjs (headless Chrome), compose.py (layers), embed.py (plates -> JS)
bridge/   set3d.js (loader + drawing helpers for the 2D engine)
plates/   rendered plates (7 sets, 17 set/light pairs)
docs/     previews
```

## License

MIT. `web/util.js` is adapted from the `roblox-3d-shorts` engine (MIT, © 2026 Muti Ur Rehman). All sets, props, textures and plates are original; no logos, brands or third-party art.
