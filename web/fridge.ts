// "The Refrigerator That Sends Heat Outside" - long film (landscape), 3 January 2027.
// Santa chills a picnic lunch box and follows one vapour-compression loop: heat collected inside, released into the room.
import { initFilm, THREE, type Cam, type Shot, type Spot, type Vec3, type Pose, type Extra, type Hand } from './film.js';
import { buildPerson, NOOR, AMINA } from './people.js';
import { mat, mesh, rbox } from './world.js';
import { buildKitchen, buildFridge, buildProps, buildCutaway, FX, FRONT, FD, SHELFY, ISL } from './fridgeset.js';
import { illustration } from './fridgeill.js';

const F = await initFilm('fridge', {});
const { LS, LE, Wd, sm, clamp01, SHT, T, PI, nrm, fio } = F;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xefe6d4);
const add3 = (a: Vec3, b: Vec3, k = 1): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const lerp3 = (a: Vec3, b: Vec3, u: number): Vec3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const ramp = (t: number, a: number, b: number) => sm(clamp01((t - a) / (b - a)));
const arc = (a: Vec3, b: Vec3, u: number, h: number): Vec3 => add3(lerp3(a, b, sm(clamp01(u))), [0, 1, 0], h * Math.sin(PI * clamp01(u)));
const S = (k: string) => SHT[k].start;

// ---------- set, props, cast
await buildKitchen(scene); const fr = await buildFridge(scene), pr = buildProps(scene), IY = ISL[1];
const CUT: Vec3 = [-1.75, IY, 0.1], cut = buildCutaway(scene, CUT);
const LB0: Vec3 = [0.3, IY, 0.1], SH0: Vec3 = [FX - 0.1, SHELFY, FRONT - 0.13], SH: Vec3 = [FX - 0.1, SHELFY, FRONT - 0.3], APF: Vec3 = [FX + 0.26, SHELFY, FRONT - 0.4], API: Vec3 = [0.02, IY, 0.28], TH0: Vec3 = [-2.05, IY, 0.36], THF: Vec3 = [FX + 0.2, SHELFY, FRONT - 0.2], SEAL: Vec3 = [-2.02, IY, 0.38], NOTE: Vec3 = [-0.1, IY + 0.006, -0.12];
pr.apples[1].position.set(-0.55, IY, -0.18); pr.apples[2].position.set(-0.66, IY, -0.08); pr.seal.position.set(SEAL[0], SEAL[1] + 0.006, SEAL[2]);
rbox(0.2, 0.012, 0.27, 0.004, mat(0xf4efe2, { roughness: 0.9 }), [NOTE[0], NOTE[1], NOTE[2]], scene); const nc = document.createElement('canvas'); nc.width = 256; nc.height = 340; const ng = nc.getContext('2d')!, ntex = new THREE.CanvasTexture(nc);
{ const pg = mesh(new THREE.PlaneGeometry(0.19, 0.26), new THREE.MeshBasicMaterial({ map: ntex }), [NOTE[0], NOTE[1] + 0.0065, NOTE[2]], scene, false); pg.rotation.x = -PI / 2; }
const pencil = mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.14, 8), mat(0x1f2f6e, { roughness: 0.5 }), [0, -5, 0], scene);
const LINA = { skin: 0xc79a6b, hair: 0x14100e, style: 'bob', top: 0x1f7f86, coat: 0xf3ead8, eye: 0x5a3a1c, legs: 0x2f3f5c, shoes: 0x6b1f2b, arm: 0.42, headScale: 1.35 };
const noor = buildPerson({ ...NOOR, headScale: 1.5 }), amina = buildPerson({ ...AMINA, headScale: 1.4 }), lina = buildPerson(LINA), plum = buildPerson({ ...AMINA, skin: 0xe8c3a4, hair: 0xb5562a, style: 'bun', coat: 0x6b2d5c, headScale: 1.3 }), card = buildPerson({ ...AMINA, skin: 0x4a2c1a, hair: 0x120d0b, style: 'curls', coat: 0x2f5fa8, top: 0xd9d4c8, headScale: 1.3 });

