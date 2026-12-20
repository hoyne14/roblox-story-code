// Render core: one set + one light preset -> layered background plates for the Bridge (người-que-vip) 2D engine.
// Units are metres. Characters stand on the "stage": the plane z = 0, floor y = 0, walking along x.
// The camera looks straight down -z (no tilt, so verticals stay vertical) from distance d. At z = 0 the plate has
// exactly S pixels per metre, and the floor meets the stage at pixel row floorY, so a 2D stickman can be placed by
// numbers: x_px = (x_m - x0) * S, height_px = height_m * S.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { skyTex } from './tex.js';
import { rng } from './util.js';

// Light presets follow the Bridge palettes (bridgestyle.js BR.light): day, golden (backlit, violet shadows), night.
export const LIGHTS = {
  day:    { sky: ['#3e7fd2', '#b8d0ec'], clouds: true, sun: '#fff1dc', sunI: 3.1, sunDir: [-0.55, 1.0, 0.75], hemiSky: '#d3e3ff', hemiGround: '#8a7a66', hemiI: 1.05, envI: 0.35, exposure: 0.82, fog: '#b8d0ec' },
  golden: { sky: ['#6f6aa8', '#ffc47c'], skyLow: '#ffd9a6', clouds: true, cloudCol: 'rgba(255,200,170,0.7)', sun: '#ffb36b', sunI: 3.0, sunDir: [-1.0, 0.38, 0.55], hemiSky: '#9a8cc0', hemiGround: '#6a4a52', hemiI: 0.95, envI: 0.3, exposure: 1.0, fog: '#e8b08c' },
  night:  { sky: ['#0b1436', '#3c4a86'], stars: true, sun: '#9fb4ff', sunI: 0.75, sunDir: [0.6, 1.0, 0.35], hemiSky: '#34448c', hemiGround: '#14122a', hemiI: 0.42, envI: 0.05, exposure: 1.05, fog: '#2c3a70', night: true },
};
// Interiors read the same presets: 'day' = daylight through the windows, 'golden' = late sun, 'night' = lamps on.

export async function makeRenderer(W, H) {
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, alpha: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
  document.body.appendChild(renderer.domElement);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  return { renderer, env };
}

/** build a set into a fresh scene. Returns K, the kit the set used (groups, lights, metadata). */
export function buildSet(SET, lightName, env, opt = {}) {
  const P = LIGHTS[lightName] || LIGHTS.day;
  const scene = new THREE.Scene(); scene.environment = env; scene.environmentIntensity = P.envI;
  const far = new THREE.Group(), mid = new THREE.Group(), fg = new THREE.Group();
  far.name = 'far'; mid.name = 'mid'; fg.name = 'fg'; scene.add(far, mid, fg);
  const hemi = new THREE.HemisphereLight(P.hemiSky, P.hemiGround, P.hemiI * (SET.interior ? (P.night ? 0.55 : 1.25) : 1)); scene.add(hemi);
  const sun = new THREE.DirectionalLight(P.sun, P.sunI); sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096); sun.shadow.radius = 4; sun.shadow.blurSamples = 16; sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.03;
  const sb = SET.shadowBox || 26; Object.assign(sun.shadow.camera, { left: -sb, right: sb, top: sb, bottom: -sb, near: 1, far: 160 });
  const sd = new THREE.Vector3(...(SET.sunDir?.[lightName] ?? (SET.interior && !P.night ? [-0.55, 0.75, -0.75] : P.sunDir))).normalize().multiplyScalar(60), cx = SET.center ?? 0;
  sun.position.set(cx + sd.x, sd.y, -4 + sd.z); sun.target.position.set(cx, 0, -4); scene.add(sun, sun.target);
  scene.background = skyTex(P.sky[0], P.sky[1], { stars: P.stars, clouds: P.clouds && !SET.interior, cloudCol: P.cloudCol, low: P.skyLow });
  if (!SET.interior && SET.fog !== false) scene.fog = new THREE.Fog(P.fog, SET.fogNear ?? 45, SET.fogFar ?? 140);
  const K = { THREE, scene, far, mid, fg, P, light: lightName, night: !!P.night, golden: lightName === 'golden', sun, hemi, rng: rng(opt.seed ?? 7), lamps: [],
    /** always-on soft fill (no shadow): ceiling bounce in rooms */
    fill(x, y, z, intensity = 6, color = '#fff2e0', dist = 12) { const l = new THREE.PointLight(color, intensity, dist, 1.5); l.position.set(x, y, z); scene.add(l); return l; },
    /** a practical light (lamp bulb, street light). Only switched on at night unless always. */
    lamp(parent, x, y, z, color = '#ffcf8a', intensity = 12, dist = 14, o = {}) {
      if (!(this.night || o.always)) return null;
      const l = o.spot ? new THREE.SpotLight(color, intensity, dist, o.angle ?? 0.9, 0.6, 1.6) : new THREE.PointLight(color, intensity, dist, 1.6);
      l.position.set(x, y, z); if (o.spot) { l.target.position.set(x, 0, z + (o.tz ?? 0)); parent.add(l.target); }
      if (o.shadow) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.002; l.shadow.radius = 3; }
      parent.add(l); this.lamps.push(l); return l;
    },
  };
  SET.build(K);
  return K;
}

