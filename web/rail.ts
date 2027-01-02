// "Why Does the Escalator Handrail Move Too?" - Short for 12 January 2027.
// One long atrium escalator. Steps and handrail share the same horizontal speed; riders stand on a step and are carried by it.
import { initFilm, THREE, type Cam, type Shot, type Spot, type Vec3, type Pose, type Extra, type Hand } from './film.js';
import { mat, mesh, box, rbox } from './world.js';
import { buildPerson, NOOR, AMINA, MILO } from './people.js';
import { card, foot, txt, on } from './ill.js';
import { loadChunk, toned } from './glsl.js';

const F = await initFilm('rail', {});
const { LS, LE, Wd, sm, clamp01, SHT, T, PI, nrm, fio } = F;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xe9e4d8);
const ramp = (t: number, a: number, b: number) => sm(clamp01((t - a) / (b - a)));
const hash = (i: number, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 1.3) * 43758.5453; return x - Math.floor(x); };

// ---------- timing and the escalator's profile (u = horizontal distance from the lower comb plate)
const B = SHT['1B'].start, C = SHT['1C'].start, D = SHT['1D'].start, E = SHT['1E'].start;
T.w0 = 1.4; T.board = 4.6; T.exit = D + 3.0; T.clear = T.exit + 3.8; T.turn0 = E + 0.2; T.turn1 = E + 1.6;
const FLOOR = -0.42, VH = 0.36, S0U = 0.3, U = S0U + VH * (T.exit - T.board), X0 = -U / 2, TAN = Math.tan(PI / 6), FL = 0.9, BL = 0.5, PITCH = 0.4, RAILH = 0.95, ZR = 0.5;
const base = (v: number) => v < FL - BL ? 0 : v < FL + BL ? TAN * (v - FL + BL) ** 2 / (4 * BL) : TAN * (v - FL), RISE = 2 * base(U / 2);
const h = (u: number) => u <= 0 ? 0 : u >= U ? RISE : u < U / 2 ? base(u) : RISE - base(U - u), YT = FLOOR + RISE, XT = X0 + U;

// ---------- atrium: cream floors, an upper level, shop fronts, benches, planters, entrance mat
{ const cream = mat(0xf0e8d6, { roughness: 0.6 }); box(40, 0.1, 16, cream, [0, FLOOR - 0.05, -2], scene); box(14, 0.3, 12, cream, [XT + 7 + 0.6, YT - 0.15, -2], scene); box(40, 14, 0.2, mat(0xe9e4d8, { roughness: 1 }), [0, FLOOR + 7, -6], scene);
  for (let lv = 0; lv < 2; lv++) for (let i = 0; i < 8; i++) { const x = -14 + i * 4, y = (lv ? YT : FLOOR); rbox(3.2, 2.5, 0.12, 0.04, mat([0x2f6f74, 0xb5533c, 0x33487a, 0xc9a24a][(i + lv) % 4], { roughness: 0.7 }), [x, y + 1.45, -5.85], scene); rbox(2.6, 1.7, 0.06, 0.03, new THREE.MeshStandardMaterial({ color: 0xfff2cf, emissive: 0xffe6a8, emissiveIntensity: 0.55, roughness: 0.4 }), [x, y + 1.15, -5.76], scene); }
  for (const x of [X0 - 5, X0 + 2.5, XT - 2.5]) rbox(0.5, YT - FLOOR + 3.4, 0.5, 0.05, mat(0xdcd4c2, { roughness: 0.8 }), [x, (YT + FLOOR) / 2 + 1.7, -3.2], scene);
  box(1.6, 0.012, 1.5, mat(0x3a3d42, { roughness: 1 }), [X0 - 1.3, FLOOR + 0.006, 0], scene);
  for (const q of [[X0 - 3.4, -2.4], [X0 + 1.5, -2.6]]) { rbox(1.5, 0.12, 0.48, 0.04, mat(0x2f7d78, { roughness: 0.8 }), [q[0], FLOOR + 0.42, q[1]], scene); for (const s of [-0.6, 0.6]) box(0.06, 0.38, 0.4, mat(0x5a5d62, { roughness: 0.5 }), [q[0] + s, FLOOR + 0.19, q[1]], scene); }
  for (const q of [[X0 - 4.9, -2.5], [X0 + 3.4, -2.6], [XT + 4.2, -2.6]]) { const y = q[0] > XT ? YT : FLOOR; mesh(new THREE.CylinderGeometry(0.3, 0.24, 0.5, 24), mat(0xb08d3c, { roughness: 0.3, metalness: 0.9 }), [q[0], y + 0.25, q[1]], scene); for (let i = 0; i < 7; i++) mesh(new THREE.SphereGeometry(0.2 + 0.1 * hash(i, q[0]), 12, 10), mat(0x3f7d4a, { roughness: 0.9 }), [q[0] + 0.25 * (hash(i, 1) - 0.5), y + 0.75 + 0.5 * hash(i, 2), q[1] + 0.25 * (hash(i, 3) - 0.5)], scene); }
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xe6f3f7, roughness: 0.05, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide }); for (const q of [[-3.6, -0.75], [0.75, 4.0]]) { box(0.03, 1.0, q[1] - q[0], glass, [XT + 0.02, YT + 0.5, (q[0] + q[1]) / 2], scene, false); box(0.06, 0.05, q[1] - q[0], mat(0xb9bcc2, { roughness: 0.3, metalness: 1 }), [XT + 0.02, YT + 1.02, (q[0] + q[1]) / 2], scene); }
  scene.add(new THREE.HemisphereLight(0xfff7ea, 0xb8ab94, 1.0)); const key = new THREE.DirectionalLight(0xfff3e0, 1.3); key.position.set(-6, 14, 9); key.target.position.set(0, FLOOR + RISE / 2, 0); key.castShadow = true; const c = key.shadow.camera; c.left = -12; c.right = 12; c.top = 9; c.bottom = -9; c.far = 50; key.shadow.mapSize.set(4096, 4096); key.shadow.bias = -0.0006; key.shadow.radius = 6; scene.add(key, key.target);
  const fill = new THREE.DirectionalLight(0xe6eeff, 0.45); fill.position.set(6, 6, 8); scene.add(fill); }