// ---------- timing
const t8 = S('8A');
T.press1 = LS(0) + 3.4; T.press2 = LS(0) + 4.3; T.pick1 = LS(2) + 0.2; T.atF1 = LS(2) + 2.4; T.o1 = LS(2) + 2.9; T.put1 = LS(5) + 0.2; T.rel1 = LS(5) + 3.0; T.c1 = LS(5) + 3.6;
T.th0 = LS(8) + 5.2; T.th1 = LS(9) + 0.9; T.o2 = LS(12) + 0.3; T.c2 = LS(13) + 1.4; T.seal = LS(45) + 2.6; T.seal2 = LS(45) + 5.2;
T.o3 = LS(46) + 0.2; T.grab = T.o3 + 3.0; T.c3 = T.o3 + 4.0; T.w3 = T.c3 + 2.3; T.set3 = T.w3 + 2.6;
T.c4 = t8 + 1.0; T.w4 = t8 + 3.2; T.set4 = t8 + 5.4; T.lidUp = t8 + 6.0; T.apIn = t8 + 8.4; T.lidOn = t8 + 10.0; T.press3 = t8 + 10.9; T.press4 = t8 + 11.7; T.pick5 = t8 + 12.4; T.atF5 = t8 + 14.6; T.o5 = t8 + 14.9; T.put5 = t8 + 17.4; T.rel5 = t8 + 19.6; T.c5 = S('8B') + 0.4;
const OPENS: [number, number][] = [[T.o1, T.c1], [T.o2, T.c2], [T.o3, T.c3], [t8 - 4, T.c4], [T.o5, T.c5]], OD = 2.1, CD = 1.9, AMAX = 1.05;
const doorA = (t: number) => { let a = 0; for (const [o, c] of OPENS) a = Math.max(a, AMAX * (ramp(t, o, o + OD) - ramp(t, c, c + CD))); return a; };
const IL: Record<string, [number, number, string, any]> = { loop: [LS(19) - 0.2, LE(19) + 0.4, 'loop', { t0: LS(19) - 0.2 }], code: [LS(23) - 0.2, LE(24) + 0.3, 'code', { t0: LS(23) - 0.2 }], comp: [LS(26) - 0.2, LE(28) + 0.4, 'comp', { t0: LS(26) - 0.2, cond: LS(27) - 0.1 }],
  work: [LS(31) + 2.2, LE(33) + 0.5, 'work', { t0: LS(31) + 2.2, add: LS(32) - 0.1 }], evap: [LS(34) - 0.2, LE(38) + 0.4, 'evap', { t0: LS(34) - 0.2, ev: LS(36) - 0.1, air: LS(37) - 0.2 }], wall: [LS(43) - 0.2, LE(44) + 0.4, 'wall', { t0: LS(43) - 0.2 }],
  ctrl: [LS(51) - 0.2, LE(52) + 0.4, 'ctrl', { t0: LS(51) - 0.2 }], lapse: [LS(53) - 0.2, LE(53) + 1.6, 'lapse', { t0: LS(53) - 0.2, dur: LE(53) + 1.0 - LS(53) }],
  recap: [LS(58) - 0.3, LE(58) + 0.5, 'recap', { t0: LS(58) - 0.3, dur: (LE(58) - LS(58)) / 0.95, at: [LS(58) - 0.3, Wd(58, 'compressor') - 0.3, Wd(58, 'Outside') - 0.2, Wd(58, 'expands') - 0.6] }] };

