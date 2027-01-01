// "Why Does Salt Help Ice Melt in Some Conditions?" - Short for 7 January 2027.
// Santa salts one of two equal ice samples at an indoor experiment table; Noor notes what she sees in a labelled time-lapse.
import { initFilm, THREE, type Cam, type Shot, type Spot, type Vec3, type Pose, type Extra, type Hand } from './film.js';
import { mat, mesh, box, rbox } from './world.js';
import { buildPerson, NOOR } from './people.js';
import { card, foot, txt, on } from './ill.js';
import { loadChunk, toned } from './glsl.js';

const F = await initFilm('salt', {});
const { LS, LE, Wd, sm, clamp01, SHT, T, PI, nrm, fio } = F;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xbfd3ea);
const V = (a: Vec3) => new THREE.Vector3(a[0], a[1], a[2]);
const add3 = (a: Vec3, b: Vec3, k = 1): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const lerp3 = (a: Vec3, b: Vec3, u: number): Vec3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const ramp = (t: number, a: number, b: number) => sm(clamp01((t - a) / (b - a)));
const hash = (i: number, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 1.3) * 43758.5453; return x - Math.floor(x); };
const arc = (a: Vec3, b: Vec3, u: number, h: number): Vec3 => add3(lerp3(a, b, sm(clamp01(u))), [0, 1, 0], h * Math.sin(PI * clamp01(u)));
function label(w: number, h: number, lines: [string, number, string][], bg = '#fffaf0') { const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w); const g = c.getContext('2d')!; g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = '#2a2f3a'; g.lineWidth = 8; g.strokeRect(6, 6, c.width - 12, c.height - 12); g.textAlign = 'center';
  lines.forEach(([s, size, col], i) => { g.fillStyle = col; g.font = `700 ${size}px Fredoka, sans-serif`; g.fillText(s, 256, c.height * (i + 1) / (lines.length + 1) + size * 0.35); }); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return new THREE.MeshStandardMaterial({ map: tx, roughness: 0.8 }); }

// ---------- the room: cream wall, cool window, oak table with a grey mat
const FLOOR = -0.42, DY = 0.62, DC = 0.98, oakD = mat(0x6e4826, { roughness: 0.6 });
{ const wall = mat(0xf0e8d6, { roughness: 1 }); box(6, 0.04, 6, mat(0x8f8a80, { roughness: 0.9 }), [0, FLOOR - 0.02, 0], scene);
  box(1.5, 3.2, 0.1, wall, [-2.15, FLOOR + 1.6, -1.45], scene); box(3.6, 3.2, 0.1, wall, [1.5, FLOOR + 1.6, -1.45], scene); box(1.1, 1.0, 0.1, wall, [-0.85, FLOOR + 0.5, -1.45], scene); box(1.1, 0.75, 0.1, wall, [-0.85, FLOOR + 2.83, -1.45], scene);
  const fr = mat(0xf7f4ec, { roughness: 0.6 }); for (const x of [-1.4, -0.3]) box(0.07, 1.5, 0.14, fr, [x, FLOOR + 1.72, -1.45], scene); for (const y of [1.0, 2.45]) box(1.17, 0.07, 0.14, fr, [-0.85, FLOOR + y, -1.45], scene);
  box(0.04, 1.4, 0.06, fr, [-0.85, FLOOR + 1.72, -1.45], scene); box(14, 0.1, 6, mat(0xdfe6ea, { roughness: 1 }), [-1, FLOOR + 0.15, -5], scene, false); box(14, 5, 0.2, mat(0xb9c4cc, { roughness: 1 }), [-1, FLOOR + 2.4, -8], scene, false);
  for (let r = 0; r < 3; r++) { box(1.7, 0.04, 0.26, oakD, [1.25, FLOOR + 1.05 + r * 0.5, -1.27], scene); for (let i = 0; i < 5; i++) rbox(0.2 + 0.08 * hash(i + r * 5, 1), 0.18 + 0.14 * hash(i + r * 5, 2), 0.2, 0.015, mat([0x4f86c6, 0xf0e6d2, 0x6aa67a, 0xe3b94f, 0x8fa3b8][(i + r) % 5], { roughness: 0.8 }), [0.55 + i * 0.34, FLOOR + 1.19 + r * 0.5, -1.27], scene); } }
