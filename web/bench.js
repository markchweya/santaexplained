// "The Cold Bench Mystery" - long film
import { initFilm, THREE } from './film.js';
import { buildWorkshop, IMANI, TY, OAK, ALU, BH, BW, ICE, SW, SM, SH as SMH } from './workshop.js';
import { buildPerson, NOOR } from './people.js';
import { mat, mesh, box, rbox } from './world.js';
import { illustration } from './benchill.js';
const F = await initFilm('bench', {});
const { LS, LE, Wd, K, sm, mix, pulse, clamp01, SHT, DUR, T, PI, add, nrm, OPEN } = F;
const WS = buildWorkshop(), scene = WS.scene, V = (...a) => new THREE.Vector3(...a);
const XC = WS.X.children, BLK = [XC[5], XC[6]], PRB = [[7, 8, 9, 10].map(i => XC[i]), [11, 12, 13, 14].map(i => XC[i])]; const y0 = o => (o.userData.y0 ??= o.position.y);
WS.Smp.position.z = 0.2; const SWp = [SW[0], TY, SW[2] + 0.2], SMp = [SM[0], TY, SM[2] + 0.2], yTop = WS.yTop;
// ---- extra props: notebook and pencil, the spanner, two background workstations with people
const NB = [1.3, TY + 0.008, -0.14], ncv = document.createElement('canvas'); ncv.width = 512; ncv.height = 360; const nctx = ncv.getContext('2d'), ntex = new THREE.CanvasTexture(ncv); ntex.colorSpace = THREE.SRGBColorSpace;
const note = new THREE.Group(); note.position.set(...NB); note.rotation.y = PI; scene.add(note); rbox(0.25, 0.012, 0.18, 0.004, mat(0xf0705a, { roughness: 0.7 }), [0, 0, 0], note); { const pg = mesh(new THREE.PlaneGeometry(0.235, 0.165), new THREE.MeshStandardMaterial({ map: ntex, roughness: 0.9 }), [0, 0.0068, 0], note, false); pg.rotation.x = -PI / 2; }
const pencil = mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.13, 8), mat(0x1f2f5a), [0, 0, 0], scene);
const NLINES = [['PREDICTION', 0, 0, '700 30px Fredoka', '#b0402c'], ['metal: colder', 23, 1.0, '500 34px Fredoka', '#1f2f5a'], ['wood: warmer', 23, 3.2, '500 34px Fredoka', '#1f2f5a'], ['Santa agrees (9 / 10)', 27, 0.4, '500 30px Fredoka', '#1f2f5a'], ['MEASURED', 43, 0.3, '700 30px Fredoka', '#2c7a4a'], ['oak 20.1 °C', 43, 1.6, '500 34px Fredoka', '#1f2f5a'], ['aluminium 20.1 °C', 43, 3.6, '500 34px Fredoka', '#1f2f5a']];
const wrT = (l, t) => clamp01((t - (LS(l[1]) + l[2])) / 1.6);
function drawNote(t) { nctx.fillStyle = '#fbf7ea'; nctx.fillRect(0, 0, 512, 360); nctx.strokeStyle = '#cfdcea'; nctx.lineWidth = 2; for (let y = 58; y < 360; y += 46) { nctx.beginPath(); nctx.moveTo(20, y); nctx.lineTo(492, y); nctx.stroke(); } nctx.textBaseline = 'alphabetic';
  NLINES.forEach((l, i) => { const u = i === 0 ? clamp01((t - LS(23) + 0.6) / 0.6) : wrT(l, t); if (u <= 0) return; nctx.font = l[3]; nctx.fillStyle = l[4]; nctx.fillText(l[0].slice(0, Math.ceil(l[0].length * u)), 28, 50 + i * 46); }); ntex.needsUpdate = true; }
