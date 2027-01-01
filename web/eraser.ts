// "Where Does the Pencil Mark Go When You Erase It?" - Short for 4 January 2027.
// Noor draws and erases a graphite circle at a drawing desk; Santa finds the mark again in the eraser crumbs.
import { initFilm, THREE, type Cam, type Shot, type Spot, type Vec3, type Pose, type Extra, type Hand } from './film.js';
import { mat, mesh, box, rbox } from './world.js';
import { buildPerson, NOOR, AMINA } from './people.js';
import { card, foot, txt, on, lead } from './ill.js';
import { loadChunk, toned } from './glsl.js';

const F = await initFilm('eraser', {});
const { LS, LE, Wd, sm, clamp01, SHT, T, PI, nrm, fio } = F;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xbfd3ea);
const V = (a: Vec3) => new THREE.Vector3(a[0], a[1], a[2]);
const add3 = (a: Vec3, b: Vec3, k = 1): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const lerp3 = (a: Vec3, b: Vec3, u: number): Vec3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const ramp = (t: number, a: number, b: number) => sm(clamp01((t - a) / (b - a)));
const hash = (i: number, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 1.3) * 43758.5453; return x - Math.floor(x); };

// ---------- the room: cream drawing desk, burgundy blotter, shelves, a window, Amina's reading chair
const FLOOR = -0.42, DY = 0.62, oak = mat(0x9a6b3c, { roughness: 0.55 }), oakD = mat(0x6e4826, { roughness: 0.6 }), cream = mat(0xefe6d2, { roughness: 0.6 });
{ const wall = mat(0xdfe6dc, { roughness: 1 }); box(6, 0.04, 6, mat(0x7b5a3c, { roughness: 0.8 }), [0, FLOOR - 0.02, 0], scene);
  box(1.5, 3.2, 0.1, wall, [-2.15, FLOOR + 1.6, -1.45], scene); box(3.6, 3.2, 0.1, wall, [1.5, FLOOR + 1.6, -1.45], scene); box(1.1, 1.0, 0.1, wall, [-0.85, FLOOR + 0.5, -1.45], scene); box(1.1, 0.75, 0.1, wall, [-0.85, FLOOR + 2.83, -1.45], scene);
  const fr = mat(0xf4efe4, { roughness: 0.6 }); for (const x of [-1.4, -0.3]) box(0.07, 1.5, 0.14, fr, [x, FLOOR + 1.72, -1.45], scene); for (const y of [1.0, 2.45]) box(1.17, 0.07, 0.14, fr, [-0.85, FLOOR + y, -1.45], scene);
  box(0.04, 1.4, 0.06, fr, [-0.85, FLOOR + 1.72, -1.45], scene); box(1.3, 0.05, 0.24, fr, [-0.85, FLOOR + 0.98, -1.38], scene);
  box(14, 0.1, 6, mat(0x9fb08a, { roughness: 1 }), [-1, FLOOR + 0.15, -5], scene, false); box(14, 5, 0.2, mat(0xc9b9a2, { roughness: 1 }), [-1, FLOOR + 2.4, -8], scene, false);
  const cols = [0xd96a5a, 0x4f86c6, 0xe3b94f, 0x6aa67a, 0xf0e6d2, 0x9a6fb0, 0x3f6f8f];
  for (let r = 0; r < 4; r++) { box(2.2, 0.04, 0.3, oakD, [1.1, FLOOR + 0.75 + r * 0.55, -1.24], scene); let x = 0.08; for (let i = 0; x < 2.05; i++) { const w = 0.05 + 0.05 * ((i * 7 + r * 3) % 4) / 3, h = 0.3 + 0.14 * ((i * 5 + r) % 5) / 4; box(w, h, 0.22, mat(cols[(i + r * 2) % 7], { roughness: 0.85 }), [0.02 + x + w / 2, FLOOR + 0.77 + r * 0.55 + h / 2, -1.24], scene); x += w + 0.012; } }
  for (const x of [0.0, 2.2]) box(0.05, 2.5, 0.3, oakD, [x, FLOOR + 1.45, -1.24], scene);
}
const DZ0 = 0.5, DC = DZ0 + 0.43;                                     // desk back edge and centre line
rbox(2.1, 0.06, 0.86, 0.02, cream, [0, DY - 0.03, DC], scene); box(2.0, 0.5, 0.04, mat(0xe3d8c0, { roughness: 0.7 }), [0, DY - 0.31, DC + 0.38], scene); for (const x of [-0.98, 0.98]) box(0.06, DY - FLOOR, 0.8, mat(0xe3d8c0, { roughness: 0.7 }), [x, (DY + FLOOR) / 2 - 0.03, DC], scene);
const BLOT = toned(new THREE.MeshStandardMaterial({ color: 0x7a1f2b, roughness: 1 }), await loadChunk('felt'), 'vFeltP', 'feltTone()');
rbox(0.53, 0.012, 0.5, 0.005, BLOT, [0.475, DY, 0.76], scene);
// the sheet of paper: its graphite lives in a canvas that is redrawn for every frame
const PW = 0.26, PH = 0.338, PC: Vec3 = [0.37, DY + 0.0135, 0.74], PX = 640, PYX = 832, SC = PX / PW, CR = 0.045;
const cv = document.createElement('canvas'); cv.width = PX; cv.height = PYX; const lay = document.createElement('canvas'); lay.width = PX; lay.height = PYX;
const g2 = cv.getContext('2d')!, gl2 = lay.getContext('2d')!, ptex = new THREE.CanvasTexture(cv); ptex.colorSpace = THREE.SRGBColorSpace; ptex.anisotropy = 8;
{ const pm = toned(new THREE.MeshStandardMaterial({ map: ptex, roughness: 0.95 }), await loadChunk('paper'), 'vPaperP', 'paperTone()'); const p = mesh(new THREE.PlaneGeometry(PW, PH), pm, PC, scene); p.rotation.x = -PI / 2; p.castShadow = false; }
const toPx = (p: Vec3): [number, number] => [(p[0] - PC[0] + PW / 2) * SC, (p[2] - PC[2] + PH / 2) * SC];
// crumb dish on the left of the blotter, pencil tray on the right
{ const brass = mat(0xb9975a, { roughness: 0.4, metalness: 0.8 }); box(0.085, 0.004, 0.3, brass, [0.163, DY + 0.002, 0.76], scene); for (const x of [0.122, 0.204]) box(0.004, 0.012, 0.3, brass, [x, DY + 0.006, 0.76], scene); for (const z of [0.612, 0.908]) box(0.085, 0.012, 0.004, brass, [0.163, DY + 0.006, z], scene);
  box(0.07, 0.006, 0.26, oak, [0.63, DY + 0.015, 0.77], scene); for (const x of [0.597, 0.663]) box(0.006, 0.02, 0.26, oak, [x, DY + 0.022, 0.77], scene); for (const z of [0.643, 0.897]) box(0.07, 0.02, 0.006, oak, [0.63, DY + 0.022, z], scene);
  rbox(0.2, 0.02, 0.28, 0.008, mat(0x2f6f6a, { roughness: 0.8 }), [-0.72, DY + 0.01, 0.9], scene).rotation.y = 0.3;
  const cup = mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.11, 24), mat(0x4f86c6, { roughness: 0.6 }), [0.88, DY + 0.055, 0.62], scene); void cup; for (let i = 0; i < 4; i++) { const p = mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.17, 8), mat([0xe3b94f, 0xd96a5a, 0x222222, 0x6aa67a][i], { roughness: 0.6 }), [0.88 + 0.018 * Math.cos(i * 1.7), DY + 0.12, 0.62 + 0.018 * Math.sin(i * 1.7)], scene); p.rotation.z = 0.12 * Math.cos(i * 2.1); p.rotation.x = 0.12 * Math.sin(i * 2.1); } }
