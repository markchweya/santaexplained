// "The Ship That Carries a Town" - long film (landscape), 4 January 2027.
// At a ferry terminal Santa doubts a steel vessel can carry so many people; a foil tray in a tub settles it, then everyone sails.
import { initFilm, THREE, type Cam, type Shot, type Spot, type Vec3, type Pose, type Extra, type Hand } from './film.js';
import { buildPerson, NOOR, AMINA } from './people.js';
import { mat, mesh, rbox } from './world.js';
import { buildHarbour, buildCabin, buildDemo, groundY, QE, GX, DECK, NEAR, TBL, TUB, TUBD, WL0, CAB, SEAT, BENCH, TABX, TABZ, TABY, GW0, GW1 } from './shipset.js';
import { illustration } from './shipill.js';

const F = await initFilm('ship', {});
const { LS, LE, sm, clamp01, SHT, T, PI, nrm, fio } = F;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xcfe0ec);
const add3 = (a: Vec3, b: Vec3, k = 1): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const lerp3 = (a: Vec3, b: Vec3, u: number): Vec3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const ramp = (t: number, a: number, b: number) => sm(clamp01((t - a) / (b - a)));
const arc = (a: Vec3, b: Vec3, u: number, h: number): Vec3 => add3(lerp3(a, b, sm(clamp01(u))), [0, 1, 0], h * Math.sin(PI * clamp01(u)));
const S = (k: string) => SHT[k].start;

// ---------- sets, props, cast
const hb = await buildHarbour(scene), cab = await buildCabin(scene), dm = await buildDemo(scene), Y = TBL[1];
const HX = TUB[0] + 0.07, HZ = TUB[2], BX = TUB[0] - 0.14, FLOOR = Y + 0.006, MARK: Vec3 = [TUB[0] - 0.155, Y + 0.006 + WL0, TUB[2] + TUBD / 2 + 0.008];
const BALL0: Vec3 = [-0.06, Y + 0.041, 2.74], TRAY0: Vec3 = [0.08, Y + 0.021, 2.83], STEEL: Vec3 = [-0.56, Y + 0.0225, 2.86], DISH: Vec3 = [TUB[0] + 0.4, Y + 0.016, TUB[2] + 0.1], CT0: Vec3 = [-0.5, Y, 2.44], NOTE: Vec3 = [1.42, Y + 0.006, 2.78];
const CX = CAB[0], CY = CAB[1], TC = TABX[2], NB0: Vec3 = [CX + TC + 0.2, CY + TABY + 0.006, TABZ + 0.25], NB1: Vec3 = [CX + TC - 0.2, CY + TABY + 0.006, TABZ + 0.2];
const nc = document.createElement('canvas'); nc.width = 256; nc.height = 340; const ng = nc.getContext('2d')!, ntex = new THREE.CanvasTexture(nc);
const book = (parent: any) => { const g = new THREE.Group(); parent.add(g); rbox(0.2, 0.012, 0.27, 0.004, mat(0xe8665a, { roughness: 0.8 }), [0, 0, 0], g); const pg = mesh(new THREE.PlaneGeometry(0.185, 0.255), new THREE.MeshBasicMaterial({ map: ntex }), [0, 0.0065, 0], g, false); pg.rotation.x = -PI / 2; rbox(0.014, 0.014, 0.27, 0.005, mat(0x8a2f28, { roughness: 0.7 }), [-0.1, 0.002, 0], g); return g; };
const note = book(scene); note.position.set(NOTE[0], NOTE[1], NOTE[2]); const note2 = book(scene);
const pencil = mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.14, 8), mat(0x1f2f6e, { roughness: 0.5 }), [0, -50, 0], scene), pencil2 = mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.14, 6), mat(0x1f2f6e, { roughness: 0.5 }), [0, -50, 0], scene);
const paper = mesh(new THREE.PlaneGeometry(0.42, 0.3), new THREE.MeshStandardMaterial({ color: 0xe9e6dc, roughness: 0.95, side: THREE.DoubleSide }), [0, -50, 0], scene);
const ELIN = { skin: 0xf0cdb4, hair: 0x6b3f24, style: 'bob', top: 0xf2ead6, coat: 0x1d2a4a, eye: 0x6f8fa8, legs: 0x1d2a4a, shoes: 0x111214, arm: 0.44, headScale: 1.35 };
const mk = (o: object) => buildPerson({ ...AMINA, headScale: 1.3, ...o });
const noor = buildPerson({ ...NOOR, headScale: 1.5 }), amina = buildPerson({ ...AMINA, headScale: 1.4 }), elin = buildPerson(ELIN);
const P: Record<string, any> = { M: mk({ skin: 0x4a2c1a, hair: 0xd9d9d9, style: 'curls', coat: 0x5b6b3a, top: 0x5b6b3a, legs: 0x2c2f36 }), G: mk({ skin: 0xe8c3a4, hair: 0xa8a39a, style: 'bun', coat: 0x7b7f86, top: 0xd9d4c8 }),
  R: mk({ skin: 0xf0cdb4, hair: 0xb5431f, style: 'curls', coat: 0x1f2f55, top: 0x1f2f55, legs: 0x30343c, headScale: 1.35 }), K: mk({ skin: 0xb9774d, hair: 0x14100e, style: 'curls', coat: 0xf0e6cf, top: 0xf0e6cf, legs: 0x3a3f4a }),
  D: mk({ skin: 0xc79a6b, hair: 0x14100e, style: 'curls', coat: 0x2f5fa8, top: 0xd9f02a, legs: 0x20242c }) };