const writing = t => NLINES.slice(1).some(l => { const u = wrT(l, t); return u > 0 && u < 1; });
const tool = new THREE.Group(); scene.add(tool); { const h = mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.15, 12), mat(0xb8804a, { roughness: 0.6 }), [0, -0.075, 0], tool); const st = new THREE.MeshStandardMaterial({ color: 0x8a9098, roughness: 0.3, metalness: 0.9 }); mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.1, 10), st, [0, 0.05, 0], tool); box(0.05, 0.022, 0.014, st, [0, 0.105, 0], tool); }
const EXD = [[-0.95, -1.7, 0.3, { skin: 0xe6c0a2, hair: 0xd8d8d8, style: 'curls', coat: 0x26355a, top: 0x26355a, eye: 0x33404f }], [2.35, -1.45, -0.5, { skin: 0xc48f6a, hair: 0x3a2418, style: 'bun', coat: 0x7a2233, top: 0x7a2233, eye: 0x2a1c12 }], [1.9, -2.0, 0.1, { skin: 0xf0cdb4, hair: 0x5a4030, style: 'curls', coat: 0x8a8f96, top: 0x8a8f96, eye: 0x3a2a1c }]];
const EX = EXD.map(([x, z, r, o]) => { const p = buildPerson(o); p.g.position.set(x, 0, z); p.g.rotation.y = r; scene.add(p.g); rbox(0.8, 0.05, 0.5, 0.02, mat(0xc79b66, { roughness: 0.7 }), [x + Math.sin(r) * 0.42, 0.86, z + Math.cos(r) * 0.42], scene); box(0.7, 0.84, 0.4, mat(0x6f7c70), [x + Math.sin(r) * 0.42, 0.42, z + Math.cos(r) * 0.42], scene); return p; });
// ---- cast and placing
const imani = buildPerson({ ...IMANI, headScale: 1.4 }), noor = buildPerson({ ...NOOR, headScale: 1.5 });
const IP = [0.92, -0.08, -0.52, 0], NP = [1.47, 0, -0.5, -0.15], SP = [0, 0, 0, 0, 1.5], SPB = [-0.2, 0, 0.3, 1.0, 1.5];
// ---- cue times
T.pal = LS(1) + 0.6; T.st1 = LS(3) - 1.9; T.w2 = LS(6) + 2.4; T.s2 = LS(7) + 0.5; T.aD = Wd(15, 'Here') + 0.9; T.oD = LS(16) + 1.3; T.p1 = Wd(32, 'One') + 0.3; T.p2 = Wd(32, 'One', 1) + 0.5; T.pOff = Wd(32, 'then') + 0.6;
T.set = LS(39) - 0.6; T.tw = LS(54) + 1.6; T.tm = LE(54) + 1.2; T.tOff = LS(55) + 1.2; T.ice = LS(63) + 1.4; T.iceOpen = LE(63) + 0.2; T.lap0 = LE(67) + 0.5; T.lap1 = LE(71);
T.q1 = Wd(79, 'quarter'); T.q2 = Wd(79, 'another'); T.q3 = Wd(79, 'one') ; T.push = LE(80) + 0.5; T.give = LS(89) + 1.0; T.take = LE(89) + 0.4;
const melt = t => K(t, [[T.lap0, 0], [T.lap1, 1]]);
// ---- cameras
const CS = [0.3, 1.38, 6.2, 0.12, 1.12, 0, 26], CI = [0.92, 1.52, 3.3, 0.92, 1.34, -0.52, 19], CN = [1.55, 1.3, 3.7, 1.47, 1.1, -0.5, 15], W = [0.8, 1.55, 7.4, 0.8, 0.98, 0, 38], WB = [0.9, 1.5, 4.6, 0.9, 1.05, 0, 34];
const TAB = [0.92, 1.62, 1.8, 0.92, 0.93, 0.22, 42], DISP = [1.005, 1.5, 1.32, 1.005, 0.88, 0.38, 50], NOTE = [1.08, 1.42, -0.5, 1.3, 0.85, -0.13, 38], HANDC = [0.62, 1.32, 1.75, 0.6, 0.88, 0.5, 34], LEG = [0.45, 1.0, 2.3, 0.47, 0.72, 0.7, 34];
const pc = new THREE.PerspectiveCamera(50, 1080 / 1920, 0.05, 100), proj = (c, v) => { pc.position.set(c[0], c[1], c[2]); pc.lookAt(c[3], c[4], c[5]); pc.fov = c[6]; pc.updateProjectionMatrix(); pc.updateMatrixWorld(); const p = V(...v).project(pc); return [(p.x * 0.5 + 0.5) * 1080, (-p.y * 0.5 + 0.5) * 1920]; };
const DP = [OAK, ALU].map(B => [B[0] + BW / 2 - 0.05, TY + 0.06, B[2] + 0.19]);
const place = () => ({ S: SP, I: IP, N: NP }), P = { place };
const fP = nrm([0.5, -0.08, 0.86]), palm = (pt, w = 1, f = fP) => ({ pos: add(add(pt, [0, 0.04, 0]), f, -0.1), f, n: [0, -1, 0], curl: [0.12, 0.1, 0.1, 0.12, 0.16], w }), hov = (pt, w = 1, f = fP) => ({ ...palm(pt, w, f), pos: add(add(pt, [0, 0.14, -0.02]), f, -0.1), curl: OPEN });
const BT = [0.5, TY, 0.45], ST = [0.45, TY - 0.11, 0.73], BLKS = [0.92, 0.95, 0.2], LEGP = [0.43, 0.62, 0.68], BOLT = [0.5, TY - 0.11, 0.73];
const seqL = (t, keys) => { let a = keys[0]; for (const k of keys) if (t >= k[0]) a = k; const i = keys.indexOf(a), b = keys[Math.min(i + 1, keys.length - 1)]; const u = b === a ? 0 : sm(clamp01((t - a[0]) / Math.min(0.5, b[0] - a[0]))); return a[1] && b[1] ? { ...mixH(a[1], b[1], u) } : (a[1] ?? b[1] ? { ...(a[1] ?? b[1]), w: a[1] ? 1 - u : u } : null); };
const mixH = (a, b, u) => ({ pos: mix(a.pos, b.pos, u), f: nrm(mix(a.f, b.f, u)), n: nrm(mix(a.n, b.n, u)), curl: mix(a.curl, b.curl, u), w: 1 });
const SD = {};
SD['1A'] = { ...P, focus: BT, ins: [[0, LS(0) - 0.4, t => K(t, [[0, [0.9, 1.2, 2.6, 0.75, 0.86, 0.3, 36]], [LS(0), [0.8, 1.3, 3.0, 0.7, 0.9, 0.3, 36]]])], [LE(2) - 2.4, LE(2) + 0.4, WB]], ov: [['S', LS(1), LS(1) + 1.4, 'I'], ['I', 0, LS(0) + 1.0, BT]],
  act(t, p, X) { X.Lw = seqL(t, [[0, null], [T.pal - 0.5, hov(BT)], [T.pal, palm(BT)], [999, palm(BT)]]); p.lean = [0.05, 0, -0.05 - 0.02 * pulse(t, T.pal + 0.5, 0.8)]; X.I.h0 = [0.7, TY + 0.02, -0.2]; X.I.h1 = [1.12, TY + 0.02, -0.2]; X.I.w0 = X.I.w1 = sm(clamp01((t - LS(0) - 2.2) / 0.6)); X.I.lean = 0.12 * X.I.w0; } };
