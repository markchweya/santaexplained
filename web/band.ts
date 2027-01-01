// "Why Can a Quickly Stretched Rubber Band Warm Up?" - Short for 5 January 2027.
// Santa stretches a demonstration band between two grips; educator Sora runs a contact-sensor rig beside him.
import { initFilm, THREE, type Cam, type Shot, type Spot, type Vec3, type Pose, type Extra, type Hand } from './film.js';
import { mat, mesh, box, rbox } from './world.js';
import { buildPerson } from './people.js';
import { card, foot, txt, on } from './ill.js';
import { loadChunk, toned } from './glsl.js';

const F = await initFilm('band', {});
const { LS, LE, Wd, sm, clamp01, SHT, T, PI, nrm, fio } = F;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xbfd3ea);
const V = (a: Vec3) => new THREE.Vector3(a[0], a[1], a[2]);
const add3 = (a: Vec3, b: Vec3, k = 1): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const lerp3 = (a: Vec3, b: Vec3, u: number): Vec3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const ramp = (t: number, a: number, b: number) => sm(clamp01((t - a) / (b - a)));
const hash = (i: number, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 1.3) * 43758.5453; return x - Math.floor(x); };

// ---------- the science room: oak table with a teal mat, shelves of kit, a window
const FLOOR = -0.42, DY = 0.62, oakD = mat(0x6e4826, { roughness: 0.6 }), DC = 0.98;
{ const wall = mat(0xd5e3ea, { roughness: 1 }); box(6, 0.04, 6, mat(0x8a8f96, { roughness: 0.9 }), [0, FLOOR - 0.02, 0], scene);
  box(1.5, 3.2, 0.1, wall, [-2.15, FLOOR + 1.6, -1.45], scene); box(3.6, 3.2, 0.1, wall, [1.5, FLOOR + 1.6, -1.45], scene); box(1.1, 1.0, 0.1, wall, [-0.85, FLOOR + 0.5, -1.45], scene); box(1.1, 0.75, 0.1, wall, [-0.85, FLOOR + 2.83, -1.45], scene);
  const fr = mat(0xf4efe4, { roughness: 0.6 }); for (const x of [-1.4, -0.3]) box(0.07, 1.5, 0.14, fr, [x, FLOOR + 1.72, -1.45], scene); for (const y of [1.0, 2.45]) box(1.17, 0.07, 0.14, fr, [-0.85, FLOOR + y, -1.45], scene);
  box(0.04, 1.4, 0.06, fr, [-0.85, FLOOR + 1.72, -1.45], scene); box(14, 0.1, 6, mat(0x9fb08a, { roughness: 1 }), [-1, FLOOR + 0.15, -5], scene, false); box(14, 5, 0.2, mat(0xc9b9a2, { roughness: 1 }), [-1, FLOOR + 2.4, -8], scene, false);
  const cols = [0x4f86c6, 0xe3b94f, 0x6aa67a, 0xf0e6d2, 0xd96a5a, 0x3f6f8f];                                         // storage boxes and jars
  for (let r = 0; r < 4; r++) { box(2.2, 0.04, 0.3, oakD, [1.1, FLOOR + 0.75 + r * 0.55, -1.24], scene); let x = 0.1; for (let i = 0; x < 1.95; i++) { const w = 0.16 + 0.14 * hash(i + r * 9, 1), h = 0.16 + 0.2 * hash(i + r * 9, 2); rbox(w, h, 0.22, 0.015, mat(cols[(i + r * 2) % 6], { roughness: 0.8 }), [0.02 + x + w / 2, FLOOR + 0.77 + r * 0.55 + h / 2, -1.24], scene); x += w + 0.05; } }
  for (const x of [0.0, 2.2]) box(0.05, 2.5, 0.3, oakD, [x, FLOOR + 1.45, -1.24], scene); }