// soft side light from a desk lamp out of frame, plus daylight
{ const sp = new THREE.SpotLight(0xffe6bd, 2.4, 3.2, 0.8, 0.8, 1.3); sp.position.set(-0.55, DY + 0.75, 1.0); sp.target.position.set(0.37, DY, 0.74); sp.castShadow = true; sp.shadow.mapSize.set(2048, 2048); sp.shadow.bias = -0.0005; sp.shadow.radius = 7; scene.add(sp, sp.target);
  scene.add(new THREE.HemisphereLight(0xe4ecff, 0x9a8468, 0.62)); const sun = new THREE.DirectionalLight(0xf2f6ff, 1.0); sun.position.set(-2.5, 4, 3.5); sun.target.position.set(0, 0.6, 0.3); sun.castShadow = true; const c = sun.shadow.camera; c.left = -3; c.right = 3; c.top = 3; c.bottom = -3; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.radius = 5; scene.add(sun, sun.target); }
// Noor's step stool, Amina's chair
rbox(0.42, 0.3, 0.34, 0.02, oak, [0.56, FLOOR + 0.15, 0.36], scene);
const AX = -1.14, AZ = -0.62; { rbox(0.5, 0.08, 0.46, 0.03, mat(0x1f8f8a, { roughness: 0.9 }), [AX, FLOOR + 0.46, AZ], scene); rbox(0.5, 0.6, 0.06, 0.03, oakD, [AX, FLOOR + 0.8, AZ - 0.24], scene); for (const x of [-0.21, 0.21]) for (const z of [-0.2, 0.2]) box(0.045, 0.44, 0.045, oakD, [AX + x, FLOOR + 0.22, AZ + z], scene); }