const OAK = toned(new THREE.MeshStandardMaterial({ color: 0xa8773f, roughness: 0.5 }), await loadChunk('oak'), 'vOakP', 'oakTone()');
rbox(2.1, 0.06, 0.86, 0.02, OAK, [0, DY - 0.03, DC], scene); box(2.0, 0.5, 0.04, oakD, [0, DY - 0.31, DC + 0.38], scene); for (const x of [-0.98, 0.98]) box(0.06, DY - FLOOR, 0.8, oakD, [x, (DY + FLOOR) / 2 - 0.03, DC], scene);
const MATY = DY + 0.012; rbox(0.72, 0.012, 0.5, 0.005, toned(new THREE.MeshStandardMaterial({ color: 0x7d838c, roughness: 1 }), await loadChunk('felt'), 'vFeltP', 'feltTone()'), [-0.16, DY, 0.96], scene);
{ scene.add(new THREE.HemisphereLight(0xdfeaff, 0x9a8a70, 0.75)); const sun = new THREE.DirectionalLight(0xe6f0ff, 1.7); sun.position.set(-3.2, 3.8, 2.4); sun.target.position.set(0, 0.6, 0.7); sun.castShadow = true; const c = sun.shadow.camera; c.left = -3; c.right = 3; c.top = 3; c.bottom = -3; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.radius = 6; scene.add(sun, sun.target);
  const fill = new THREE.DirectionalLight(0xfff0dc, 0.5); fill.position.set(3, 2.5, 4); scene.add(fill); }
rbox(0.42, 0.3, 0.34, 0.02, mat(0x9a6b3c, { roughness: 0.55 }), [0.66, FLOOR + 0.15, 0.36], scene);                    // Noor's step stool

// ---------- two trays, two equal ice samples, meltwater, the salt dish and spoon
const TW = 0.2, TD = 0.17, TZ = 0.95, XB = -0.17, XA = 0.055, FY = MATY + 0.008, IH = 0.042, IW = 0.085, ID = 0.065, blue = mat(0x3f7fc4, { roughness: 0.45 });
const ICE = () => toned(new THREE.MeshPhysicalMaterial({ color: 0xdff1fb, roughness: 0.22, transparent: true, opacity: 0.82, clearcoat: 0.6 }), ICESRC, 'vIceP', 'iceTone()'), ICESRC = await loadChunk('ice');
const waterM = () => new THREE.MeshPhysicalMaterial({ color: 0xbfe2f4, roughness: 0.03, transparent: true, opacity: 0.55, clearcoat: 1, depthWrite: false });
function tray(x: number, tag: string, sub: string) { const g = new THREE.Group(); g.position.set(x, MATY, TZ); scene.add(g); box(TW, 0.008, TD, blue, [0, 0.004, 0], g); for (const s of [-1, 1]) { box(0.008, 0.024, TD, blue, [s * (TW / 2 - 0.004), 0.012, 0], g); box(TW, 0.024, 0.008, blue, [0, 0.012, s * (TD / 2 - 0.004)], g); }
  const ice = rbox(IW, IH, ID, 0.008, ICE(), [0, 0.008 + IH / 2, -0.025], g); const pool = mesh(new THREE.BoxGeometry(TW - 0.02, 0.003, 1), waterM(), [0, 0.0098, 0], g, false), chan = mesh(new THREE.BoxGeometry(0.014, 0.0025, 1), waterM(), [0.012, 0.0095, 0], g, false), wet = mesh(new THREE.BoxGeometry(1, 0.0015, 1), waterM(), [0, 0, 0], g, false);
  const l = mesh(new THREE.PlaneGeometry(0.11, 0.05), label(0.11, 0.05, [[tag, 84, '#2a2f3a'], [sub, 60, '#7a1420']]), [0, 0.03, TD / 2 + 0.035], g, false); l.rotation.x = -0.5; return { g, ice, pool, chan, wet }; }
