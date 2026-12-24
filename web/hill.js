// "Santa Versus the Hill" - long film
import { initFilm, THREE } from './film.js';
import { buildBike, buildHill, EVA, WR, RF, GRIP, sprR, groundY, groundPitch } from './bike.js';
import { buildPerson, NOOR, AMINA } from './people.js';
import { mat, mesh, box } from './world.js';
import { illustration } from './hillill.js';
const F = await initFilm('hill', {});
const { LS, LE, Wd, K, sm, mix, pulse, clamp01, SHT, DUR, T, PI, nrm, OPEN, santa } = F;
const HILL = buildHill(), scene = HILL.scene, BIKE = buildBike(), XS = HILL.XS, V = (...a) => new THREE.Vector3(...a);
const outer = new THREE.Group(), midG = new THREE.Group(), inner = new THREE.Group(); scene.add(outer); outer.add(midG); midG.add(inner); midG.rotation.y = PI / 2; inner.add(BIKE.g);
// helmet (worn for the whole ride); the hat comes back at the pavilion
const HEL = new THREE.Group(); santa.head.add(HEL); { const hm = new THREE.MeshPhysicalMaterial({ color: 0x7a1626, roughness: 0.35, clearcoat: 0.8 }), dk = new THREE.MeshStandardMaterial({ color: 0x1b1c20, roughness: 0.7 });
  const d = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20, 0, 6.283, 0, 1.75), hm); d.scale.set(0.275, 0.25, 0.295); d.position.set(0, 0.3, -0.03); d.castShadow = true; HEL.add(d);
  for (const x of [-0.1, 0, 0.1]) { const v = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.2, 4, 8), dk); v.rotation.x = PI / 2 - 0.25; v.position.set(x, 0.3 + 0.235 * Math.sqrt(1 - (x / 0.28) ** 2), -0.02); HEL.add(v); }
  const vis = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.02, 0.1), dk); vis.position.set(0, 0.33, 0.27); vis.rotation.x = 0.25; HEL.add(vis); }