SD['1B'] = { ...P, focus: ST, ins: [[SHT['1B'].start, LS(3) + 1.2, HANDC]], ov: [['S', SHT['1B'].start, LS(3) + 0.3, ST], ['S', LS(5), LE(5), 'N']],
  act(t, p, X) { X.Lw = seqL(t, [[0, palm(BT)], [T.st1 - 0.5, hov(ST, 1, nrm([0.4, -0.5, 0.75]))], [T.st1, palm(ST, 1, nrm([0.4, -0.5, 0.75]))], [LS(3) + 0.9, hov(ST)], [LS(4), null]]); p.blink = Math.max(p.blink, 0.3 * pulse(t, T.st1 + 0.4, 0.8)); p.browIn = 0.5 * pulse(t, T.st1 + 0.5, 1.2); } };
SD['1C'] = { ...P, focus: BT, ins: [[T.w2 - 0.8, T.s2 + 1.6, HANDC]], ov: [['S', Wd(8, 'The') - 0.1, 999, 'CAM']],
  act(t, p, X) { const sp = nrm([0.4, -0.5, 0.75]); X.Lw = seqL(t, [[0, null], [T.w2 - 0.5, hov(BT)], [T.w2, palm(BT)], [T.s2 - 0.9, hov(BT)], [T.s2 - 0.45, hov(ST, 1, sp)], [T.s2, palm(ST, 1, sp)], [LS(8) - 0.5, hov(ST)], [LS(8), null]]); } };
