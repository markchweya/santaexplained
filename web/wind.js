// "The Disappearing Windscreen" - long film
import { initFilm, THREE } from './film.js';
import { buildVan, glassPoint, arcPx, GT as GTILT } from './van.js';
import { buildPerson, AMINA, NOOR } from './people.js';
import { mat, mesh, box, rbox } from './world.js';
import { illustration } from './windill.js';
const F = await initFilm('wind', { santaScale: 0.8 });
const { LS, LE, Wd, K, sm, mix, pulse, clamp01, SHT, DUR, T, PI, fio, add, v3 } = F;
const VAN = buildVan(), scene = VAN.scene;
VAN.van.traverse(o => { if (o.renderOrder === 5) o.material.side = THREE.DoubleSide; });
// ---- extra set dressing: a long road, the lodge sign ahead, two parked vehicles, two people, the umbrella tray insert
{ const g = mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: 0x4c5056, roughness: 0.5 }), [0, -0.012, 60], scene, false); g.rotation.x = -PI / 2; g.receiveShadow = true; }
const sign = new THREE.Group(); sign.position.set(2.3, 0, 15); scene.add(sign); { const c = document.createElement('canvas'); c.width = 768; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#2f4a38'; x.fillRect(0, 0, 768, 256); x.strokeStyle = '#f1e9d2'; x.lineWidth = 10; x.strokeRect(14, 14, 740, 228); x.fillStyle = '#f1e9d2'; x.font = '700 120px Georgia'; x.textAlign = 'center'; x.fillText('PINE LODGE', 384, 168); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  const b = mesh(new THREE.BoxGeometry(2.4, 0.8, 0.08), [mat(0x4a3d34), mat(0x4a3d34), mat(0x4a3d34), mat(0x4a3d34), mat(0x4a3d34), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.8 })], [0, 1.75, 0], sign); for (const sx of [-1, 1]) box(0.1, 1.5, 0.1, mat(0x4a3d34), [sx * 1.0, 0.75, 0], sign); }
const car = (col, p, ry, L = 3.6, H = 1.35) => { const g = new THREE.Group(); g.position.set(...p); g.rotation.y = ry; scene.add(g); const m = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.35, clearcoat: 0.8 }); rbox(1.7, H * 0.5, L, 0.15, m, [0, 0.55, 0], g); rbox(1.6, H * 0.45, L * 0.62, 0.18, m, [0, 0.55 + H * 0.42, -L * 0.1], g); rbox(1.62, H * 0.3, L * 0.5, 0.1, mat(0x1d2228, { roughness: 0.2 }), [0, 0.58 + H * 0.42, -L * 0.08], g);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const w = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 20), mat(0x17171a), [sx * 0.82, 0.3, sz * L * 0.32], g); w.rotation.z = PI / 2; } return g; };
car(0xb9bec4, [-4.6, 0, 7.0], -0.3); car(0xf2f2f0, [-7, 0, 3], PI / 2, 4.6, 1.9);
const EX = [buildPerson({ skin: 0xe2b896, hair: 0x5a4030, style: 'curls', coat: 0xa5512b, top: 0x3a3d42, eye: 0x3a2a1c, legs: 0x33363c, shoes: 0x1c1512 }), buildPerson({ skin: 0xc48f6a, hair: 0xf1e9d2, style: 'bun', coat: 0x5a6a7a, top: 0xd9d2c0, eye: 0x2a1c12, legs: 0x2f3440, shoes: 0x3a2a20 })];
EX[0].g.position.set(-4.0, 0, 9.3); EX[0].g.rotation.y = 2.6; EX[1].g.position.set(-4.2, 0, 8); EX[1].g.rotation.y = 1.2; EX.forEach(e => scene.add(e.g));
const UM = new THREE.Group(); UM.position.set(0, -40, 0); scene.add(UM); const umL = new THREE.PointLight(0xfff0dc, 5, 8, 1.5); umL.position.set(-0.8, 1.2, 1.4); UM.add(umL); UM.add(new THREE.HemisphereLight(0xdfe8f2, 0x5a5448, 0.8));
rbox(1.6, 0.05, 0.62, 0.02, mat(0x23262b, { roughness: 0.35 }), [0, 0, 0], UM); for (const sz of [-1, 1]) rbox(1.6, 0.09, 0.04, 0.02, mat(0x23262b, { roughness: 0.35 }), [0, 0.05, sz * 0.3], UM); for (const sx of [-1, 1]) rbox(0.04, 0.09, 0.62, 0.02, mat(0x23262b, { roughness: 0.35 }), [sx * 0.8, 0.05, 0], UM);
box(4, 0.02, 3, mat(0x1b1c20, { roughness: 1 }), [0, -0.04, 0], UM);
{ const u = mesh(new THREE.ConeGeometry(0.085, 0.95, 10, 6), mat(0xc0222c, { roughness: 0.75 }), [-0.02, 0.12, 0.02], UM); u.rotation.z = PI / 2; u.scale.set(1, 1, 0.8); const h = mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.3, 8), mat(0x2a2a2e), [-0.62, 0.12, 0.02], UM); h.rotation.z = PI / 2; mesh(new THREE.TorusGeometry(0.05, 0.014, 8, 14, PI), mat(0x6a4326), [-0.77, 0.12, 0.02], UM).rotation.set(PI / 2, 0, PI / 2); mesh(new THREE.SphereGeometry(0.016, 8, 6), mat(0xd8d8dc, { metalness: 0.8, roughness: 0.3 }), [0.47, 0.12, 0.02], UM); }
const wet = new THREE.MeshPhysicalMaterial({ color: 0x9fc4dc, roughness: 0.05, transmission: 0.6, transparent: true, opacity: 0.75 });
const puddle = mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.004, 28), wet, [0.38, 0.03, 0.12], UM, false); puddle.scale.set(1.3, 1, 0.8);
const spots = Array.from({ length: 9 }, (_, i) => { const r = F.rng(30 + i); const s = mesh(new THREE.CylinderGeometry(0.012 + r() * 0.016, 0.012, 0.003, 12), wet, [0.05 + r() * 0.6, 0.028, -0.18 + r() * 0.36], UM, false); return s; });
const fall = mesh(new THREE.SphereGeometry(0.012, 10, 8), wet, [0, 0, 0], UM, false), ring = mesh(new THREE.TorusGeometry(0.03, 0.0025, 6, 28), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 }), [0.38, 0.034, 0.12], UM, false); ring.rotation.x = PI / 2;
const UCAM = [1.0, -38.85, 1.95, 0.1, -39.95, 0.05, 30];
// ---- cast
const amina = buildPerson({ ...AMINA, headScale: 1.15 }), noor = buildPerson({ ...NOOR, headScale: 1.4 });
const SX = 0.36, SEAT = [SX, 0.16, -0.06, 0], AC = [-0.5, -0.06, -0.04, 0], NC = [-0.07, 0.42, -0.86, 0];
// ---- timeline of the glass
T.fog0 = LE(12) + 0.3; T.reach = LS(26) + 4.0; T.wA = T.reach + 1.3; T.wB = T.wA + 2.6; T.away = T.wB + 1.2; T.press = Wd(65, 'Demist') + 0.25; T.go = SHT['6C'].start + 1.6; T.sit0 = SHT['1B'].start + 1.2;
const fogBase = t => K(t, [[T.fog0, 0], [SHT['2A'].start + 4, 0.2], [LE(16), 0.28], [SHT['2D'].start, 0.33], [T.press + 34, 0.33], [T.press + 40, 0]]);
const wipeU = t => sm(clamp01((t - T.wA) / (T.wB - T.wA)));
const patch = t => K(t, [[LS(57) - 6, 1], [LE(58), 0.22], [T.press, 0.12]]);
const demist = t => K(t, [[T.press + 1.5, 0], [LE(72) + 4, 0.8], [T.press + 40, 1]]);
const clothAt = t => { const [x, y] = arcPx(wipeU(t)); return glassPoint(x, y, 0.035); };
const dz = t => { const u = Math.max(0, t - T.go); return u < 2.5 ? 0.3 * u * u : 1.875 + 1.5 * (u - 2.5); };
// ---- cameras (the van faces +z, so the audience looks in through the windscreen)
const CS = [0.52, 1.46, 4.4, SX, 1.39, 0.3, 19], CA = [-0.64, 1.5, 4.4, -0.5, 1.44, 0.3, 19], CN = [-0.24, 1.56, -0.1, -0.08, 1.57, -0.86, 62], W = [0, 1.62, 7.6, 0, 1.25, 0.6, 26], W2 = [0.2, 1.5, 5.9, 0.2, 1.3, 0.6, 20];
const POV = [-0.02, 1.47, -0.12, 0.34, 1.12, 0.7, 60], PANEL = [-0.9, -19.55, 3.3, 0.1, -20.02, 0.1, 28];
const mv = (c, t) => { const d = dz(t); return c[1] < -10 ? c : [c[0], c[1], c[2] + d, c[3], c[4], c[5] + d, c[6]]; };
const place = t => { const d = dz(t); return { S: [SEAT[0], SEAT[1], SEAT[2] + d, 0, 1.2], A: [AC[0], AC[1], AC[2] + d, 0], N: [NC[0], NC[1], NC[2] + d, 0] }; };
const SD = {}, P = { place };
const GL = t => { const p = glassPoint(...arcPx(0.5)); return [p.x, p.y, p.z]; }, FWD = [0.3, 1.3, 30], LODGE = [2.3, 1.75, 15];
SD['1A'] = { ...P, ins: [[0, 999, t => K(t, [[0, [7.5, 2.4, 10.5, 0, 1.2, 0, 30]], [SHT['1B'].start, [5.2, 1.9, 8.6, 0, 1.2, 0.2, 30]]]), 'SNA']] };
SD['1B'] = { ...P, focus: FWD, ins: [[SHT['1B'].start, LE(3) + 0.3, W2, 'S+'], [LE(3) + 0.3, LS(4) - 0.2, W2]], ov: [['S', 0, LS(4) - 0.4, [SX, 0.8, 0.5]], ['NA', SHT['1B'].start, LS(5), 'S']],
  act(t, p) { const u = K(t, [[LE(3) + 0.3, 1], [LE(3) + 1.6, 0], [LE(3) + 1.9, -0.12], [LE(3) + 2.5, 0]]); p.pos = [p.pos[0], p.pos[1] + 0.2 * u, p.pos[2]]; p.lean = [0.25 * Math.max(0, u), 0, 0]; p.belly = 1 + 0.05 * pulse(t, LE(3) + 1.6, 0.9); p.smile = K(t, [[LS(4), 0.3], [LE(4), 0.75]]); } };