const OAK = toned(new THREE.MeshStandardMaterial({ color: 0xa8773f, roughness: 0.5 }), await loadChunk('oak'), 'vOakP', 'oakTone()');
rbox(2.1, 0.06, 0.86, 0.02, OAK, [0, DY - 0.03, DC], scene); box(2.0, 0.5, 0.04, oakD, [0, DY - 0.31, DC + 0.38], scene); for (const x of [-0.98, 0.98]) box(0.06, DY - FLOOR, 0.8, oakD, [x, (DY + FLOOR) / 2 - 0.03, DC], scene);
const MATY = DY + 0.012; rbox(1.5, 0.012, 0.6, 0.005, toned(new THREE.MeshStandardMaterial({ color: 0x1f8f8a, roughness: 1 }), await loadChunk('felt'), 'vFeltP', 'feltTone()'), [0.12, DY, 0.94], scene);
{ scene.add(new THREE.HemisphereLight(0xe4ecff, 0x9a8468, 0.7)); const sun = new THREE.DirectionalLight(0xf6f8ff, 1.7); sun.position.set(-2.5, 4, 3.5); sun.target.position.set(0, 0.6, 0.5); sun.castShadow = true; const c = sun.shadow.camera; c.left = -3; c.right = 3; c.top = 3; c.bottom = -3; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.radius = 5; scene.add(sun, sun.target);
  const fill = new THREE.DirectionalLight(0xfff0dc, 0.5); fill.position.set(3, 2.5, 4); scene.add(fill); }

// ---------- the hand-held band: two knobbed grips, each with a ring, and a two-strand band between the rings
const RUB = mat(0xd9a441, { roughness: 0.85 }), SX = -0.3, L0 = 0.3, DROP = 0.085, NSEG = 14;
function grip() { const g = new THREE.Group(); mesh(new THREE.SphereGeometry(0.04, 24, 18), mat(0xc0392b, { roughness: 0.45 }), [0, 0, 0], g); mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.06, 12), mat(0xb8bcc4, { roughness: 0.3, metalness: 1 }), [0, -0.05, 0], g);
  const r = mesh(new THREE.TorusGeometry(0.016, 0.0045, 10, 24), mat(0xb8bcc4, { roughness: 0.3, metalness: 1 }), [0, -DROP, 0], g); r.rotation.y = PI / 2; scene.add(g); return g; }
const G1 = grip(), G2 = grip();
function strandSet(n: number, r: number, m: any) { const a: any[] = []; for (let i = 0; i < n; i++) { const s = mesh(new THREE.CylinderGeometry(r, r, 1, 10), m, [0, 0, 0], scene); a.push(s); } return a; }
const Yv = new THREE.Vector3(0, 1, 0), tv = new THREE.Vector3();
function lay(a: any[], A: Vec3, B: Vec3, rest: number, dz: number) {                                                   // a strand from A to B: straight when taut, a sagging curve when slack; thinner when stretched
  const d = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]), sag = d < rest ? Math.sqrt(0.375 * d * (rest - d)) : 0, thin = 1 / Math.sqrt(Math.max(1, d / rest)), n = a.length;
  const P = (u: number): Vec3 => [A[0] + (B[0] - A[0]) * u, Math.max(MATY + 0.006, A[1] + (B[1] - A[1]) * u - sag * 4 * u * (1 - u)), A[2] + (B[2] - A[2]) * u + dz * Math.sin(PI * u) ** 0.5];
  for (let i = 0; i < n; i++) { const p = P(i / n), q = P((i + 1) / n); tv.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]); const l = tv.length(); a[i].position.set((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2); a[i].quaternion.setFromUnitVectors(Yv, tv.normalize()); a[i].scale.set(thin, l * 1.04, thin); } }
const HS = [strandSet(NSEG, 0.0055, RUB), strandSet(NSEG, 0.0055, RUB)];

