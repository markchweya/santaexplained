// "The Lift That Knows Where to Stop" - long film (landscape), 2 January 2027.
// Santa carries a paper pavilion to a rooftop exhibition; the ride becomes a look at one traction-lift system.
import { initFilm, THREE, type Cam, type Shot, type Spot, type Vec3, type Pose, type Extra, type Hand } from './film.js';
import { buildPerson, NOOR, AMINA } from './people.js';
import { mat, mesh, box, rbox } from './world.js';
import { buildFoyer, buildRoof, buildDemo, buildBalance, buildPavilion, liftUnit, RX, LIFTX, ROOFLIFTX, WALLZ } from './liftset.js';
import { illustration } from './liftill.js';

const F = await initFilm('lift', {});
const { LS, LE, Wd, sm, clamp01, SHT, T, PI, nrm, fio } = F;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xe9e2d2);
const add3 = (a: Vec3, b: Vec3, k = 1): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const lerp3 = (a: Vec3, b: Vec3, u: number): Vec3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const ramp = (t: number, a: number, b: number) => sm(clamp01((t - a) / (b - a)));
const arc = (a: Vec3, b: Vec3, u: number, h: number): Vec3 => add3(lerp3(a, b, sm(clamp01(u))), [0, 1, 0], h * Math.sin(PI * clamp01(u)));
const S = (k: string) => SHT[k].start;

// ---------- sets and props
await buildFoyer(scene); const R = await buildRoof(scene), U1 = await liftUnit(scene, LIFTX, 0xe6dcc6), U2 = await liftUnit(scene, ROOFLIFTX, 0xf3efe6);
const DEMO: Vec3 = [RX + 2.3, 0, -0.45], demo = buildDemo(scene, DEMO), bal = buildBalance(scene, [R.BALT[0], R.BALT[1], R.BALT[2]]), pav = buildPavilion(scene);
const note = rbox(0.2, 0.012, 0.27, 0.004, mat(0xf4efe2, { roughness: 0.9 }), [R.BALT[0] + 0.36, R.BALT[1] + 0.006, R.BALT[2] + 0.12], scene), nc = document.createElement('canvas'); nc.width = 256; nc.height = 340; const ng = nc.getContext('2d')!, ntex = new THREE.CanvasTexture(nc);
{ const pg = mesh(new THREE.PlaneGeometry(0.19, 0.26), new THREE.MeshBasicMaterial({ map: ntex }), [note.position.x, note.position.y + 0.0065, note.position.z], scene, false); pg.rotation.x = -PI / 2; }
const pencil = mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.14, 8), mat(0x1f2f6e, { roughness: 0.5 }), [0, -5, 0], scene);

// ---------- cast
const MARA = { skin: 0x4a2c1a, hair: 0x120d0b, style: 'curls', top: 0xf3ead8, coat: 0x1d5c73, eye: 0xb0782a, legs: 0x3b3f46, shoes: 0x6b4a2e, arm: 0.42, headScale: 1.35 };
const noor = buildPerson({ ...NOOR, headScale: 1.5 }), amina = buildPerson({ ...AMINA, headScale: 1.4 }), mara = buildPerson(MARA), greta = buildPerson({ ...AMINA, skin: 0xe2b99a, hair: 0xd9d9d9, style: 'bob', coat: 0x6b2d5c, headScale: 1.3 }), leo = buildPerson({ ...AMINA, skin: 0xc69c6d, hair: 0x231a14, style: 'curls', coat: 0x3f7d4a, top: 0x3f7d4a, headScale: 1.3 });