SD['1C'] = { ...P, focus: FWD, ins: [[LS(7) + 2.6, LE(8) + 0.4, UCAM, 'SNA']], ov: [['A', LS(7) + 0.3, LS(7) + 2.6, [0.3, 0.8, -1.2]], ['S', LS(7), LE(7), 'A']] };
SD['1D'] = { ...P, focus: FWD, ins: [[SHT['1D'].start, LS(10) - 0.3, t => [...POV.slice(0, 3), 1.2, 1.55, 15, 34], 'SAN']], ov: [['S', SHT['1D'].start, SHT['1D'].start + 1.6, LODGE], ['S', SHT['1D'].start + 1.6, LS(10) + 1.2, [-4.6, 1, 7.0]], ['S', Wd(10, 'absolutely') - 0.2, LE(10) + 0.5, 'CAM'], ['S', Wd(12, 'I') - 0.2, 999, 'CAM']],
  act(t, p) { p.lean = [-0.05 * sm(clamp01((t - LS(10)) / 1.5)), 0, 0]; p.smile = 0.6; p.browL = 0.7 * pulse(t, LS(12), 2.4); } };
SD['2A'] = { ...P, focus: GL, ins: [[SHT['2A'].start, LS(13) + 1.6, t => [...POV.slice(0, 3), 1.2, 1.55, 15, 34], 'SAN'], [LE(14) - 2.2, LE(14) + 0.6, W2]], ov: [['A', Wd(14, 'Look'), 999, [-0.8, 1.6, 0.75]]] };
SD['2B'] = { ...P, focus: GL, ov: [['S', 0, Wd(15, 'I') + 1.5, [0.85, 1.55, 0.72]], ['S', LS(16), Wd(16, 'like'), [0.5, 1.2, 0.7]], ['S', Wd(18, 'A'), 999, 'CAM'], ['A', LS(17), LE(17), 'S']],
  act(t, p) { const l = sm(clamp01((t - LS(15) - 0.3) / 1.2)) * sm(clamp01((LS(16) + 3.6 - t) / 1.2)); p.lean = [0.16 * l, 0, 0]; p.browIn = 0.7 * l; p.blink = Math.max(p.blink, 0.35 * l); p.browL = 0.6 * pulse(t, LS(18), 3); } };