santa.root.rotation.order = 'YXZ';
// a dog walker on a separate path, far side
const walker = buildPerson({ skin: 0xe6c0a2, hair: 0x3a2a20, style: 'curls', coat: 0xe2b21f, top: 0x3a3d42, eye: 0x2a1c12 }); scene.add(walker.g); const dog = new THREE.Group(); scene.add(dog); { const dm = mat(0x8a5a3a, { roughness: 0.9 }); const b = mesh(new THREE.CapsuleGeometry(0.11, 0.3, 6, 10), dm, [0, 0.3, 0], dog); b.rotation.z = PI / 2; mesh(new THREE.SphereGeometry(0.1, 12, 10), dm, [0.28, 0.42, 0], dog); for (const [x, z] of [[-0.15, 0.06], [-0.15, -0.06], [0.15, 0.06], [0.15, -0.06]]) mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.22, 8), dm, [x, 0.11, z], dog); }
// ---- cast
const eva = buildPerson({ ...EVA, headScale: 1.4 }), noor = buildPerson({ ...NOOR, headScale: 1.5 }), amina = buildPerson({ ...AMINA, headScale: 1.4 });
const gy = groundY, at = (x, z, r, hh) => hh ? [x, gy(x), z, r, hh] : [x, gy(x), z, r];
// ---- drivetrain numbers
const G_HI = 7, G_MID = 4, G_LO = 2, ratio = g => RF / sprR(g), TAU = PI * 2, START = -16, STOP1 = -3.2, TOP = 6.6;
const SEATP = [0, 0.43, -0.28];
const grip = s => ({ pos: [s * GRIP[0], GRIP[1] - SEATP[1] - 0.5 + 0.035, GRIP[2] - SEATP[2] - 0.1], f: nrm([-s * 0.15, -0.25, 0.95]), n: [0, -1, 0], curl: [0.5, 0.7, 0.72, 0.72, 0.72], pole: [s * 0.9, -0.5, -0.3] });
// ---- cue times
const S2 = SHT['2A'].start, S3 = SHT['3A'].start, S5 = SHT['5A'].start, S5B = SHT['5B'].start, S6 = SHT['6A'].start, S6D = SHT['6D'].start;
T.strap = LS(0) + 1.5; T.helm = Wd(6, 'Helmet') + 0.5; T.mount = SHT['1C'].start + 0.3; T.push = Wd(11, 'And') + 0.5; T.stop1 = LS(25) + 1.3; T.foot1 = T.stop1 + 0.15;
T.clamp = LS(33) + 1.4; T.turn0 = LS(37) + 1.0; T.turn1 = LE(44); T.mark = Wd(48, 'Here') + 1.2; T.mark2 = Wd(48, 'And') + 1.0;
T.revA = Wd(51, 'One') + 0.3; T.revA1 = T.revA + 2.8; T.sh = Wd(55, 'press') + 0.3; T.sh1 = T.sh + 2.2; T.revB = Wd(58, 'One') + 0.3; T.revB1 = T.revB + 2.8;
T.press1 = Wd(73, 'press') + 0.2; T.press2 = Wd(80, 'Two') + 0.4; T.press3 = T.press2 + 0.9; T.stop2 = LS(90) + 1.4; T.foot2 = T.stop2 + 0.15; T.hat = Wd(93, 'Hat') + 0.2;
// ---- the bicycle through the film
const gearAt = t => t < S3 ? G_HI : t < S5 ? K(t, [[T.sh, G_HI], [T.sh1, G_LO]]) : t < S6 ? K(t, [[S5, G_HI], [T.press1, G_HI], [T.press1 + 0.8, G_MID], [T.press2, G_MID], [T.press2 + 0.7, 3], [T.press3, 3], [T.press3 + 0.7, G_LO]]) : G_LO;
const standCrank = t => K(t, [[T.turn0, 0], [T.turn1, (T.turn1 - T.turn0) * 2.0], [T.revA, 13 * TAU], [T.revA1, 14 * TAU], [T.sh - 0.4, 14 * TAU], [T.sh1 + 0.4, 16 * TAU], [T.revB, 16 * TAU], [T.revB1, 17 * TAU]]);
const WSTEP = 1 / 30, WTAB = []; { let w = 0, c0 = standCrank(S3); for (let tt = S3; tt <= S5 + 1; tt += WSTEP) { const c = standCrank(tt); w += (c - c0) * ratio(gearAt(tt)); c0 = c; WTAB.push(w); } }
const standWheel = t => { const i = clamp01((t - S3) / (S5 + 1 - S3)) * (WTAB.length - 1), a = Math.floor(i); return WTAB[a] + ((WTAB[Math.min(a + 1, WTAB.length - 1)] - WTAB[a]) * (i - a)); };
// riding windows: [t0, t1, fn x(t)]; between windows the bike holds its last place
const lin = (t0, x0, v) => t => x0 + v * (t - t0);
const RIDES = [[T.mount, S2, t => START + K(t, [[T.push, 0], [T.push + 2, 1.6], [S2, 1.6 + 2.2 * (S2 - T.push - 2)]]) % 30], [S2, SHT['3A'].start, t => K(t, [[S2, -10.5], [LE(17), -7.6], [LS(22), -5.8], [LE(24), -3.9], [T.stop1, STOP1]])],
  [S5B, LS(79), lin(LS(73) - 2, -26, 2.4)], [LS(79), S6, lin(LS(80), -22, 2.4)], [S6, LS(87) - 1, lin(LS(84) - 1.5, -11.5, 1.5)], [LS(87) - 1, LS(90), lin(LS(87), -5.5, 1.5)], [LS(90), S6D, t => K(t, [[LS(90), 3.4], [T.stop2, TOP]])]];