// ---------- the escalator: grooved steps with yellow edges, glass sides, a black moving handrail
const steel = mat(0xb9bcc2, { roughness: 0.35, metalness: 0.9 }), treadM = toned(new THREE.MeshStandardMaterial({ color: 0x8e9299, roughness: 0.45, metalness: 0.6 }), await loadChunk('treads'), 'vTreadP', 'treadTone()'), yel = mat(0xf2c21c, { roughness: 0.6 });
const NS = Math.ceil((U + PITCH) / PITCH) + 1, LT = NS * PITCH, steps = Array.from({ length: NS }, () => { const g = new THREE.Group(); scene.add(g); box(PITCH - 0.006, 0.34, 0.92, treadM, [0, -0.17, 0], g); box(0.02, 0.004, 0.92, yel, [PITCH / 2 - 0.014, 0.002, 0], g, false); for (const s of [-1, 1]) box(PITCH - 0.006, 0.004, 0.02, yel, [0, 0.002, s * 0.45], g, false); return g; });
for (const q of [[X0 - 0.45, FLOOR], [XT + 0.45, YT]]) box(0.9, 0.02, 1.0, steel, [q[0], q[1] + 0.006, 0], scene);
{ const glass = new THREE.MeshPhysicalMaterial({ color: 0xe6f3f7, roughness: 0.05, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }), skirt = mat(0x9da1a8, { roughness: 0.4, metalness: 0.8 }), NQ = 80;
  const strip = (lo: number, hi: number, z: number, m: any) => { const p: number[] = [], ix: number[] = []; for (let i = 0; i <= NQ; i++) { const u = -0.9 + (U + 1.8) * i / NQ, y = FLOOR + h(u); p.push(X0 + u, y + lo, z, X0 + u, y + hi, z); if (i < NQ) ix.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const q = new THREE.Mesh(g, m); scene.add(q); return q; };
  for (const s of [-1, 1]) { strip(0.14, RAILH - 0.03, s * ZR, glass); const sk = strip(-0.5, 0.14, s * (ZR + 0.02), new THREE.MeshStandardMaterial({ color: 0x9da1a8, roughness: 0.4, metalness: 0.8, side: THREE.DoubleSide })); sk.castShadow = true; void skirt; } }
const rU = { uShift: { value: 0 } }, railM = toned(new THREE.MeshStandardMaterial({ color: 0x2a2a2f, roughness: 0.55 }), await loadChunk('handrail'), 'vRailP', 'railTone()', rU);
for (const s of [-1, 1]) { const pts: any[] = []; for (let i = 0; i <= 6; i++) { const a = PI / 2 + PI / 2 * (1 - i / 6); pts.push(new THREE.Vector3(X0 - 0.9 + 0.42 * Math.cos(a), FLOOR + RAILH - 0.42 + 0.42 * Math.sin(a), s * ZR)); } for (let i = 1; i < 90; i++) { const u = -0.9 + (U + 1.8) * i / 90; pts.push(new THREE.Vector3(X0 + u, FLOOR + h(u) + RAILH, s * ZR)); } for (let i = 0; i <= 6; i++) { const a = PI / 2 - PI / 2 * (i / 6); pts.push(new THREE.Vector3(XT + 0.9 + 0.42 * Math.cos(a), YT + RAILH - 0.42 + 0.42 * Math.sin(a), s * ZR)); }
  const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 260, 0.042, 10), railM); tube.castShadow = true; scene.add(tube); for (const q of [[X0 - 0.9, FLOOR], [XT + 0.9, YT]]) box(0.5, RAILH - 0.42, 0.09, steel, [q[0] + (q[0] < 0 ? -0.1 : 0.1), q[1] + (RAILH - 0.42) / 2, s * ZR], scene); }