// ---------- the sensor rig on the mat: fixed post, sliding post, its own band, a contact probe and a dial
const RX = 0.5, RZ = 0.86, RY = MATY + 0.012, steel = mat(0xb8bcc4, { roughness: 0.35, metalness: 1 }), dark = mat(0x2a2f3a, { roughness: 0.6 });
rbox(0.42, 0.012, 0.13, 0.004, dark, [RX + 0.14, MATY + 0.006, RZ], scene); box(0.32, 0.006, 0.02, steel, [RX + 0.17, RY + 0.003, RZ], scene);
mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.06, 12), steel, [RX, RY + 0.03, RZ], scene);
const slider = new THREE.Group(); scene.add(slider); { rbox(0.04, 0.016, 0.05, 0.004, mat(0x4f86c6, { roughness: 0.5 }), [0, 0.008, 0], slider); mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.05, 12), steel, [0, 0.035, 0], slider); mesh(new THREE.SphereGeometry(0.018, 16, 12), mat(0xc0392b, { roughness: 0.45 }), [0, 0.072, 0], slider); }
const RS = [strandSet(8, 0.004, RUB), strandSet(8, 0.004, RUB)], R0 = 0.1, R1 = 0.26;
const probe = new THREE.Group(); scene.add(probe); { rbox(0.022, 0.016, 0.03, 0.004, mat(0xf4f1e8, { roughness: 0.5 }), [0, 0, -0.022], probe); mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.012, 8), steel, [0, 0, -0.003], probe).rotation.x = PI / 2; const w = mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.09, 6), dark, [0, 0, -0.08], probe); w.rotation.x = PI / 2; }
const DW = 512, DH = 340, dcv = document.createElement('canvas'); dcv.width = DW; dcv.height = DH; const dg = dcv.getContext('2d')!, dtex = new THREE.CanvasTexture(dcv); dtex.colorSpace = THREE.SRGBColorSpace; dtex.anisotropy = 8;
{ const d = new THREE.Group(); d.position.set(RX + 0.03, MATY + 0.075, RZ - 0.15); d.rotation.x = -0.3; scene.add(d); rbox(0.23, 0.155, 0.03, 0.01, dark, [0, 0, 0], d); mesh(new THREE.PlaneGeometry(0.21, 0.14), new THREE.MeshStandardMaterial({ map: dtex, roughness: 0.6, emissive: 0xffffff, emissiveMap: dtex, emissiveIntensity: 0.25 }), [0, 0, 0.0155], d, false); box(0.1, 0.05, 0.05, dark, [0, -0.09, -0.02], d); }
function dial(r: number) { const g = dg, cx = DW / 2, cy = 300, R = 215; g.fillStyle = '#f6f2e6'; g.fillRect(0, 0, DW, DH); g.fillStyle = '#2a2f3a'; g.font = '600 26px Fredoka, sans-serif'; g.textAlign = 'center'; g.fillText('CONTACT SENSOR: change from start', cx, 34);
  g.lineWidth = 10; g.strokeStyle = '#7fb6e6'; g.beginPath(); g.arc(cx, cy, R, PI * 1.22, PI * 1.5); g.stroke(); g.strokeStyle = '#f0a05a'; g.beginPath(); g.arc(cx, cy, R, PI * 1.5, PI * 1.78); g.stroke();
  g.strokeStyle = '#2a2f3a'; g.lineWidth = 4; for (let i = -4; i <= 4; i++) { const a = -PI / 2 + i * 0.21, l = i % 2 ? 14 : 26; g.beginPath(); g.moveTo(cx + Math.cos(a) * (R - l), cy + Math.sin(a) * (R - l)); g.lineTo(cx + Math.cos(a) * (R + 6), cy + Math.sin(a) * (R + 6)); g.stroke(); }
  g.font = '600 28px Fredoka, sans-serif'; g.fillStyle = '#2f6fa8'; g.fillText('cooler', 92, 150); g.fillStyle = '#b5622a'; g.fillText('warmer', DW - 96, 150); g.fillStyle = '#2a2f3a'; g.fillText('start', cx, 66);
  const a = -PI / 2 + r * 0.84; g.strokeStyle = '#c0392b'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * (R - 34), cy + Math.sin(a) * (R - 34)); g.stroke(); g.fillStyle = '#2a2f3a'; g.beginPath(); g.arc(cx, cy, 16, 0, 7); g.fill(); dtex.needsUpdate = true; }

// ---------- cast
const sora = buildPerson({ skin: 0xf0cfb4, hair: 0x16161a, style: 'bob', top: 0x3f8f5f, coat: 0x3f8f5f, legs: 0x3a3d44, shoes: 0x2a2a2e, eye: 0x5a3a22, headScale: 1.4 });
const S0: Spot = [SX, -0.3, 0.12, 0], O0: Spot = [0.82, FLOOR, 0.42, -0.25];