// ---------- timing
T.stop1 = 5.6; T.call = LE(3) - 0.7; T.open1 = S('1D') + 0.5; T.in0 = S('2A') + 0.3; T.in1 = S('2A') + 3.6; T.press = LE(11) - 0.9; T.move = T.press + 0.9; T.arr = LE(17) + 0.2; T.open2 = T.arr + 0.5; T.out0 = T.open2 + 1.4; T.out1 = T.out0 + 3.6; T.set1 = T.out1 + 0.9; T.free1 = T.set1 + 0.6;
T.run0 = LE(21) + 0.4; T.run1 = T.run0 + 4.5; T.dn0 = LS(27); T.dn1 = LE(28) + 0.4; T.b0 = LS(29) + 2.0; T.b1 = LS(29) + 4.6; T.rel = LE(32) + 0.5; T.cs0 = LS(41) + 1.6; T.cs1 = LE(43) + 0.2;
T.dr0 = S('6A') + 0.8; T.back0 = LS(55) + 5.0; T.back1 = T.back0 + 1.6; T.flag = LS(63) - 1.5; T.lift2 = LS(68) + 2.2; T.walk2 = T.lift2 + 0.9; T.arr2 = S('8B') + 1.8; T.low0 = LE(69) + 0.3; T.pl = T.low0 + 1.1; T.free2 = LS(71) + 0.4;
const at = [Wd(59, 'One'), Wd(59, 'Two'), Wd(60, 'Three'), Wd(60, 'Four'), Wd(61, 'Five'), Wd(61, 'Six')];
const IL: Record<string, [number, number, string, any]> = { sys: [LS(24) - 0.2, LE(24) + 0.4, 'sys', { t0: LS(24) - 0.2 }], bal: [LS(35) - 0.2, LE(36) + 0.3, 'bal', { t0: LS(35) - 0.2 }], pos: [S('5A') + 0.6, LE(40) + 0.3, 'pos', { t0: S('5A') + 0.6, stop: S('5A') + 2.4, dur: 5.0 }],
  ctl: [LS(44) - 0.2, LE(45) + 0.4, 'ctl', { t0: LS(44) - 0.2 }], door: [LS(52) - 0.2, LE(52) + 0.5, 'door', { t0: LS(52) - 0.2, sec: Wd(52, 'Only') + 1.2 }], roles: [LS(57) - 0.2, LE(57) + 0.4, 'roles', { t0: LS(57) - 0.2, step: 1.7 }], trip: [LS(59) - 0.3, LE(61) + 0.5, 'trip', { t0: LS(59) - 0.3, at }] };