SD['1D'] = { ...P, focus: BT, ins: [[SHT['1D'].start, LS(9) - 0.3, CI]], ov: [['I', SHT['1D'].start, LS(9) - 0.8, [0.45, 0.95, 0.6]], ['I', LS(9) - 0.8, LS(9), BT], ['S', LE(9), LS(10) + 1.2, [0.45, 1.05, 0.5]], ['S', LS(12), LE(12), 'N'], ['S', LS(14), 999, 'CAM']],
  act(t, p, X) { const u = sm(clamp01((t - LE(9)) / 0.6)) * sm(clamp01((LS(10) + 1.8 - t) / 0.6)); X.Lw = { pos: [0.42, 1.08, 0.5], f: nrm([-0.3, 0.6, 0.6]), n: nrm([-0.5, 0.2, -0.8]), curl: OPEN, w: u }; p.smile = 0.5; } };
SD['2A'] = { ...P, focus: BLKS, ins: [[T.aD - 1.3, T.oD + 1.2, TAB]], ov: [['I', T.aD - 1.5, T.oD + 1.0, BLKS], ['N', LS(15), LS(17), BLKS]],
  act(t, p, X) { const g = sm(clamp01((t - T.aD + 1.4) / 0.5)) * sm(clamp01((T.aD + 0.6 - t) / 0.5)), g2 = sm(clamp01((t - T.oD + 1.4) / 0.5)) * sm(clamp01((T.oD + 0.6 - t) / 0.5)); X.I.h1 = [ALU[0], yTop + 0.03 + 0.25 * clamp01((T.aD - t) / 1.0), ALU[2] - 0.05]; X.I.w1 = g; X.I.h0 = [OAK[0], yTop + 0.03 + 0.25 * clamp01((T.oD - t) / 1.0), OAK[2] - 0.05]; X.I.w0 = g2; X.I.lean = 0.16 * Math.max(g, g2); } };
SD['2B'] = { ...P, focus: BLKS, ins: [[LS(21) - 0.8, LE(21) + 0.5, t => K(t, [[LS(21) - 0.8, [0.6, 1.12, 0.85, 0.7, 0.92, 0.2, 36]], [LE(21) + 0.5, [0.8, 1.12, 0.85, 0.78, 0.92, 0.2, 36]]])], [LE(21) + 0.5, LE(22) + 0.5, t => K(t, [[LE(21) + 0.5, [1.0, 1.12, 0.85, 1.06, 0.92, 0.2, 36]], [LE(22) + 0.5, [1.2, 1.12, 0.85, 1.14, 0.92, 0.2, 36]]])]] };
SD['2C'] = { ...P, focus: NB, ins: [[LS(23) + 0.6, LE(23) + 0.4, NOTE], [LS(27) + 0.3, LE(27) + 1.4, NOTE]], ov: [['N', 0, LS(24) - 0.3, NB], ['N', LE(25), LS(26), NB], ['N', LS(27), 999, NB], ['S', LS(25), LE(27), 'N']] };
SD['2D'] = { ...P, focus: BLKS, ov: [['S', LS(30), 999, 'CAM'], ['N', LS(29), LE(29), BLKS]] };
SD['3A'] = { ...P, focus: BLKS, ins: [[T.p1 - 0.9, T.pOff + 0.8, TAB]], ov: [['I', LS(31), LE(32), BLKS], ['N', LS(31), LE(32), BLKS]],
  act(t, p, X) { const a = sm(clamp01((t - T.p1 + 1.2) / 0.5)) * sm(clamp01((T.pOff + 0.5 - t) / 0.5)); X.I.h0 = [OAK[0] + 0.06, yTop + 0.04 + 0.16 * clamp01((T.p1 - t) / 0.8), OAK[2] + 0.08]; X.I.h1 = [ALU[0] + 0.06, yTop + 0.04 + 0.16 * clamp01((T.p2 - t) / 0.8), ALU[2] + 0.08]; X.I.w0 = X.I.w1 = a; X.I.lean = 0.2 * a; } };