// ---------- props: pencil, eraser, brush, crumbs, Amina's book
const pencil = new THREE.Group(); scene.add(pencil); { const y = mat(0xe3b94f, { roughness: 0.5 }); const b = mesh(new THREE.CylinderGeometry(0.0042, 0.0042, 0.15, 6), y, [0, 0.095, 0], pencil); void b; mesh(new THREE.ConeGeometry(0.0042, 0.02, 12), mat(0xe8c9a0, { roughness: 0.8 }), [0, 0.01, 0], pencil).rotation.x = PI; mesh(new THREE.ConeGeometry(0.0013, 0.006, 8), mat(0x33333a, { roughness: 0.4 }), [0, 0.003, 0], pencil).rotation.x = PI;
  mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.012, 12), mat(0xc9c9cf, { roughness: 0.3, metalness: 1 }), [0, 0.176, 0], pencil); mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.01, 12), mat(0xe58a9a, { roughness: 0.9 }), [0, 0.187, 0], pencil); }
const eraser = new THREE.Group(); scene.add(eraser); const EW = 0.058, EHT = 0.026, ED = 0.03;
const smudge = new THREE.MeshStandardMaterial({ color: 0x4a4348, roughness: 1, transparent: true, opacity: 0 });
{ rbox(EW, EHT, ED, 0.006, mat(0xee93a4, { roughness: 0.95 }), [0, 0, 0], eraser); const s = mesh(new THREE.BoxGeometry(EW * 0.86, 0.004, ED * 0.82), smudge, [0, -EHT / 2 + 0.0012, 0], eraser, false); void s; }
const brush = new THREE.Group(); scene.add(brush); const BRL = 0.2, hair: any[] = [];
{ rbox(0.022, 0.018, BRL, 0.008, oak, [0, 0.05, 0], brush); for (let i = 0; i < 26; i++) { const h = mesh(new THREE.BoxGeometry(0.014, 0.042, 0.0068), mat(i % 3 ? 0xe9dcc0 : 0xd8c8a4, { roughness: 1 }), [0, 0.021, -BRL / 2 + 0.008 + i * (BRL - 0.016) / 25], brush, false); h.geometry.translate(0, -0.021, 0); h.position.y = 0.042; hair.push(h); } }
const NC = 44, crumbs: { m: any; tb: number; dx: number; dz: number; s: number; off: number }[] = [];
{ const geo = new THREE.DodecahedronGeometry(1, 0); for (let i = 0; i < NC; i++) { const dark = 0.5 + 0.45 * hash(i, 3), c = new THREE.Color(0xe7a3b0).lerp(new THREE.Color(0x3c393f), dark), m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: c, roughness: 1 })); m.castShadow = true; scene.add(m);
    crumbs.push({ m, tb: 0, dx: (hash(i, 1) - 0.5) * 0.05, dz: (hash(i, 2) - 0.5) * 0.05, s: 0.0016 + 0.0022 * hash(i, 4), off: 0.004 + 0.016 * hash(i, 5) }); } }
const book = new THREE.Group(); scene.add(book); const page = new THREE.Group(); book.add(page);
{ rbox(0.3, 0.018, 0.21, 0.004, mat(0x2f7d4f, { roughness: 0.7 }), [0, 0, 0], book); box(0.28, 0.01, 0.19, mat(0xf4efe2, { roughness: 0.9 }), [0, 0.012, 0], book, false); const p = mesh(new THREE.PlaneGeometry(0.135, 0.185), new THREE.MeshStandardMaterial({ color: 0xfbf7ec, roughness: 0.9, side: THREE.DoubleSide }), [0.0675, 0, 0], page, false); p.rotation.x = -PI / 2; page.position.y = 0.019; }