const TB = tray(XB, 'B', 'salt added'), TA = tray(XA, 'A', 'no salt');
const DISH: Vec3 = [-0.43, MATY, 0.92]; { const w = mat(0xfbfaf6, { roughness: 0.3 }); mesh(new THREE.CylinderGeometry(0.055, 0.04, 0.03, 32), w, [DISH[0], MATY + 0.015, DISH[2]], scene); const s = mesh(new THREE.SphereGeometry(0.046, 24, 12, 0, 6.3, 0, PI / 2), mat(0xffffff, { roughness: 1 }), [DISH[0], MATY + 0.024, DISH[2]], scene); s.scale.y = 0.45;
  const l = mesh(new THREE.PlaneGeometry(0.1, 0.045), label(0.1, 0.045, [['SALT', 110, '#2a2f3a']]), [DISH[0], MATY + 0.028, DISH[2] + 0.1], scene, false); l.rotation.x = -0.5; }
const spoon = new THREE.Group(); scene.add(spoon); { const st = mat(0xc9ccd2, { roughness: 0.25, metalness: 1 }); box(0.011, 0.003, 0.1, st, [0, 0, 0.045], spoon); const b = mesh(new THREE.SphereGeometry(0.02, 20, 12, 0, 6.3, PI / 2, PI / 2), st, [0, 0.006, 0.108], spoon); b.scale.set(1, 0.45, 1.25); (b.material as any).side = THREE.DoubleSide; }
const NG = 46, grainM = mat(0xffffff, { roughness: 0.6 }), grains: any[] = []; for (let i = 0; i < NG; i++) { const m = mesh(new THREE.BoxGeometry(1, 1, 1), grainM, [0, 0, 0], scene); grains.push(m); }
// cloth and the drips it wipes; Noor's notebook and pencil
const cloth = rbox(0.16, 0.014, 0.12, 0.006, mat(0xe9c46a, { roughness: 1 }), [0, 0, 0], scene), drips: any[] = []; for (let i = 0; i < 5; i++) { const d = mesh(new THREE.CylinderGeometry(1, 1, 0.002, 18), waterM(), [0.215 + i * 0.026 + 0.008 * hash(i, 1), DY + 0.0015, 0.765 + 0.05 * hash(i, 2)], scene, false); d.scale.set(0.007 + 0.005 * hash(i, 3), 1, 0.006 + 0.004 * hash(i, 4)); (d.material as any).opacity = 0.4; drips.push(d); }
const NBK: Vec3 = [0.6, DY + 0.012, 0.78], ncv = document.createElement('canvas'); ncv.width = 512; ncv.height = 400; const ng = ncv.getContext('2d')!, ntex = new THREE.CanvasTexture(ncv); ntex.colorSpace = THREE.SRGBColorSpace; ntex.anisotropy = 8;
{ rbox(0.25, 0.012, 0.2, 0.004, mat(0xe76f51, { roughness: 0.8 }), [NBK[0], DY + 0.006, NBK[2]], scene); const p = mesh(new THREE.PlaneGeometry(0.235, 0.185), new THREE.MeshStandardMaterial({ map: ntex, roughness: 0.9 }), [NBK[0], DY + 0.0125, NBK[2]], scene, false); p.rotation.x = -PI / 2; }
const pencil = new THREE.Group(); scene.add(pencil); { mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.15, 6), mat(0x27407a, { roughness: 0.5 }), [0, 0.095, 0], pencil); mesh(new THREE.ConeGeometry(0.004, 0.02, 10), mat(0xe8c9a0, { roughness: 0.8 }), [0, 0.01, 0], pencil).rotation.x = PI; }

// ---------- cast
const noor = buildPerson({ ...NOOR, headScale: 1.5 });
const S0: Spot = [-0.22, -0.3, 0.12, 0], N0: Spot = [0.66, FLOOR + 0.3, 0.38, 0];

// ---------- timing
const B = SHT['1B'].start, C = SHT['1C'].start, D = SHT['1D'].start, E = SHT['1E'].start;
T.tilt0 = 1.0; T.tilt1 = 1.55; T.back = 3.0; T.put0 = B + 0.3; T.put1 = B + 1.5; T.rel = B + 1.75; T.tl0 = D + 0.9; T.tl1 = D + 7.4; T.wr0 = D + 8.0; T.wr1 = E - 0.4; T.w0 = E + 1.2; T.w1 = E + 3.4;
const IL: Record<string, [number, number, string, any]> = {}; IL.surf = [B + 2.3, C - 0.05, 'surf', { t0: B + 2.3 }]; IL.cmp = [C, D - 0.1, 'cmp', { t0: C }];