SD['3B'] = { ...P, focus: DP[0], ins: [[LS(35) - 0.6, LE(35) + 0.5, DISP], [T.set - 2.2, LE(39) + 0.3, DISP]], ov: [['N', 0, LS(36), DP[1]], ['S', LS(38), LE(38), 'I']],
  act(t, p) { p.lean = [0.05, 0, -0.04]; } };
SD['3C'] = { ...P, focus: DP[0], ins: [[LS(40) + 0.2, LS(40) + 1.5, DISP], [Wd(40, 'And') + 0.4, LE(40) + 0.4, DISP]], ov: [['S', LS(40), Wd(40, 'And'), DP[0]], ['S', Wd(40, 'And'), LE(40) + 0.6, DP[1]], ['S', LS(41), Wd(41, 'Yes'), DP[0]], ['S', Wd(41, 'Yes'), LE(41), DP[1]], ['S', LS(42), 999, 'CAM']],
  act(t, p) { const l = sm(clamp01((t - LS(41)) / 0.7)) * sm(clamp01((LS(42) - t) / 0.6)); p.lean = [0.04 + 0.1 * l, 0, -0.04 - 0.06 * l]; p.browL = Math.max(p.browL, 0.9 * pulse(t, LS(42) - 0.4, 2.4)); p.browR = Math.min(p.browR, 0.1); } };
SD['3D'] = { ...P, focus: NB, ins: [[LS(43) + 0.5, LE(43) + 1.3, NOTE]], ov: [['N', 0, LE(43) + 1.2, NB], ['I', LS(43), LS(44), NB], ['S', LS(46), 999, 'CAM']] };
SD['4A'] = { ...P, focus: BLKS }; SD['4B'] = { ...P, focus: BLKS, ov: [['S', LS(52), 999, 'N']] };
SD['4C'] = { ...P, focus: SWp, ins: [[T.tw - 0.9, T.tOff + 0.3, HANDC]], ov: [['S', LS(55) + 1.4, 999, 'CAM']],
  act(t, p, X) { const hw = add(SWp, [0, SMH, 0]), hm = add(SMp, [0, SMH, 0]); X.Lw = seqL(t, [[0, null], [T.tw - 0.5, hov(hw)], [T.tw, palm(hw)], [T.tm - 0.9, hov(hw)], [T.tm - 0.4, hov(hm)], [T.tm, palm(hm)], [T.tOff, hov(hm)], [T.tOff + 0.5, null]]); const fx = pulse(t, T.tOff + 1.3, 0.9); X.Rw = { pos: [-0.3, 1.0, 0.45], f: nrm([0.2, 0.7, 0.6]), n: nrm([0.3, 0.1, -0.9]), curl: OPEN.map(c => c + 0.7 * fx), w: sm(clamp01((t - T.tOff - 0.5) / 0.5)) * sm(clamp01((LS(55) + 1.2 - t) / 0.5)) }; } };
SD['4D'] = { ...P, focus: BLKS, ov: [['N', LS(56), LE(56), DP[1]], ['N', LS(57), LE(57), [1.42, 1.05, -0.2]], ['S', LS(59), LE(59), 'CAM']],
  act(t, p, X) { const a = sm(clamp01((t - LS(56)) / 0.5)) * sm(clamp01((LE(56) + 0.3 - t) / 0.5)), b = sm(clamp01((t - LS(57)) / 0.5)) * sm(clamp01((LE(57) + 0.4 - t) / 0.5)); X.N.h0 = mix([1.3, 1.02, -0.12], [1.42, 1.05, -0.2], b); X.N.w0 = Math.max(a, b); } };