// ---------- where everyone stands
const P1: Spot = [FX - 0.8, 0.12, FRONT + 0.5, 2.0], P2: Spot = [FX - 0.45, 0.12, FRONT + 0.52, 2.35], SK: Spot = [1.3, 0.12, 0.15, -0.3], SK2: Spot = [0.98, 0.12, 0.12, -1.25], SK3: Spot = [1.05, 0.12, 0.4, -0.75];
const mixS = (a: Spot, b: Spot, u: number): Spot => { const k = sm(clamp01(u)); return [a[0] + (b[0] - a[0]) * k, a[1], a[2] + (b[2] - a[2]) * k, a[3] + (b[3] - a[3]) * k]; };
const atDoor = (t: number): Spot => mixS(P1, P2, (doorA(t) - 0.5) / 0.45);
const BASE: Record<string, Spot> = { N: [-0.2, 0, -0.74, 0.15], A: [-1.05, 0, -0.78, 0.1], L: [-2.75, 0, 0.42, 1.0], P: [-5.95, 0, -0.45, 0.2], C: [-4.5, 0, -0.05, 0.5] };
const sAt = (t: number): Spot => {
  if (t < T.pick1) return SK2; if (t < T.atF1) return mixS(SK2, P1, (t - T.pick1) / (T.atF1 - T.pick1)); if (t < LS(6) - 0.6) return atDoor(t); if (t < S('2A')) return mixS(P1, [P1[0], 0.12, P1[2], 0.55], (t - LS(6) + 0.6) / 0.9);
  if (t < S('2C')) return SK; if (t < S('2D')) return atDoor(t); if (t < S('3A')) return SK; if (t < S('4C')) return SK3; if (t < S('4D')) return [P1[0] - 0.2, 0.12, P1[2] + 0.3, 0.5]; if (t < S('6C')) return SK3;
  if (t < T.w3) return atDoor(t); if (t < S('6D')) return mixS(P1, SK2, (t - T.w3) / 2.2); if (t < t8) return SK3;
  if (t < T.w4) return atDoor(t); if (t < T.pick5) return mixS(P1, SK2, (t - T.w4) / 2.0); if (t < T.atF5) return mixS(SK2, P1, (t - T.pick5) / (T.atF5 - T.pick5)); if (t < S('8C')) return atDoor(t); return mixS(P1, [1.5, 0.12, 0.0, 0.1], (t - S('8C')) / 1.5); };
const placeAll = (t: number): Record<string, Spot> => ({ ...BASE, S: sAt(t), ...(t >= S('8C') ? { A: mixS(BASE.A, [-2.3, 0, 1.0, 0.6], (t - S('8C') - 0.5) / 3) } : {}) });

// ---------- props in motion
const loc = (s: Spot, l: Vec3): Vec3 => { const c = Math.cos(s[3]), n = Math.sin(s[3]); return [s[0] + l[0] * c + l[2] * n, s[1] + l[1], s[2] - l[0] * n + l[2] * c]; };
const palm = (t: number): Vec3 => loc(sAt(t), [0.2, 0.74, 0.5]);
function lunchAt(t: number): Vec3 { const seg = (a: Vec3, b: Vec3, t0: number, t1: number, h = 0.03) => arc(a, b, (t - t0) / (t1 - t0), h);
  if (t < T.pick1) return LB0; if (t < T.pick1 + 0.8) return seg(LB0, palm(T.pick1 + 0.8), T.pick1, T.pick1 + 0.8); if (t < T.put1) return palm(t); if (t < T.put1 + 1.3) return seg(palm(T.put1), SH0, T.put1, T.put1 + 1.3); if (t < T.rel1) return lerp3(SH0, SH, ramp(t, T.put1 + 1.5, T.rel1 - 0.5));
  if (t < t8 - 1.2) return SH; if (t < t8 + 0.2) return seg(SH, palm(t8 + 0.2), t8 - 1.2, t8 + 0.2); if (t < T.set4 - 0.7) return palm(t); if (t < T.set4) return seg(palm(T.set4 - 0.7), LB0, T.set4 - 0.7, T.set4);
  if (t < T.pick5) return LB0; if (t < T.pick5 + 0.8) return seg(LB0, palm(T.pick5 + 0.8), T.pick5, T.pick5 + 0.8); if (t < T.put5) return palm(t); if (t < T.put5 + 1.3) return seg(palm(T.put5), SH0, T.put5, T.put5 + 1.3); return lerp3(SH0, SH, ramp(t, T.put5 + 1.5, T.rel5 - 0.5)); }