// ---------- cast
const noor = buildPerson({ ...NOOR, headScale: 1.5 }), amina = buildPerson({ ...AMINA, headScale: 1.4 });
const S0: Spot = [-0.3, -0.3, 0.06, 0], N0: Spot = [0.56, FLOOR + 0.3, 0.37, 0], A0: Spot = [AX, FLOOR + 0.05, AZ + 0.04, 0.35];

// ---------- timing
const B = SHT['1B'].start, C = SHT['1C'].start, D = SHT['1D'].start, E = SHT['1E'].start;
T.d0 = 0.35; T.d1 = 2.75; T.d2 = T.d1 + 1.1; T.k1 = T.d2 + 0.9; T.k2 = T.k1 + 0.8; T.e0 = C + 0.9; T.e1 = C + 8.7; T.e2 = T.e1 + 0.9;
T.b0 = D + 3.6; T.b1 = D + 6.6; T.s0 = E + 0.3; T.s1 = E + 1.2; T.g0 = E + 2.1; T.g1 = E + 3.2; T.page = 3.55;
const IL: Record<string, [number, number, string, any]> = {}; IL.fib = [B + 0.5, C - 0.1, 'fib', { t0: B + 0.5, tG: Wd(1, 'graphite') - 0.5 }];

// ---------- the pencil, the eraser and Noor's hands, all as functions of time
const A0ANG = -2.2, START: Vec3 = add3(PC, [CR * Math.cos(A0ANG), 0, CR * Math.sin(A0ANG)]), DRAW: Vec3 = nrm([-0.32, 0.78, -0.54]), TRAYTIP: Vec3 = [0.63, DY + 0.023, 0.875], FLAT: Vec3 = nrm([0, 0.02, -1]);
const ER: Vec3 = [0.5, DY + 0.012 + EHT / 2, 0.575], EHOLD: Vec3 = [0.44, DY + 0.13, 0.62], POISE: Vec3 = add3(START, [0.005, 0.022, 0.01]);
const arc = (a: Vec3, b: Vec3, u: number, h: number): Vec3 => add3(lerp3(a, b, sm(u)), [0, 1, 0], h * Math.sin(PI * clamp01(u)));
function pencilAt(t: number) {
  if (t < T.d1) { const a = A0ANG + 2 * PI * 1.02 * clamp01((t - T.d0) / (T.d1 - T.d0 - 0.1)); return { tip: add3(PC, [CR * Math.cos(a), 0.0005, CR * Math.sin(a)]), dir: DRAW, a }; }
  const endA = A0ANG + 2 * PI * 1.02, last: Vec3 = add3(PC, [CR * Math.cos(endA), 0.0005, CR * Math.sin(endA)]);
  if (t < T.g0) { const u = clamp01((t - T.d1 - 0.1) / (T.d2 - T.d1 - 0.1)); return { tip: arc(last, TRAYTIP, u, 0.06), dir: nrm(lerp3(DRAW, FLAT, sm(u))), a: endA }; }
  const u = clamp01((t - T.g0) / (T.g1 - T.g0)); return { tip: arc(TRAYTIP, POISE, u, 0.05), dir: nrm(lerp3(FLAT, DRAW, sm(u))), a: endA };
}
function rubAt(t: number): Vec3 { const u = clamp01((t - T.e0) / (T.e1 - T.e0)), b = A0ANG + 2 * PI * 1.14 * u, s = 0.019 * Math.sin(2 * PI * 2.5 * (t - T.e0)) * Math.min(1, (T.e1 - t) / 0.4 + 0.2);
  return [PC[0] + CR * Math.cos(b) - Math.sin(b) * s, PC[1] + EHT / 2 + 0.0005, PC[2] + CR * Math.sin(b) + Math.cos(b) * s]; }