SD['5A'] = { ...P, focus: BLKS, ins: [[T.ice - 1.6, T.iceOpen + 1.8, TAB]], ov: [['I', LS(62), 999, BLKS], ['N', LS(62), 999, BLKS]],
  act(t, p, X) { const a = sm(clamp01((t - T.ice + 2.2) / 0.6)) * sm(clamp01((T.iceOpen + 2.2 - t) / 0.6)); X.I.w0 = X.I.w1 = a; X.I.lean = 0.18 * a; X.tg = a; } };
SD['5B'] = { ...P, focus: BLKS, ov: [['N', 0, LS(64) + 1.2, [ALU[0], 1.0, ALU[2]]], ['N', LS(64) + 1.2, LE(64), [OAK[0], 1.0, OAK[2]]], ['S', LS(65), LE(65) - 0.6, 'N'], ['S', LE(65) - 0.6, LS(66) + 0.6, DP[1]], ['S', LS(66) + 0.6, 999, 'CAM']],
  act(t, p) { p.mouth = t > LE(65) && t < LS(66) ? { open: 0.18, wide: 0.1, round: 0.2, fv: 0 } : p.mouth; } };
SD['5C'] = { ...P, focus: [ALU[0], 0.95, 0.35], ins: [[T.lap0 - 0.4, LS(69) - 0.2, TAB], [LS(70) - 0.3, LE(70) + 0.5, t => K(t, [[LS(70) - 0.3, [1.2, 1.12, 0.95, 1.1, 0.92, 0.3, 34]], [LE(70) + 0.5, [1.16, 1.1, 0.9, 1.1, 0.9, 0.32, 34]]])]], ov: [['S', LS(71), LE(71) - 1.2, [ALU[0], 0.9, 0.38]], ['N', 0, 999, [ALU[0], 0.95, 0.3]], ['I', 0, 999, BLKS]],
  act(t, p) { p.head = [p.head[0], p.head[1] + 0.05, p.head[2]]; } };
SD['5D'] = { ...P, focus: BLKS, ov: [['S', LS(76), 999, 'CAM']] };
SD['6A'] = { place: () => ({ S: SPB, I: [1.02, -0.08, 1.2, -2.36], N: NP }), focus: BOLT, cams: { I: [0.2, 1.5, 5.4, 0.7, 1.0, 0.7, 34] }, ins: [[LE(77) - 1.2, LS(78), LEG], [LS(79) - 0.4, LE(79) + 0.8, LEG]], ov: [['I', 0, 999, BOLT], ['N', 0, 999, BOLT], ['S', 0, 999, LEGP]],
  act(t, p, X) { X.Lw = { pos: [0.37, 0.56, 0.69], f: nrm([0.9, 0.1, 0.3]), n: nrm([0.3, 0, -0.95]), curl: [0.5, 0.55, 0.6, 0.6, 0.65], w: sm(clamp01((t - LS(77) - 2.4) / 0.6)) }; p.lean = [0.1, 0, 0.06]; X.I.h1 = add(BOLT, [0.06, -0.02, 0.14]); X.I.w1 = 1; X.I.lean = 0.1; X.tool = 1; } };
SD['6B'] = { place: () => ({ S: SPB, I: IP, N: NP }), focus: BT, ins: [[LS(80) + 0.6, LS(81) + 1.0, WB]], ov: [['S', 0, LS(81) - 0.2, BT], ['S', LS(81), LE(81) + 0.4, 'I'], ['S', LS(83), 999, 'CAM'], ['I', 0, LS(82), BT]],
  act(t, p, X) { const a = sm(clamp01((t - LS(80) - 1.2) / 0.6)) * sm(clamp01((LS(83) - t) / 0.7)), ps = pulse(t, T.push + 0.3, 1.2), f = nrm([0.95, -0.05, 0.1]); X.Lw = { ...palm([0.52, TY, 0.12], a, f) }; X.Rw = { ...palm([0.5, TY, 0.5], a, f) }; p.lean = [0, 0, 0.06 * a + 0.05 * ps]; p.sway = [p.sway[0], 0]; p.smile = K(t, [[LS(81), 0.35], [LE(81), 0.8]]); X.I.brows = 0.3; } };
