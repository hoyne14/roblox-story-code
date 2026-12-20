# 2D vector sets (B2D)

Detailed US backgrounds drawn entirely with canvas paths in the Bridge look (plum ink, thick on the shadow side,
flat colours, violet shadows). Because everything is vector, zooms and close-ups stay sharp. Day, golden hour and
night come from one drawing: night darkens with a tint and then lights the windows, lamps, neon signs, headlights
and floodlights.

![day](../docs/2d-scenes-day.jpg)

| | |
|---|---|
| ![cars](../docs/2d-cars.jpg) | ![shops](../docs/2d-shops.jpg) |
| ![night](../docs/2d-shops-night.jpg) | ![zoom](../docs/2d-zoom-2x.jpg) |

## What's in the kit

- **Scenes** (`b2d-scenes.js`): `mainstreet` (11 shops, lamps, bus stop, benches, news boxes, meters, mailbox, bikes), `suburb` (houses across the road, parked cars, trees, mailboxes, hoop, fences), `court` (outdoor basketball court, 2 hoops, fence, bleachers with crowd, light towers, city), `field` (football field with yard lines, end zones, goalposts, packed bleachers, press box, scoreboard, light towers, track, team benches), `gasstation` (canopy, pumps, mini mart, price sign, cars, ice-cream truck).
- **Vehicles** (`b2d-cars.js`, 12): sedan, hatchback, suv, pickup, minivan, sports, taxi, police, ambulance, boxtruck, icecream, schoolbus. Real scale, any size (`s`), face either way (`flip`).
- **Shops** (`b2d-city.js`, 11): diner, coffee, pizza, grocery, pharmacy, laundry, barber, books, bakery, hardware, icecream. Each has its own facade, awning, sign, window display and sidewalk dressing; 2–3 storeys with apartments, optional fire escape and blade sign. Plus houses, gas station, trees, pines, palms, bushes, hedges, fences, lamps, traffic lights, signs, hydrant, mail box, bench, bus stop, bins, news boxes, parking meter, bike + rack, planter, ground (sidewalk, curb, road, crosswalk).
- **Sports** (`b2d-sports.js`): court, hoop, football field, goalpost, bleachers (with crowd), light tower, scoreboard, press box, track, team bench, balls.

## Use in a Bridge film (người-que-vip engine)

Copy `b2d-*.js` into `film/` and load them after `bridgestyle.js` in `index.html`:
```html
<script src=b2d-core.js></script><script src=b2d-cars.js></script><script src=b2d-city.js></script><script src=b2d-sports.js></script><script src=b2d-scenes.js></script>
```
In `film.js` (full example: `example-film.js`):
```js
enableBridgeStyle();
const SC = B2D.scenes.mainstreet;
FILM = { dur: 6, cuts: [0, 180],
  cam(s, u) { return { x: B2D.camX(SC, u), y: 540, z: 1 }; },
  draw(t, cam) {
    B2D.setLight('day');                    // 'day' | 'golden' | 'night'
    B2D.back(SC, cam);                      // sky, far, mid layers (parallax .25 / .6 / 1)
    const a = layer('people', cam);
    actor(a, 'hero', HOODIE_VANG, { x: 2000, y: standY(930, .66), s: .66, face: 1, breath: t * 2 }, cam);
    B2D.tintLayer(a);                       // matches the people to golden / night light
    B2D.front(SC, cam);                     // foreground layer, over the people
    comp([['b2d_sky'], ['b2d_far'], ['b2d_mid'], ['people'], ['b2d_fg']]);
  } };
```
- World: x from 0 to `SC.W` px, floor line y = 930, 1 m ≈ 270 px at the stage (an adult is `s 0.66`).
- Static layers are cached as bitmaps for speed. For close zooms pass `{live: true}` to `B2D.back` so the vectors are redrawn at the zoom (sharp at any scale). Measured in the demo: ~0.14 s per 1920×1080 frame including the live 2.2× zoom shots.
- To build your own scene or add an object where a character interacts (a door, a car to lean on, a bench to sit on), call the builders directly on any layer, e.g. `B2D.car(a, 'pickup', 1800, 930, {s: .9})`, `B2D.bench(a, 1500, 930)`, `B2D.shop(x, 'bakery', X, 905, {s: .6})`. Wrap your own drawing in `B2D.begin()` … `B2D.end(x)` so night tint and glows apply.
- Reverse angles / other views are new compositions from the same parts (nothing is a fixed picture).

## Back view and over-the-shoulder

`b2d-back.js` adds `drawPersonBridgeBack(x, ch, p)`: the Bridge stickman seen from behind (no face, spine and shoulder seams, folded hood on the back, nape shadow, optional hair). `B2D.scenes.acrossstreet` is the reverse angle of Main Street (shops opposite, two-lane road with `lanes.far` / `lanes.near` for live traffic). Example: `example-over-shoulder.js` (big back-view character in the foreground, soft background, passing cars).

![ots](../docs/2d-over-shoulder.jpg)

Detailed hoodie: `hoodieDetailFront(x, ch, p)` (call after drawing a front-facing hoodie character) and the back view both add raglan seams with stitching, fleece grain, folds, ribbed hem, kangaroo pocket stitching, eyelets + aglets, hood lining (`ch.lining`), centre hood seam and the shadow under the folded hood.

![hoodie](../docs/2d-hoodie-detail.jpg)

## Notes / limits

- Side-on views: the camera pans and zooms; it does not orbit.
- The shop row in `mainstreet` sits a few metres behind the stage (shops at `s 0.6`), so a character on the sidewalk is taller than a shop door, as in real perspective. For a character walking into a shop, draw that shop at `s 1` in its own shot.
- Night court/field use a floodlight wash; the engine's own finishing grade lifts the darks, so night looks soft.