// ---------- timing
const t7 = S('7A'), t7b = S('7B'), t7d = S('7D'), t8 = S('8A'), t8c = S('8C'), t8d = S('8D'), INCAB = (t: number) => t >= t7b;
T.walk0 = LE(2) + 0.2; T.walk1 = S('1C') - 0.1; T.steel = LS(4) + 1.5; T.touch = LS(5) - 1.3;
T.sc1 = LS(10) + 1.4; T.sc1o = T.sc1 + 2.3; T.sc2 = T.sc1o + 1.5; T.sc2o = LE(11) + 0.4;
T.pickB = LS(13) + 0.2; T.drop = LS(13) + 3.0; T.pickH = LS(16) + 0.3; T.float1 = LS(16) + 3.6; T.out = LS(20) + 0.5; T.in2 = LS(20) + 4.4;
T.w0 = LS(39) + 4.2; T.w1 = LS(41) + 1.0; T.w2 = LS(41) + 4.0; T.w3 = LE(46) + 1.7; T.slide = LS(50) + 2.4; T.back = LS(53) + 3.2;
T.b1 = LS(44) + 0.2; T.b2 = LS(56) + 0.8; T.tr0 = LS(58) - 0.9; T.tr1 = LE(58) + 0.6; T.go = LS(60) + 0.4;
T.nUp = t7 + 0.3; T.sUp = t7 + 1.9; T.aUp = t7 + 5.8; T.sit = t7b + 1.5; T.cast = LS(67) + 1.5; T.nb0 = LS(74) + 1.8; T.nb1 = LE(74) + 1.0;
const WT = [T.w0, T.w1, T.w2, T.w3];
const IL: Record<string, [number, number, string, any]> = { disp: [LS(22) - 0.2, LE(23) + 0.5, 'disp', { t0: LS(22) - 0.2, shade: LS(22) + 3.2, air: LS(23) - 0.1 }],
  bal: [LS(29) - 0.2, LE(32) + 0.4, 'bal', { t0: LS(29) - 0.2, push: LS(29) + 4.4, sink: LS(30) + 2.5, stop: LS(32) - 0.1 }], load: [LS(35) - 0.2, LE(37) + 0.4, 'load', { t0: LS(35) - 0.2, hollow: LS(36) - 0.1 }],
  free: [LS(52) - 0.2, LE(55) + 0.4, 'free', { t0: LS(52) - 0.2, back: LS(53) + 3.0, two: LS(55) - 0.1 }] };

// ---------- the demonstration's state
const bounce = (a: number, k = 1) => a < 0 ? 0 : k * Math.exp(-3.2 * a) * Math.cos(9 * a);
const nW = (t: number) => WT.filter(w => t >= w).length, hullIn = (t: number) => t < T.float1 ? 0 : t < T.out ? 1 : t < T.in2 ? 0 : 1;
const slide = (t: number) => ramp(t, T.slide, T.slide + 2.0) - ramp(t, T.back, T.back + 2.2), heel = (t: number) => 0.2 * slide(t) + 0.02 * bounce(t - T.slide - 2.0) * (t < T.back ? 1 : 0);
const draft = (t: number) => { let d = 0.006 + 0.0035 * nW(t); for (const w of WT) d += 0.0028 * bounce(t - w); return d + 0.003 * bounce(t - T.float1) + 0.003 * bounce(t - T.in2); };
const dLevel = (t: number) => 0.0006 * ramp(t, T.drop, T.drop + 0.4) + (0.0034 + 0.0011 * nW(t)) * (ramp(t, T.float1 - 0.3, T.float1) - ramp(t, T.out, T.out + 0.4) + ramp(t, T.in2 - 0.3, T.in2));
const surf = (t: number) => Y + 0.006 + WL0 + dLevel(t);
const EH = (t: number): Vec3 => [ePos(t)[0] + 0.1, Y + 0.3, 2.3];   // Elin's resting hand height over the table
function ballAt(t: number): Vec3 { const pan: Vec3 = add3(dm.SC, [0, 0.091, 0]), top: Vec3 = [BX, surf(T.drop) + 0.02, HZ];
  if (t < T.sc1 - 1.0) return BALL0; if (t < T.sc1) return arc(BALL0, pan, (t - T.sc1 + 1.0) / 1.0, 0.08); if (t < T.sc1o) return pan; if (t < T.sc1o + 1.0) return arc(pan, BALL0, (t - T.sc1o) / 1.0, 0.08);
  if (t < T.pickB) return BALL0; if (t < T.drop - 0.5) return arc(BALL0, add3(top, [0, 0.07, 0]), (t - T.pickB) / (T.drop - 0.5 - T.pickB), 0.1); if (t < T.drop) return lerp3(add3(top, [0, 0.07, 0]), top, ramp(t, T.drop - 0.5, T.drop));
  const a = t - T.drop, fall = surf(t) + 0.02 - FLOOR - 0.021; return [BX + 0.006 * Math.sin(a * 5) * Math.exp(-a * 1.4), Math.max(FLOOR + 0.021, top[1] - fall * (1 - Math.exp(-a * 1.9)) * 1.08), HZ]; }
function hullAt(t: number): [Vec3, number, boolean] { const pan: Vec3 = add3(dm.SC, [0, 0.07, 0]), fl = (q: number): Vec3 => [HX, surf(q) - draft(q), HZ], up: Vec3 = [HX, Y + 0.24, HZ];
  if (t < T.sc2 - 1.1) return [TRAY0, 0.1, false]; if (t < T.sc2) return [arc(TRAY0, pan, (t - T.sc2 + 1.1) / 1.1, 0.09), 0.1, true]; if (t < T.sc2o) return [pan, 0.1, false]; if (t < T.sc2o + 1.2) return [arc(pan, TRAY0, (t - T.sc2o) / 1.2, 0.09), 0.1, true];
  if (t < T.pickH) return [TRAY0, 0.1, false]; if (t < T.float1 - 1.2) return [arc(TRAY0, up, (t - T.pickH) / (T.float1 - 1.2 - T.pickH), 0.05), 0.1 * (1 - ramp(t, T.pickH, T.pickH + 1)), true]; if (t < T.float1) return [lerp3(up, fl(T.float1), ramp(t, T.float1 - 1.2, T.float1)), 0, true];
  if (t < T.out) return [fl(t), 0, false]; if (t < T.out + 1.3) return [lerp3(fl(T.out), up, ramp(t, T.out, T.out + 1.3)), 0, true]; if (t < T.in2 - 1.4) return [up, 0, true]; if (t < T.in2) return [lerp3(up, fl(T.in2), ramp(t, T.in2 - 1.4, T.in2)), 0, true]; return [fl(t), 0, false]; }