function eraserAt(t: number): { p: Vec3; press: number; tilt: number } {
  if (t < T.k1) return { p: ER, press: 0, tilt: 0 };
  if (t < C + 0.2) return { p: arc(ER, EHOLD, (t - T.k1) / (T.k2 - T.k1), 0.02), press: 0, tilt: 0.5 * ramp(t, T.k1, T.k2) };
  if (t < T.e0) { const u = (t - C - 0.2) / (T.e0 - C - 0.2); return { p: arc(EHOLD, rubAt(T.e0), u, 0.0), press: 0, tilt: 0.5 * (1 - sm(u)) }; }
  if (t < T.e1) return { p: rubAt(t), press: 0.6 + 0.4 * Math.abs(Math.cos(2 * PI * 2.5 * (t - T.e0))), tilt: 0 };
  if (t < T.s0) return { p: arc(rubAt(T.e1), EHOLD, (t - T.e1) / (T.e2 - T.e1), 0.01), press: 0, tilt: 0.9 * ramp(t, T.e1, T.e2) };
  const u = clamp01((t - T.s0) / (T.s1 - T.s0)); return { p: arc(EHOLD, ER, u, 0.015), press: u > 0.97 ? 0.3 * Math.exp(-(t - T.s1) * 14) : 0, tilt: 0.9 * (1 - sm(u)) };
}
const PGRIP = (t: number): Vec3 => { const q = pencilAt(t); return add3(add3(q.tip, q.dir, 0.075), [0, 0.012, -0.02]); }, EGRIP = (t: number): Vec3 => add3(eraserAt(t).p, [0.0, 0.03, -0.035]);
function noorRight(t: number): Vec3 {
  if (t < T.d2) return PGRIP(t);
  if (t < T.k1) return arc(PGRIP(T.d2), EGRIP(T.k1), (t - T.d2 - 0.1) / (T.k1 - T.d2 - 0.15), 0.05);
  if (t < T.s1 + 0.1) return EGRIP(t);
  if (t < T.g0) return arc(EGRIP(T.s1), PGRIP(T.g0), (t - T.s1 - 0.1) / (T.g0 - T.s1 - 0.2), 0.05);
  return PGRIP(t);
}
const ANCH: Vec3 = [0.475, DY + 0.04, 0.8];
// ---------- crumbs: shed where the eraser is, roll a little, rest, then go ahead of the brush into the dish
for (let i = 0; i < NC; i++) crumbs[i].tb = T.e0 + 0.5 + (i + hash(i, 6) * 0.8) / NC * (T.e1 - T.e0 - 0.7);
const brushX = (t: number) => t < T.b0 ? 9 : 0.5 - 0.296 * ramp(t, T.b0, T.b1) + 0.006 * Math.sin((t - T.b0) * 9) * (t < T.b1 ? 1 : 0);
function crumbAt(i: number, t: number): Vec3 | null { const c = crumbs[i]; if (t < c.tb) return null; const o = rubAt(c.tb), u = 1 - Math.exp(-(t - c.tb) * 7);
  let x = o[0] + c.dx * u, z = o[2] + c.dz * u; const bx = brushX(t) - c.off; let y = PC[1] + c.s * 0.8 + 0.006 * Math.max(0, 1 - (t - c.tb) * 6);
  if (bx < x) { x = Math.max(0.135 + c.off * 2.6, bx); z += (0.76 - z) * 0.25 * clamp01((o[0] + c.dx - x) / 0.2); }
  if (x < 0.208) y = DY + 0.004 + c.s * 0.8 + (PC[1] - DY - 0.004) * clamp01((x - 0.196) / 0.012);
  return [x, y, z]; }
const DARKEST = (() => { let k = 0; for (let i = 0; i < NC; i++) if (crumbs[i].tb < T.e1 - 2 && hash(i, 3) > hash(k, 3)) k = i; return k; })();