// ---------- states as functions of time
const HOLD: Vec3 = [XB, 0.79, 0.84], INDISH: Vec3 = [DISH[0] + 0.015, MATY + 0.05, DISH[2] - 0.105];
const spoonAt = (t: number) => { const u = clamp01((t - T.put0) / (T.put1 - T.put0)); return { p: arc(HOLD, INDISH, u, 0.04), roll: 1.35 * (ramp(t, T.tilt0, T.tilt1) - ramp(t, T.back - 0.5, T.back)), pitch: 0.32 * sm(u) }; };
const melt = (t: number) => clamp01((t - T.tl0) / (T.tl1 - T.tl0));                                                    // progress of the labelled time-lapse
const iceTop = (m: number) => MATY + 0.008 + IH * (1 - 0.5 * m);
function grainAt(i: number, t: number): { p: Vec3; s: number } {
  const s0 = 0.0028 + 0.0018 * hash(i, 1), ang = 6.283 * hash(i, 2), rr = 0.012 * Math.sqrt(hash(i, 3)), tf = T.tilt0 + 0.25 + 0.75 * hash(i, 4), rest: Vec3 = [XB + (hash(i, 5) - 0.5) * IW * 0.72, 0, TZ - 0.025 + (hash(i, 6) - 0.5) * ID * 0.7];
  if (t < tf) { const sp = spoonAt(t), loc = new THREE.Vector3(rr * Math.cos(ang), 0.006 + s0 * 0.5, 0.108 + rr * Math.sin(ang)).applyEuler(new THREE.Euler(0, 0, sp.roll * clamp01((t - T.tilt0) / (tf - T.tilt0)) * 0.6)); return { p: [sp.p[0] + loc.x, sp.p[1] + loc.y, sp.p[2] + loc.z], s: s0 }; }
  const from: Vec3 = [HOLD[0] - 0.018, HOLD[1] - 0.004, HOLD[2] + 0.108], top = iceTop(melt(t)) + s0 * 0.5, fall = 0.2, dt = t - tf;
  if (dt < fall) { const u = dt / fall; return { p: [from[0] + (rest[0] - from[0]) * u, from[1] + (top - from[1]) * u * u, from[2] + (rest[2] - from[2]) * u], s: s0 }; }
  const bt = dt - fall, bounce = bt < 0.22 ? 0.011 * Math.sin(PI * bt / 0.22) * (0.5 + hash(i, 7)) : bt < 0.36 ? 0.003 * Math.sin(PI * (bt - 0.22) / 0.14) : 0;
  return { p: [rest[0] + 0.004 * clamp01(bt / 0.3) * (hash(i, 8) - 0.5), top + bounce - 0.0006 * clamp01(bt - 0.4), rest[2]], s: s0 * (1 - 0.92 * clamp01((melt(t) - 0.05 * hash(i, 9)) * 2.4)) };                     // in the time-lapse the grains dissolve away
}
const NOTES = ['A (no salt):', 'a little meltwater', 'B (salt added):', 'clearly more meltwater'];
function notebook(t: number) { const g = ng; g.fillStyle = '#fdfbf3'; g.fillRect(0, 0, 512, 400); g.strokeStyle = '#c9d6ea'; g.lineWidth = 2; for (let y = 70; y < 400; y += 78) { g.beginPath(); g.moveTo(20, y + 14); g.lineTo(492, y + 14); g.stroke(); }
  g.fillStyle = '#27407a'; g.font = '600 40px Fredoka, sans-serif'; g.textAlign = 'left'; const u = clamp01((t - T.wr0) / (T.wr1 - T.wr0)) * 4; NOTES.forEach((s, i) => { const k = clamp01(u - i); if (k <= 0) return; g.save(); g.beginPath(); g.rect(0, i * 78 + 20, 30 + (g.measureText(s).width + 10) * k, 78); g.clip(); g.fillText(s, 30, 70 + i * 78); g.restore(); }); ntex.needsUpdate = true; return u; }