const WC = (i: number, s: number): Vec3 => [(-1.5 + i) * 0.026 * (1 - s) + (0.05 + (i % 2) * 0.021) * s, 0.0045, (i < 2 ? -0.014 : 0.014) * s];
const V = new THREE.Vector3();
function washerAt(i: number, t: number): Vec3 { const home: Vec3 = add3(DISH, [(i % 2 ? 0.012 : -0.012), 0.004 * (i >> 1), (i < 2 ? -0.01 : 0.012)]); if (t < WT[i] - 1.7) return home;
  V.set(...WC(i, t < WT[i] ? 0 : slide(t))).applyMatrix4(dm.hull.matrixWorld); const inH: Vec3 = [V.x, V.y, V.z]; return t < WT[i] ? arc(home, inH, (t - WT[i] + 1.7) / 1.7, 0.09) : inH; }
const ctAt = (t: number): Vec3 => { const h: Vec3 = loc(sAt(t), [0, 0.86, 0.5]); return t < T.tr0 ? CT0 : t < T.tr0 + 1.0 ? arc(CT0, h, (t - T.tr0) / 1.0, 0.04) : t < T.tr1 ? h : t < T.tr1 + 1.0 ? arc(h, CT0, (t - T.tr1) / 1.0, 0.04) : CT0; };

// ---------- where everyone is
const loc = (s: Spot, l: Vec3): Vec3 => { const c = Math.cos(s[3]), n = Math.sin(s[3]); return [s[0] + l[0] * c + l[2] * n, s[1] + l[1], s[2] - l[0] * n + l[2] * c]; };
const mixS = (a: Spot, b: Spot, u: number): Spot => { const k = sm(clamp01(u)); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, a[3] + (b[3] - a[3]) * k]; };
const HIDE: Spot = [0, -60, 0, 0];
const SR: Spot = [-3.4, 0.12, QE + 1.15, 2.5], SK: Spot = [-1.28, 0.12, 2.78, PI / 2], SK3: Spot = [-0.3, 0.12, 3.34, 2.45], Q0: Spot = [GX, 0.12, QE + 2.6, PI];
/** a walk up the gangway and in at the door: u 0..1 from a waiting spot on the quay */
const board = (from: Spot, u: number, lift = 0): Spot => { const z = from[2] + (NEAR - 0.5 - from[2]) * clamp01(u), x = from[0] + (GX - from[0]) * sm(clamp01(u * 4)); return [x, lift + groundY(x, z), z, PI]; };
const sSeat: Spot = [CX + TC - BENCH - 0.07, CY + 0.12, TABZ + 0.12, PI / 2];
function sAt(t: number): Spot {
  if (t < T.walk0) return SR; if (t < T.walk1) { const u = (t - T.walk0) / (T.walk1 - T.walk0), m = mixS(SR, SK, u); m[3] = 0.42 + (SK[3] - 0.42) * sm(clamp01((u - 0.7) / 0.3)); if (u < 0.15) m[3] = SR[3] + (0.42 - SR[3]) * sm(u / 0.15); return m; }
  if (t < S('3C')) return SK; if (t < S('4A')) return SK3; if (t < T.go) return SK; if (t < t7) { const u = (t - T.go) / (t7 - T.go), m = mixS(SK, Q0, u); m[3] = u < 0.9 ? 0.75 + (PI - 0.75) * sm(clamp01((u - 0.75) / 0.25)) : PI; return m; }
  if (t < t7b) return board(Q0, (t - T.sUp) / 6.2, 0.12);
  return mixS([CX + TC - BENCH - 0.07, CY + 0.12, 0.25, PI / 2], sSeat, (t - t7b - 0.2) / 1.3); }
const seatY = (sc: number) => CY + SEAT - 0.74 * sc;
const BASE: Record<string, Spot> = { E: [0.45, 0, 1.95, 0], N: [1.42, 0, 1.98, -0.1], A: [2.08, 0, 2.06, -0.25] };
const ePos = (t: number): Spot => { const u = ramp(t, S('2A') - 0.5, S('2A') + 0.6) - ramp(t, T.sc2o + 0.6, T.sc2o + 1.8); return [0.45 - 0.33 * u, 0, 1.95, 0]; };
const QS: Record<string, Spot> = { D: [GX - 1.35, 0, QE + 1.1, PI / 2], M: [GX, 0, QE + 1.5, PI], G: [GX - 0.35, 0, QE + 2.5, PI], R: [GX + 0.2, 0, QE + 3.5, PI], K: [GX - 0.3, 0, QE + 4.5, PI] };
const CS: Record<string, Spot> = { M: [CX + TABX[0] - BENCH, seatY(1), TABZ, PI / 2], G: [CX + TABX[0] + BENCH, seatY(1), TABZ, -PI / 2], R: [CX + TABX[1] - BENCH, seatY(1), TABZ, PI / 2], K: [CX + TABX[1] + BENCH, seatY(1), TABZ, -PI / 2],
  N: [CX + TC + BENCH, seatY(0.78), TABZ + 0.3, -PI / 2], A: [CX + TC + BENCH, seatY(1), TABZ - 0.32, -PI / 2] };
const BT: Record<string, number> = { M: T.b1, G: T.b1 + 2.6, R: T.b2, K: T.b2 + 2.6 }, BD = 5.5;
function placeAll(t: number): Record<string, Spot> { const o: Record<string, Spot> = { S: sAt(t) };
  if (INCAB(t)) { for (const k in CS) o[k] = CS[k]; o.E = HIDE; const away = awayU(t); o.D = [CX + 3.4 - 9 * away, cab.sy + CY, -7.4 - 5 * away * away, 0.6]; return o; }
  o.E = t < t7 ? ePos(t) : HIDE; o.D = QS.D;
  for (const k of ['M', 'G', 'R', 'K']) { const a = BT[k]; let q = QS[k]; if (k === 'R' || k === 'K') { const back = 1 - ramp(t, LS(1) - 1, LS(1) + 6); q = [q[0] - 1.6 * back, 0, q[2] + 1.2 * back, PI]; if (t > T.b1) q = mixS(q, [GX + (k === 'R' ? 0.1 : -0.2), 0, q[2] - 2.0, PI], (t - T.b1 - 3) / 3); }
    o[k] = t < a ? q : t < a + BD ? board(q, (t - a) / BD) : HIDE; }
  const nQ: Spot = [GX + 0.1, 0, QE + 1.3, PI], aQ: Spot = [GX - 0.2, 0, QE + 3.9, PI];
  o.N = t < T.go ? BASE.N : t < t7 ? mixS(BASE.N, nQ, (t - T.go) / (t7 - T.go - 0.2)) : t < T.nUp + 4.6 ? board(nQ, (t - T.nUp) / 4.6) : HIDE;
  o.A = t < T.go ? BASE.A : t < t7 ? mixS(BASE.A, aQ, (t - T.go) / (t7 - T.go - 0.2)) : board(aQ, (t - T.aUp) / 5.5);
  return o; }