// ---------- where everyone stands, per shot (cabin-local spots are shifted onto whichever lift front is in use)
const cab = (ox: number, x: number, z: number, r = 0, y = 0): Spot => [ox + x, y, WALLZ - 0.14 - 1.05 + z, r];
const FS: Spot = [0.45, 0.12, 0.75, 0.3], PADS: Spot = [R.PAD[0], 0.12, R.PAD[2] - 0.78, 0], PLS: Spot = [R.PLINTH[0], 0.12, R.PLINTH[2] - 0.8, 0];
const inCab = (ox: number): Record<string, Spot> => ({ S: cab(ox, -0.1, -0.25, 0, 0.12), N: cab(ox, -0.95, 0.45, 0.2), A: cab(ox, -0.95, -0.45, 0.2), M: cab(ox, 0.95, 0.12, 0.75) });
const foyer = (): Record<string, Spot> => ({ S: FS, N: [-0.55, 0, 1.15, 0.3], A: [-1.35, 0, 0.6, 0.35], M: [2.95, 0, -0.75, -0.55] });
const atPad = (): Record<string, Spot> => ({ S: PADS, N: [R.PAD[0] - 1.0, 0, R.PAD[2] + 0.1, 0.5], A: [R.PAD[0] - 1.7, 0, R.PAD[2] - 0.5, 0.5], M: [R.PAD[0] + 1.15, 0, R.PAD[2] - 0.1, -0.5] });
const atDemo = (): Record<string, Spot> => ({ S: [DEMO[0] - 1.55, 0.12, 0.35, 0.45], N: [DEMO[0] - 0.75, 0, 0.95, 0.25], A: [DEMO[0] - 2.35, 0, -0.1, 0.5], M: [DEMO[0] + 1.25, 0, 0.3, -0.55] });
const atBal = (): Record<string, Spot> => ({ S: [R.BALT[0] - 1.3, 0.12, 0.45, 0.5], N: [R.BALT[0] + 0.55, 0, R.BALT[2] + 0.62, -0.1], A: [R.BALT[0] + 1.75, 0, 0.1, -0.5], M: [R.BALT[0] - 0.12, 0, R.BALT[2] - 0.62, 0] });
const atDoor2 = (): Record<string, Spot> => ({ S: [ROOFLIFTX - 0.2, 0.12, 0.55, 0], N: [ROOFLIFTX - 1.35, 0, 0.9, 0.35], A: [ROOFLIFTX - 2.0, 0, 0.4, 0.45], M: [ROOFLIFTX + 1.5, 0, 0.5, -0.5] });
const atPl = (): Record<string, Spot> => ({ S: PLS, N: [R.PLINTH[0] - 1.0, 0, R.PLINTH[2] + 0.15, 0.5], A: [R.PLINTH[0] + 1.9, 0, 0.3, -0.4], M: [R.PLINTH[0] + 1.05, 0, R.PLINTH[2] - 0.3, -0.5] });
const away = (x: number): Spot => [x, 0, 9, 0];
const glide = (a: Spot, b: Spot, u: number): Spot => { const k = sm(clamp01(u)); return [a[0] + (b[0] - a[0]) * k, 0.012 * Math.abs(Math.sin(k * 14)), a[2] + (b[2] - a[2]) * k, a[3] + (b[3] - a[3]) * k]; };
const sWalk = (a: Spot, b: Spot, u: number): Spot => { const k = sm(clamp01(u)); return [a[0] + (b[0] - a[0]) * k, 0.12, a[2] + (b[2] - a[2]) * k, a[3] + (b[3] - a[3]) * k]; };
const PLACE: Record<string, (t: number) => Record<string, Spot>> = {
  '1A': t => ({ ...foyer(), S: sWalk([-5.6, 0.12, 0.9, PI / 2], FS, (t - 0.2) / (T.stop1 - 0.2)), M: away(4) }), '1B': () => ({ ...foyer(), M: away(4) }), '1C': foyer,
  '1D': t => ({ ...foyer(), G: glide(cab(LIFTX, -0.4, 0.2), [4.6, 0, 2.6, 0.8], (t - T.open1 - 1.8) / 4.5), L: glide(cab(LIFTX, 0.4, -0.3), [-3.4, 0, 2.8, -0.9], (t - T.open1 - 2.6) / 5.5) }),
  '2A': t => { const c = cab(LIFTX, -0.1, -0.25, PI, 0.12), s = sWalk([FS[0], 0.12, FS[2], PI], c, (t - T.in0) / (T.in1 - T.in0)); s[3] = PI * (1 - ramp(t, T.in1 + 0.2, T.in1 + 2.0)); return { ...inCab(LIFTX), S: s }; }, '2B': () => inCab(LIFTX), '2C': () => inCab(LIFTX),
  '2D': t => { const c = inCab(ROOFLIFTX), q = atPad(), u = (d: number) => (t - T.out0 - d) / (T.out1 - T.out0); return t < T.open2 - 0.3 ? c : { S: sWalk(c.S, PADS, u(0)), M: glide(c.M, q.M, u(-0.9)), N: glide(c.N, q.N, u(0.9)), A: glide(c.A, q.A, u(1.5)) }; },
  '4A': atBal, '4B': atBal, '4C': atBal, '4D': atBal, '5A': atDemo, '5B': atDemo, '5C': atBal, '5D': atBal,
  '6A': atDoor2, '6B': atDoor2, '6C': t => ({ ...atDoor2(), S: sWalk([ROOFLIFTX - 0.2, 0.12, -0.5, 0.0], [ROOFLIFTX - 0.9, 0.12, 0.7, 0.25], (t - T.back0) / (T.back1 - T.back0)), G: glide([ROOFLIFTX + 3.6, 0, 1.6, -1.2], cab(ROOFLIFTX, 0.5, 0.1, 0), (t - T.back1 - 0.2) / 4), L: glide([ROOFLIFTX + 4.6, 0, 2.2, -1.2], cab(ROOFLIFTX, -0.3, -0.3, 0), (t - T.back1 - 1.0) / 4.5) }), '6D': atDoor2,
  '7A': atPad, '7B': atPad, '7C': atPad, '7D': atPad,
  '8A': t => ({ ...atPad(), S: sWalk(PADS, [R.PAD[0] + 2.4, 0.12, 0.9, PI / 2], (t - T.walk2) / 3.4) }), '8B': t => ({ ...atPl(), S: sWalk([R.PLINTH[0] - 1.8, 0.12, 0.3, PI / 2], PLS, (t - S('8B') - 0.1) / (T.arr2 - S('8B') - 0.1)) }),
  '8C': () => ({ ...atPl(), A: [RX + 10.0, 0, -0.75, PI - 0.15], N: [RX + 10.9, 0, -0.8, PI + 0.15], M: [RX + 12.1, 0, 0.1, PI + 0.7] }), '8D': atPl };
for (const k of ['3A', '3B', '3C', '3D']) PLACE[k] = atDemo;
const sSpot = (t: number): Spot => { let k = '1A'; for (const q in SHT) if (t >= SHT[q].start) k = q; return PLACE[k](t).S; };