// ---------- timing
const B = SHT['1B'].start, C = SHT['1C'].start, D = SHT['1D'].start, E = SHT['1E'].start;
T.chk0 = 0.4; T.chk1 = 2.3; T.st = Wd(0, 'quickly') - 0.15; T.st1 = T.st + 0.5;                                        // Sora's check, then the quick stretch in Santa's hands
T.r1 = B + 1.7; T.rs0 = Wd(1, 'slow') - 0.2; T.rs1 = T.rs0 + 3.6; T.cut1 = T.rs0 - 2.3; T.cut2 = T.rs0 - 0.9;              // rig: rapid stretch, then (after resting) a slow one
T.rel0 = D + 0.5; T.rel1 = D + 3.8; T.rr = Wd(3, 'relax') - 0.5; T.rig3 = Wd(3, 'while') - 0.5; T.rig4 = Wd(3, 'thermal') - 0.6;   // Santa relaxes slowly; rig: rapid relaxation
T.dn0 = E + 0.3; T.dn1 = E + 1.8; T.open = T.dn1 + 0.25;
const IL: Record<string, [number, number, string, any]> = {}; IL.chain = [C + 0.4, D - 0.1, 'chain', { t0: C + 0.4, t1: Wd(2, 'Stretching') - 0.2 }];

// ---------- states as functions of time
const handSpan = (t: number) => t < D ? L0 + 0.36 * ramp(t, T.st, T.st1) : t < E ? 0.66 - 0.36 * ramp(t, T.rel0, T.rel1) : 0.3 - 0.07 * ramp(t, T.dn0, T.dn1);
const handMid = (t: number): Vec3 => { const toS = ramp(t, T.chk1 - 0.2, T.chk1 + 0.9), dn = ramp(t, T.dn0, T.dn1); return [SX + 0.36 * (1 - toS) + 0.02 * dn, 0.8 - (0.8 - (MATY + DROP + 0.016)) * dn, 0.86]; };
const knob = (t: number, s: number): Vec3 => { const m = handMid(t); return [m[0] + s * handSpan(t) / 2, m[1] + 0.006 * Math.sin(t * 1.7 + s), m[2]]; };
const hold = (P: Vec3, w: number, side: number): Hand => ({ pos: add3(P, [0, 0.15, 0.03]), f: nrm([0, -1, -0.2]), n: nrm([0, -0.2, 1]), curl: [0.55, 0.55, 0.6, 0.7, 0.75], w, pole: [side * 0.9, -0.5, -0.3] } as Hand);
function sliderX(t: number) {                                                                                           // distance of the sliding post from the fixed one
  if (t < T.cut1) return R0 + (R1 - R0) * ramp(t, T.r1, T.r1 + 0.35);
  if (t < C) return R0 + (R1 - R0) * clamp01((t - T.rs0) / (T.rs1 - T.rs0));
  return R1 - (R1 - R0) * ramp(t, T.rr, T.rr + 0.3);
}
const resp = (dt: number, k: number) => dt < 0 ? 0 : k * (1 - Math.exp(-dt / 0.45)) * Math.exp(-dt / 7);              // the sensor answers over about half a second, then drifts back
const reading = (t: number) => t < T.cut1 ? resp(t - T.r1 - 0.1, 0.42) : t < C ? 0.05 * clamp01((t - T.rs0) / 3) : resp(t - T.rr - 0.1, -0.36);
const soraHand = (t: number): { p: Vec3; w: number } => {
  const kn: Vec3 = [RX + sliderX(t), RY + 0.085, RZ - 0.02], onRig = Math.max(fio(t, T.r1 - 0.9, T.cut1 - 0.2, 0.4), fio(t, T.rs0 - 0.8, C - 0.3, 0.4), fio(t, T.rr - 1.0, T.rig4 + 0.3, 0.4));
  const chk = fio(t, T.chk0, T.chk1, 0.45); if (chk > 0.01) { const m = handMid(t); return { p: [m[0] + 0.1, m[1] - DROP + 0.02 + 0.012 * Math.sin(t * 5), m[2] + 0.03], w: chk }; }
  return { p: kn, w: onRig };
};
function props(t: number, X: Extra) {
  const k1 = knob(t, -1), k2 = knob(t, 1), tip = ramp(t, T.open + 0.1, T.open + 0.55) * PI / 2, a = add3(k1, [0.016, -DROP, 0]), b = add3(k2, [-0.016, -DROP, 0]);
  for (const [G, k, sgn] of [[G1, k1, -1], [G2, k2, 1]] as [any, Vec3, number][]) { G.rotation.z = -sgn * tip; G.position.set(k[0] + sgn * DROP * Math.sin(tip), k[1] - DROP + DROP * Math.cos(tip) + 0.022 * Math.sin(tip), k[2]); }                       // let go: each grip tips over outwards and lies on the mat
  lay(HS[0], a, b, L0 - 0.032, 0.006); lay(HS[1], a, b, L0 - 0.032, -0.006);
  const sx = sliderX(t); slider.position.set(RX + sx, RY, RZ); const p: Vec3 = [RX, RY + 0.045, RZ], q: Vec3 = [RX + sx, RY + 0.045, RZ]; lay(RS[0], p, q, R0, 0.005); lay(RS[1], p, q, R0, -0.005); probe.position.set(RX + sx / 2, RY + 0.045, RZ - 0.006); dial(reading(t));
  const h = soraHand(t); X.O = { h0: h.p, w0: h.w, lean: 0.12 * h.w + 0.1 * fio(t, T.chk0, T.chk1, 0.4), dx: -0.14 * fio(t, T.chk0 - 0.2, T.chk1 + 0.2, 0.5) };
}
// ---------- cameras and shots
const TWO: Cam = [0.35, 1.5, 5.3, 0.2, 0.92, 0.4, 36], MED: Cam = [0.1, 1.45, 4.4, SX + 0.05, 0.98, 0.4, 32], FACE: Cam = [0.05, 1.32, 3.5, SX, 1.1, 0.2, 24], HANDS: Cam = [-0.1, 1.25, 3.0, SX, 0.8, 0.8, 34],
  RIG: Cam = [0.58, 1.06, 1.95, 0.6, 0.71, 0.82, 30], MATC: Cam = [SX + 0.1, 1.25, 2.3, SX, 0.72, 0.82, 30];