const awayU = (t: number) => { const a = Math.max(0, t - T.cast) / 9; return a * a / (a + 1); };

// ---------- props in motion
let NOW = 0;
function props(t: number, X: Extra) { NOW = t; const inCab = INCAB(t), ext = (t >= t7d && t < t8) || (t >= t8c && t < t8d);
  hb.U.uTime.value = t; cab.g.visible = inCab && !ext; if (ext) hb.sailing(t, shipX(t), -70); else hb.moored(t); hb.quay.visible = !ext; dm.g.visible = !inCab; cab.away(awayU(t));
  const ws = dm.level(dLevel(t)); void ws; const ra = t - T.drop, rb = t - T.float1, rc = t - T.in2; let rw = -1, rx = BX, amp = 1; for (const w of WT) if (t >= w) rw = t - w;
  if (rw >= 0 && rw < 2.5) dm.ring(HX, HZ, rw, 0.45); else if (rc >= 0 && rc < 3) dm.ring(HX, HZ, rc, 0.8); else if (rb >= 0 && rb < 3 && t < T.out) dm.ring(HX, HZ, rb, 0.8); else if (ra >= 0 && ra < 3) dm.ring(rx, HZ, ra, amp); else dm.ring(0, 0, -1);
  const b = ballAt(t); dm.ball.position.set(b[0], b[1], b[2]); dm.ball.rotation.set(t > T.drop ? Math.min(1.4, (t - T.drop) * 1.1) : 0, 0.4, 0);
  const [h, tilt, held] = hullAt(t); dm.hull.position.set(h[0], h[1], h[2]); dm.hull.rotation.set(0.03 * bounce(t - T.float1, 1) + 0.03 * bounce(t - T.in2, 1), 0, -heel(t) + tilt * 0 + 0.012 * bounce(t - (WT.filter(w => t >= w).pop() ?? 1e9))); dm.hull.updateMatrixWorld(true);
  dm.washers.forEach((w: any, i: number) => { const p = washerAt(i, t); w.position.set(p[0], p[1], p[2]); });
  let tw: Vec3 | null = null; WT.forEach((w, i) => { if (t > w - 2.4 && t < w + 0.9) { const p = washerAt(i, Math.min(t, w)); tw = t < w ? p : add3(p, [0.02, 0.12 * ramp(t, w + 0.15, w + 0.9), 0]); } });
  const twRest: Vec3 = add3(DISH, [0.1, -0.01, -0.02]); if (tw) { dm.tweez.position.set(tw[0], tw[1], tw[2]); dm.tweez.rotation.set(0, 0, 0.12); } else { dm.tweez.position.set(twRest[0], twRest[1], twRest[2]); dm.tweez.rotation.set(0, 0.3, PI / 2 - 0.05); }
  const st: Vec3 = t < T.steel - 1.2 ? [0.2, -50, 2.2] : t < T.steel ? arc([0.25, Y + 0.3, 2.3], STEEL, (t - T.steel + 1.2) / 1.2, 0.05) : STEEL; dm.steel.position.set(st[0], st[1], st[2]); dm.steel.rotation.y = 0.25;
  const na = (t: number) => { const a = t - T.sc1, c = t - T.sc2, on = (q: number, off: number) => q < 0 ? 0 : t > off ? 0.7 * Math.exp(-(t - off) * 5) : 0.7 * (1 - Math.exp(-q * 3.2) * Math.cos(q * 8)); return Math.max(on(a, T.sc1o), on(c, T.sc2o)); }; dm.needle(na(t)); dm.pan.position.y = 0.066 - 0.004 * Math.min(1, na(t) / 0.7);
  const ct = ctAt(t); dm.tray.position.set(ct[0], ct[1], ct[2]); dm.tray.rotation.y = t > T.tr0 + 0.5 && t < T.tr1 + 0.5 ? sAt(t)[3] : 0.25;
  // Elin: one hand for small things, both hands at opposite corners for the tray
  const E: any = { lean: 0 }, one = (p: Vec3, w: number, lean = 0.12) => { if (w > (E.w0 ?? 0.01)) { E.h0 = p; E.w0 = w; E.lean = lean * w; } };
  one(add3(st, [0, 0.05, 0]), fio(t, T.steel - 1.4, T.steel + 0.5, 0.4), 0.2); one(add3(b, [0, 0.03, 0]), Math.max(fio(t, T.sc1 - 1.3, T.sc1 + 0.3, 0.3), fio(t, T.sc1o - 0.3, T.sc1o + 1.2, 0.3), fio(t, T.pickB - 0.6, T.drop + 0.15, 0.35)), 0.16);
  if (held || fio(t, T.float1 - 0.1, T.float1 + 0.7, 0.3) > 0.01 || fio(t, T.in2, T.in2 + 0.7, 0.3) > 0.01) { const w = held ? 1 : Math.max(fio(t, T.float1 - 0.1, T.float1 + 0.7, 0.3), fio(t, T.in2, T.in2 + 0.7, 0.3)), up = held ? 0 : 0.05; E.h0 = add3(h, [-0.085, 0.04 + up, -0.05]); E.w0 = w; E.h1 = add3(h, [0.085, 0.04 + up, 0.05]); E.w1 = w; E.lean = 0.16 * w; }
  if (tw) one(add3(tw, [0, 0.12, 0]), 1, 0.16);
  one([HX + 0.06, surf(t) + 0.06, HZ + 0.02], Math.max(fio(t, T.slide - 0.6, T.slide + 2.3, 0.4), fio(t, T.back - 0.6, T.back + 2.5, 0.4)), 0.16); one([MARK[0] + 0.02, MARK[1] + 0.09, TUB[2] - 0.05], fio(t, LS(20) - 0.2, T.out, 0.4), 0.1);
  one([1.6, 1.25, 1.7], fio(t, LS(56) + 0.4, LS(56) + 3.6, 0.5), 0); one([0.45, 1.3, 1.5], fio(t, LS(60) + 2.2, LE(60), 0.5), 0); X.E = E;
  // Noor's notebook: two equal arrows (4B), then a washer tally and "lower" (5D); Amina steadies the page edge
  const d1 = LS(33) + 0.3, u1 = clamp01((t - d1) / 5.5), d2 = LS(46) + 0.2, u2 = clamp01((t - d2) / 2.6), d3 = LS(47) + 0.8, u3 = clamp01((t - d3) / 2.2);
  ng.fillStyle = '#f7f3e8'; ng.fillRect(0, 0, 256, 340); ng.strokeStyle = '#1f2f6e'; ng.lineWidth = 6; ng.lineCap = 'round'; const ln = (x0: number, y0: number, x1: number, y1: number, u: number) => { if (u <= 0) return; u = Math.min(1, u); ng.beginPath(); ng.moveTo(x0, y0); ng.lineTo(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u); ng.stroke(); };
  ln(60, 70, 200, 70, u1 * 5); ln(100, 20, 100, 66, u1 * 5 - 1); ln(88, 50, 100, 66, u1 * 5 - 1.8); ln(112, 50, 100, 66, u1 * 5 - 2); ln(160, 124, 160, 78, u1 * 5 - 2.6); ln(148, 94, 160, 78, u1 * 5 - 3.4); ln(172, 94, 160, 78, u1 * 5 - 3.6);
  for (let i = 0; i < 3; i++) ln(60 + i * 26, 210, 60 + i * 26, 250, u2 * 3 - i); ln(60 + 3 * 26, 210, 60 + 3 * 26, 250, u3 * 2); ln(56, 290, 200, 290, u3 * 2 - 1); ntex.needsUpdate = true;
  const dw = Math.max(fio(t, d1 - 0.6, d1 + 6, 0.5), fio(t, d2 - 0.5, d2 + 3, 0.4), fio(t, d3 - 0.4, d3 + 2.8, 0.4)), uu = t < d2 - 0.5 ? u1 : t < d3 - 0.4 ? u2 : u3, np: Vec3 = [NOTE[0] - 0.05 + 0.09 * ((uu * 4) % 1), NOTE[1] + 0.014, NOTE[2] + (t < d2 - 0.5 ? -0.08 + 0.06 * uu : 0.05)];
  if (!inCab) { X.N = dw > 0.01 ? { h0: add3(np, [0, 0.05, -0.02]), w0: dw, lean: 0.16 * dw } : { lean: 0 }; pencil.position.set(np[0], dw > 0.5 ? np[1] + 0.06 : -50, np[2]); pencil.rotation.set(-0.5, 0, 0.3);
    const st2 = fio(t, LS(33) + 1.2, LE(34) + 0.6, 0.5); X.A = st2 > 0.01 ? { h0: [NOTE[0] + 0.11, NOTE[1] + 0.04, NOTE[2] + 0.02], w0: st2, lean: 0.12 * st2 } : { lean: 0 }; }
  note.visible = !inCab; note2.visible = inCab; pencil2.visible = inCab;
  // cabin: everyone seated; a newspaper page turned now and then; the notebook handed across and the pencil stopped by its binding
  for (const k of ['M', 'G', 'R', 'K']) P[k].sit(inCab ? 1 : 0); noor.sit(inCab ? 1 : 0); amina.sit(inCab ? 1 : 0);
  if (inCab) { const nb = t < T.nb0 ? NB0 : t < T.nb1 ? arc(NB0, NB1, (t - T.nb0) / (T.nb1 - T.nb0), 0.05) : NB1; note2.position.set(nb[0], nb[1], nb[2]); note2.rotation.y = PI / 2;
    const roll = ramp(t, T.nb1 + 0.25, T.nb1 + 1.3), pz = nb[2] + 0.02 - 0.1 * roll, still = t < T.nb0; pencil2.position.set(still ? NB0[0] + 0.02 : nb[0] + 0.01, nb[1] + 0.011, still ? NB0[2] - 0.05 : pz); pencil2.rotation.set(0, 0, PI / 2); pencil2.rotation.x = roll * 7;
    const pgT = 0.5 + 0.5 * Math.sin(t * 0.45), mS = CS.M; paper.position.set(mS[0] + 0.42, CY + TABY + 0.2, TABZ); paper.rotation.set(0, PI / 2, 0.5 + 0.12 * pgT); X.M = { h0: [mS[0] + 0.4, CY + TABY + 0.14, TABZ - 0.2], w0: 1, h1: [mS[0] + 0.4, CY + TABY + 0.14 + 0.05 * pgT, TABZ + 0.2], w1: 1, lean: 0.06 };
    X.G = { h0: [CS.G[0] - 0.42, CY + TABY + 0.06 + 0.1 * fio(t % 17, 6, 9, 0.8), TABZ + 0.1], w0: 0.9, lean: 0.05 }; X.R = { h0: [CS.R[0] + 0.4, CY + TABY + 0.1, TABZ + 0.05], w0: 0.9, lean: 0.12 }; X.K = { lean: 0.03 * Math.sin(t * 0.3) };
    const give = fio(t, LS(74) - 0.2, T.nb0 + 0.5, 0.5); X.N = give > 0.01 ? { h0: add3(NB0, [0.06, 0.05, 0.05]), w0: give, lean: 0.1 * give } : { lean: 0 }; X.A = { h0: [CS.A[0] - 0.4, CY + TABY + 0.05, CS.A[2]], w0: fio(t, LS(66) - 0.3, LE(66), 0.5) > 0.01 ? 0 : 0.7, h1: [CS.A[0] - 0.5, CY + 1.25, TABZ - 0.7], w1: fio(t, LS(66) - 0.2, LE(66) - 0.5, 0.5), lean: 0.04 };
    X.D = { h0: [CX + 3.5 - 9 * awayU(t), cab.sy + CY + 0.5 + 0.25 * fio(t, T.cast - 2.5, T.cast + 0.5, 0.8), -7.0 - 5 * awayU(t) ** 2], w0: 0.9, lean: 0.25 * fio(t, T.cast - 2.5, T.cast + 0.5, 0.8) }; } else { paper.position.set(0, -50, 0); X.D = { h0: [GX - 0.8, 1.05, QE + 1.0], w0: Math.max(fio(t, T.b1 - 0.5, T.b1 + 8, 0.6), fio(t, T.b2 - 0.5, T.b2 + 8, 0.6), t >= t7 ? 1 : 0), lean: 0 }; }
}
const walk = (p: Pose, dist: number, w: number, stride = 0.27) => { if (w < 0.01) return; const bt = (k: number) => { const c = ((dist / (2 * stride) + k * 0.5) % 1 + 1) % 1, sw = c >= 0.5, q = sw ? (c - 0.5) * 2 : 0; return [0, 0.075 * w * (sw ? Math.sin(PI * q) : 0), w * stride * (sw ? -0.5 + q : 0.5 - 2 * c), 0.25 * w * (sw ? Math.sin(2 * PI * q) : 0)]; }; p.bootR = bt(0); p.bootL = bt(1); };
const hand = (s: Spot, pos: Vec3, w: number, side: number, down = 0.3, curl: number | number[] = 0.3): Hand => { const c = Math.cos(s[3]), n = Math.sin(s[3]), d = nrm([pos[0] - s[0], 0, pos[2] - s[2]]), cu = typeof curl === 'number' ? [curl * 0.8, curl, curl + 0.05, curl + 0.1, curl + 0.15] : curl; return { pos, f: nrm([d[0], -down, d[2]]), n: nrm([side * c * 0.3, -1, -side * n * 0.3]), curl: cu, w, pole: [-side * c * 0.8, -0.6, side * n * 0.8] } as Hand; };
function sAct(t: number, p: Pose, X: Extra) { const s = sAt(t), b = sAt(t + 0.04), v = Math.hypot(b[0] - s[0], b[2] - s[2]) / 0.04; if (v > 0.05 && t < t7b + 1.6) { let d = 0; for (let q = Math.max(0, t - 9); q < t; q += 0.08) { const m = sAt(q), n = sAt(q + 0.08), g = Math.hypot(n[0] - m[0], n[2] - m[2]); if (g < 0.5) d += g; } walk(p, d, Math.min(1, v / 0.4)); }
  type H = [Vec3, number, number | number[], number, boolean?]; let R: H | null = null, L: H | null = null; const put = (which: number, pos: Vec3, w: number, curl: number | number[] = 0.3, down = 0.3, up = false) => { if (w < 0.01) return; if (which < 0) { if (!R || w > R[1]) R = [pos, w, curl, down, up]; } else if (!L || w > L[1]) L = [pos, w, curl, down, up]; };
  // 1B two fingers toward the decks; 1C a brief touch on the steel; 3C index finger beside the water mark
  put(-1, loc(s, [-0.28, 1.3, 0.42]), fio(t, LS(2) - 0.2, LS(2) + 2.8, 0.45), [0.7, 0, 0.05, 0.95, 0.95], -0.5);
  put(-1, add3(STEEL, [0, 0.035, 0.0]), fio(t, T.touch, T.touch + 2.6, 0.5), 0.12, 0.5);
  put(-1, add3(MARK, [-0.04, 0.004, 0.035]), fio(t, LS(24) - 0.6, LE(24) + 0.5, 0.5), [0.75, 0, 0.9, 0.95, 0.95], 0.05);
  // 4D palms at different heights, then level; 6D the closed tray in both hands
  const pl = fio(t, LS(38) - 2.6, LS(38) - 0.15, 0.55), lev = ramp(t, LS(38) - 1.5, LS(38) - 0.7); put(-1, loc(s, [-0.3, 1.06 - 0.14 * lev, 0.5]), pl, 0.1, 0, true); put(1, loc(s, [0.3, 0.78 + 0.14 * lev, 0.5]), pl, 0.1, 0, true);
  const ct = ctAt(t), cw = fio(t, T.tr0 - 0.7, T.tr1 + 1.3, 0.45); if (cw > 0.01) { const c = Math.cos(s[3]), n = Math.sin(s[3]), held = t > T.tr0 + 0.6 && t < T.tr1 + 0.6; put(-1, held ? loc(s, [-0.19, 0.87, 0.5]) : add3(ct, [-0.16 * c, 0.02, 0.16 * n]), cw, 0.45, 0.1); put(1, held ? loc(s, [0.19, 0.87, 0.5]) : add3(ct, [0.16 * c, 0.02, -0.16 * n]), cw, 0.45, 0.1); }
  const st = fio(t, T.tr0 + 0.4, T.tr1 + 0.6, 0.6); if (st > 0.01) { p.bootR = [-0.07 * st, 0, 0, 0]; p.bootL = [0.07 * st, 0, 0, 0]; }
  // 7A left hand on the gangway rail; 7B hips down onto the bench; 8B the notebook set flat
  if (t >= t7 && t < t7b) put(1, [GX + 0.62, s[1] - 0.12 + 0.98, s[2] - 0.12], fio(t, T.sUp + 1.6, T.sUp + 6.0, 0.5), 0.75, 0.1);
  if (INCAB(t)) { const u = ramp(t, T.sit, T.sit + 1.3); p.hip = [0, -0.2 * u, -0.06 * u]; p.bootR = [0, 0, 0.2 * u, -0.1 * u]; p.bootL = [0, 0, 0.2 * u, -0.1 * u];
    const nb: Vec3 = t < T.nb0 ? NB0 : t < T.nb1 ? arc(NB0, NB1, (t - T.nb0) / (T.nb1 - T.nb0), 0.05) : NB1; put(-1, add3(nb, [-0.02, 0.03, 0]), fio(t, T.nb0 - 1.0, T.nb1 + 0.5, 0.45), 0.2, 0.5); }
  const mkH = (h: H, side: number) => { const o = hand(s, h[0], h[1], side, h[3], h[2]); if (h[4]) o.n = [0, 1, 0] as any; return o; }; if (R) X.Rw = mkH(R, -1); if (L) X.Lw = mkH(L, 1);
  const bend = Math.max(fio(t, T.touch - 0.2, T.touch + 2.8, 0.5), fio(t, LS(24) - 0.8, LE(24) + 0.6, 0.5) * 1.2, fio(t, T.tr0 - 0.6, T.tr0 + 0.7, 0.5), fio(t, T.tr1 + 0.1, T.tr1 + 1.3, 0.5)); if (bend > 0.01) p.lean = [p.lean[0] + 0.15 * bend, p.lean[1], p.lean[2]];
  if (t > LS(79) && t < LE(79) + 0.6) p.head = [p.head[0] + 0.3 * fio(t, LS(79) + 1.6, LS(79) + 3.4, 0.5), p.head[1], p.head[2]]; if (t > LE(80)) p.smile += 0.3 * ramp(t, LE(80), LE(80) + 0.8); }