// ---------- the tray (P1): carried with both hands, set on the padded table, carried again, set on the plinth
const loc = (s: Spot, l: Vec3): Vec3 => { const c = Math.cos(s[3]), n = Math.sin(s[3]); return [s[0] + l[0] * c + l[2] * n, s[1] + l[1], s[2] - l[0] * n + l[2] * c]; };
const PADT: Vec3 = [R.PAD[0], R.PAD[1], R.PAD[2] - 0.12], PLT: Vec3 = [R.PLINTH[0], R.PLINTH[1], R.PLINTH[2] - 0.08];
const carry = (t: number): Vec3 => loc(sSpot(t), [0, 0.8 + 0.006 * Math.sin(t * 5.1), 0.62]);
function trayAt(t: number): Vec3 { if (t < T.out1) return carry(t); if (t < T.set1) return arc(carry(T.out1), PADT, (t - T.out1) / (T.set1 - T.out1), 0.02); if (t < T.lift2) return PADT; if (t < T.walk2) return lerp3(PADT, carry(T.walk2), ramp(t, T.lift2, T.walk2)); if (t < T.low0) return carry(t); if (t < T.pl) return lerp3(carry(T.low0), PLT, ramp(t, T.low0, T.pl)); return PLT; }
const held = (t: number) => t < T.free1 ? 1 - ramp(t, T.set1 + 0.1, T.free1) : t < T.lift2 - 0.9 ? 0 : t < T.free2 ? ramp(t, T.lift2 - 0.9, T.lift2 - 0.2) - ramp(t, T.free2, T.free2 + 0.7) : 0;
const grip = (t: number, side: number): Hand => { const s = sSpot(t), c = Math.cos(s[3]), n = Math.sin(s[3]), p = trayAt(t), rot = (l: Vec3): Vec3 => [l[0] * c + l[2] * n, l[1], -l[0] * n + l[2] * c], o = rot([side * 0.285, 0.0, -0.02]);
  return { pos: [p[0] + o[0], p[1] + o[1], p[2] + o[2]], f: nrm(rot([-side * 0.25, 0, 1])), n: nrm(rot([-side, 0.25, 0])), curl: [0.25, 0.32, 0.36, 0.4, 0.44], w: held(t), pole: rot([side * 0.9, -0.6, -0.2]) } as Hand; };