// ---------- the paper's graphite: the drawn arc, rubbed away along the eraser's actual path, with a faint trace left
function paint(t: number) {
  const q = pencilAt(Math.min(t, T.d1)), c = toPx(PC), r = CR * SC; gl2.globalCompositeOperation = 'source-over'; gl2.clearRect(0, 0, PX, PYX); gl2.lineCap = 'round';
  const seg = 0.05; for (let a = A0ANG, i = 0; a < q.a; a += seg, i++) { const b = Math.min(q.a, a + seg + 0.01); gl2.strokeStyle = `rgba(58,58,66,${(0.62 + 0.3 * hash(i, 7)).toFixed(2)})`; gl2.lineWidth = 4.2 + 1.6 * hash(i, 8); gl2.beginPath(); gl2.arc(c[0], c[1], r + (hash(i, 9) - 0.5) * 1.2, a, b); gl2.stroke(); }
  if (t > T.e0) { gl2.globalCompositeOperation = 'destination-out'; const end = Math.min(t, T.e1); for (let s = T.e0; s <= end; s += 1 / 48) { const p = toPx(rubAt(s)), g = gl2.createRadialGradient(p[0], p[1], 2, p[0], p[1], 40); g.addColorStop(0, 'rgba(0,0,0,0.085)'); g.addColorStop(0.55, 'rgba(0,0,0,0.05)'); g.addColorStop(1, 'rgba(0,0,0,0)'); gl2.fillStyle = g; gl2.fillRect(p[0] - 42, p[1] - 42, 84, 84); } }
  g2.globalAlpha = 1; g2.fillStyle = '#fbf8ef'; g2.fillRect(0, 0, PX, PYX);
  const done = ramp(t, T.e0, T.e1); if (done > 0) { g2.globalAlpha = 0.1 * done; g2.strokeStyle = '#55555e'; g2.lineWidth = 4; g2.beginPath(); g2.arc(c[0], c[1], r, A0ANG, A0ANG + 2 * PI * 1.02 * Math.min(1, done * 1.14)); g2.stroke();        // the trace and slight scuffing that stay
    g2.globalAlpha = 0.05 * done; g2.strokeStyle = '#8a8478'; g2.lineWidth = 46; g2.beginPath(); g2.arc(c[0], c[1], r, A0ANG, A0ANG + 2 * PI * Math.min(1, done * 1.14)); g2.stroke(); }
  g2.globalAlpha = 1; g2.drawImage(lay, 0, 0); ptex.needsUpdate = true;
}
const Yv = new THREE.Vector3(0, 1, 0);
function props(t: number, X: Extra) {
  paint(t); const q = pencilAt(t); pencil.position.copy(V(q.tip)); pencil.quaternion.setFromUnitVectors(Yv, V(q.dir));
  const e = eraserAt(t); eraser.position.copy(V(e.p)); eraser.rotation.set(-e.tilt, 0.35, 0); eraser.scale.set(1 + 0.05 * e.press, 1 - 0.1 * e.press, 1 + 0.05 * e.press); eraser.position.y -= EHT * 0.05 * e.press; smudge.opacity = 0.75 * ramp(t, T.e0 + 0.5, T.e1);
  for (let i = 0; i < NC; i++) { const p = crumbAt(i, t), c = crumbs[i]; c.m.visible = !!p; if (p) { c.m.position.set(p[0], p[1], p[2]); c.m.scale.set(c.s * 1.5, c.s * 0.8, c.s * 1.1); c.m.rotation.set(i, (p[0] + p[2]) * 300, i * 2.1); } }
  // brush: rests on the desk, then sweeps under Santa's left hand; bristles bend back while they drag
  const bx = brushX(t), sweeping = t >= T.b0 - 1.2, up = ramp(t, T.b0 - 1.2, T.b0 - 0.2), down = 1 - ramp(t, T.b1 + 0.3, T.b1 + 1.0);
  const BR0: Vec3 = [-0.06, DY + 0.0, 0.78], bp: Vec3 = sweeping ? [Math.min(0.5, bx === 9 ? 0.5 : bx), PC[1] + 0.004 + 0.05 * (1 - up) * 0 + 0.03 * (1 - down), 0.745] : BR0;
  const pos = sweeping ? lerp3(add3(BR0, [0, 0.0, 0]), bp, up) : BR0; if (sweeping && up < 1) pos[1] += 0.07 * Math.sin(PI * up);
  brush.position.copy(V(pos)); brush.rotation.set(0, sweeping ? 0 : 0.5, 0); const drag = t > T.b0 && t < T.b1 ? 0.5 * Math.sin(PI * ramp(t, T.b0, T.b1)) + 0.12 : 0; for (const h of hair) h.rotation.z = -drag;
  // Amina's book, with one page turned once
  book.position.set(AX + 0.13, FLOOR + 0.98, AZ + 0.33); book.rotation.set(0.75, 0.35, 0); page.rotation.z = PI * ramp(t, T.page, T.page + 0.9);
  const bw = (dx: number): Vec3 => { const v = new THREE.Vector3(dx, -0.02, 0.06).applyEuler(book.rotation).add(book.position); return [v.x, v.y, v.z]; };
  const turn = fio(t, T.page - 0.5, T.page + 1.0, 0.35); X.A = { h0: lerp3(bw(-0.14), bw(0.02), 0), h1: lerp3(bw(0.14), add3(bw(0.1), [0, 0.06, 0]), turn), sit: 1 };
  const aw = fio(t, C + 0.2, T.e1 + 0.5, 0.45); X.N = { h0: noorRight(t), h1: ANCH, w1: aw, lean: 0.16 + 0.1 * fio(t, T.e0 - 0.4, T.e1, 0.5) };
}
const brushGrip = (t: number): Hand | null => { const w = ramp(t, T.b0 - 1.5, T.b0 - 0.9) * (1 - ramp(t, T.b1 + 0.9, T.b1 + 1.6)); if (w < 0.01) return null; const b = brush.position;
  return { pos: [b.x, b.y + 0.05 + 0.165, b.z + 0.035], f: nrm([0, -1, -0.2]), n: nrm([0, -0.2, 1]), curl: [0.5, 0.5, 0.75, 0.85, 0.9], w, pole: [0.9, -0.5, -0.3] } as Hand; };

