// "Why Can a Kettle Get Noisy Before It Boils?" - Short for 13 January 2027.
// The real kettle stays closed and intact on the counter; everything inside is shown only in labelled cutaway drawings.
import { initFilm, THREE, type Cam, type Shot, type Spot, type Vec3, type Pose, type Extra } from './film.js';
import { mat, mesh, box, rbox } from './world.js';
import { buildPerson, AMINA } from './people.js';
import { card, foot, txt, on } from './ill.js';
import { loadChunk, toned } from './glsl.js';

const F = await initFilm('kettle', {});
const { LS, LE, Wd, sm, clamp01, SHT, T, PI, fio } = F;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xe6e2d6);
const add3 = (a: Vec3, b: Vec3, k = 1): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const lerp3 = (a: Vec3, b: Vec3, u: number): Vec3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const ramp = (t: number, a: number, b: number) => sm(clamp01((t - a) / (b - a)));
const hash = (i: number, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 1.3) * 43758.5453; return x - Math.floor(x); };

// ---------- kitchen: cream counter, oak cupboards, teal mat, soft daylight
const FLOOR = -0.42, DY = 0.62, DC = 0.98, oakM = toned(new THREE.MeshStandardMaterial({ color: 0xa8773f, roughness: 0.5 }), await loadChunk('oak'), 'vOakP', 'oakTone()');
{ box(8, 0.04, 6, mat(0xb9ad98, { roughness: 0.95 }), [0, FLOOR - 0.02, 0], scene); box(8, 4, 0.1, mat(0xece7da, { roughness: 1 }), [0, FLOOR + 2, -1.45], scene);
  for (let i = 0; i < 4; i++) { rbox(0.92, 0.9, 0.36, 0.02, oakM, [-1.5 + i * 0.98, FLOOR + 2.1, -1.24], scene); mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 10), mat(0x2b2b30, { roughness: 0.4 }), [-1.16 + i * 0.98, FLOOR + 1.78, -1.04], scene); }
  box(5, 0.05, 0.5, mat(0xf1e9d6, { roughness: 0.5 }), [0, FLOOR + 1.0, -1.18], scene); box(5, 1.0, 0.46, oakM, [0, FLOOR + 0.5, -1.2], scene);
  scene.add(new THREE.HemisphereLight(0xfff6ea, 0xa89a80, 0.9)); const key = new THREE.DirectionalLight(0xfff1dc, 1.45); key.position.set(-3.2, 3.2, 2.8); key.target.position.set(0, 0.6, 0.7); key.castShadow = true; const c = key.shadow.camera; c.left = -3; c.right = 3; c.top = 3; c.bottom = -3; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.radius = 8; scene.add(key, key.target);
  const fill = new THREE.DirectionalLight(0xe2ecff, 0.5); fill.position.set(3.2, 2.2, 3.6); scene.add(fill); }
rbox(2.3, 0.06, 0.86, 0.02, mat(0xf1e9d6, { roughness: 0.5 }), [0, DY - 0.03, DC], scene); box(2.2, DY - FLOOR - 0.06, 0.78, oakM, [0, (DY + FLOOR) / 2 - 0.03, DC], scene);
const MATY = DY + 0.012; rbox(0.42, 0.012, 0.34, 0.005, toned(new THREE.MeshStandardMaterial({ color: 0x17605d, roughness: 1 }), await loadChunk('felt'), 'vFeltP', 'feltTone()'), [0.16, DY, 0.86], scene);

// ---------- the kettle: closed lid, black handle, marked water window, switch with a light
const KX = 0.16, KZ = 0.86, KR = 0.075, KH = 0.2, BASEH = 0.025, wU = { uTime: { value: 0 }, uHeat: { value: 0 } };
const kettle = new THREE.Group(); kettle.position.set(KX, MATY, KZ); kettle.rotation.y = -0.5; scene.add(kettle);
const blk = mat(0x1b1b1f, { roughness: 0.45 }), steel = mat(0xd9dbe0, { roughness: 0.28, metalness: 0.9 });
mesh(new THREE.CylinderGeometry(KR * 1.12, KR * 1.16, BASEH, 40), blk, [0, BASEH / 2, 0], kettle); mesh(new THREE.CylinderGeometry(KR * 0.9, KR * 1.05, KH, 40), steel, [0, BASEH + KH / 2, 0], kettle);
mesh(new THREE.CylinderGeometry(KR * 0.82, KR * 0.9, 0.014, 40), blk, [0, BASEH + KH + 0.007, 0], kettle); mesh(new THREE.SphereGeometry(0.014, 16, 10), blk, [0, BASEH + KH + 0.024, 0], kettle);
{ const sp = mesh(new THREE.CylinderGeometry(0.014, 0.03, 0.05, 16), steel, [-KR * 0.93, BASEH + KH - 0.03, 0], kettle); sp.rotation.z = 0.7;
  const h = mesh(new THREE.TorusGeometry(0.07, 0.013, 10, 24, PI), blk, [KR * 0.95, BASEH + KH * 0.55, 0], kettle); h.rotation.z = -PI / 2; }