const GradeShader = {
  uniforms: { tDiffuse: { value: null }, sat: { value: 1.06 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: 'uniform sampler2D tDiffuse; uniform float sat; varying vec2 vUv; void main(){ vec4 c=texture2D(tDiffuse,vUv); float l=dot(c.rgb,vec3(0.2126,0.7152,0.0722)); c.rgb=mix(vec3(l),c.rgb,sat); gl_FragColor=c; }',
};

/** camera for the plate geometry. o: {W,H,S,floorY,d,x0} -> stage x0 (metres) sits at the plate's left edge. */
export function plateCamera(o) {
  const visH = o.H / o.S, fov = 2 * Math.atan(visH / 2 / o.d) * 180 / Math.PI;
  const cam = new THREE.PerspectiveCamera(fov, o.W / o.H, 0.1, 400);
  const camY = (o.floorY - o.H / 2) / o.S, cx = o.x0 + o.W / o.S / 2;
  cam.position.set(cx, camY, o.d); cam.lookAt(cx, camY, 0); cam.updateProjectionMatrix();
  return cam;
}

/** colour render with AO + bloom */
export function renderColor(renderer, scene, cam, W, H, P, SET) {
  renderer.setSize(W, H); renderer.toneMappingExposure = (P.exposure) * (SET.exposure?.[P.night ? 'night' : 'day'] ?? 1);
  const comp = new EffectComposer(renderer); comp.setSize(W, H);
  comp.addPass(new RenderPass(scene, cam));
  if (window.DBG?.ao) { const ao = new GTAOPass(scene, cam, W, H); ao.blendIntensity = 0.75; ao.updateGtaoMaterial({ radius: 0.6, distanceExponent: 1.5, thickness: 1.2, scale: 1 }); comp.addPass(ao); }
  comp.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), P.night ? 0.55 : 0.28, 0.5, P.night ? 0.7 : 0.88));
  comp.addPass(new OutputPass());
  const g = new ShaderPass(GradeShader); comp.addPass(g);
  comp.render(); comp.dispose();
}

/** white-on-black coverage mask of the meshes under `groups` (everything else black). Sky black. No post. */
const WHITE = new THREE.MeshBasicMaterial({ color: '#ffffff' }), BLACK = new THREE.MeshBasicMaterial({ color: '#000000' });
export function renderMask(renderer, scene, cam, W, H, groups) {
  const saved = [], bg = scene.background, fog = scene.fog, tm = renderer.toneMapping;
  const inTarget = new Set(); groups.forEach((g) => g.traverse((o) => inTarget.add(o)));
  scene.traverse((o) => { if (o.isMesh || o.isSprite || o.isPoints || o.isLine) { saved.push([o, o.material]); o.material = inTarget.has(o) ? WHITE : BLACK; } });
  scene.background = new THREE.Color('#000'); scene.fog = null; renderer.toneMapping = THREE.NoToneMapping;
  renderer.setSize(W, H); renderer.render(scene, cam);
  saved.forEach(([o, m]) => (o.material = m)); scene.background = bg; scene.fog = fog; renderer.toneMapping = tm;
}