SD['6C'] = { place: () => ({ S: SP, I: IP, N: NP }), focus: NB, ins: [[LS(84) + 0.4, LE(84) + 0.5, NOTE]], ov: [['N', 0, LE(84), NB], ['S', LS(84), LS(85) + 1.4, NB], ['S', LS(88), 999, 'CAM'], ['I', 0, LS(88), NB]], act(t, p) { p.smile = 0.7; } };
SD['6D'] = { ...P, focus: t => [0.42, 1.05, 0.25], ins: [[T.give - 0.6, T.take + 1.2, WB], [LE(92) + 1.2, 999, t => K(t, [[LE(92) + 1.2, WB], [DUR, W]])]], ov: [['I', 0, T.take + 0.5, [0.45, 1.05, 0.2]], ['S', LS(90) + 2.6, LE(90), 'CAM'], ['S', LS(91), LE(91), 'N'], ['S', LS(92), 999, 'CAM']],
  act(t, p, X) { const g = sm(clamp01((t - T.give + 0.8) / 0.8)), h = sm(clamp01((t - T.take + 0.7) / 0.6)), off = sm(clamp01((t - T.take - 0.3) / 0.6)); X.I.h0 = mix([0.7, 1.0, -0.3], [0.56, 1.06, 0.12], g); X.I.w0 = g * (1 - off); X.I.lean = 0.12 * g * (1 - off);
    const hp = mix([0.42, 1.0, 0.3], [0.4, 1.12, 0.4], sm(clamp01((t - T.take - 0.4) / 0.8))); X.Lw = { pos: hp, f: nrm([-0.2, 0.3, 0.9]), n: nrm([-0.9, 0.2, -0.2]), curl: [0.55, 0.6, 0.65, 0.65, 0.7], w: h }; X.tool = 2; X.toolG = [g, h, off, hp]; p.smile = K(t, [[LS(92), 0.5], [LE(92), 0.9]]); } };