function state(t) {
  if (t >= S3 && t < S5B) return { x: XS, y: 0.13, pitch: 0, roll: 0, crank: standCrank(t), wheel: standWheel(t), gear: gearAt(t), rider: false };
  if (t < T.mount) return { x: START, y: gy(START), pitch: 0, roll: 0, crank: 0.9, wheel: 0, gear: G_HI, rider: false };
  if (t >= S6D) return { x: TOP, y: gy(TOP), pitch: groundPitch(TOP), roll: 0, crank: 0.9, wheel: 0, gear: G_LO, rider: false };
  const r = RIDES.find(q => t >= q[0] && t < q[1]) ?? RIDES[RIDES.length - 1], x = r[2](t), g = gearAt(t), stopT = t < S3 ? T.foot1 : T.foot2, wait = t < T.push ? 1 : 0;
  const coastX = t < S3 && t > T.stop1 - 0.5 ? r[2](T.stop1 - 0.5) : t >= LS(90) && t > T.stop2 - 0.5 ? r[2](T.stop2 - 0.5) : x;
  return { x, y: gy(x), pitch: groundPitch(x), roll: 0.05 * Math.max(wait * sm(clamp01((T.push - t) / 0.4)), sm(clamp01((t - stopT) / 0.5)) * (t < S5B || t >= LS(90) ? 1 : 0)), crank: (coastX + 40) / WR / ratio(Math.round(g)) + 0.9, wheel: x / WR, gear: g, rider: true, foot: Math.max(wait ? sm(clamp01((T.push - t) / 0.5)) : 0, (t < S5B || t >= LS(90)) ? sm(clamp01((t - stopT) / 0.45)) : 0) };
}
const riding = t => state(t).rider;
const seatW = st => { const c = Math.cos(st.pitch), s = Math.sin(st.pitch); return [st.x + c * SEATP[2] - s * SEATP[1], st.y + s * SEATP[2] + c * SEATP[1], 0]; };
const bw = (st, l) => { const c = Math.cos(st.pitch), s = Math.sin(st.pitch); return [st.x + c * l[2] - s * l[1], st.y + s * l[2] + c * l[1], -l[0]]; };   // bike-local point to world
// ---- placing
const P1 = { E: at(START + 0.65, -0.6, 0), N: at(START + 1.55, -0.95, -0.3), A: at(START + 2.3, -1.15, -0.3) }, P2 = { N: at(-2.3, -1.5, 0.1), A: at(-1.55, -1.7, 0), E: at(-4.3, -1.3, 0.5) }, P3 = { E: [XS - 0.08, 0, -0.62, 0], N: [XS + 0.8, 0, -0.7, -0.25], A: [XS + 1.9, 0, 0.3, -0.5] },
  P5 = { E: at(-20, -1.2, 0.3), N: at(-19.2, -1.35, 0.2), A: at(-18.6, -1.3, 0.2) }, P6 = { N: at(TOP + 2.0, -1.0, -0.4), E: at(TOP + 2.9, -1.2, -0.5), A: at(TOP + 3.7, -1.3, -0.5) };