SD['2C'] = { ...P, focus: GL, ov: [['N', SHT['2C'].start, LS(19) - 0.6, [3, 1.5, -0.8]], ['N', LS(19) - 0.6, LE(19), [0.2, 1.3, 0.7]], ['S', LS(20) - 0.2, LE(20), 'N'], ['S', Wd(22, 'Inside') - 0.1, 999, 'CAM']] };
SD['2D'] = { ...P, focus: GL, ins: [[Wd(23, 'my') + 0.6, LE(23) + 0.4, [0.75, 1.5, -0.1, -6, 1.15, 2.4, 44], 'S']], ov: [['A', Wd(23, 'my') - 0.3, LE(24) - 2.5, [-7, 1.3, 3]], ['A', LE(24) - 2.5, 999, GL], ['S', LS(23), LE(24), 'A'], ['S', LS(25) + 0.2, 999, 'CAM'], ['N', LS(23), LE(24), [-7, 1.3, 3]]] };
SD['3A'] = { ...P, focus: t => { const p = clothAt(t); return [p.x, p.y, p.z]; }, ins: [[T.reach - 0.6, T.away + 0.5, W2], [LS(27) - 0.3, LE(27) + 0.2, POV, 'SAN']], ov: [['A', LS(28) - 0.3, LE(28) + 0.5, [-0.2, 1.3, 0.3]], ['SN', LS(28), LE(28) + 0.4, [-0.2, 1.3, 0.3]], ['S', Wd(29, 'Whatever'), 999, 'CAM']] };
SD['3B'] = { ...P, focus: GL, ov: [['S', Wd(33, 'Which'), 999, 'N']] };
SD['3C'] = { ...P, focus: GL, ins: [[SHT['3C'].start, LS(34) - 0.4, CS]], ov: [['S', 0, LS(34) - 0.6, t => { const p = glassPoint(516, 240, 0.03), u = sm(clamp01((t - SHT['3C'].start - 0.3) / 2.6)); return [p.x, p.y - 0.42 * u, p.z + 0.1 * u]; }], ['S', LS(34) - 0.6, Wd(34, 'It') , 'A'], ['S', Wd(34, 'It'), LE(34), 'CAM'], ['S', LS(36), 999, 'N']],
  act(t, p) { if (t < LS(34) - 0.5) p.mouth = { open: 0.12, wide: 0.2, round: 0.1, fv: 0 }; } };