const win = mesh(new THREE.PlaneGeometry(0.02, KH * 0.7), toned(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.1, emissive: 0x16344a, emissiveIntensity: 0.5 }), await loadChunk('kettlewindow'), 'vWinP', 'winTone()', wU), [0, BASEH + KH * 0.46, 0], kettle); win.position.set(Math.sin(0.5) * KR * 0.995, BASEH + KH * 0.46, Math.cos(0.5) * KR * 0.995); win.rotation.order = 'YXZ'; win.rotation.y = 0.5; win.rotation.x = -0.056;
for (let i = 0; i < 4; i++) { const m = box(0.008, 0.0015, 0.001, blk, [0, 0, 0], kettle, false); m.position.set(Math.sin(0.5 + 0.17) * KR * 0.985, BASEH + KH * (0.2 + i * 0.16), Math.cos(0.5 + 0.17) * KR * 0.985); m.rotation.y = 0.67; }
const sw = box(0.03, 0.012, 0.02, blk, [KR * 1.18, BASEH * 0.6, 0], kettle), lamp = mesh(new THREE.SphereGeometry(0.006, 12, 8), new THREE.MeshStandardMaterial({ color: 0x552018, emissive: 0xff5a2a, emissiveIntensity: 0 }), [KR * 1.1, BASEH + 0.012, 0.02], kettle, false);
const SWW: Vec3 = [KX + Math.cos(0.5) * KR * 1.18, MATY + BASEH * 0.6 + 0.02, KZ + Math.sin(0.5) * KR * 1.18];

// ---------- cast
const amina = buildPerson({ ...AMINA, headScale: 1.4 });
const S0: Spot = [-0.56, -0.3, -0.1, 0], AXP = 0.55;

// ---------- timing
const B = SHT['1B'].start, C = SHT['1C'].start, D = SHT['1D'].start, E = SHT['1E'].start;
T.re0 = 0.5; T.on = 1.5; T.wd = 2.4; T.tilt0 = 3.0; T.tilt1 = 4.0; T.off = Wd(3, 'The') + 1.4; T.up0 = E + 0.2; T.up1 = E + 1.1;
const IL: Record<string, [number, number, string, any]> = {}; IL.hot = [B, C - 0.05, 'hot', { t0: B }]; IL.col = [C, D - 0.05, 'col', { t0: C }]; IL.near = [D, Wd(3, 'The') - 0.3, 'near', { t0: D }];

function props(t: number, X: Extra) {
  const heat = t < T.on ? 0 : t < T.off ? clamp01((t - T.on) / (T.off - T.on)) : 1 - 0.5 * ramp(t, T.off, T.off + 6); wU.uTime.value = t; wU.uHeat.value = heat;
  const lit = t >= T.on && t < T.off; (lamp.material as any).emissiveIntensity = lit ? 2.2 : 0; sw.rotation.x = lit ? 0.25 : 0;
  const reach = fio(t, T.re0, T.wd + 0.5, 0.6); X.A = { h0: add3(SWW, [0.02, 0.03 - 0.022 * fio(t, T.on - 0.25, T.on + 0.3, 0.2), 0.02]), w0: reach, lean: 0.1 * reach, dx: -0.1 * reach };
}