const SS1 = at(START - 0.75, 0.85, 0.35, 1.5), SS3 = [XS - 1.5, 0, 0.6, 0.5, 1.5], SS6 = at(TOP - 0.85, 0.85, 0.4, 1.5);
const placeFor = base => t => { const st = state(t), S = st.rider ? [...seatW(st), PI / 2, 1.42] : t < S3 ? SS1 : t < S5B ? SS3 : SS6; return { S, ...base }; };
// ---- cameras
const RW = st => [st.x + 2.4, st.y + 1.3, 8.0, st.x + 0.3, st.y + 0.95, 0, 30], RC = st => [st.x + 2.4, st.y + 1.6, 5.0, st.x + 0.12, st.y + 1.32, 0, 30], RL = st => [st.x + 0.6, st.y + 0.75, 3.6, st.x - 0.05, st.y + 0.5, 0, 30];
const pcam = (pl, hh, fov = 17, d = 4.6) => [pl[0] + 0.15, pl[1] + hh + 0.04, pl[2] + d, pl[0], pl[1] + hh - 0.1, pl[2], fov];
const HHS = { E: 1.56, N: 1.26, A: 1.56 }, DRV = [XS - 0.25, 0.75, 2.9, XS - 0.34, 0.55, 0, 26], STW = [XS - 0.3, 1.0, 5.1, XS - 0.3, 0.9, 0, 26], GRP1 = [START - 0.6, 1.5, 7.6, START - 0.7, 1.0, 0, 34], PAV = [-9, 1.9, 6, 7.5, 3.6, -2.5, 30];
let PNOW = P1;
const camFor = (who, L, sh, t) => { const st = state(t); if (who === 'S') return st.rider ? RC(st) : (t < S3 ? [SS1[0] + 0.4, 1.4, SS1[2] + 6, SS1[0] + 0.1, 1.12, SS1[2], 26] : t < S5B ? [SS3[0] + 0.3, 1.4, SS3[2] + 6, SS3[0], 1.12, SS3[2], 26] : [SS6[0] + 0.4, SS6[1] + 1.4, SS6[2] + 6, SS6[0] + 0.1, SS6[1] + 1.12, SS6[2], 26]); const pl = sh.def.pl[who]; return pcam(pl, HHS[who], who === 'N' ? 15 : 17); };
const mk = (pl, o) => ({ pl, place: placeFor(pl), ...o });
const BASK = () => bw(state(0), [0, 0.96, -0.58]), FWD = t => { const st = state(t); return [st.x + 12, st.y + 2.4, 0]; }, DRVT = [XS - 0.3, 0.45, 0], REARW = [XS - 0.55, 0.47, 0], PEDT = [XS, 0.43, 0.2];
const hideE = 'E', SD = {};
SD['1A'] = mk(P1, { focus: BASK, ins: [[0, LE(0) + 0.4, t => K(t, [[0, [START - 0.5, 1.45, 8.4, START - 0.55, 1.0, 0.3, 34]], [LE(0) + 0.4, [START - 0.5, 1.45, 7.4, START - 0.55, 1.0, 0.3, 34]]])]], ov: [['S', LS(2), LE(2), 'N'], ['S', LS(4), 999, 'N'], ['NA', 0, LS(1) - 0.3, BASK]],
  act(t, p, X) { const b = BASK(), pull = sm(clamp01((t - T.strap) / 0.7)), a = sm(clamp01((LE(0) + 0.3 - t) / 0.6)); X.Lw = { pos: [b[0] - 0.02, b[1] + 0.03, b[2] + 0.2], f: nrm([0.2, -0.3, -0.9]), n: [0, -1, 0], curl: [0.2, 0.2, 0.2, 0.2, 0.25], w: a }; X.Rw = { pos: [b[0] - 0.22 - 0.16 * pull, b[1] + 0.02 + 0.06 * pull, b[2] + 0.26], f: nrm([0.9, -0.1, -0.3]), n: nrm([0, -0.3, -1]), curl: [0.7, 0.75, 0.8, 0.8, 0.8], w: a }; p.lean = [0.08 * a, 0, 0]; } });
SD['1B'] = mk(P1, { focus: [START, 0.9, 0], ins: [[SHT['1B'].start, LS(5) + 0.4, GRP1]], ov: [['E', SHT['1B'].start, LS(5) + 2.2, [START, 0.5, 0]], ['S', LS(6), LE(6), 'CAM'], ['S', LS(10), 999, 'CAM']],
  act(t, p, X) { const a = sm(clamp01((t - LS(6) - 0.3) / 0.5)) * sm(clamp01((Wd(6, 'That') - t) / 0.5)); X.Rw = { pos: [SS1[0] - 0.12, 1.27, SS1[2] + 0.42], f: nrm([0.5, 0.6, -0.5]), n: nrm([0.5, 0, -0.8]), curl: [0.5, 0.5, 0.6, 0.6, 0.6], w: a }; } });