// ---------- motion of the lift fronts, demonstrator, balance and small props
const demoY = (t: number) => { const f0 = demo.FLOORY(0), f1 = demo.FLOORY(1), f2 = demo.FLOORY(2); if (t < T.dn0) return f0 + (f2 - f0) * ramp(t, T.run0, T.run1); if (t < S('5A')) return f2 + (f1 - f2) * ramp(t, T.dn0, T.dn1); if (t < T.cs0) return f1 + (f2 - f1) * ramp(t, S('5A') + 1, S('5A') + 5); const u = clamp01((t - T.cs0) / (T.cs1 - T.cs0)); return f2 + (f0 - f2) * (1 - (1 - u) ** 3); };
const BT0: Vec3[] = [[R.BALT[0] - 0.42, R.BALT[1] + 0.045, R.BALT[2] + 0.12], [R.BALT[0] - 0.28, R.BALT[1] + 0.033, R.BALT[2] + 0.16]];
const tiltAt = (t: number) => { const a = t - T.rel; return a < 0 ? 0 : 0.17 * (1 - Math.exp(-1.1 * a) * Math.cos(4.2 * a)); };
const blockAt = (i: number, t: number): Vec3 => { const t1 = i ? T.b1 : T.b0, pan = add3(bal.panW(i), [0, i ? 0.033 : 0.045, 0]); return t < t1 - 1.1 ? BT0[i] : t < t1 ? arc(BT0[i], pan, (t - t1 + 1.1) / 1.1, 0.12) : pan; };
let NOW = 0;
function props(t: number, X: Extra) { NOW = t;
  const roofPart = t >= S('2D'), o1 = t < S('2A') ? ramp(t, T.open1, T.open1 + 1.6) : t < T.press ? 1 - ramp(t, T.in1 + 0.8, T.in1 + 2.2) : 0, inside = (t >= T.in1 + 2.3 && t < T.open2 - 0.3);
  const fl = t < T.move + 2.5 ? 'G' : t < T.move + 6 ? '1' : t < T.arr - 1.2 ? '2' : 'R'; U1.set(o1, t < T.open1 + 1.5 ? ramp(t, T.call, T.call + 0.15) : 0, roofPart ? 'R' : fl, ramp(t, T.press, T.press + 0.15), !inside || roofPart);
  const o2 = t < S('3A') ? ramp(t, T.open2, T.open2 + 1.6) : t < S('6A') ? 0 : t < S('7A') ? ramp(t, T.dr0, T.dr0 + 1.8) : 0; U2.set(o2, 0, t < T.arr - 1.2 ? fl : 'R', t < S('3A') ? 1 : 0, !(roofPart && t < T.open2 - 0.3));
  const dy = demoY(t), moving = Math.abs(demoY(t + 0.05) - dy) > 1e-4; demo.set(dy, moving ? 0 : 1, moving ? 1 : 0);
  bal.set(tiltAt(t)); bal.blocks.forEach((b: any, i: number) => { const p = blockAt(i, t); b.position.set(p[0], p[1], p[2]); });
  const wob = t < T.stop1 + 1 ? 0.02 * Math.sin(t * 9) * (1 - ramp(t, T.stop1 - 0.6, T.stop1 + 1)) + 0.006 * Math.sin(t * 9) * 0 : 0, tr = (a: number) => a > 0 ? 0.03 * Math.exp(-3 * a) * Math.sin(16 * a) : 0, fb = (a: number) => a > 0 ? 0.9 * Math.exp(-1.6 * a) * Math.sin(5 * a) : 0;
  pav.set(trayAt(t), t < T.out1 ? sSpot(t)[3] : t < T.lift2 ? 0 : t < T.low0 ? sSpot(t)[3] * (1 - ramp(t, T.arr2 - 1, T.arr2)) : 0, wob + tr(t - T.set1) + tr(t - T.pl) + tr(t - T.move) * 0.25, fb(t - T.flag));
  // Mara's hands: call button, roof button, the two blocks
  const M: any = { lean: 0 }; const reach = (p: Vec3, t0: number, t1: number) => { const w = fio(t, t0, t1, 0.5); if (w > 0.01) { M.h0 = p; M.w0 = w; M.lean = 0.08 * w; } };
  reach(add3(U1.CALL as Vec3, [0, 0, 0.02 - 0.012 * fio(t, T.call - 0.1, T.call + 0.3, 0.12)]), T.call - 1.0, T.call + 0.9); reach(add3(U1.ROOFBTN as Vec3, [-0.02 + 0.012 * fio(t, T.press - 0.1, T.press + 0.3, 0.12), 0, 0]), T.press - 1.0, T.press + 0.8);
  for (const i of [0, 1]) { const t1 = i ? T.b1 : T.b0; reach(add3(blockAt(i, Math.min(t, t1)), [0, 0.09, 0]), t1 - 1.8, t1 + 0.6); }
  X.M = M;
  // Noor draws: three floor lines, then one car rectangle
  const d0 = LS(48) - 2.2, du = clamp01((t - d0) / 6.5); if (t > S('5C')) { ng.fillStyle = '#f4efe2'; ng.fillRect(0, 0, 256, 340); ng.strokeStyle = '#1f2f6e'; ng.lineWidth = 5; ng.lineCap = 'round'; for (let i = 0; i < 3; i++) { const u = clamp01(du * 4.5 - i); if (u > 0) { ng.beginPath(); ng.moveTo(40, 70 + i * 90); ng.lineTo(40 + 176 * u, 70 + i * 90); ng.stroke(); } }
    const u = clamp01((du - 0.68) / 0.32); if (u > 0) { const P: number[][] = [[100, 160], [156, 160], [156, 250], [100, 250], [100, 160]], n = u * 4; ng.beginPath(); ng.moveTo(P[0][0], P[0][1]); for (let i = 1; i <= 4; i++) { const k = clamp01(n - (i - 1)); if (k <= 0) break; ng.lineTo(P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k); } ng.stroke(); } ntex.needsUpdate = true; }
  const dw = fio(t, d0 - 0.6, d0 + 7.2, 0.5), np: Vec3 = [note.position.x - 0.06 + 0.12 * ((du * 4.5) % 1), note.position.y + 0.012, note.position.z - 0.08 + 0.16 * du]; X.N = dw > 0.01 ? { h0: add3(np, [0, 0.05, 0.02]), w0: dw, h1: [note.position.x + 0.1, note.position.y + 0.03, note.position.z + 0.12], w1: dw, lean: 0.16 * dw } : { lean: 0 };
  pencil.position.set(dw > 0.5 ? np[0] : 0, dw > 0.5 ? np[1] + 0.06 : -5, np[2]); pencil.rotation.set(0.5, 0, 0.3);
}
const walk = (p: Pose, dist: number, w: number, stride = 0.27) => { if (w < 0.01) return; const bt = (k: number) => { const c = ((dist / (2 * stride) + k * 0.5) % 1 + 1) % 1, sw = c >= 0.5, q = sw ? (c - 0.5) * 2 : 0; return [0, 0.075 * w * (sw ? Math.sin(PI * q) : 0), w * stride * (sw ? -0.5 + q : 0.5 - 2 * c), 0.25 * w * (sw ? Math.sin(2 * PI * q) : 0)]; }; p.bootR = bt(0); p.bootL = bt(1); p.hip = [p.hip[0], p.hip[1] - 0.012 * w * Math.abs(Math.sin(PI * dist / stride)), p.hip[2]]; };
function sAct(t: number, p: Pose, X: Extra) { const w = held(t); if (w > 0.01) { X.Rw = grip(t, -1); X.Lw = grip(t, 1); }
  const a = sSpot(t), b = sSpot(t + 0.04), v = Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.04; if (v > 0.05) { let d = 0; for (let q = Math.max(0, t - 12); q < t; q += 0.08) { const m = sSpot(q), n = sSpot(q + 0.08); const s = Math.hypot(n[0] - m[0], n[2] - m[2]); if (s < 1) d += s; } walk(p, d, Math.min(1, v / 0.4)); }
  const bend = ramp(t, T.out1, T.set1) - ramp(t, T.free1, T.free1 + 0.8) + ramp(t, T.lift2 - 0.9, T.lift2 - 0.2) - ramp(t, T.lift2, T.walk2) + ramp(t, T.low0, T.pl) - ramp(t, T.free2, T.free2 + 0.9); if (bend > 0.01) p.lean = [p.lean[0] + 0.1 * bend, p.lean[1], p.lean[2]];
  if (t > T.move && t < T.move + 1.4) p.belly = 1 + 0.025 * Math.sin((t - T.move) * 7) * Math.exp(-(t - T.move) * 2.5); if (t > T.flag + 0.6 && t < LE(64)) p.smile += 0.3; if (t > LE(75)) p.smile += 0.3 * ramp(t, LE(75), LE(75) + 0.8); }