const stay = (): Record<string, Spot> => ({ S: S0, O: O0 });
const rigPill = (t: number, a: number, b: number, s: string, X: Extra) => { const o = fio(t, a, b, 0.3); if (o > 0.01) X.pills = [['p1', s, 540, 300, o, '']]; };
const SD: Record<string, Shot> = {
  '1A': { place: stay, focus: 'CAM', ins: [[0, T.chk1 + 0.4, TWO], [T.chk1 + 0.4, T.st - 0.5, MED], [T.st - 0.5, T.st1 + 1.5, HANDS], [T.st1 + 1.5, 999, MED]],
    ov: [['S', 0, LS(0) - 0.2, 'BAND'], ['S', T.st - 0.5, T.st1 + 0.7, 'BAND'], ['O', 0, T.chk1 + 0.3, 'BAND'], ['O', T.chk1 + 0.3, 999, 'BAND']],
    act(t: number, p: Pose) { const a = fio(t, Wd(0, 'another') - 0.2, LE(0), 0.4); p.browL += 0.5 * a; p.browR += 0.12 * a; } },
  '1B': { place: stay, focus: 'CAM', ins: [[B, B + 0.6, MED], [B + 0.6, T.cut1, RIG], [T.cut1, T.cut2, TWO], [T.cut2, 999, RIG]], ov: [['S', B + 0.2, C, 'RIG'], ['O', B, C, 'RIG']],
    act(t: number, _p: Pose, X: Extra) { rigPill(t, B + 0.9, T.cut1 - 0.1, 'rapid stretch', X); rigPill(t, T.cut2 + 0.2, C - 0.2, 'slow stretch<small>same band, after resting</small>', X); } },
  '1C': { place: stay, focus: 'CAM', ins: [[C, 999, MED]], ov: [['O', C, D, 'S']] },
  '1D': { place: stay, focus: 'CAM', ins: [[D, T.rig3, MED], [T.rig3, T.rig4, RIG], [T.rig4, 999, FACE]], ov: [['S', D + 0.3, T.rel1, 'BAND'], ['O', D, T.rig3 - 0.8, 'BAND'], ['O', T.rig3 - 0.8, E, 'RIG']],
    act(t: number, _p: Pose, X: Extra) { rigPill(t, T.rig3 + 0.25, T.rig4 - 0.1, 'rapid relaxation<small>after resting while stretched</small>', X); } },
  '1E': { place: stay, focus: 'CAM', ins: [[E, T.dn0 + 0.2, MED], [T.dn0 + 0.2, T.open + 1.3, MATC], [T.open + 1.3, 999, FACE]], ov: [['S', E, T.open + 1.0, 'BAND'], ['O', E, 999, 'BAND']],
    act(t: number, p: Pose) { p.smile += 0.35 * ramp(t, T.open + 0.8, T.open + 1.6); } },
};
for (const k in SD) { const a = SD[k].act; SD[k].act = (t, p, X, sh) => { a?.(t, p, X, sh); const w = 1 - ramp(t, T.open, T.open + 0.7); if (w > 0.01) { X.Rw = hold(knob(t, -1), w, -1); X.Lw = hold(knob(t, 1), w, 1); } }; }