SD['1C'] = mk(P1, { focus: FWD, ins: [[SHT['1C'].start, LS(11) + 0.5, t => RW(state(t))], [T.push - 0.4, LS(12) - 0.3, t => RW(state(t))]], ov: [['S', 0, 999, FWD], ['S', Wd(12, 'A', 1) - 0.2, LE(12) + 1, 'CAM'], ['NAE', T.push, 999, t => seatW(state(t))]] });
SD['1D'] = mk(P1, { focus: FWD, ins: [[SHT['1D'].start, LS(13) + 2.6, PAV]], ov: [['A', LS(13), LE(13), [0, 2.4, 0]], ['S', LS(15), LE(15), 'CAM']] });
SD['2A'] = mk(P2, { focus: FWD, hide: hideE, ins: [[S2, LS(17) + 0.3, t => RW(state(t))], [LE(17) + 0.2, LS(18) - 0.2, t => RL(state(t))]], ov: [['NA', 0, 999, t => seatW(state(t))], ['A', LS(21), LE(21), 'N']] });
SD['2B'] = mk(P2, { focus: FWD, hide: hideE, ins: [[LE(22) + 0.2, LS(23) - 0.1, t => RL(state(t))]], ov: [['NA', 0, 999, t => seatW(state(t))]] });
SD['2C'] = mk(P2, { focus: FWD, hide: hideE, ins: [[LS(25) + 0.6, LS(26) - 0.6, t => RW(state(t))]], ov: [['S', LS(26), 999, 'CAM'], ['NA', 0, 999, t => seatW(state(t))]] });
SD['2D'] = mk(P2, { focus: t => bw(state(t), [0, 0.3, -0.5]), ins: [[SHT['2D'].start, LS(27) + 1.6, t => RW(state(t))], [Wd(27, 'Your') + 0.3, LE(27) + 0.3, t => RL(state(t))]], ov: [['E', 0, LE(27), t => bw(state(t), [0, 0.3, -0.5])], ['S', 0, LS(27) + 1.5, 'E'], ['S', LS(28), LE(28), 'E'], ['S', LS(31), LE(31), 'CAM'], ['NA', 0, LS(30), t => seatW(state(t))]] });
const P3n = { E: P3.E, N: P3.N };
SD['3A'] = mk(P3, { focus: DRVT, hide: 'A', ins: [[S3, LS(33) + 2.6, STW], [LS(34) - 0.3, LE(34) + 0.3, DRV]], ov: [['E', 0, 999, DRVT], ['S', LS(35), LE(35), 'E']],
  act(t, p, X) { p.R = { ...p.R }; } });
SD['3B'] = mk(P3, { focus: DRVT, hide: 'A', ins: [[LS(37) + 0.6, LE(37) + 0.6, STW], [LS(38), LE(38) + 0.4, DRV], [LS(39) - 0.3, LE(39) + 0.3, [XS - 0.75, 0.75, 2.6, XS - 0.55, 0.47, 0, 26]]], ov: [['E', 0, 999, PEDT], ['N', 0, 999, REARW]] });
SD['3C'] = mk(P3, { focus: DRVT, hide: 'A', ins: [[LE(41) + 0.2, LS(42) + 1.2, DRV]], ov: [['S', LS(41), Wd(41, 'My'), 'CAM'], ['S', Wd(41, 'My'), Wd(41, 'The'), PEDT], ['S', Wd(41, 'The'), Wd(41, 'there'), DRVT], ['S', Wd(41, 'there'), LE(42), REARW], ['S', LS(44), 999, 'N'], ['E', 0, 999, PEDT]],
  act(t, p, X) { const a = sm(clamp01((t - Wd(41, 'My') + 0.4) / 0.5)) * sm(clamp01((LE(41) + 0.5 - t) / 0.5)), u = sm(clamp01((t - Wd(41, 'The')) / 1.0)); X.Lw = { pos: mix([XS - 0.62, 0.7, 0.5], [XS - 0.95, 0.72, 0.5], u), f: nrm([0.75, -0.35, -0.55]), n: nrm([-0.3, -0.9, 0]), curl: [0.1, 0.05, 0.8, 0.85, 0.85], w: a }; p.lean = [0.06 * a, 0, 0]; } });