// ---------- cameras
const on = (s: Spot, dx: number, h: number, dz: number, f: number, th = 1.15, tx = 0): Cam => [s[0] + dx, h, s[2] + dz, s[0] + tx, th, s[2], f];
const group = (m: Record<string, Spot>, ks: string[], dz: number, h = 1.5, f = 30, dx = 0.3): Cam => { const x = ks.reduce((a, k) => a + m[k][0], 0) / ks.length, z = ks.reduce((a, k) => a + m[k][2], 0) / ks.length; return [x + dx, h, z + dz, x, 1.05, z, f]; };
const cover = (m: Record<string, Spot>, wide: Cam): Record<string, Cam> => ({ S: on(m.S, 0.25, 1.62, 3.3, 24, 1.42), N: on(m.N, 0.2, 1.15, 2.6, 24, 1.0), A: on(m.A, 0.2, 1.55, 2.8, 24, 1.42), M: on(m.M, -0.2, 1.55, 2.8, 24, 1.42), W: wide });
const CABW = (ox: number): Cam => [ox, 1.45, 1.1, ox, 1.1, -2.9, 38], CV1 = { ...cover(inCab(LIFTX), CABW(LIFTX)) }, CV2 = cover(inCab(ROOFLIFTX), CABW(ROOFLIFTX));
const FW: Cam = [0.9, 1.6, 6.4, 0.9, 1.1, 0, 32], PADW = group(atPad(), ['S', 'N', 'M'], 5.2), DEMW: Cam = [DEMO[0] - 0.2, 1.55, 5.4, DEMO[0] - 0.2, 1.2, 0, 32], BALW: Cam = [R.BALT[0] + 0.1, 1.5, 4.9, R.BALT[0] + 0.1, 1.1, 0.2, 32], D2W: Cam = [ROOFLIFTX - 0.2, 1.6, 6.2, ROOFLIFTX - 0.2, 1.15, 0, 32], PLW = group(atPl(), ['S', 'N', 'M'], 5.0);
const DEMC: Cam = [DEMO[0] + 0.15, 1.6, 2.6, DEMO[0], 1.5, DEMO[2], 26], BALC: Cam = [R.BALT[0], 1.35, 1.9, R.BALT[0], R.BALT[1] + 0.3, R.BALT[2], 24];
const CAMS: Record<string, Record<string, Cam>> = { foyer: cover(foyer(), FW), pad: cover(atPad(), PADW), demo: cover(atDemo(), DEMW), bal: cover(atBal(), BALW), d2: cover(atDoor2(), D2W), pl: cover(atPl(), PLW) };
const SET: Record<string, string> = { '1': 'foyer', '3': 'demo', '4': 'bal', '5': 'bal', '6': 'd2', '7': 'pad', '8': 'pl' };
function camFor(who: string, L: any, sh: any): Cam { const k = sh.key as string, c = (k === '2D' && L.start > T.out0) || k === '8A' ? CAMS.pad : k[0] === '2' ? (k === '2D' ? CV2 : CV1) : CAMS[k === '5A' || k === '5B' ? 'demo' : SET[k[0]]]; return c[who] ?? c.W; }
const trayCam = (t: number, d = 1.5, h = 1.25): Cam => { const p = trayAt(t); return [p[0] + 0.5, h, p[2] + d, p[0], p[1] + 0.16, p[2], 24]; };
const SD: Record<string, any> = {
  '1A': { focus: 'TRAY', ins: [[0, 3.4, (t: number) => { const s = sSpot(t); return [s[0] + 1.6, 0.3, 3.2, s[0] + 0.3, 0.42, 0.9, 26] as Cam; }], [3.4, T.stop1 + 0.4, (t: number) => { const s = sSpot(t); return [s[0] + 1.4, 1.35, 4.2, s[0] + 0.4, 1.0, 0.8, 30] as Cam; }], [T.stop1 + 0.4, 999, FW]] as any },
  '1B': { focus: 'TRAY', ov: [['S', LS(2) + 2.2, 999, 'IND1']], ins: [[S('1B'), LS(1) + 0.9, (t: number) => trayCam(t)]] as any },
  '1C': { focus: 'M', ins: [[T.call - 1.0, T.call + 0.8, [U1.CALL[0] - 0.5, 1.25, 0.1, U1.CALL[0], 1.12, WALLZ, 22] as Cam]] },
  '1D': { focus: 'DOOR1', ins: [[S('1D'), LS(6) - 0.4, FW]] },
  '2A': { focus: 'TRAY', ins: [[S('2A'), T.in1 + 2.3, [LIFTX - 0.9, 1.55, 4.6, LIFTX - 0.1, 1.1, WALLZ, 30] as Cam]] },
  '2B': { focus: 'TRAY', ov: [['M', S('2B'), T.press + 0.6, 'BTN']], ins: [[T.press - 1.1, T.press + 0.7, [LIFTX + 0.3, 1.4, WALLZ + 0.9, U1.PANEL[0], 1.25, U1.PANEL[2], 30] as Cam]] },
  '2C': { focus: 'TRAY', ov: [['SNA', LS(15) - 0.6, LE(15) + 0.4, 'BTNI']], ins: [[LS(15) - 0.3, LE(15) + 0.3, [LIFTX + 0.45, 1.6, WALLZ + 0.7, U1.PANEL[0], 1.56, U1.PANEL[2], 26] as Cam]] },
  '2D': { focus: 'TRAY', ins: [[T.open2 - 0.3, T.out0 + 1.2, [ROOFLIFTX + 0.3, 1.5, 4.6, ROOFLIFTX, 1.15, WALLZ, 34] as Cam], [T.out0 + 1.2, LS(18) - 0.6, (t: number) => trayCam(Math.max(t, T.out1 - 0.8), 2.6, 1.5)]] as any },
  '3A': { focus: 'DEMO', ins: [[S('3A'), LS(19) + 2.0, DEMW], [LS(20) - 0.2, LE(20) + 0.2, DEMC]] },
  '3B': { focus: 'DEMO', ins: [[T.run0 - 0.2, T.run1 + 0.4, DEMC]] },
  '3C': { focus: 'DEMO', ov: [['SAM', S('3C'), LS(22) + 0.5, 'CW'], ['N', S('3C'), LS(23), 'CAR']], ins: [[S('3C'), T.run1 + 0.6, DEMC]] },
  '3D': { focus: 'DEMO', ins: [[LS(28) - 0.2, 999, DEMC]] },
  '4A': { focus: 'BAL', ov: [['M', T.b0 - 1.8, T.b1 + 0.6, 'BAL']], ins: [[T.b0 - 1.4, T.b1 + 0.8, BALC]] },
  '4B': { focus: 'BAL', ins: [[T.rel - 0.3, LS(33) + 0.2, BALC]], act(t: number, _p: Pose, X: Extra) { const w = fio(t, LS(32) + 2.4, LE(32) - 0.2, 0.5); if (w > 0.01) X.Rw = { pos: [R.BALT[0] - 0.52, R.BALT[1] + 0.34, R.BALT[2] + 0.1], f: nrm([1, -0.1, 0]), n: nrm([0, 0, 1]), curl: [0.1, 0.05, 0.85, 0.9, 0.9], w, pole: [-0.5, -0.6, 0.5] } as Hand; } },
  '4C': { focus: 'M' }, '4D': { focus: 'BAL', ov: [['S', LS(37) - 2, LS(37) + 1.2, 'DEMO']] },
  '5A': { focus: 'M' }, '5B': { focus: 'DEMO', ins: [[T.cs0 - 0.6, T.cs1 + 0.8, [DEMO[0] - 0.1, DEMO[1] + demo.FLOORY(0) + 0.02, 1.5, DEMO[0] - 0.22, DEMO[1] + demo.FLOORY(0) - 0.06, DEMO[2], 22] as Cam]] },
  '5C': { focus: 'M' }, '5D': { focus: 'NOTE', ov: [['S', LS(49) + 0.8, 999, 'N']], ins: [[LS(48) - 2.4, LS(48) + 1.2, [note.position.x + 0.5, 1.5, note.position.z - 0.6, note.position.x, note.position.y, note.position.z, 24] as Cam]] },
  '6A': { focus: 'DOOR2', ins: [[S('6A'), LS(50) + 4.2, [ROOFLIFTX + 0.9, 1.3, 2.6, ROOFLIFTX - 0.1, 1.05, WALLZ, 32] as Cam]] }, '6B': { focus: 'DOOR2' },
  '6C': { focus: 'DOOR2', ins: [[S('6C'), T.back1 + 0.4, [ROOFLIFTX - 0.2, 1.7, 4.2, ROOFLIFTX - 0.2, 1.15, -1.2, 30] as Cam], [T.back1 + 0.4, LS(56) - 0.3, D2W]] }, '6D': { focus: 'M' },
  '7A': { focus: 'M' }, '7B': { focus: 'TRAY' }, '7C': { focus: 'TRAY', ins: [[S('7C'), LS(63) + 0.3, (t: number) => trayCam(t, 1.1, 1.3)]] as any }, '7D': { focus: 'M' },
  '8A': { focus: 'TRAY', ins: [[T.lift2 - 1.0, 999, (t: number) => { const s = sSpot(t); return [s[0] + 0.6, 1.5, 5.0, s[0] + 0.4, 1.05, 0.2, 32] as Cam; }]] as any },
  '8B': { focus: 'TRAY', ins: [[S('8B'), LS(69) - 0.1, PLW], [T.low0 - 0.2, LS(71) + 2.6, (t: number) => trayCam(Math.max(t, T.pl - 0.4), 1.5, 1.4)]] as any },
  '8C': { focus: 'VAN', ins: [[S('8C'), LS(73) + 0.4, [RX + 10.5, 2.7, 2.6, RX + 10.3, 0.6, -3.0, 44] as Cam], [LS(73) + 0.4, LE(73) + 0.3, [RX + 10.5, 2.6, -1.3, RX + 10.2, -4.5, -7.2, 40] as Cam]] },
  '8D': { focus: 'TRAY', ov: [['S', LS(75) + 2.2, LS(75) + 4.6, 'DOOR2'], ['S', LS(75) + 4.6, 999, 'CAM']], ins: [[S('8D'), LS(75) - 0.3, PLW], [LS(75) - 0.3, 999, on(PLS, 0.25, 1.62, 3.2, 26, 1.38)]] },
};
for (const k in SD) SD[k].place = PLACE[k];
const GT: Record<number, number> = {}; for (let i = 0; i <= 18; i++) GT[i] = -1; for (const i of [32, 55, 64, 68, 71, 75]) GT[i] = -1;
await F.run({ scene, cast: { N: { p: noor, scale: 0.78, hh: 1.26 }, A: { p: amina, hh: 1.62 }, M: { p: mara, hh: 1.62 }, G: { p: greta, hh: 1.6 }, L: { p: leo, hh: 1.66 } }, hhS: 1.5, SD: SD as Record<string, Shot>, IL, illustration, props, sAct, camFor, focus: 'CAM',
  targets: { TRAY: (): Vec3 => add3(trayAt(NOW), [0, 0.2, 0]), IND1: (): Vec3 => [LIFTX, 2.5, WALLZ], DOOR1: (): Vec3 => [LIFTX, 1.2, WALLZ], DOOR2: (): Vec3 => [ROOFLIFTX, 1.2, WALLZ], BTN: (): Vec3 => U1.ROOFBTN as Vec3, BTNI: (): Vec3 => [U1.PANEL[0], 1.58, U1.PANEL[2]], DEMO: (): Vec3 => [DEMO[0], 1.5, DEMO[2]], CAR: (): Vec3 => demo.carW(), CW: (): Vec3 => demo.cwW(), BAL: (): Vec3 => [R.BALT[0], R.BALT[1] + 0.3, R.BALT[2]], NOTE: (): Vec3 => [note.position.x, note.position.y, note.position.z], VAN: (): Vec3 => [RX + 10.2, -5, -7.2] },
  GT, seed: 131, bloom: 0.06, envI: 0.5, KEYW: /^(lift|paper|tower|towers|button|counterweight|sheave|motor|ropes|rails|balance|difference|friction|controller|position|controlled|doors|secured|brakes|safeguards|request|system|journey|stairs)$/i, cues: {} });
void LE; void box;