// ---------- cameras
const on = (s: Spot, dx: number, h: number, dz: number, f: number, th = 1.15): Cam => [s[0] + dx, h, s[2] + dz, s[0], th, s[2], f];
const TABC: Cam = [0.75, 1.65, 7.0, 0.75, 1.1, 2.4, 30], TUBC: Cam = [TUB[0] + 0.14, Y + 0.36, TUB[2] + 0.85, TUB[0], Y + 0.08, TUB[2], 24], MARKC: Cam = [MARK[0] + 0.08, MARK[1] + 0.035, MARK[2] + 0.36, MARK[0] + 0.03, MARK[1] + 0.003, MARK[2], 13];
const SIDEC: Cam = [HX + 0.03, Y + 0.006 + WL0 + 0.022, TUB[2] + 0.48, HX, Y + 0.006 + WL0 + 0.006, HZ, 15], BELOW: Cam = [HX + 0.1, Y + 0.03, TUB[2] + 0.34, HX, Y + 0.006 + WL0, HZ - 0.02, 30], SCALEC: Cam = [dm.SC[0] + 0.15, Y + 0.24, dm.SC[2] + 0.62, dm.SC[0] + 0.02, Y + 0.05, dm.SC[2], 22];
const STEELC: Cam = [STEEL[0] + 0.35, Y + 0.3, STEEL[2] + 0.6, STEEL[0], Y + 0.03, STEEL[2], 24], WIDE: Cam = [-1.5, 3.4, 16, 2, 2.4, -4, 38], QUEUEC: Cam = [GX + 5.5, 1.7, QE + 6.5, GX, 1.1, QE + 1.2, 30], GANGC: Cam = [GX + 6.5, 1.9, QE + 3.6, GX - 0.2, 0.95, (GW0[2] + GW1[2]) / 2 + 0.2, 28];
const NOTEC: Cam = [NOTE[0] + 0.4, Y + 0.6, NOTE[2] + 0.5, NOTE[0], NOTE[1], NOTE[2], 24], BOWC = (t: number): Cam => { const u = ramp(t, 0.6, LS(0) + 1.6); return [-5.0, 0.3, QE + 2.6, 2 + 6 * u, 0.3 + 5.2 * u, -7, 40]; }, SFACE: Cam = [-1.6, 1.55, QE - 1.4, -3.4, 1.45, QE + 1.15, 26];
const CABW: Cam = [CX - 0.4, CY + 1.5, 2.7, CX - 0.4, CY + 1.02, TABZ, 48], CABT: Cam = [CX + TC + 0.1, CY + 1.3, 1.2, CX + TC, CY + 0.98, TABZ, 36], WINC: Cam = [CX + 3.55, CY + 1.3, -1.45, CX + 1.9, CY - 0.1, -9.6, 40], NBC: Cam = [CX + TC - 0.15, CY + TABY + 0.5, TABZ + 0.75, CX + TC - 0.12, CY + TABY, TABZ + 0.18, 26];
const shipX = (t: number) => -30 + 1.5 * (t - (t < t8 ? t7d : t8c - 14));
const extC = (t: number): Cam => { const x = shipX(t); return [x + 9, 3.2, -38, x + 1, 2.6, -70, 34]; }, WAKEC = (t: number): Cam => { const x = shipX(t); return [x - 30, 7, -46, x - 8, 1.5, -70, 34]; };
const CV: Record<string, Cam> = { E: on(BASE.E, 0.5, 1.58, 3.4, 22, 1.42), N: on(BASE.N, 0.3, 1.3, 3.0, 22, 1.08), A: on(BASE.A, 0.1, 1.58, 3.2, 22, 1.45) };
const CC: Record<string, Cam> = { N: [CX + TC - 0.9, CY + 1.2, 0.5, CS.N[0], CY + 1.02, CS.N[2], 26], A: [CX + TC - 0.8, CY + 1.3, 0.1, CS.A[0], CY + 1.2, CS.A[2], 24], S: [CX + TC + 0.9, CY + 1.3, 0.7, sSeat[0] + 0.05, CY + 1.18, sSeat[2], 28] };
function camFor(who: string, _L: any, _sh: any, t: number): Cam { if (INCAB(t)) return CC[who] ?? CABT; if (who === 'E') { const e = ePos(t); return on(e, 0.5, 1.58, 3.4, 22, 1.42); } if (who !== 'S') return CV[who] ?? TABC; const s = sAt(t); return s === SR || t < T.walk1 ? SFACE : (s[3] > 1.5 && s[3] < 1.7 ? [s[0] + 3.0, 1.55, s[2] + 1.7, s[0], 1.42, s[2], 24] : [s[0] + 1.5, 1.6, s[2] + 3.0, s[0], 1.42, s[2], 24]); }
const SD: Record<string, any> = {
  '1A': { focus: 'DECKS', ins: [[0, LS(0) + 2.4, BOWC]], ov: [['S', LS(0) + 6.2, 9999, 'CAM']] }, '1B': { focus: 'QUEUE', ov: [['S', LS(2), LE(2), 'DECKS'], ['N', S('1B'), LE(1), 'QUEUE']], ins: [[S('1B'), LS(1) + 2.2, QUEUEC]] },
  '1C': { focus: 'STEEL', ins: [[T.steel - 1.0, T.steel + 1.4, STEELC], [T.touch + 0.2, T.touch + 2.4, STEELC]] }, '1D': { focus: 'DECKS', ov: [['S', LS(7), 9999, 'E']], ins: [[S('1D'), LE(6) + 0.4, WIDE]] },
  '2A': { focus: 'SCALE', ins: [[T.sc1 - 0.9, T.sc2 + 2.6, SCALEC]] }, '2B': { focus: 'BALL', ins: [[T.drop - 1.4, 9999, TUBC]] }, '2C': { focus: 'BALL', ov: [['S', LS(14) + 3.6, LE(15), 'HULL']] },
  '2D': { focus: 'HULL', ins: [[T.float1 - 2.6, T.float1 + 2.2, TUBC]] },
  '3A': { focus: 'MARK', ins: [[T.out + 0.4, LS(21) + 0.4, MARKC]] }, '3B': { focus: 'HULL' }, '3C': { focus: 'MARK', ins: [[LS(24) + 0.4, LE(24) + 0.3, [MARK[0] + 0.5, MARK[1] + 0.16, MARK[2] + 0.5, MARK[0] - 0.02, MARK[1], MARK[2], 24] as Cam]] },
  '3D': { focus: 'HULL', ins: [[LS(27) + 4.2, LE(28) - 2.4, BELOW]] },
  '4A': { focus: 'HULL' }, '4B': { focus: 'NOTE', ov: [['S', S('4B'), 9999, 'N']], ins: [[LS(33) + 1.4, LE(33) + 0.5, NOTEC]] }, '4C': { focus: 'E' }, '4D': { focus: 'CAM', ov: [['S', S('4D'), LS(38) - 0.5, 'HULL']] },
  '5A': { focus: 'HULL', ins: [[T.w0 - 2.6, T.w0 + 2.0, TUBC]] }, '5B': { focus: 'HULL', ins: [[T.w1 - 1.2, T.w2 + 1.6, SIDEC]] },
  '5C': { focus: 'QUEUE', ov: [['S', S('5C'), LS(44) + 1.2, 'HULL']], ins: [[LS(44) + 2.6, LE(44) + 0.6, QUEUEC]] },
  '5D': { focus: 'HULL', ins: [[T.w3 - 1.9, T.w3 + 1.5, TUBC], [LS(47) + 1.6, LE(47) + 0.4, NOTEC]] },
  '6A': { focus: 'HULL', ins: [[T.slide - 0.6, LS(51) + 2.0, TUBC]] }, '6B': { focus: 'HULL' }, '6C': { focus: 'QUEUE', ov: [['E', S('6C'), 9999, 'QUEUE']], ins: [[LS(56) + 2.6, LE(56) + 0.3, QUEUEC]] },
  '6D': { focus: 'CAM', ov: [['S', T.tr0 - 0.8, T.tr0 + 0.6, 'TRAY']], ins: [[T.tr0 - 0.6, LE(58) + 1.7, [SK[0] + 2.6, 1.3, SK[2] + 3.0, SK[0] + 0.25, 0.9, SK[2], 30] as Cam]] },
  '7A': { focus: 'GANG', ins: [[t7, 9999, GANGC]] },
  '7B': { focus: 'N', ins: [[t7b, T.sit + 1.6, CABW], [LS(65) + 0.6, LE(65), [CX + TABX[0] + 1.6, CY + 1.3, 1.0, CX + TABX[0], CY + 1.0, TABZ, 30] as Cam]] },
  '7C': { focus: 'SHORE', ov: [['N', S('7C'), 9999, 'SHORE'], ['A', S('7C'), 9999, 'SHORE']], ins: [[S('7C') + 0.4, LE(66) + 0.3, WINC], [T.cast - 0.6, 9999, WINC]] },
  '7D': { focus: 'CAM', ins: [[t7d, LE(69) + 0.2, extC], [LE(69) + 0.2, 9999, WAKEC]] },
  '8A': { focus: 'SEA', ov: [['S', LS(71) + 3.4, LE(71), 'M'], ['S', LS(73), 9999, 'A']], ins: [[LS(72) - 0.4, LE(72) + 0.2, CABW]] },
  '8B': { focus: 'BOOK', ins: [[T.nb0 - 0.4, T.nb1 + 1.8, NBC]] }, '8C': { focus: 'CAM', ins: [[t8c, LS(76) + 3.2, extC], [LS(76) + 3.2, 9999, WAKEC]] },
  '8D': { focus: 'CAM', ov: [['S', S('8D'), LS(79), 'N']] },
};
for (const k in SD) SD[k].place = placeAll;
const GT: Record<number, number> = {}; for (const i of [0, 61, 63, 68, 76]) GT[i] = -1;
await F.run({ scene, cast: { N: { p: noor, scale: 0.78, hh: 1.26 }, A: { p: amina, hh: 1.62 }, E: { p: elin, hh: 1.64 }, M: { p: P.M, hh: 1.62 }, G: { p: P.G, hh: 1.58 }, R: { p: P.R, hh: 1.55 }, K: { p: P.K, hh: 1.64 }, D: { p: P.D, hh: 1.64 } }, hhS: 1.5, SD: SD as Record<string, Shot>, IL, illustration, props, sAct, camFor, focus: 'CAM',
  targets: { DECKS: (): Vec3 => [4, 4.6, -6], QUEUE: (): Vec3 => [GX, 1.3, QE + 2.5], STEEL: (): Vec3 => STEEL, SCALE: (): Vec3 => add3(dm.SC, [0, 0.06, 0]), BALL: (): Vec3 => ballAt(NOW), HULL: (): Vec3 => hullAt(NOW)[0], MARK: (): Vec3 => MARK, NOTE: (): Vec3 => NOTE, TRAY: (): Vec3 => ctAt(NOW),
    GANG: (): Vec3 => [GX, 0.8, NEAR], SHORE: (): Vec3 => [CX + 1.2 - 9 * awayU(NOW), CY, -9.6], SEA: (): Vec3 => [CX + TC, CY - 1.2, -12], BOOK: (): Vec3 => NB1 },
  GT, seed: 311, bloom: 0.05, envI: 0.55, KEYW: /^(steel|shape|float|floating|floats|water|displacing|displaced|weight|buoyancy|push|upward|balanced|hollow|load|lower|freeboard|stability|stable|hull|waterline|principle|town)$/i, cues: {} });
void LE; void GW1; void DECK;