const lidState = (t: number): [number, number, number] => {   // [lift, tilt, slide aside]
  if (t < T.press2 + 0.3) return [0.008 * (1 - ramp(t, T.press2, T.press2 + 0.25)), 0.07 * (1 - ramp(t, T.press1, T.press1 + 0.25)) - 0.05 * (ramp(t, T.press1, T.press1 + 0.25) - ramp(t, T.press2, T.press2 + 0.25)), 0];
  if (t < T.lidUp || t > T.press4 + 0.4) return [0, 0, 0]; const off = ramp(t, T.lidUp, T.lidUp + 0.9) - ramp(t, T.lidOn - 0.9, T.lidOn);
  return [0.09 * Math.sin(PI * clamp01(off)) + 0.008 * (1 - ramp(t, T.press4, T.press4 + 0.25)) * (t > T.lidOn ? 1 : 0), t > T.lidOn ? 0.06 * (1 - ramp(t, T.press3, T.press3 + 0.25)) - 0.04 * (ramp(t, T.press3, T.press3 + 0.25) - ramp(t, T.press4, T.press4 + 0.25)) : 0, 0.3 * off]; };
const rHand = (t: number): Vec3 => loc(sAt(t), [-0.24, 0.86, 0.46]);
function appleAt(t: number): Vec3 | null { if (t < T.grab) return APF; if (t < T.grab + 0.9) return arc(APF, rHand(T.grab + 0.9), (t - T.grab) / 0.9, 0.03); if (t < T.set3 - 0.8) return rHand(t); if (t < T.set3) return arc(rHand(T.set3 - 0.8), API, (t - T.set3 + 0.8) / 0.8, 0.04);
  if (t < T.lidUp + 1.0) return API; if (t < T.apIn) return arc(API, add3(LB0, [0.05, 0.02, 0]), (t - T.lidUp - 1.0) / (T.apIn - T.lidUp - 1.0), 0.16); return t < T.lidOn - 0.2 ? add3(LB0, [0.05, 0.02, 0]) : null; }