// ---------- cameras and shots
const WIDE: Cam = [0.2, 1.42, 4.9, 0.03, 0.95, 0.4, 32], KET: Cam = [KX + 0.16, 0.86, 1.86, KX, MATY + 0.12, KZ, 20], FACE: Cam = [S0[0] + 0.12, 1.32, 3.4, S0[0], 1.1, 0.2, 24], TWO: Cam = [-0.08, 1.2, 3.1, -0.16, 0.98, 0.5, 26];
const stay = (): Record<string, Spot> => ({ S: S0, A: [AXP, FLOOR, 0.42, -0.2] });
const tilt = (t: number, p: Pose) => { const k = ramp(t, T.tilt0, T.tilt1) - ramp(t, T.up0, T.up1); p.head = [p.head[0] + 0.05 * k, p.head[1] - 0.16 * k, p.head[2] - 0.12 * k]; };
const SD: Record<string, Shot> = {
  '1A': { place: stay, focus: 'CAM', ins: [[0, T.wd + 0.3, WIDE], [T.wd + 0.3, Wd(0, 'Some') - 0.3, KET], [Wd(0, 'Some') - 0.3, 999, TWO]], ov: [['S', 0, 999, 'WIN'], ['A', 0, T.wd + 0.4, 'SW'], ['A', T.wd + 0.4, 999, 'WIN']],
    act(t: number, _p: Pose, X: Extra) { const o = fio(t, T.wd + 0.8, Wd(0, 'Some') - 0.5, 0.3); if (o > 0.01) X.pills = [['p1', 'lid shut, hands away<small>listening only</small>', 540, 230, o, '']]; } },
  '1B': { place: stay, focus: 'CAM', ins: [[B, 999, TWO]], ov: [['S', B, 999, 'WIN'], ['A', B, 999, 'WIN']] },
  '1C': { place: stay, focus: 'CAM', ins: [[C, 999, TWO]], ov: [['S', C, 999, 'WIN'], ['A', C, 999, 'WIN']] },
  '1D': { place: stay, focus: 'CAM', ins: [[D, Wd(3, 'The') - 0.3, TWO], [Wd(3, 'The') - 0.3, 999, KET]], ov: [['S', D, 999, 'WIN'], ['A', D, 999, 'WIN']],
    act(t: number, _p: Pose, X: Extra) { const o = fio(t, T.off + 0.1, E - 0.2, 0.3); if (o > 0.01) X.pills = [['p2', 'switched itself off<small>as designed; still closed</small>', 540, 230, o, '']]; } },
  '1E': { place: stay, focus: 'CAM', ins: [[E, Wd(4, 'But') - 0.3, WIDE], [Wd(4, 'But') - 0.3, 999, FACE]], ov: [['S', E, E + 0.8, 'WIN'], ['A', E, 999, 'CAMISH']],
    act(t: number, p: Pose) { p.smile += 0.3 * ramp(t, LE(5) - 0.2, LE(5) + 0.8); } },
};
for (const k in SD) { const a = SD[k].act; SD[k].act = (t, p, X, sh) => { a?.(t, p, X, sh); tilt(t, p); }; }