SD['3D'] = { ...P, focus: GL, ov: [['S', LS(40), LS(40) + 2.5, 'N'], ['S', LS(40) + 2.5, 999, 'CAM']] };
SD['4A'] = { ...P, focus: GL, ins: [[LS(42) + 0.3, LE(43) + 0.2, UCAM, 'SNA'], [LS(45) + 3.2, LE(45) + 0.3, t => K(t, [[LS(45) + 3.2, UCAM], [LE(45) + 0.3, F.push(UCAM, 0.2)]]), 'SNA']], ov: [['S', Wd(41, 'Suspect'), LS(42) + 0.3, [1.4, 0.9, -1.4]], ['AN', Wd(41, 'lying'), LS(42) + 0.3, [0.4, 0.7, -1.3]], ['S', LS(45), 999, 'N']],
  act(t, p) { const u = sm(clamp01((t - Wd(41, 'Suspect')) / 0.9)) * sm(clamp01((LS(42) + 0.6 - t) / 0.6)); p.rotY = 0.22 * u; } };
SD['4B'] = { ...P, focus: GL, ins: [[Wd(47, 'Every') - 0.5, LE(48) + 0.4, W]], ov: [['S', LS(47), Wd(47, 'Every'), 'N'], ['S', Wd(47, 'Every'), 999, 'CAM']] };
SD['4C'] = { ...P, focus: GL };
T.hand = LS(53) - 2.6;
SD['4D'] = { ...P, focus: GL, ins: [[SHT['4D'].start + 0.4, LS(53) + 0.2, CN]], ov: [['N', T.hand, LE(53) - 1.2, t => [0.22, 1.46 + NC[1] - 0.42, -0.62]], ['N', LE(53) - 1.2, LE(53) + 1, 'S'], ['S', LS(53), LS(54) + 0.6, 'N'], ['S', Wd(54, 'The'), LE(54), 'CAM'], ['S', LS(56), 999, 'N']],
  act(t, p, X) { const u = sm(clamp01((t - T.hand) / 1.0)) * sm(clamp01((LE(53) + 0.4 - t) / 0.9)); X.N.h1 = [0.2, 1.5, -0.6]; X.N.w1 = u; p.head = [p.head[0], p.head[1] + 0.16 * pulse(t, LE(53) + 0.25, 0.9), 0]; } };