SD['3D'] = mk(P3, { focus: DRVT, hide: 'A', ov: [['N', LS(47), 999, 'E'], ['E', LS(47), 999, 'N']] });
SD['4A'] = mk(P3, { focus: DRVT, hide: 'A', ins: [[T.mark - 1.2, T.mark2 + 1.3, STW]], ov: [['E', 0, 999, DRVT]] });
SD['4B'] = mk(P3, { focus: REARW, hide: 'A', ins: [[T.revA - 1.0, T.revA1 + 1.2, STW]], ov: [['E', 0, LS(52), PEDT], ['NS', 0, LS(53), REARW], ['S', LS(53) + 1.6, LE(53), 'CAM']] });
SD['4C'] = mk(P3, { focus: DRVT, hide: 'A', ins: [[T.sh - 1.2, T.sh1 + 0.8, [XS - 0.85, 0.72, 1.9, XS - 0.5, 0.42, 0, 26]]], ov: [['E', 0, 999, DRVT], ['S', LS(57), 999, 'CAM']] });
SD['4D'] = mk(P3, { focus: REARW, hide: 'A', ins: [[T.revB - 1.0, T.revB1 + 1.0, STW]], ov: [['E', 0, LS(59), PEDT], ['N', 0, LS(59) + 2.0, REARW], ['N', LS(59) + 2.0, LE(59), 'S'], ['S', LS(60), LE(60), 'N'], ['S', LS(63), LE(63), 'CAM']] });
SD['5A'] = mk(P3, { focus: DRVT, hide: 'A', ov: [['S', LS(69), LE(69), 'N']] });
const rideCam = { ins: [], ov: [['S', 0, 999, FWD], ['ENA', 0, 999, t => seatW(state(t))]] };
SD['5B'] = mk(P5, { focus: FWD, hide: 'A', ...rideCam, ins: [[LS(73) + 3.2, LS(74) - 0.2, t => RL(state(t))]] });
SD['5C'] = mk(P5, { focus: FWD, hide: 'A', ...rideCam, ins: [[LE(75) + 0.2, LS(76) + 1.6, t => RW(state(t))]], ov: [['S', 0, 999, FWD], ['S', LS(78), LE(78), 'CAM'], ['EN', 0, 999, t => seatW(state(t))]] });
SD['5D'] = mk(P5, { focus: FWD, hide: 'A', ...rideCam, ins: [[T.press2 - 0.3, T.press3 + 1.0, t => RL(state(t))]], ov: [['S', 0, 999, FWD], ['S', Wd(81, 'A') - 0.2, 999, 'CAM'], ['EN', 0, 999, t => seatW(state(t))]] });
SD['6A'] = mk(P2, { focus: FWD, hide: hideE, ins: [[LS(84) - 2.0, LS(84) + 0.2, t => RW(state(t))]], ov: [['S', 0, 999, FWD], ['NA', 0, 999, t => seatW(state(t))]] });
SD['6B'] = mk(P2, { focus: FWD, hide: hideE, ins: [[LS(87) - 1.0, LS(87) + 1.0, t => RW(state(t))], [LE(87) + 0.1, LS(88) - 0.1, t => RL(state(t))]], ov: [['S', 0, 999, FWD], ['S', LS(89) + 1.0, 999, 'CAM'], ['NA', 0, 999, t => seatW(state(t))]] });
SD['6C'] = mk(P6, { focus: FWD, ins: [[SHT['6C'].start, LS(90) + 3.2, t => RW(state(t))]], ov: [['S', LS(90), LE(90), FWD], ['S', LS(92), Wd(92, 'Good'), 'N'], ['S', Wd(92, 'Good'), 999, [8.2, gy(8.2) + 1.3, -3.4]], ['NAE', 0, 999, t => seatW(state(t))]] });
SD['6D'] = mk(P6, { focus: 'N', ins: [[LE(97) + 1.0, 999, t => K(t, [[LE(97) + 1.0, [TOP - 0.3, gy(TOP) + 1.5, 7.0, TOP - 0.3, gy(TOP) + 1.05, 0, 34]], [DUR, [TOP - 0.3, gy(TOP) + 1.6, 8.2, TOP - 0.3, gy(TOP) + 1.05, 0, 34]]])]], ov: [['S', LS(93), Wd(93, 'There'), [TOP - 0.6, gy(TOP) + 0.95, 0.1]], ['S', LS(96), LE(96) , 'CAM'], ['S', LS(97), 999, 'E'], ['E', LS(97), 999, 'S']],
  act(t, p, X) { const a = sm(clamp01((t - LS(93) - 0.2) / 0.5)) * sm(clamp01((T.hat + 0.9 - t) / 0.5)), up = sm(clamp01((t - T.hat + 0.5) / 0.5)); X.Rw = { pos: mix([SS6[0] + 0.35, SS6[1] + 1.0, SS6[2] - 0.35], [SS6[0] + 0.05, SS6[1] + 1.95, SS6[2] + 0.1], up), f: nrm([0.2, 0.8, -0.3]), n: nrm([0.6, -0.3, -0.7]), curl: [0.6, 0.6, 0.7, 0.7, 0.7], w: a }; p.smile = K(t, [[LS(96), 0.5], [LE(96), 0.9]]); } });