// ---------- cast
const noor = buildPerson({ ...NOOR, headScale: 1.5 }), amina = buildPerson({ ...AMINA, headScale: 1.4 }), elder = buildPerson({ ...AMINA, coat: 0x6b2d5c, hair: 0xd9d9d9, style: 'bob', headScale: 1.3 }), adult = buildPerson({ ...MILO, coat: 0x1f2f4f, moustache: false, headScale: 1.3 });

// ---------- motion as functions of time
const uS = (t: number) => t < T.board ? -1.5 + (S0U + 1.5) * ramp(t, T.w0, T.board) : t < T.exit ? S0U + VH * (t - T.board) : U + VH * Math.min(t - T.exit, 0.6) + 2.3 * ramp(t, T.exit + 0.2, T.clear);
const sx = (t: number) => X0 + uS(t), sy = (t: number) => FLOOR + h(uS(t)), facing = (t: number) => PI / 2 - (PI / 2 - 0.45) * ramp(t, T.turn0, T.turn1);
const uF = (t: number, lag: number) => { const u = S0U + VH * (t - T.board) - lag; return u < U ? u : U + 1.3 * (1 - Math.exp(-(u - U) / 0.9)); };
function props(t: number, X: Extra) {
  const trav = VH * (t - T.board) + S0U; rU.uShift.value = trav;
  steps.forEach((g, i) => { const u = ((i * PITCH + trav) % LT + LT) % LT - PITCH; g.visible = u > -0.25 && u < U + 0.25; g.position.set(X0 + u, FLOOR + h(u), 0); });
  const ua = uF(t, 2.1); X.A = { h0: [X0 + ua + 0.12, FLOOR + h(ua + 0.12) + RAILH + 0.04, ZR - 0.04], w0: ua > 0.2 && ua < U ? 1 : 0, lean: 0 }; X.N = { lean: 0 };
}
const walk = (p: Pose, dist: number, w: number, stride = 0.27) => { if (w < 0.01) return; const bt = (k: number) => { const c = ((dist / (2 * stride) + k * 0.5) % 1 + 1) % 1, sw = c >= 0.5, q = sw ? (c - 0.5) * 2 : 0; return [0, 0.075 * w * (sw ? Math.sin(PI * q) : 0), w * stride * (sw ? -0.5 + q : 0.5 - 2 * c), 0.25 * w * (sw ? Math.sin(2 * PI * q) : 0)]; }; p.bootR = bt(0); p.bootL = bt(1); p.hip = [p.hip[0], p.hip[1] - 0.012 * w * Math.abs(Math.sin(PI * dist / stride)), p.hip[2]]; };
const onRail = (t: number): Hand => { const u = uS(t) + 0.14, a = Math.atan2(h(u + 0.1) - h(u - 0.1), 0.2); return { pos: [X0 + u, FLOOR + h(u) + RAILH + 0.05, ZR - 0.03], f: nrm([Math.cos(a), Math.sin(a), -0.15]), n: nrm([0, -1, 0.1]), curl: [0.3, 0.38, 0.42, 0.46, 0.5], w: ramp(t, T.board - 1.3, T.board - 0.3) - ramp(t, T.exit + 0.3, T.exit + 1.1), pole: [-0.4, -0.5, 0.7] } as Hand; };