SD['5A'] = { ...P, focus: GL, ins: [[LS(58) - 0.6, LE(58) + 0.3, POV, 'SAN']], ov: [['S', LS(57), Wd(57, 'Our') - 1.3, 'CAM'], ['S', Wd(57, 'Our') - 1.3, 999, GL], ['A', LS(59), 999, 'N']],
  act(t, p) { p.browL = 0.7 * pulse(t, Wd(57, 'Our') - 1.2, 2.5); } };
SD['5B'] = { ...P, focus: GL, ov: [['S', LS(64), 999, 'N']] };
SD['5C'] = { ...P, focus: GL, ins: [[Wd(65, 'This') - 0.3, T.press + 1.5, PANEL, 'SNA']], ov: [['A', LS(65), Wd(65, 'This'), 'S'], ['A', LS(67), 999, GL], ['SN', T.press, LS(67), [0, 1.0, 0.5]]] };
SD['5D'] = { ...P, focus: GL, ins: [[LS(68) - 0.4, LE(68) + 0.5, W2], [LS(71) - 0.4, LE(71) + 0.4, POV, 'SAN']], ov: [['S', LS(69), LE(69), 'CAM'], ['A', LS(70), LE(70), 'S'], ['S', LS(72), 999, 'N']] };
SD['6A'] = { ...P, focus: LODGE, ins: [[SHT['6A'].start, LS(73) + 1.6, t => [...POV.slice(0, 3), 2.0, 1.72, 15, 13], 'SAN']], ov: [['S', LS(75), 999, 'CAM']],
  act(t, p) { const u = sm(clamp01((t - LE(73)) / 1.5)); p.lean = [-0.06 * u, 0, 0]; p.smile = 0.4 + 0.4 * u; p.belly = 1 + 0.04 * pulse(t, LE(73) + 0.3, 1.4); p.browL = p.browR = -0.2 * u; } };