const Yv = new THREE.Vector3(0, 1, 0);
function props(t: number, X: Extra) {
  const sp = spoonAt(t); spoon.position.copy(V(sp.p)); spoon.rotation.set(-sp.pitch, 0, sp.roll);
  for (let i = 0; i < NG; i++) { const q = grainAt(i, t); grains[i].position.copy(V(q.p)); grains[i].scale.setScalar(Math.max(1e-5, q.s)); grains[i].rotation.set(i, i * 1.7, i * 0.6); }
  const m = melt(t); for (const [Tr, k] of [[TB, 1], [TA, 0.22]] as [any, number][]) { const mk = m * k, sxz = 1 - 0.42 * mk; Tr.ice.scale.set(sxz, 1 - 0.5 * mk, sxz); Tr.ice.position.y = 0.008 + IH * (1 - 0.5 * mk) / 2;
    const wetS = ramp(t, T.tilt1 + 0.6, T.tilt1 + 2.5) * (k === 1 ? 1 : 0) + mk; Tr.wet.visible = wetS > 0.01; Tr.wet.scale.set(IW * (0.5 + 0.75 * Math.min(1, wetS + mk)), 1, ID * (0.5 + 0.75 * Math.min(1, wetS + mk))); Tr.wet.position.set(0, 0.0088, -0.025);
    const ch = clamp01(mk * 4), pl = clamp01((mk - 0.12) / 0.88), front = TD / 2 - 0.009; Tr.chan.visible = ch > 0.01; Tr.chan.scale.z = Math.max(0.001, ch * (front + 0.005)); Tr.chan.position.z = 0.0 + ch * (front + 0.005) / 2 - 0.005;                       // a channel runs from the sample down the tray's slight slope, then a pool grows back from the front rim
    Tr.pool.visible = pl > 0.01; Tr.pool.scale.z = Math.max(0.001, pl * 0.075); Tr.pool.position.z = front - pl * 0.075 / 2; Tr.pool.position.y = 0.0098 + 0.0015 * pl; }
  const u = notebook(t), row = Math.min(3.999, u), ri = Math.floor(row), rx = row - ri, writing = t > T.wr0 - 0.8 && t < T.wr1 + 0.5;
  const tip: Vec3 = writing ? [NBK[0] - 0.105 + 0.19 * (u >= 4 ? 1 : rx), DY + 0.013 + 0.002 * Math.abs(Math.sin(t * 19)), NBK[2] - 0.062 + ri * 0.036 + 0.004 * Math.sin(t * 23)] : [NBK[0] + 0.14, DY + 0.016, NBK[2] + 0.02];
  const dir: Vec3 = writing ? nrm([-0.3, 0.8, -0.5]) : nrm([0.1, 0.02, -1]); pencil.position.copy(V(tip)); pencil.quaternion.setFromUnitVectors(Yv, V(dir));
  const nw = fio(t, T.wr0 - 0.8, T.wr1 + 0.5, 0.45); X.N = { h0: add3(add3(tip, dir, 0.075), [0, 0.012, -0.02]), w0: nw, h1: [NBK[0] + 0.1, DY + 0.04, NBK[2] + 0.05], w1: nw, lean: 0.14 * nw };
  const wu = clamp01((t - T.w0) / (T.w1 - T.w0)), cx = 0.4 - 0.17 * sm(wu), cz = 0.79; cloth.position.set(cx, DY + 0.008, cz); cloth.rotation.y = 0.15 * Math.sin(wu * 9); drips.forEach(d => { d.visible = d.position.x < cx - 0.06; });
}
const pinch = (P: Vec3, w: number, side: number, closed = 1): Hand => ({ pos: add3(P, [0, 0.165, 0.035]), f: nrm([0, -1, -0.2]), n: nrm([0, -0.2, 1]), curl: [0.25 + 0.3 * closed, 0.2 + 0.3 * closed, 0.85, 0.9, 0.9], w, pole: [side * 0.9, -0.5, -0.3] } as Hand);