// ---- the rider's pose replaces the standing performance whenever he is on the bicycle
function sAct(t, p, X, sh) {
  const st = state(t); if (!st.rider) return; const bp = s => { const q = BIKE.pedalPos(st.crank, s); return [0, q[1] - SEATP[1] + 0.012, q[2] - SEATP[2] - 0.02 - 0.075, 0.12 * Math.sin(st.crank + (s < 0 ? 0 : PI))]; };
  p.bootR = bp(-1); p.bootL = bp(1); if (st.foot) { const lift = Math.sin(st.foot * PI) * 0.06, b = K(st.foot, [[0, p.bootR], [1, [-0.12, -SEATP[1] + lift, 0.16, 0]]]); b[1] += lift; p.bootR = b; }
  const hard = t < S3 ? K(t, [[S2, 0.15], [LE(17), 0.5], [LS(22), 1], [T.stop1 - 0.6, 1], [T.stop1 + 0.6, 0]]) : t < S6 ? K(t, [[S5B, 0.5], [T.press1, 0.5], [T.press1 + 1, 0.12]]) : 0.25;
  p.lean = [0.1 + 0.1 * hard, 0, 0.035 * hard * Math.sin(st.crank)]; p.hip = [0.012 * hard * Math.sin(st.crank), 0, 0]; p.browIn = Math.max(p.browIn, 0.8 * hard * (hard > 0.4 ? 1 : 0)); p.belly = 1 + 0.012 * Math.sin(t * (1.8 + 2.4 * hard)) + 0.04 * pulse(t, (t < S3 ? T.foot1 : T.foot2) + 0.75, 1.1); if (hard > 0.6) p.smile = 0.05;
  const g = grip(-1), pr = Math.max(pulse(t, T.press1, 0.5), pulse(t, T.press2, 0.45), pulse(t, T.press3, 0.45)), br = Math.max(pulse(t, T.stop1 - 0.3, 1.2), pulse(t, T.stop2 - 0.3, 1.2));
  p.R = { ...g, curl: [0.5 + 0.25 * pr, 0.7 + 0.15 * br, 0.72 + 0.15 * br, 0.72, 0.72] }; p.L = { ...grip(1), curl: [0.5, 0.7 + 0.15 * br, 0.72 + 0.15 * br, 0.72, 0.72] }; p.sway = [p.sway[0] * 0.3, 0]; X.rider = st;
}
const IL = { sketch: [LS(45) - 0.5, LE(46) + 1.4, 'sketch', { tBig: Wd(45, 'A') - 0.1, tSmall: Wd(45, 'A', 1) - 0.1, tLines: LS(46), tEnd: LE(46) + 0.3 }], ratio: [LS(65) - 0.6, LE(71) + 0.4, 'ratio', { t0: LS(65) + 2.5, tSmall: LS(66) - 0.2, tLarge: LS(67) - 0.2, tEnergy: LS(69) }] };
const tv = new THREE.Vector3();
function props(t, X, sh) {
  const st = state(t); outer.position.set(st.x, st.y, 0); outer.rotation.z = st.pitch; inner.rotation.x = 0; inner.rotation.z = st.roll; BIKE.set(st.crank, st.wheel, st.gear); BIKE.marks(t >= T.mark && t < S5B);
  santa.hat.visible = t >= T.hat || t < T.helm; HEL.visible = t >= T.helm && t < T.hat - 0.7;
  // Eva at the stand: one hand steadies the saddle, the other turns the pedal
  if (t >= S3 && t < S5B) { outer.updateMatrixWorld(true); const q = BIKE.pedalPos(st.crank, 1), hw = BIKE.g.localToWorld(tv.set(q[0] + 0.02, q[1] + 0.04, q[2])).clone(), sw = BIKE.g.localToWorld(new THREE.Vector3(0.03, 0.99, -0.3)); const on = t > T.turn0 - 0.8 ? 1 : 0; X.E.h1 = [hw.x, hw.y, hw.z]; X.E.w1 = on; X.E.h0 = [sw.x, sw.y, sw.z]; X.E.w0 = sm(clamp01((t - T.clamp + 0.6) / 0.6)); X.E.lean = 0.1;
    const cA = (standCrank(Math.min(Math.max(t, T.revA), T.revA1)) - standCrank(T.revA)) / TAU, wA = (standWheel(Math.min(Math.max(t, T.revA), T.revA1)) - standWheel(T.revA)) / TAU, cB = (standCrank(Math.min(Math.max(t, T.revB), T.revB1)) - standCrank(T.revB)) / TAU, wB = (standWheel(Math.min(Math.max(t, T.revB), T.revB1)) - standWheel(T.revB)) / TAU;
    if (t > T.revA - 1 && t < T.revA1 + 1.2) X.pills = [['p1', `pedals: ${cA.toFixed(1)} turn`, 540, 330, 1, 'dark'], ['p2', `wheel: ${wA.toFixed(1)} turns`, 540, 420, 1, 'dark']];
    if (t > T.revB - 1 && t < T.revB1 + 1.0) X.pills = [['p1', `pedals: ${cB.toFixed(1)} turn`, 540, 330, 1, 'dark'], ['p2', `wheel: ${wB.toFixed(1)} turns`, 540, 420, 1, 'dark'], ['p3', 'before: 2.5 turns', 540, 510, 1, 's']]; }
  const wx = -40 + (t * 0.9) % 70; walker.g.position.set(wx, gy(wx), -2.6); walker.g.rotation.y = PI / 2; walker.setHand(0, V(-0.2, 0.86, 0.1 * Math.sin(t * 5))); walker.setHand(1, V(0.22, 0.9, 0.2)); walker.blink(0); walker.talk(0); walker.look(0, 0); walker.turn(0, 0, 0); dog.position.set(wx + 0.9, gy(wx + 0.9), -2.45); dog.rotation.z = groundPitch(wx);
  sun(t);
}
function sun(t) { const st = state(t); HILL.sun.position.set(st.x - 5, st.y + 9, 6); HILL.sun.target.position.set(st.x, st.y, 0); }
function post(t, X) { santa.root.rotation.x = X.rider ? -X.rider.pitch : 0; if (X.rider) santa.root.updateMatrixWorld(true); }
await F.run({ scene, cast: { E: { p: eva, hh: 1.56, rest: [[-0.16, 0.92, 0.16], [0.16, 0.92, 0.16]] }, N: { p: noor, scale: 0.78, hh: 1.26, rest: [[-0.12, 0.8, 0.14], [0.12, 0.8, 0.14]] }, A: { p: amina, hh: 1.56, rest: [[-0.16, 0.92, 0.16], [0.16, 0.92, 0.16]] } }, hhS: 1.5, SD, IL, illustration, props, post, sAct, camFor, focus: FWD, seed: 63, bloom: 0.08,
  pre: (t, sh) => sh.def.hide ?? '',
  KEYW: /^(hill|gear|gears|ratio|sprocket|chain|wheel|pedals|pedal|energy|manageable|modest|push|turn|turns|easier|lever|smaller|climb|low|high)$/, cues: {} });