SD['6B'] = { ...P, focus: FWD, ins: [[SHT['6B'].start, LS(76) + 0.2, W2]], ov: [['A', LS(76), LS(76) + 1.0, [-1.2, 1.25, 0.75]], ['A', LS(76) + 1.0, LS(76) + 1.9, [1.2, 1.25, 0.75]], ['A', LS(76) + 1.9, LE(76), 'N'], ['N', LS(77), LE(77), 'A'], ['A', LS(78) + 1.2, 999, FWD], ['S', LS(76), LE(78), FWD]] };
SD['6C'] = { ...P, focus: FWD, ins: [[SHT['6C'].start, LS(79) - 0.5, t => K(t, [[T.go, [2.9, 0.32, 3.6, 0.95, 0.4, 1.3, 38]], [LS(79), [3.4, 0.5, 5.4 + 0.6 * dz(LS(79)), 0.95, 0.5, 1.3 + dz(LS(79)), 38]]]), '!']], ov: [['A', 0, 999, t => [0, 1.3, 30 + dz(t)]], ['S', LS(81), 999, 'CAM']], act(t, p) { p.sway = [p.sway[0] + 0.25 * pulse(t, T.go + 0.2, 1.6), 0]; } };
SD['6D'] = { ...P, focus: FWD, ins: [[LE(85) + 1.2, 999, t => mv(K(t, [[LE(85) + 1.2, W2], [DUR, W]]), t)]], ov: [['A', 0, 999, t => [0, 1.3, 30 + dz(t)]], ['S', LS(83), LE(83) + 0.6, 'N'], ['S', LS(85), 999, 'CAM']], act(t, p) { p.smile = K(t, [[LS(83), 0.4], [LE(83), 0.8], [DUR, 0.9]]); } };
const IL = { drop: [LS(30) - 0.9, LE(31) + 0.7, 'drop', { tTouch: Wd(30, 'Two') - 0.3, tRun: Wd(31, 'there') - 0.2 }], side: [LS(37) - 0.6, LE(38) + 0.5, 'side', { tOut: Wd(37, 'Outside') - 0.2, tIn: Wd(37, 'Our') - 0.2, tDrops: LS(38) - 0.2, tCloth: Wd(38, 'cloth') - 0.6 }],
  breath: [Wd(47, 'Every') - 0.2, LE(48) + 0.3, 'breath', { t0: Wd(47, 'Every'), tName: Wd(48, 'water') - 0.4 }, true], states: [LS(49) - 0.6, LE(52) + 0.4, 'states', { tGas: LS(49), tJoin: LS(50), tThree: LS(52) - 0.2 }],
  cond: [LS(60) - 0.6, LE(62) + 0.4, 'cond', { tCool: Wd(60, 'cool') - 0.3, tWarm: Wd(60, 'cabin') - 0.3, tMeet: LS(61), tWipe: LS(62) }], arrows: [LS(68) - 0.1, LE(68) + 0.3, 'arrows', { t0: LS(68) }, true] };