// ---------- cameras and shots
const MAC: Cam = [-0.05, 1.0, 1.72, XB, 0.72, 0.93, 22], MED: Cam = [0.1, 1.45, 4.4, -0.18, 0.96, 0.4, 32], FACE: Cam = [0.0, 1.32, 3.5, -0.22, 1.1, 0.2, 24], DISHC: Cam = [-0.2, 1.2, 2.3, -0.32, 0.72, 0.9, 30],
  TRAYS: Cam = [-0.06, 1.95, 1.8, -0.057, 0.64, 0.99, 30], NOORC: Cam = [0.5, 1.5, 2.25, 0.62, 0.84, 0.66, 34], WIPE: Cam = [0.42, 1.3, 2.2, 0.3, 0.7, 0.8, 30], TWO: Cam = [0.3, 1.5, 5.0, 0.15, 0.93, 0.4, 36];
const stay = (): Record<string, Spot> => ({ S: S0, N: N0 });
const SD: Record<string, Shot> = {
  '1A': { place: stay, focus: 'CAM', ins: [[0, T.back + 0.3, MAC], [T.back + 0.3, Wd(0, 'It') - 0.3, TWO], [Wd(0, 'It') - 0.3, 999, FACE]], ov: [['S', 0, LS(0) + 0.8, 'ICE']],
    act(t: number, p: Pose) { const a = fio(t, Wd(0, 'It') - 0.1, LE(0), 0.4); p.browL += 0.5 * a; p.browR += 0.12 * a; } },
  '1B': { place: stay, focus: 'CAM', ins: [[B, 999, DISHC]], ov: [['S', B, T.rel + 0.4, 'DISH']] },
  '1C': { place: stay, focus: 'CAM', ins: [[C, 999, MED]] },
  '1D': { place: stay, focus: 'CAM', ins: [[D, T.tl1 + 0.5, TRAYS], [T.tl1 + 0.5, T.wr1 + 0.3, NOORC], [T.wr1 + 0.3, 999, MED]], ov: [['S', D, E, 'ICE']],
    act(t: number, _p: Pose, X: Extra) { const o = fio(t, T.tl0 - 0.3, T.tl1 + 0.3, 0.3); if (o > 0.01) X.pills = [['p1', 'time-lapse<small>same room, equal samples</small>', 540, 230, o, '']]; } },
  '1E': { place: stay, focus: 'CAM', ins: [[E, T.w0 - 0.5, FACE], [T.w0 - 0.5, T.w1 + 0.5, WIPE], [T.w1 + 0.5, 999, FACE]], ov: [['S', T.w0 - 0.6, T.w1 + 0.3, 'CLOTH']],
    act(t: number, p: Pose) { p.smile += 0.3 * ramp(t, T.w1 + 0.4, T.w1 + 1.2); } },
};
for (const k in SD) { const a = SD[k].act; SD[k].act = (t, p, X, sh) => { a?.(t, p, X, sh); const w = 1 - ramp(t, T.rel, T.rel + 0.6); if (w > 0.01) X.Rw = pinch(spoonAt(t).p, w, -1); const cw = fio(t, T.w0 - 0.9, T.w1 + 0.4, 0.5); if (cw > 0.01) X.Lw = pinch([cloth.position.x, cloth.position.y - 0.055, cloth.position.z + 0.0], cw, 1, 0.1); }; (SD[k].ov ??= []).push(['N', 0, T.wr0 - 1, 'ICE'], ['N', T.wr0 - 1, T.wr1 + 0.6, 'BOOK'], ['N', T.wr1 + 0.6, 999, 'ICE']); }