const IL = { heat: [LS(47) - 0.6, LE(53) + 0.4, 'heat', { tHand: LS(47) + 1.6, tBlocks: LS(48) - 0.2, tFlow: LS(49) + 0.6, tOak: LS(50), tAlu: LS(51), tNo: LS(52) }], ice: [LS(72) - 0.6, LE(73) + 0.4, 'ice', { t0: LS(72), tFlow: LS(73) - 0.2 }] };
const tv = new THREE.Vector3(), dispTxt = (t, i) => { const tgt = 20.1, s0 = [24.8, 23.6][i], k = Math.exp(-Math.max(0, t - T.pOff) / (i ? 5 : 8)); let v = tgt + (s0 - tgt) * k; if (t > T.set) v = tgt; return v.toFixed(1) + ' °C'; };
function reset() { tool.visible = false; }
function props(t, X, sh, p) {
  const sq = sh.key; WS.X.visible = t >= T.aD - 1.2; BLK[1].position.y = y0(BLK[1]) + 0.25 * clamp01((T.aD - t) / 1.0); BLK[0].position.y = y0(BLK[0]) + 0.25 * clamp01((T.oD - t) / 1.0); BLK[0].visible = t > T.oD - 1.2;
  PRB.forEach((g, i) => { const tp = i ? T.p2 : T.p1; g.forEach(o => { o.visible = t > tp - 1.0; o.position.y = y0(o) + 0.16 * clamp01((tp - t) / 0.8); }); });
  // ice and tongs
  const m = melt(t), ys = WS.setMelt(m), placed = t >= T.iceOpen, dn = sm(clamp01((t - T.ice + 1.4) / 1.4)), up = sm(clamp01((t - T.iceOpen - 0.4) / 1.0));
  [OAK, ALU].forEach((B, i) => { const restY = i ? ys.yA : ys.yO, lift = placed ? 0 : 0.26 * (1 - dn); WS.ice[i].visible = t > T.ice - 1.6; WS.ice[i].position.set(B[0], restY + lift, B[2]); const tg = WS.tongs[i]; tg.visible = t > T.ice - 1.6 && t < T.iceOpen + 2.0; tg.userData.open(placed ? Math.min(1, (t - T.iceOpen) / 0.25) : 0); tg.position.set(B[0], restY + lift + 0.2 + 0.3 * up, B[2] - 0.1 * up);
    if (X.tg) { X.I[i ? 'h1' : 'h0'] = [tg.position.x, tg.position.y + 0.03, tg.position.z]; } });
  if (sq === '4C' || sq === '1B' || sq === '1C') { } drawNote(t);
  // Noor writes: pencil hand scribbles on the page, the other holds it
  if (writing(t)) { const li = NLINES.findIndex((l, i) => i && wrT(l, t) > 0 && wrT(l, t) < 1), u = wrT(NLINES[li], t); X.N.h0 = [NB[0] + 0.08 - 0.14 * u, TY + 0.05, NB[2] + 0.06 - li * 0.02 + 0.006 * Math.sin(t * 22)]; X.N.w0 = 1; X.N.h1 = [NB[0] + 0.1, TY + 0.04, NB[2] - 0.07]; X.N.w1 = 1; X.N.lean = 0.12; X.pen = X.N.h0; }
  // labels on the displays
  if (sh.def.ins?.some(q => q[2] === DISP && t >= q[0] && t < q[1])) X.pills = pillsFor(t, DISP);
  EX.forEach((e, i) => { e.blink(0); e.talk(0); e.look(0, 0.3); e.turn(0.15 * Math.sin(t * 0.25 + i * 2), 0.3, 0); const f = 1.6 + i * 0.5; e.setHand(0, V(-0.16 + 0.06 * Math.sin(t * f), 0.95, 0.34 + 0.05 * Math.cos(t * f))); e.setHand(1, V(0.17, 0.95, 0.36 + (i === 1 ? 0.08 * Math.sin(t * 3.2) : 0))); });
}
function post(t, X, sh) {
  pencil.visible = !!X.pen; if (X.pen) { noor.g.updateMatrixWorld(true); const h = noor.arms[0].hand.getWorldPosition(tv); pencil.position.set(h.x - 0.01, h.y - 0.02, h.z); pencil.rotation.set(0.5, 0, 0.5); }
  if (X.tool === 1) { tool.visible = true; imani.g.updateMatrixWorld(true); const q = [T.q1, T.q2, T.q3].reduce((a, q0) => a + sm(clamp01((t - q0) / 0.7)), 0); tool.position.set(BOLT[0], BOLT[1], BOLT[2] + 0.04); tool.rotation.set(PI / 2, 0, -0.6 + q * 0.5); }
  if (X.tool === 2) { const [g, h, off, hp] = X.toolG; tool.visible = true; imani.g.updateMatrixWorld(true); const ih = imani.arms[0].hand.getWorldPosition(tv).clone(); const pos = h > 0.5 ? V(hp[0] + 0.02, hp[1] + 0.02, hp[2] + 0.06) : ih.add(V(-0.04, 0.03, 0.06)); tool.position.copy(pos); tool.rotation.set(0.2, 0, 0.5 - 0.4 * off); }
}
function pillsFor(t, c) { if (c !== DISP) return []; const o = 1; return DP.map((d, i) => { const [x, y] = proj(DISP, d); return ['p' + (i + 1), dispTxt(t, i), x, y - 70, o, 'dark']; }); }
await F.run({ scene, cast: { I: { p: imani, hh: 1.56, rest: [[-0.16, 0.95, 0.2], [0.16, 0.95, 0.2]] }, N: { p: noor, scale: 0.78, hh: 1.26, rest: [[-0.12, 0.8, 0.14], [0.12, 0.8, 0.14]] } }, hhS: 1.5, SD, IL, illustration, props, post, reset, focus: BLKS, seed: 41, bloom: 0.08,
  camFor: (who) => who === 'S' ? CS : who === 'I' ? CI : CN,
  KEYW: /^(heat|cold|colder|temperature|metal|wood|oak|aluminium|steel|conductor|measured|thermometer|ice|same|quickly|slowly|faster|prediction|numbers)$/, cues: { writes: NLINES.slice(1).map(l => [LS(l[1]) + l[2], LS(l[1]) + l[2] + 1.6]) } });
