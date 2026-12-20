// US suburban street. Stage = the near sidewalk (z = 0). Behind it: grass strip with street trees and lights, the road
// with parked cars, then the far sidewalk, lawns, mailboxes and a row of houses across the street (far layer).
import { G, put, tree, bush, hedge, picketFence } from '../props/common.js';
import { house, car, mailbox, hydrant, streetLight, stopSign, streetSign, powerPole, wires, trashBin, hoop, road, crosswalk, sidewalk, lawn } from '../props/urban.js';

export default {
  title: 'Suburban street (US): houses across the road, parked cars, street lights',
  lights: ['day', 'golden', 'night'],
  plate: { w: 3840, cx: 0 },
  center: 0, shadowBox: 30,
  build(K) {
    const { far, mid, fg, night } = K, X0 = -26, X1 = 26;
    const m = put(mid, G(), 0, -0.15, 0), f = put(far, G(), 0, -0.15, 0), n = put(fg, G(), 0, -0.15, 0);
    // near side: lawn in front of the stage, sidewalk (stage), grass strip with trees + lights
    lawn(m, X0, X1, 3.4, 1.0, 0.13, { seed: 61 });
    sidewalk(m, X0, X1, 1.0, -1.0);
    lawn(m, X0, X1, -1.0, -2.6, 0.13);
    road(m, X0 - 20, X1 + 20, -2.6, -11.0);
    crosswalk(m, 9.5, -2.6, -11.0);
    // far side
    sidewalk(f, X0 - 20, X1 + 20, -11.0, -12.6);
    lawn(f, X0 - 20, X1 + 20, -12.6, -40, 0.13, { seed: 62 });
    // street furniture on the near strip
    for (const x of [-12, 0, 12]) streetLight(m, x + 4.5, -1.7, {}, K);
    tree(m, -6.5, -1.9, { h: 7.2, seed: 11 }); tree(m, 7.0, -1.9, { h: 6.6, seed: 12 }); tree(m, -17, -1.9, { h: 7.5, seed: 13 }); tree(m, 17.5, -1.9, { h: 7, seed: 14 });
    hydrant(m, 2.6, -1.4); stopSign(m, 11.8, -1.5); streetSign(m, 12.5, -1.6, 'MAPLE ST', 'ELM AVE');
    trashBin(m, -2.8, -1.45, '#2f5f3a'); trashBin(m, -2.05, -1.45, '#2a4f8f');
    // parked cars along the far curb + one on the near side of the road
    car(m, -9.5, -9.6, { color: '#b8322a', type: 'sedan', night, ry: Math.PI });
    car(m, -3.2, -9.6, { color: '#e8e6df', type: 'suv', night, ry: Math.PI });
    car(m, 4.2, -9.6, { color: '#2f5f9e', type: 'pickup', night });
    car(m, 3.0, -3.8, { color: '#3f7f6a', type: 'sedan', night });
    car(m, 16.0, -3.8, { color: '#d9a33a', type: 'suv', night });
    // houses across the street
    const H = [
      { x: -21, siding: '#d8e3ea', roof: '#4d4a55', door: '#2f4f7a', stories: 2, porch: true, shutters: '#2f4f6a' },
      { x: -10.5, siding: '#f2e3c6', roof: '#6a4a3a', door: '#8a2f2a', stories: 2, garage: true, w: 10, shutters: '#5a3a2a' },
      { x: 0.5, siding: '#c9d9c2', roof: '#4b4b52', door: '#7a2e2a', stories: 2, porch: true, shutters: '#2f5a3a', flowerBox: true },
      { x: 11, siding: '#e8d4d0', roof: '#56505a', door: '#355a8a', stories: 1, w: 10, garage: true, roofH: 2.2 },
      { x: 22, siding: '#e6e0d2', roof: '#5a4a44', door: '#2f2f35', stories: 2, porch: true, shutters: '#1f2f3f' },
    ];
    H.forEach((h, i) => {
      house(f, h.x, -17.5, { ...h, night, K, seed: 30 + i });
      mailbox(f, h.x + 3.6, -12.9, { color: ['#1f3f6f', '#2b2b30', '#7a2e2a', '#2f5a3a', '#1f3f6f'][i] });
      if (!h.garage) picketFence(f, h.x - 4.8, h.x - 1.4, -13.4); else { picketFence(f, h.x - 4.8, h.x - 3.2, -13.4); }
      if (h.garage) { const dw = put(f, G(), h.x + (h.w ?? 9) / 2 - 2.3, 0.135, -15); dw.add(new K.THREE.Mesh(new K.THREE.PlaneGeometry(3.6, 5.2), new K.THREE.MeshStandardMaterial({ color: '#b5b0a6', roughness: 0.85 }))); dw.children[0].rotation.x = -Math.PI / 2; dw.children[0].receiveShadow = true; }
      tree(f, h.x - 5.5, -22, { h: 9, seed: 40 + i });
    });
    hoop(f, 13.4, -14.2, 0);
    hedge(f, -15.6, -14.2, -13.8, { h: 0.9 });
    // power poles + wires on the far side
    const px = [-26, -13, 0, 13, 26]; px.forEach((x) => powerPole(f, x, -12.2)); wires(f, px, -12.2, 9.0);
    // trees far behind the houses
    for (let x = -34; x < 34; x += 5.5) tree(f, x + (x % 3), -29 - (Math.abs(x) % 4), { h: 10 + (Math.abs(x) % 3), seed: 90 + x });
    // foreground occluders (fg layer, drawn over the characters): bush + hydrant-height things at the frame edges
    bush(n, -5.6, 1.45, { s: 0.55, n: 5 }); bush(n, 5.7, 1.5, { s: 0.5, flowers: ['#f2c84b', '#e05a6a'] });
  },
};