const TH_HAND = (): Vec3 => [-2.35, IY + 0.3, 0.5];
const thermoAt = (t: number): Vec3 => t < T.th0 ? TH_HAND() : t < T.th1 ? arc(TH_HAND(), TH0, (t - T.th0) / (T.th1 - T.th0), 0.04) : t < S('2C') ? TH0 : THF;
const barAt = (t: number) => t < T.th1 ? 0.5 : t < S('2C') ? 0.5 + 0.24 * (1 - Math.exp(-(t - T.th1) * 0.9)) : 0.22;
let NOW = 0;
function props(t: number, X: Extra) { NOW = t; const a = doorA(t), macro = t >= S('5D') && t < LE(40) + 0.3; fr.set(macro ? 0.5 : a / 1.5); fr.door.visible = !macro; if (!macro) fr.door.rotation.y = -a;
  const lp = lunchAt(t), ls = lidState(t), inHand = (t > T.pick1 + 0.8 && t < T.put1) || (t > t8 + 0.2 && t < T.set4 - 0.7) || (t > T.pick5 + 0.8 && t < T.put5); pr.lunch.position.set(lp[0], lp[1], lp[2]); pr.lunch.rotation.y = inHand ? sAt(t)[3] : 0; pr.lid.position.set(0, 0.085 + ls[0] * (ls[2] > 0.25 ? 0.2 : 1) - 0.08 * sm(clamp01(ls[2] / 0.3)) * (ls[2] > 0 ? 1 : 0), ls[2] * 0.7); pr.lid.rotation.z = ls[1];
  const ap = appleAt(t); pr.apples[0].visible = !!ap; if (ap) pr.apples[0].position.set(ap[0], ap[1], ap[2]);
  const th = thermoAt(t); pr.thermo.position.set(th[0], th[1], th[2]); pr.thermo.rotation.y = t < S('2C') ? 0.5 : 0; pr.setBar(barAt(t));
  pr.squash(fio(t, T.seal, T.seal2, 0.35)); cut.set(Math.max(0, t - LS(19)) / 11);
  // Lina: sets the thermometer down, indicates the cutaway with two fingers (without touching the cover), presses the seal sample
  const L: any = { lean: 0 }, reach = (p: Vec3, t0: number, t1: number, lean = 0.1) => { const w = fio(t, t0, t1, 0.5); if (w > 0.01) { L.h0 = p; L.w0 = w; L.lean = lean * w; } };
  reach(add3(thermoAt(t), [0, 0.05, 0]), LS(8) + 3.6, T.th1 + 0.5); reach([-2.38, IY + 0.42, 0.34], LS(18) + 0.4, LE(18) + 0.2, 0.04); reach([-2.38, IY + 0.3, 0.36], LS(20) - 0.3, LE(20) + 0.8, 0.04); reach(add3(SEAL, [0.02, 0.05 - 0.018 * fio(t, T.seal, T.seal2, 0.35), 0]), T.seal - 1.2, T.seal2 + 0.9, 0.16); X.L = L;
  // Noor: two columns (2B), then open / closed marks on a strip (6D)
  const d1 = LS(10) - 0.2, u1 = clamp01((t - d1) / 6.5), d2 = LS(48) - 1.8, u2 = clamp01((t - d2) / 7);
  ng.fillStyle = '#f4efe2'; ng.fillRect(0, 0, 256, 340); ng.strokeStyle = '#1f2f6e'; ng.lineWidth = 5; ng.lineCap = 'round'; const ln = (x0: number, y0: number, x1: number, y1: number, u: number) => { if (u <= 0) return; u = Math.min(1, u); ng.beginPath(); ng.moveTo(x0, y0); ng.lineTo(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u); ng.stroke(); };
  ln(128, 30, 128, 150, u1 * 4); ln(40, 60, 100, 60, u1 * 4 - 1); ln(40, 100, 110, 100, u1 * 4 - 1.6); ln(150, 60, 200, 60, u1 * 4 - 2.4); ln(150, 100, 185, 100, u1 * 4 - 3);
  ln(30, 250, 226, 250, u2 * 5); for (let i = 0; i < 4; i++) { ng.lineWidth = i % 2 ? 14 : 5; ln(40 + i * 48, 236, 40 + i * 48 + 36, 236, u2 * 5 - 1 - i * 0.9); } ng.lineWidth = 5; ntex.needsUpdate = true;
  const dw = Math.max(fio(t, d1 - 0.6, d1 + 7, 0.5), fio(t, d2 - 0.6, d2 + 7.5, 0.5)), uu = t < S('3A') ? u1 : u2, np: Vec3 = [NOTE[0] - 0.06 + 0.12 * ((uu * 5) % 1), NOTE[1] + 0.012, NOTE[2] + (t < S('3A') ? -0.07 + 0.08 * uu : 0.07)];
  X.N = dw > 0.01 ? { h0: add3(np, [0, 0.05, -0.02]), w0: dw, lean: 0.14 * dw } : { lean: 0 }; pencil.position.set(np[0], dw > 0.5 ? np[1] + 0.06 : -5, np[2]); pencil.rotation.set(-0.5, 0, 0.3);
  // background: plates being stacked one at a time; a recipe being written
  const pl = 0.5 + 0.5 * Math.sin(t * 0.55); X.P = { h0: [-5.95, 1.02 + 0.12 * pl, 0.0], w0: 0.8, lean: 0.06 }; X.C = { h0: [-4.45 + 0.03 * Math.sin(t * 2.3), 0.98, 0.32], w0: 0.9, lean: 0.14 };
}
const walk = (p: Pose, dist: number, w: number, stride = 0.27) => { if (w < 0.01) return; const bt = (k: number) => { const c = ((dist / (2 * stride) + k * 0.5) % 1 + 1) % 1, sw = c >= 0.5, q = sw ? (c - 0.5) * 2 : 0; return [0, 0.075 * w * (sw ? Math.sin(PI * q) : 0), w * stride * (sw ? -0.5 + q : 0.5 - 2 * c), 0.25 * w * (sw ? Math.sin(2 * PI * q) : 0)]; }; p.bootR = bt(0); p.bootL = bt(1); };
const hand = (s: Spot, pos: Vec3, w: number, side: number, down = 0.3, curl = 0.3): Hand => { const c = Math.cos(s[3]), n = Math.sin(s[3]), d = nrm([pos[0] - s[0], 0, pos[2] - s[2]]); return { pos, f: nrm([d[0], -down, d[2]]), n: nrm([side * c * 0.3, -1, -side * n * 0.3]), curl: [curl * 0.8, curl, curl + 0.05, curl + 0.1, curl + 0.15], w, pole: [-side * c * 0.8, -0.6, side * n * 0.8] } as Hand; };
function sAct(t: number, p: Pose, X: Extra) { const s = sAt(t), b = sAt(t + 0.04), v = Math.hypot(b[0] - s[0], b[2] - s[2]) / 0.04; if (v > 0.05) { let d = 0; for (let q = Math.max(0, t - 8); q < t; q += 0.08) { const m = sAt(q), n = sAt(q + 0.08), g = Math.hypot(n[0] - m[0], n[2] - m[2]); if (g < 0.5) d += g; } walk(p, d, Math.min(1, v / 0.4)); }
  let R: [Vec3, number, number] | null = null, L: [Vec3, number, number] | null = null; const put = (which: number, pos: Vec3, w: number, curl = 0.3) => { if (w < 0.01) return; if (which < 0) { if (!R || w > R[1]) R = [pos, w, curl]; } else if (!L || w > L[1]) L = [pos, w, curl]; };
  // right hand: handle while the door moves; lid corners; apple; left hand: under the lunch box, the other lid corner
  for (const [o, c] of OPENS) { put(-1, fr.handle(), fio(t, o - 0.8, o + OD + 0.2, 0.4), 0.7); put(-1, fr.handle(), fio(t, c - 0.7, c + CD + 0.9, 0.4), 0.7); }
  const lp = lunchAt(t), lid = add3(lp, [0, 0.12, 0]);
  for (const [a, b] of [[T.press1, T.press2], [T.press3, T.press4]]) { put(-1, add3(lid, [0.09, -0.005 * fio(t, a, a + 0.5, 0.15), 0.06]), fio(t, a - 0.9, b + 0.5, 0.4), 0.15); put(1, add3(lid, [-0.09, -0.005 * fio(t, b, b + 0.5, 0.15), -0.06]), fio(t, a - 0.7, b + 0.7, 0.4), 0.15); }
  for (const [a, b] of [[T.pick1 - 0.5, T.rel1 + 0.2], [t8 - 1.6, T.set4 + 0.3], [T.pick5 - 0.5, T.rel5 + 0.2]]) put(1, add3(lp, [0.0, 0.0, 0.02]), fio(t, a, b, 0.45), 0.2);
  const ap = appleAt(t); if (ap) { put(-1, add3(ap, [0, 0.06, 0]), fio(t, T.grab - 1.0, T.set3 + 0.4, 0.4), 0.55); put(-1, add3(ap, [0, 0.06, 0]), fio(t, T.lidUp + 0.4, T.apIn + 0.4, 0.4), 0.55); }
  put(-1, add3(lp, [0, 0.13 + lidState(t)[0] - 0.08 * sm(clamp01(lidState(t)[2] / 0.3)), lidState(t)[2] * 0.7]), Math.max(fio(t, T.lidUp - 0.5, T.lidUp + 1.1, 0.35), fio(t, T.lidOn - 1.1, T.lidOn + 0.3, 0.35)), 0.4);
  if (R) X.Rw = hand(s, (R as any)[0], (R as any)[1], -1, 0.3, (R as any)[2]); if (L) { const h = hand(s, (L as any)[0], (L as any)[1], 1, 0.1, (L as any)[2]); if ((L as any)[2] === 0.2) h.n = [0, 1, 0] as any; X.Lw = h; }
  const bend = Math.max(fio(t, T.put1 - 0.2, T.rel1 + 0.3, 0.5), fio(t, T.grab - 0.8, T.grab + 0.8, 0.5), fio(t, T.put5 - 0.2, T.rel5 + 0.3, 0.5), fio(t, t8 - 1.5, t8 + 0.3, 0.5)); if (bend > 0.01) p.lean = [p.lean[0] + 0.14 * bend, p.lean[1], p.lean[2]];
  if (t > LS(54) && t < LS(56)) p.head = [p.head[0], p.head[1], 0.16 * fio(t, LS(54), LS(56) - 0.4, 0.6)]; if (t > LE(67)) p.smile += 0.3 * ramp(t, LE(67), LE(67) + 0.8); }