// ---------- the polymer-chain diagram (SVG, styled and animated from band.css)
const go = (name: string, t: number, t0: number, dur: number) => `style="animation-name:${name};animation-duration:${dur.toFixed(3)}s;animation-delay:${(-(t - t0)).toFixed(3)}s;animation-iteration-count:infinite;"`;
function illustration(_n: string, t: number, c: any): string {
  const st = ramp(t, c.t1, c.t1 + 2.6), xl = 215, xr = 560 + 300 * st, half = 150 - 62 * st, cy = 800;
  let b = txt(540, 430, 'inside the rubber (schematic)', 30, 0.85, 'middle', '#b9c6ff') + `<rect class="slab" x="${xl}" y="${cy - half - 26}" width="${xr - xl}" height="${2 * half + 52}" rx="26"/>`;
  for (let k = 0; k < 5; k++) { const y0 = cy + (k - 2) * half * 0.42, A = (62 - 50 * st) * (0.8 + 0.4 * hash(k, 1)), f1 = 5 + k % 3, f2 = 11 + 2 * (k % 2), ph = 6.28 * hash(k, 2); let d = '';
    for (let i = 0; i <= 90; i++) { const u = i / 90, e = Math.sin(PI * u) ** 0.35, x = xl + (xr - xl) * u + A * 0.55 * e * Math.cos(u * PI * f2 + ph) * (1 - st * 0.7), y = y0 + A * e * (Math.sin(u * PI * f1 + ph) + 0.55 * Math.sin(u * PI * f2 * 1.3 + 2 * ph)) * 0.62; d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }
    b += `<path class="chain c${k}" d="${d}"/>`; }
  b += `<rect class="clamp" x="${xl - 40}" y="${cy - 190}" width="40" height="380" rx="10"/><rect class="clamp" x="${xr}" y="${cy - 190}" width="40" height="380" rx="10"/>`;
  const w = on(t, c.t1 - 0.2, 0.4) * (1 - on(t, c.t1 + 3.2, 0.5)), ar = (x: number, s: number) => `<g class="go" ${go(s > 0 ? 'work-right' : 'work-left', t, c.t1, 1.1)}><path class="work" d="M${x} ${cy} h${s * 74} m${-s * 26} -24 l${s * 26} 24 l${-s * 26} 24"/></g>`;
  b += `<g opacity="${w.toFixed(2)}">${ar(xr + 58, 1)}${ar(xl - 58, -1)}</g>` + txt(540, cy - 235, 'work done by the hands', 34, w, 'middle', '#7fd0ff');
  b += txt(540, 1075, 'relaxed: chains more coiled', 36, 1 - st) + txt(540, 1075, 'stretched: chains more extended', 36, st, 'middle', '#ffd84a') + txt(540, 1150, 'The chains stay whole; their shapes change.', 30, on(t, c.t1 + 1.5, 0.5), 'middle', '#fff');
  b += txt(540, 1270, 'Schematic drawing, not to scale.', 30, 0.85, 'middle', '#b9c6ff');
  return card('Long polymer chains', b, foot('Stretching changes how the chains are arranged', st));
}
const mid = (t: number): Vec3 => add3(handMid(t), [0, -DROP, 0]); let NOW = 0; const p0 = props;
await F.run({ scene, cast: { O: { p: sora, hh: 1.6 } }, hhS: 1.5, SD, IL, illustration, props: (t: number, X: Extra) => { NOW = t; p0(t, X); },
  camFor: (): Cam => MED, focus: 'CAM', targets: { BAND: (): Vec3 => mid(NOW), RIG: (): Vec3 => [RX + 0.14, RY + 0.06, RZ], S: (): Vec3 => [SX, 1.1, 0.3] }, GT: { 0: -1, 5: -1 }, seed: 41, bloom: 0.04, envI: 0.5,
  KEYW: /^(rubber|stretches|quickly|temperature|comparison|slow|heat|polymer|chains|work|warm|cool|thermal|mechanical|connected)$/, cues: {} });