// ---------- cameras and shots
const EST = (t: number): Cam => [sx(t) + 0.9, FLOOR + 1.5, 6.0, sx(t) + 0.5, FLOOR + 1.0, 0, 34];
const FOL = (t: number): Cam => [sx(t) + 0.9, sy(t) + 1.35, 4.6, sx(t) + 0.1, sy(t) + 1.0, 0, 32];
const HAND = (t: number): Cam => [sx(t) + 0.75, sy(t) + 1.35, 2.3, sx(t) + 0.1, sy(t) + 1.05, 0.3, 30];
const BACK = (t: number): Cam => [sx(t) + 2.6, sy(t) + 2.5, 4.4, sx(t) - 0.9, sy(t) + 0.55, 0, 34];
const TOP = (t: number): Cam => { const k = 0.8 * Math.max(0, sx(t) - XT); return [XT + 3.2 + k, YT + 1.5, 5.6, XT + 0.9 + k, YT + 0.95, 0, 34]; };
const END = (t: number): Cam => [sx(t) + 0.6, YT + 1.45, 4.6, sx(t) - 0.5, YT + 1.05, 0, 32], FACE = (t: number): Cam => [sx(t) + 0.45, YT + 1.74, 3.3, sx(t), YT + 1.52, 0.2, 24];
const stay = (t: number): Record<string, Spot> => { const ua = uF(t, 2.1), un = uF(t, 1.7); return { S: [sx(t), sy(t) + 0.12, 0, facing(t)], A: [X0 + ua, FLOOR + h(ua), 0.1, PI / 2], N: [X0 + un, FLOOR + h(un), -0.14, PI / 2], E: [X0 - 3.0, FLOOR, -2.6, 0.5], G: [X0 + 2.4, FLOOR, -2.9, 0.2] }; };
const SD: Record<string, Shot> = {
  '1A': { place: stay, focus: 'CAM', ins: [[0, T.board - 1.6, EST], [T.board - 1.6, 999, FOL]] as any, ov: [['S', 0, T.board + 0.6, 'STEP']] },
  '1B': { place: stay, focus: 'CAM', ins: [[B, B + 5.2, HAND], [B + 5.2, 999, BACK]] as any,
    act(t: number, _p: Pose, X: Extra) { const o = fio(t, B + 0.6, B + 4.8, 0.3); if (o > 0.01) X.pills = [['p1', 'resting on top<small>fingers curved over the rail</small>', 540, 230, o, '']]; } },
  '1C': { place: stay, focus: 'CAM', ins: [[C, 999, FOL]] as any },
  '1D': { place: stay, focus: 'CAM', ins: [[D, 999, TOP]] as any, ov: [['S', D, T.exit + 0.8, 'STEPT']] },
  '1E': { place: stay, focus: 'CAM', ins: [[E, Wd(4, 'another') - 0.3, END], [Wd(4, 'another') - 0.3, 999, FACE]] as any, ov: [['S', E, E + 0.3, 'AHEAD'], ['S', E + 0.3, T.turn1, 'RAILT'], ['S', T.turn1, 999, 'CAM']],
    act(t: number, p: Pose, X: Extra) { const w = fio(t, T.turn1 - 0.3, Wd(4, 'another') - 0.2, 0.6); if (w > 0.01) X.Rw = { pos: [sx(t) - 0.42, YT + 1.12, 0.42], f: nrm([-1, -0.05, 0.25]), n: nrm([0, 1, 0.15]), curl: [0.1, 0.1, 0.12, 0.15, 0.2], w, pole: [-0.3, -0.6, 0.7] } as Hand; p.smile += 0.3 * ramp(t, LE(5) - 0.2, LE(5) + 0.8); } },
};
for (const k in SD) { (SD[k].ov ??= []).unshift(['S', 0, 999, 'AHEAD'], ['A', 0, 999, 'AHEADF'], ['N', 0, 999, 'AHEADF'], ['E', 0, 999, 'BENCH'], ['G', 0, 999, 'BENCH']); const a = SD[k].act; SD[k].act = (t, p, X, sh) => { const r = onRail(t); if (r.w! > 0.01) X.Rw = r; a?.(t, p, X, sh); const moving = t < T.board ? Math.sin(PI * clamp01((t - T.w0) / (T.board - T.w0))) ** 0.5 : t > T.exit ? Math.sin(PI * clamp01((t - T.exit) / (T.clear - T.exit))) ** 0.5 : 0; walk(p, uS(t) + 20, moving > 0 ? Math.min(1, moving * 1.6) : 0); }; }