// ---------- cameras and shots
const MAC: Cam = [0.37, 1.24, 1.26, 0.372, 0.635, 0.735, 30], MED: Cam = [0.5, 1.55, 4.9, 0.14, 0.92, 0.4, 32], FACE: Cam = [0.1, 1.32, 3.5, -0.24, 1.1, 0.1, 24], RUB: Cam = [0.3, 1.1, 1.38, 0.375, 0.635, 0.74, 28],
  CRM: Cam = [0.26, 0.82, 1.2, 0.36, 0.635, 0.75, 17], SWEEP: Cam = [0.02, 1.3, 1.7, 0.3, 0.66, 0.74, 30], TWO: Cam = [0.45, 1.4, 3.7, 0.16, 0.95, 0.4, 30], WIDE: Cam = [0.1, 1.6, 5.4, -0.2, 0.85, 0.2, 42];
const stay = (): Record<string, Spot> => ({ S: S0, N: N0, A: A0 });
const SD: Record<string, Shot> = {
  '1A': { place: stay, focus: 'CAM', ins: [[0, T.d1 + 0.25, MAC], [T.d1 + 0.25, Wd(0, 'eraser') - 0.25, WIDE], [Wd(0, 'eraser') - 0.25, Wd(0, 'But') - 0.2, TWO], [Wd(0, 'But') - 0.2, 999, FACE]],
    ov: [['S', 0, Wd(0, 'But') - 0.45, 'PAPER']], act(t: number, p: Pose) { const a = fio(t, Wd(0, 'But') - 0.1, LE(0), 0.4); p.browL += 0.5 * a; p.browR += 0.1 * a; } },
  '1B': { place: stay, focus: 'CAM', ins: [[B, 999, MED]] },
  '1C': { place: stay, focus: 'CAM', ins: [[C, C + 4.6, RUB], [C + 4.6, C + 6.8, TWO], [C + 6.8, 999, RUB]], ov: [['S', C, D, 'PAPER']] },
  '1D': { place: stay, focus: 'CAM', ins: [[D, D + 2.6, CRM], [D + 2.6, T.b0 - 0.5, TWO], [T.b0 - 0.5, T.b1 + 0.7, SWEEP], [T.b1 + 0.7, 999, FACE]], ov: [['S', D, T.b1 + 0.5, 'CRUMB']],
    act(t: number, p: Pose) { const l = fio(t, D + 0.2, T.b1 + 0.6, 0.6); p.lean = [0.16 * l, 0, 0]; p.head[0] += 0.1 * l; } },
  '1E': { place: stay, focus: 'CAM', ins: [[E, T.g1 + 0.5, TWO], [T.g1 + 0.5, LE(4) + 0.3, MAC], [LE(4) + 0.3, 999, FACE]], ov: [['S', E, LS(4) - 0.1, 'PAPER'], ['S', T.g0, T.g1 + 0.3, 'PAPER']],
    act(t: number, p: Pose) { p.smile += 0.35 * ramp(t, T.g0, T.g1); const n = fio(t, T.g1 + 0.1, T.g1 + 0.9, 0.3); p.head[0] += 0.12 * n; } },
};
for (const k in SD) { const a = SD[k].act; SD[k].act = (t, p, X, sh) => { a?.(t, p, X, sh); const g = brushGrip(t); if (g) X.Lw = g; }; (SD[k].ov ??= []).push(['N', 0, 999, 'PAPER'], ['A', 0, 999, 'BOOK']); }