// ---------- the cutaway drawings (SVG, styled and animated from kettle.css)
const go = (name: string, t: number, t0: number, dur: number, extra = '') => `style="animation-name:${name};animation-duration:${dur.toFixed(3)}s;animation-delay:${(-(t - t0)).toFixed(3)}s;${extra}"`;
const vessel = (level: number, hotH: number, ripple = '') => `<rect class="cool" x="250" y="${level}" width="580" height="${1150 - level}"/><rect class="hot" x="250" y="${1150 - hotH}" width="580" height="${hotH}"/><rect class="plate" x="262" y="1150" width="556" height="20" rx="6"/><g ${ripple}><path class="surface" d="M250 ${level} q72 -10 145 0 t145 0 t145 0 t145 0"/></g><path class="wall" d="M250 560 V1176 H830 V560"/>`;
function illustration(name: string, t: number, c: any): string {
  const a = t - c.t0;
  if (name === 'hot') { const o1 = on(t, c.t0 + 0.6, 0.4), o2 = on(t, c.t0 + 3.0, 0.5); let b = vessel(640, 130);
    for (let i = 0; i < 9; i++) b += `<g class="go" ${go('seed', t, c.t0 + 1.2 + (i * 0.37) % 2.1, 1.5 + 0.5 * hash(i), 'animation-iteration-count:infinite;')}><circle class="vap" cx="${300 + i * 58 + 20 * hash(i, 2)}" cy="${1128 - 14 * hash(i, 3)}" r="${9 + 6 * hash(i, 4)}"/></g>`;
    b += txt(540, 820, 'cooler water', 34, o1, 'middle', '#bfe6ff') + txt(540, 1085, 'hotter water near the heated surface', 28, o1, 'middle', '#ffd2bd') + txt(540, 1222, 'heating surface (sealed, under the water)', 26, 0.9, 'middle', '#ffb08f') + txt(540, 500, 'tiny vapour bubbles form here first', 32, o2, 'middle', '#ffd84a');
    return card('Early in heating', b + txt(540, 420, 'cutaway drawing, simplified', 30, 0.85, 'middle', '#b9c6ff'), foot('Hot at the bottom, cooler above', o2)); }
  if (name === 'col') { const o1 = on(t, c.t0 + 0.5, 0.4), o2 = on(t, c.t0 + 4.2, 0.5), cyc = 4.6; let b = vessel(640, 130);
    for (let i = 0; i < 2; i++) { const x = 440 + i * 200, t0 = c.t0 + 0.8 + i * 2.3; b += `<g class="go" ${go('rise-collapse', t, t0, cyc, 'animation-iteration-count:infinite;animation-timing-function:linear;')}><circle class="vap" cx="${x}" cy="1110" r="50"/></g>`;
      const ph = ((t - t0) % cyc + cyc) % cyc; if (t > t0 && ph > cyc * 0.86) b += `<g class="go" ${go('inward', t, t0 + Math.floor((t - t0) / cyc) * cyc + cyc * 0.86, cyc * 0.14)}><circle class="gone" cx="${x}" cy="778" r="40"/></g>`; }
    b += txt(800, 800, 'vapour', 26, o1, 'end', '#fff') + txt(800, 832, 'condenses', 26, o1, 'end', '#fff') + txt(540, 940, 'cooler water', 32, 0.8, 'middle', '#bfe6ff') + txt(540, 500, 'the bubble shrinks and collapses', 32, o2, 'middle', '#ffd84a') + txt(540, 1222, 'slowed down and magnified', 28, 0.9, 'middle', '#b9c6ff'); void a;
    return card('A bubble collapses', b + txt(540, 420, 'cutaway drawing, simplified', 30, 0.85, 'middle', '#b9c6ff'), foot('Many small collapses add up to sound', o2)); }
  const o1 = on(t, c.t0 + 0.5, 0.4), o2 = on(t, c.t0 + 3.4, 0.5); let b = vessel(640, 430, `class="go" ${go('ripple', t, c.t0 + 2.6, 0.5, 'animation-iteration-count:infinite;')}`);
  for (let i = 0; i < 8; i++) b += `<g class="go" ${go('rise-through', t, c.t0 + 1.4 + (i * 0.53) % 2.6, 2.4 + 0.6 * hash(i), 'animation-iteration-count:infinite;animation-timing-function:linear;--h:-480px;')}><circle class="vap" cx="${300 + i * 66 + 20 * hash(i, 2)}" cy="1120" r="${20 + 12 * hash(i, 4)}"/></g>`;
  b += `<rect x="330" y="478" width="420" height="16" rx="8" fill="#ffffff" fill-opacity="0.18"/><g class="go" ${go('clock-fill', t, c.t0 + 0.4, 5.0, 'transform-origin:left center;')}><rect x="330" y="478" width="420" height="16" rx="8" fill="#ffd84a"/></g>` + txt(540, 455, 'later in the same heating', 28, o1, 'middle', '#ffd84a') + txt(540, 1222, 'more bubbles survive to the surface', 30, o2);
  return card('Closer to boiling', b + txt(540, 410, 'cutaway drawing, simplified', 28, 0.85, 'middle', '#b9c6ff'), foot('Most of the water is hot now', o2));
}
await F.run({ scene, cast: { A: { p: amina, hh: 1.62 } }, hhS: 1.5, SD, IL, illustration, props,
  camFor: (): Cam => WIDE, focus: 'CAM', targets: { WIN: (): Vec3 => [KX + 0.03, MATY + 0.13, KZ + 0.07], SW: (): Vec3 => SWW, CAMISH: (): Vec3 => [0.2, 1.3, 4.5] }, GT: { 0: -1, 1: -1, 2: -1, 3: -1, 4: -1, 5: -1 }, seed: 113, bloom: 0.06, envI: 0.5,
  KEYW: /^(kettle|noisy|boil|sound|bubbles|vapour|cooler|collapse|condenses|boiling|surface|conditions|diagnosis|physics)$/i, cues: {} });
void LS; void lerp3;