// ---------- the loop schematic (SVG, styled and animated from rail.css)
const go = (name: string, t: number, t0: number, dur: number, extra = '') => `style="animation-name:${name};animation-duration:${dur.toFixed(3)}s;animation-delay:${(-(t - t0)).toFixed(3)}s;animation-iteration-count:infinite;${extra}"`;
function illustration(_name: string, t: number, c: any): string {
  const o1 = on(t, c.t0 + 0.6, 0.4), o2 = on(t, c.t0 + 3.2, 0.5), o3 = on(t, c.t0 + 6.0, 0.5);
  let b = `<path class="body" d="M190 1130 H360 L760 760 H900 V850 H790 L390 1210 H190 Z"/><path class="steps go" ${go('chain', t, c.t0, 0.9)} d="M200 1130 H360 L760 760 H890"/>`;
  b += `<path class="hidden go" ${go('belt-hidden', t, c.t0, 0.63)} d="M880 690 Q930 700 930 750 V800 H800 L400 1170 H200 Q150 1165 150 1110"/><path class="seen go" ${go('belt', t, c.t0, 1.26)} d="M150 1110 V1050 Q150 1010 200 1010 H350 L750 640 H880 Q905 645 880 690"/>`;
  b += `<g opacity="${o2.toFixed(2)}"><g class="go" ${go('turn', t, c.t0, 2.2)}><circle class="wheel" cx="850" cy="780" r="38"/><line class="spoke" x1="850" y1="748" x2="850" y2="812"/><line class="spoke" x1="818" y1="780" x2="882" y2="780"/></g>` + [[300, 1188], [560, 1030], [700, 900]].map(q => `<circle class="guide" cx="${q[0]}" cy="${q[1]}" r="11"/>`).join('') + `</g>`;
  b += txt(420, 770, 'the part riders see', 30, o1, 'middle', '#ffd84a') + txt(420, 806, 'and hold', 30, o1, 'middle', '#ffd84a') + txt(760, 1085, 'return route', 28, o3, 'middle', '#ffe9a0') + txt(760, 1120, 'hidden inside', 28, o3, 'middle', '#ffe9a0') + txt(850, 590, 'drive', 28, o2, 'middle', '#ff9a8a') + txt(270, 1265, 'steps', 26, 0.9, 'middle', '#bfe6ff');
  b += txt(540, 420, 'side view, simplified', 30, 0.85, 'middle', '#b9c6ff') + txt(540, 500, 'one possible layout; designs differ', 26, 0.8, 'middle', '#b9c6ff');
  return card('One continuous loop', b, foot('Driven to keep pace with the steps', o3));
}
await F.run({ scene, cast: { N: { p: noor, scale: 0.78, hh: 1.26 }, A: { p: amina, hh: 1.62 }, E: { p: elder, hh: 1.6 }, G: { p: adult, hh: 1.7 } }, hhS: 1.5, SD, IL: { loop: [C, D - 0.1, 'loop', { t0: C }] }, illustration, props,
  camFor: (): Cam => TOP(0), focus: 'CAM', targets: { STEP: (): Vec3 => [X0 + 0.5, FLOOR + 0.1, 0], STEPT: (): Vec3 => [XT + 0.6, YT, 0], AHEAD: (): Vec3 => [sx(wT()) + 3, sy(wT()) + 2.6, 0.6], AHEADF: (): Vec3 => [sx(wT()) + 1, sy(wT()) + 1.6, 0.3], RAILT: (): Vec3 => [XT + 0.4, YT + RAILH, ZR], BENCH: (): Vec3 => [X0 + 1, FLOOR + 2.2, 0] }, GT: { 0: -1, 1: -1, 2: -1, 3: -1, 4: -1, 5: -1 }, seed: 127, bloom: 0.05, envI: 0.5,
  KEYW: /^(steps|handrail|deliberate|alongside|moving|support|loop|driven|hidden|hold|watch|clear|exit|rubber|system)$/i, cues: {} });
function wT() { return (rU.uShift.value - S0U) / VH + T.board; }
void LS;