// ---------- the enlarged diagram (SVG, styled and animated from eraser.css)
const go = (name: string, t: number, t0: number, dur: number) => `style="animation-name:${name};animation-duration:${dur.toFixed(3)}s;animation-delay:${(-(t - t0)).toFixed(3)}s;"`;
function illustration(_name: string, t: number, c: any): string {
  let b = txt(540, 420, 'the paper surface, greatly enlarged', 30, 0.85, 'middle', '#b9c6ff') + `<defs><clipPath id="sheet"><rect x="150" y="470" width="780" height="600" rx="18"/></clipPath></defs><rect class="sheet" x="150" y="470" width="780" height="600" rx="18"/><g clip-path="url(#sheet)">`;
  for (let i = 0; i < 26; i++) { const x = 120 + 840 * hash(i, 11), y = 450 + 640 * hash(i, 12), a = PI * hash(i, 13), L = 150 + 120 * hash(i, 14), dx = Math.cos(a) * L, dy = Math.sin(a) * L, k = 40 * (hash(i, 15) - 0.5);
    b += `<path class="fibre${i % 3 ? '' : ' top'} go" ${go('fibre-in', t, c.t0 + i * 0.02, 0.4)} d="M${(x - dx).toFixed(0)} ${(y - dy).toFixed(0)} Q${(x + k).toFixed(0)} ${(y - k).toFixed(0)} ${(x + dx).toFixed(0)} ${(y + dy).toFixed(0)}"/>`; }
  const N = 70, span = 2.6; for (let i = 0; i < N; i++) { const u = i / (N - 1), x = 210 + 560 * u + 46 * (hash(i, 16) - 0.5), y = 600 + 300 * u + 70 * (hash(i, 17) - 0.5), w = 7 + 10 * hash(i, 18), h = 5 + 7 * hash(i, 19);
    b += `<rect class="fleck${i % 4 ? '' : ' b'} go" ${go('fleck-land', t, c.tG + u * span, 0.35)} x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" rx="2" transform="rotate(${(90 * hash(i, 20)).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})"/>`; }
  const tipO = fio(t, c.tG - 0.3, c.tG + span + 0.5, 0.3);
  b += `</g><g opacity="${tipO.toFixed(2)}"><g class="go" ${go('tip-travel', t, c.tG, span)} style="animation-timing-function:linear"><g transform="translate(206 584) rotate(32)"><polygon class="tiplead" points="0,0 -9,-26 9,-26"/><polygon class="tipwood" points="-9,-26 9,-26 26,-84 -26,-84"/><rect class="tipbody" x="-26" y="-230" width="52" height="146"/></g></g></g>`;
  const l1 = on(t, c.t0 + 0.8, 0.4), l2 = on(t, c.tG + 0.9, 0.4);
  b += lead(330, 1010, 300, 1130, l1) + txt(300, 1180, 'paper fibres', 36, l1) + lead(700, 860, 760, 1130, l2, '#ffd84a') + txt(760, 1180, 'graphite particles', 36, l2, 'middle', '#ffd84a');
  b += txt(540, 1270, 'Enlarged representation, not to scale.', 30, 0.85, 'middle', '#b9c6ff');
  return card('What a pencil leaves behind', b, foot('Graphite sits on and among the fibres', l2));
}
await F.run({ scene, cast: { N: { p: noor, scale: 0.78, hh: 1.26, rest: [[-0.12, 0.8, 0.14], [0.12, 0.8, 0.14]] }, A: { p: amina, hh: 1.3, sit: 1 } }, hhS: 1.5, SD, IL, illustration, props,
  camFor: (): Cam => MED, focus: 'CAM', targets: { PAPER: (): Vec3 => PC, CRUMB: (): Vec3 => crumbAt(DARKEST, Math.max(T.e1, 0)) ?? PC, BOOK: (): Vec3 => [book.position.x, book.position.y, book.position.z] }, GT: { 0: -1, 5: -1 }, seed: 31, bloom: 0.04, envI: 0.45,
  KEYW: /^(mark|eraser|graphite|disappeared|particles|fibres|crumbs|dark|travelled|location|chance|damage)$/, cues: {} });