// ---------- cameras
const on = (s: Spot, dx: number, h: number, dz: number, f: number, th = 1.15): Cam => [s[0] + dx, h, s[2] + dz, s[0], th, s[2], f];
const WIDE: Cam = [-0.2, 1.8, 7.4, -0.2, 1.1, -0.6, 34], ISLC: Cam = [-1.0, 1.6, 4.4, -1.0, 1.15, -0.3, 30], FL: Cam = [FX + 2.3, 1.75, FRONT + 3.6, FX - 0.45, 1.1, FRONT + 0.1, 34], INT: Cam = [FX + 0.12, SHELFY + 0.14, FRONT - FD + 0.14, FX - 0.36, 1.52, FRONT + 0.9, 66], SHELFC: Cam = [FX + 0.05, SHELFY + 0.3, FRONT + 0.25, FX - 0.04, SHELFY + 0.04, FRONT - 0.3, 56];
const CUTC: Cam = [CUT[0] + 0.25, IY + 0.5, 2.0, CUT[0], IY + 0.33, CUT[2], 24], LBC: Cam = [LB0[0] + 0.15, IY + 0.8, LB0[2] + 1.7, LB0[0] + 0.15, IY + 0.12, LB0[2], 28];
const CV: Record<string, Cam> = { N: on(BASE.N, 0.3, 1.25, 3.0, 22, 1.08), A: on(BASE.A, 0.2, 1.58, 3.2, 22, 1.45), L: on(BASE.L, 0.9, 1.58, 3.0, 24, 1.42), W: WIDE };
function camFor(who: string, _L: any, _sh: any, t: number): Cam { if (who !== 'S') return CV[who] ?? WIDE; const s = sAt(t); return Math.abs(s[3]) > 1.5 ? FL : on(s, 0.3, 1.62, 3.3, 24, 1.42); }
const SD: Record<string, any> = {
  '1A': { focus: 'LUNCH', ins: [[0, LS(0) + 2.6, WIDE], [LS(0) + 2.6, T.press2 + 0.9, LBC]] }, '1B': { focus: 'HANDLE', ins: [[S('1B'), 9999, FL]] },
  '1C': { focus: 'SHELF', ov: [['S', LS(3) + 2.6, LE(4) + 0.5, 'N']], ins: [[S('1C'), LE(3) + 0.3, INT]] },
  '1D': { focus: 'LUNCH', ov: [['S', LS(6) - 0.6, LE(6) + 0.3, 'CAM']], ins: [[S('1D'), T.put1 + 1.2, INT], [T.put1 + 1.2, T.rel1 + 0.4, SHELFC], [T.rel1 + 0.4, LS(6) - 0.5, FL]] },
  '2A': { focus: 'THERMO', ins: [[T.th0 - 0.6, LE(9) + 0.6, [TH0[0] + 0.45, IY + 0.42, TH0[2] + 0.75, TH0[0], IY + 0.02, TH0[2], 22] as Cam]] },
  '2B': { focus: 'NOTE', ov: [['S', S('2B'), 9999, 'N']], ins: [[LS(10) + 0.8, LE(10) + 0.6, [NOTE[0] + 0.45, IY + 0.62, NOTE[2] + 0.55, NOTE[0], NOTE[1], NOTE[2], 24] as Cam]] },
  '2C': { focus: 'SHELF', ins: [[S('2C'), T.o2 + 1.6, FL], [T.o2 + 1.6, T.c2 + 0.2, SHELFC], [T.c2 + 0.2, 9999, FL]] }, '2D': { focus: 'N', ov: [['S', LS(16), LE(16), 'FRIDGE']] },
  '3A': { focus: 'CUT', ins: [[S('3A'), LS(17) + 3.0, ISLC], [LS(18) - 0.2, LE(18) + 0.3, CUTC]] }, '3B': { focus: 'CUT' }, '3C': { focus: 'BEAD', ov: [['S', S('3C'), LS(22) + 1.2, 'LH']], ins: [[S('3C'), LE(20) + 0.4, CUTC]] }, '3D': { focus: 'CUT' },
  '4A': { focus: 'CUT' }, '4B': { focus: 'CUT' }, '4C': { focus: 'CUT', ov: [['S', LS(29) + 4.5, 9999, 'FRIDGE']] }, '4D': { focus: 'A' },
  '5A': { focus: 'CUT' }, '5B': { focus: 'CUT' }, '5C': { focus: 'CUT' }, '5D': { focus: 'FRIDGE', ins: [[S('5D'), LE(40) + 0.3, [FX - 0.2, SHELFY + 0.2, FRONT + 0.85, FX - 0.06, SHELFY + 0.05, FRONT - 0.3, 30] as Cam]] },
  '6A': { focus: 'L' }, '6B': { focus: 'SEAL', ins: [[T.seal - 1.0, T.seal2 + 1.0, [SEAL[0] + 0.4, IY + 0.4, SEAL[2] + 0.7, SEAL[0], IY + 0.02, SEAL[2], 22] as Cam]] },
  '6C': { focus: 'APPLE', ins: [[S('6C'), T.o3 + 1.9, FL], [T.o3 + 1.9, T.grab + 0.9, INT], [T.grab + 0.9, T.w3 + 0.4, FL], [T.w3 + 0.4, 9999, [0.7, 1.6, 4.2, 0.55, 1.1, 0.1, 30] as Cam]] },
  '6D': { focus: 'NOTE', ins: [[LS(48) + 0.6, LE(48) + 0.3, [NOTE[0] + 0.45, IY + 0.62, NOTE[2] + 0.55, NOTE[0], NOTE[1], NOTE[2], 24] as Cam]] },
  '7A': { focus: 'L' }, '7B': { focus: 'L' }, '7C': { focus: 'FRIDGE', ov: [['S', LS(56), 9999, 'CUT']] }, '7D': { focus: 'CUT' },
  '8A': { focus: 'LUNCH', ins: [[t8, T.w4, FL], [T.w4, T.set4 - 0.2, [0.7, 1.6, 4.2, 0.55, 1.1, 0.1, 30] as Cam], [T.set4 - 0.2, T.pick5 + 0.3, LBC], [T.pick5 + 0.3, T.o5 + 1.8, FL], [T.o5 + 1.8, T.put5 + 1.0, INT], [T.put5 + 1.0, 9999, SHELFC]] },
  '8B': { focus: 'HANDLE', ins: [[S('8B'), T.c5 + 2.6, FL]] },
  '8C': { focus: 'A', ins: [[S('8C'), LS(64) + 2.2, WIDE]] }, '8D': { focus: 'CAM', ov: [['S', S('8D'), LS(66) + 1.0, 'FRIDGE']] },
};
for (const k in SD) SD[k].place = placeAll;
const GT: Record<number, number> = {}; for (const i of [0, 2, 3, 5, 46, 54, 61, 62]) GT[i] = -1;
await F.run({ scene, cast: { N: { p: noor, scale: 0.78, hh: 1.26 }, A: { p: amina, hh: 1.62 }, L: { p: lina, hh: 1.62 }, P: { p: plum, hh: 1.6 }, C: { p: card, hh: 1.64 } }, hhS: 1.5, SD: SD as Record<string, Shot>, IL, illustration, props, sAct, camFor, focus: 'CAM',
  targets: { LUNCH: (): Vec3 => add3(lunchAt(NOW), [0, 0.08, 0]), HANDLE: (): Vec3 => fr.handle(), SHELF: (): Vec3 => SH, FRIDGE: (): Vec3 => [FX, 1.2, FRONT], THERMO: (): Vec3 => thermoAt(NOW), NOTE: (): Vec3 => NOTE, CUT: (): Vec3 => [CUT[0], IY + 0.35, CUT[2]], BEAD: (): Vec3 => cut.beadW(), LH: (): Vec3 => [-2.38, IY + 0.3, 0.36], SEAL: (): Vec3 => SEAL, APPLE: (): Vec3 => appleAt(NOW) ?? API },
  GT, seed: 173, bloom: 0.06, envI: 0.5, KEYW: /^(heat|warmth|cool|cooler|temperature|compressor|condenser|expansion|evaporator|refrigerant|loop|vapour|liquid|pressure|electricity|insulation|seal|evaporates|measure|range|transfer|room|inside|outside)$/i, cues: {} });
void LE;