// ---------- diagrams (SVG, styled and animated from salt.css)
const go = (name: string, t: number, t0: number, dur: number, extra = '') => `style="animation-name:${name};animation-duration:${dur.toFixed(3)}s;animation-delay:${(-(t - t0)).toFixed(3)}s;${extra}"`;
function illustration(name: string, t: number, c: any): string {
  if (name === 'surf') {
    let b = txt(540, 430, 'the ice surface, enlarged and simplified', 30, 0.85, 'middle', '#b9c6ff') + `<rect class="ice" x="170" y="760" width="740" height="330" rx="26"/><rect class="film" x="170" y="700" width="740" height="64" rx="20"/>`;
    b += txt(540, 940, 'ice', 44, 0.9, 'middle', '#2f5f86') + txt(930, 680, 'thin layer of water', 28, 0.9, 'end', '#7fd0ff');
    for (let i = 0; i < 6; i++) { const x = 250 + i * 116, t0 = c.t0 + 1.0 + i * 0.35; b += `<rect class="grain go" ${go('grain-dissolve', t, t0, 3.2)} x="${x - 20}" y="${668 - (i % 2) * 6}" width="40" height="40" rx="5" transform="rotate(${12 * (i % 3) - 10} ${x} 688)"/>`;
      for (let k = 0; k < 5; k++) b += `<circle class="ion go" ${go('ion-spread', t, t0 + 0.3 + k * 0.45, 1.6, `--dx:${((hash(i * 5 + k, 1) - 0.5) * 120).toFixed(0)}px;--dy:${(18 + 26 * hash(i * 5 + k, 2)).toFixed(0)}px;`)} cx="${x}" cy="706" r="7"/>`; }
    const l = on(t, c.t0 + 3.4, 0.5); b += txt(540, 560, 'salt grains dissolve into the water', 36, on(t, c.t0 + 0.8, 0.4)) + txt(540, 1165, 'the layer becomes a salt solution (brine)', 36, l, 'middle', '#ffd84a') + txt(540, 1270, 'Simplified drawing, not to scale.', 30, 0.85, 'middle', '#b9c6ff');
    return card('Salt meets surface water', b, foot('A salt solution freezes at a lower temperature', l));
  }
  const o2 = on(t, c.t0 + 1.6, 0.5), o3 = on(t, c.t0 + 4.2, 0.5), col = (x: number, title: string, low: boolean) => `<rect class="scale" x="${x - 42}" y="520" width="84" height="520" rx="42"/>` + txt(x, 470, title, 34, 1) + (low ? `<g class="go" ${go('mark-drop', t, c.t0 + 1.8, 1.4)}><line class="mark low" x1="${x - 74}" y1="700" x2="${x + 74}" y2="700"/></g>` : `<line class="mark" x1="${x - 74}" y1="700" x2="${x + 74}" y2="700"/>`);
  let b = txt(540, 410, 'colder is lower on each scale', 28, 0.85, 'middle', '#b9c6ff') + col(320, 'pure water', false) + `<g opacity="${o2.toFixed(2)}">${col(760, 'salt solution', true)}</g>`;
  b += txt(178, 712, 'freezes', 26, 1, 'middle') + txt(178, 744, 'here', 26, 1, 'middle') + txt(902, 862, 'freezes', 26, o3, 'middle', '#ffd84a') + txt(902, 894, 'lower', 26, o3, 'middle', '#ffd84a');
  b += `<g opacity="${o3.toFixed(2)}"><rect class="band" x="236" y="700" width="610" height="150" rx="10"/>` + txt(540, 766, 'in this range, ice touching', 28, 1, 'middle', '#fff') + txt(540, 802, 'the solution can melt', 28, 1, 'middle', '#fff') + `<g class="go" ${go('pt-bob', t, c.t0, 1.2, 'animation-iteration-count:infinite;')}><path class="pt" d="M540 600 v70 m-24 -26 l24 26 l24 -26"/></g></g>`;
  b += txt(540, 1120, 'No exact values shown: how far the freezing point', 28, 0.9) + txt(540, 1158, 'drops depends on how much salt is dissolved, and it has limits.', 28, 0.9) + txt(540, 1270, 'Simplified comparison.', 30, 0.85, 'middle', '#b9c6ff');
  return card('A changed freezing condition', b, foot('Below pure water\'s freezing point, within limits', o3));
}
await F.run({ scene, cast: { N: { p: noor, scale: 0.78, hh: 1.26, rest: [[-0.12, 0.8, 0.14], [0.12, 0.8, 0.14]] } }, hhS: 1.5, SD, IL, illustration, props,
  camFor: (): Cam => MED, focus: 'CAM', targets: { ICE: (): Vec3 => [XB, 0.69, TZ], DISH: (): Vec3 => [DISH[0], 0.68, DISH[2]], BOOK: (): Vec3 => NBK, CLOTH: (): Vec3 => [cloth.position.x, cloth.position.y, cloth.position.z] }, GT: { 0: -1, 1: -1, 3: -1, 4: -1, 5: -1 }, seed: 61, bloom: 0.05, envI: 0.5,
  KEYW: /^(salt|ice|heater|dissolves|solution|freezing|lower|melt|temperature|concentration|moisture|disappear|behaviour|magical)$/, cues: {} });