const tv = new THREE.Vector3();
function props(t, X, sh) {
  const d = dz(t); VAN.van.position.z = d; VAN.setFog({ base: fogBase(t), wipe: wipeU(t), patch: patch(t), demist: demist(t) }); VAN.setPress(K(t, [[T.press - 1.3, 0], [T.press - 0.12, 0.8], [T.press, 1], [T.press + 0.3, 1], [T.press + 0.7, 0.75]]), t >= T.press);
  // Amina's wipe: she leans in, the cloth flattens on the glass and travels with her hand
  const lean = K(t, [[T.reach, 0], [T.wA, 1], [T.wB, 1], [T.away + 0.5, 0]]), showC = K(t, [[LS(28) - 0.5, 0], [LS(28) + 0.2, 1], [LE(28) + 0.6, 1], [LE(28) + 1.4, 0]]); X.A.dx = 0.2 * lean; X.A.dz = 0.22 * lean; X.A.lean = 0.12 * lean; X.A.tilt = -0.14 * lean;
  const cw = clothAt(t).add(tv.set(0, 0, -0.05)), up = [-0.22, 1.3, 0.3]; if (t > T.reach - 0.2 && t < LE(28) + 1.6) { X.A.h1 = showC > 0 ? up : [cw.x, cw.y, cw.z]; X.A.w1 = Math.max(K(t, [[T.reach, 0], [T.wA, 1], [T.wB + 0.15, 1], [T.away + 0.6, 0]]), showC); }
  X.A.h0 = [-0.64 + 0.0, 1.12, 0.3 + d]; X.A.w0 = 0.9; if (X.A.h1) X.A.h1 = [X.A.h1[0], X.A.h1[1], X.A.h1[2] + d];
  X.clothOn = (t > T.reach && t < T.away + 0.6) || showC > 0.02; X.flat = K(t, [[T.wA - 0.2, 0], [T.wA, 1], [T.wB + 0.1, 1], [T.wB + 0.4, 0]]);
  // umbrella tray insert: drops fall from the fabric edge and spot the tray, later into the puddle
  const early = t < SHT['2A'].start, per = 1.9, ph = ((t - (early ? LS(7) : LS(42))) % per + per) % per, u = ph / 0.42; fall.visible = u < 1; const tx = early ? 0.1 + 0.5 * ((Math.floor((t - LS(7)) / per) * 0.37) % 1) : 0.38, tz = early ? 0.1 : 0.12; fall.position.set(tx, 0.1 - 0.07 * u * u, tz); fall.scale.set(1, 1 + 0.5 * u, 1);
  puddle.visible = !early; ring.visible = !early && u >= 1 && ph < 1.3; if (ring.visible) { const r = (ph - 0.42) / 0.88; ring.scale.setScalar(0.6 + 3 * r); ring.material.opacity = 0.6 * (1 - r); }
  spots.forEach((s, i) => s.visible = t > LS(7) + 2.2 + i * 0.75);
  EX[0].turn(0.3 * Math.sin(t * 0.3), 0.15); EX[0].setHand(0, tv.set(-0.2, 1.25 + 0.05 * Math.sin(t * 0.8), 0.3).clone()); EX[0].setHand(1, new THREE.Vector3(0.2, 0.86, 0.16)); EX[1].g.position.set(7 + 0.3 * Math.min(t, 40), 0, -3); EX[1].setHand(0, new THREE.Vector3(-0.2, 0.86 , 0.1 + 0.1 * Math.sin(t * 4))); EX[1].setHand(1, new THREE.Vector3(0.24, 0.8, 0.12)); EX.forEach(e => { e.blink(0); e.look(0, 0); e.talk(0); e.sit(0, 0); });
}
function post(t, X) { VAN.cloth.visible = !!X.clothOn; if (X.clothOn) { amina.g.updateMatrixWorld(true); const hw = amina.arms[1].hand.getWorldPosition(tv); VAN.cloth.position.copy(hw).add(new THREE.Vector3(0, 0, 0.04)); const fl = X.flat; VAN.cloth.rotation.set(GTILT - 0.7 * (1 - fl), 0, 0.3 * Math.sin(wipeU(t) * 3) + 0.4 * (1 - fl)); VAN.cloth.scale.set(1, 1, 1 + 1.2 * (1 - fl)); } }
await F.run({ scene, cast: { A: { p: amina, hh: 1.53, rest: [[-0.14, 1.0, 0.34], [0.16, 0.9, 0.2]] }, N: { p: noor, scale: 0.78, hh: 1.24, rest: [[-0.12, 0.8, 0.14], [0.12, 0.8, 0.14]] } }, hhS: 1.2, gestLift: 0.3, SD, IL, illustration, props, post, focus: GL, seed: 77,
  camFor: (who, L, sh, t) => mv(who === 'S' ? CS : who === 'A' ? CA : CN, t), pre: (t, sh, c, hide) => { if (c[1] > -10 && !hide.includes('!')) { const d = dz(t); if (sh.key >= '6C' && c[2] < 20 && sh.def.ins?.some(q => t >= q[0] && t < q[1]) === false) { } } return ''; },
  KEYW: /^(water|vapour|droplets|droplet|glass|cool|invisible|evaporation|condense|state|states|gas|liquid|demist|conditions|windscreen|inside|cloth|mysteries|mystery)$/, cues: { drips: [[LS(7) + 2.6, LE(8) + 0.4], [LS(42) + 0.3, LE(43) + 0.2], [LS(45) + 3.2, LE(45) + 0.3]] } });
