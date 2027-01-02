// "Why Does a Cut Banana Turn Brown?" - Short for 8 January 2027.
// Amina makes one slice and puts the knife down flat; a plate prepared earlier sits beside the fresh one; a time-lapse recorded earlier shows the change.
import { initFilm, THREE, type Cam, type Shot, type Spot, type Vec3, type Pose, type Extra, type Hand } from './film.js';
import { mat, mesh, box, rbox } from './world.js';
import { buildPerson, NOOR, AMINA } from './people.js';
import { card, foot, txt, on } from './ill.js';
import { loadChunk, toned } from './glsl.js';

const F = await initFilm('banana', {});
const { LS, LE, Wd, sm, clamp01, SHT, T, PI, nrm, fio } = F;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xbfd3ea);
const V = (a: Vec3) => new THREE.Vector3(a[0], a[1], a[2]);
const add3 = (a: Vec3, b: Vec3, k = 1): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const lerp3 = (a: Vec3, b: Vec3, u: number): Vec3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const ramp = (t: number, a: number, b: number) => sm(clamp01((t - a) / (b - a)));
const hash = (i: number, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 1.3) * 43758.5453; return x - Math.floor(x); };
const arc = (a: Vec3, b: Vec3, u: number, h: number): Vec3 => add3(lerp3(a, b, sm(clamp01(u))), [0, 1, 0], h * Math.sin(PI * clamp01(u)));
function tagMat(lines: [string, number, string][]) { const c = document.createElement('canvas'); c.width = 512; c.height = 220; const g = c.getContext('2d')!; g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 512, 220); g.strokeStyle = '#2a2f3a'; g.lineWidth = 8; g.strokeRect(6, 6, 500, 208); g.textAlign = 'center';
  lines.forEach(([s, size, col], i) => { g.fillStyle = col; g.font = `700 ${size}px Fredoka, sans-serif`; g.fillText(s, 256, 220 * (i + 1) / (lines.length + 1) + size * 0.35); }); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return new THREE.MeshStandardMaterial({ map: tx, roughness: 0.8 }); }

// ---------- the sunny kitchen
const FLOOR = -0.42, DY = 0.62, DC = 0.98, cream = mat(0xf1e9d6, { roughness: 0.55 });
{ const wall = mat(0xf3ecd8, { roughness: 1 }); box(6, 0.04, 6, mat(0xb9a98c, { roughness: 0.9 }), [0, FLOOR - 0.02, 0], scene);
  box(1.5, 3.2, 0.1, wall, [-2.15, FLOOR + 1.6, -1.45], scene); box(3.6, 3.2, 0.1, wall, [1.5, FLOOR + 1.6, -1.45], scene); box(1.1, 1.0, 0.1, wall, [-0.85, FLOOR + 0.5, -1.45], scene); box(1.1, 0.75, 0.1, wall, [-0.85, FLOOR + 2.83, -1.45], scene);
  const fr = mat(0xf4efe4, { roughness: 0.6 }); for (const x of [-1.4, -0.3]) box(0.07, 1.5, 0.14, fr, [x, FLOOR + 1.72, -1.45], scene); for (const y of [1.0, 2.45]) box(1.17, 0.07, 0.14, fr, [-0.85, FLOOR + y, -1.45], scene);
  box(0.04, 1.4, 0.06, fr, [-0.85, FLOOR + 1.72, -1.45], scene); box(14, 0.1, 6, mat(0x9fb08a, { roughness: 1 }), [-1, FLOOR + 0.15, -5], scene, false); box(14, 5, 0.2, mat(0xcfe0ee, { roughness: 1 }), [-1, FLOOR + 2.4, -8], scene, false);
  const tile = mat(0xf0d9a8, { roughness: 0.35 }); for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) rbox(0.29, 0.29, 0.02, 0.01, tile, [-0.1 + i * 0.3, FLOOR + 1.2 + j * 0.3, -1.39], scene, false);
  box(3.6, 0.9, 0.55, mat(0xe6dcc6, { roughness: 0.7 }), [1.5, FLOOR + 0.45, -1.1], scene); box(3.7, 0.05, 0.6, cream, [1.5, FLOOR + 0.93, -1.1], scene);
  for (let i = 0; i < 5; i++) mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.2 + 0.08 * hash(i, 1), 20), mat([0xd96a5a, 0xe3b94f, 0x6aa67a, 0x4f86c6, 0xf0e6d2][i], { roughness: 0.5 }), [0.4 + i * 0.36, FLOOR + 1.06, -1.1], scene); }
rbox(2.3, 0.06, 0.86, 0.02, cream, [0, DY - 0.03, DC], scene); box(2.2, DY - FLOOR - 0.06, 0.78, mat(0xe3d8c0, { roughness: 0.7 }), [0, (DY + FLOOR) / 2 - 0.03, DC], scene);
{ scene.add(new THREE.HemisphereLight(0xf2f4ff, 0xb09a72, 0.78)); const sun = new THREE.DirectionalLight(0xfff0cf, 2.1); sun.position.set(-3.5, 3.6, 2.6); sun.target.position.set(0.1, 0.6, 0.6); sun.castShadow = true; const c = sun.shadow.camera; c.left = -3; c.right = 3; c.top = 3; c.bottom = -3; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.radius = 6; scene.add(sun, sun.target);
  const fill = new THREE.DirectionalLight(0xdfeaff, 0.45); fill.position.set(3, 2.5, 4); scene.add(fill); }
const NX = -0.02; rbox(0.42, 0.3, 0.34, 0.02, mat(0x9a6b3c, { roughness: 0.55 }), [NX, FLOOR + 0.15, 0.36], scene);      // Noor's step stool

// ---------- board, banana, knife, plates
const Z0 = 0.86, BX = 0.6, BY = DY + 0.022, R = 0.019, SH = 0.013, CUTX = 0.55;
rbox(0.36, 0.022, 0.25, 0.008, toned(new THREE.MeshStandardMaterial({ color: 0xb07f45, roughness: 0.55 }), await loadChunk('oak'), 'vOakP', 'oakTone()'), [BX, DY + 0.011, Z0], scene);
const peel = mat(0xf2cf3f, { roughness: 0.55 }), BAN = await loadChunk('banana');
const faceTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d')!; g.fillStyle = '#e9c63c'; g.fillRect(0, 0, 512, 512);                 // peel ring, pale flesh, faint fibres, three-part core with seed specks
  const gr = g.createRadialGradient(256, 256, 20, 256, 256, 226); gr.addColorStop(0, '#f4e7b4'); gr.addColorStop(1, '#fbf3d2'); g.fillStyle = gr; g.beginPath(); g.arc(256, 256, 226, 0, 7); g.fill();
  g.strokeStyle = 'rgba(214,196,140,0.35)'; g.lineWidth = 2; for (let i = 0; i < 90; i++) { const a = 6.283 * hash(i, 1), r0 = 60 + 60 * hash(i, 2), r1 = r0 + 40 + 70 * hash(i, 3); g.beginPath(); g.moveTo(256 + r0 * Math.cos(a), 256 + r0 * Math.sin(a)); g.lineTo(256 + Math.min(220, r1) * Math.cos(a + 0.05), 256 + Math.min(220, r1) * Math.sin(a + 0.05)); g.stroke(); }
  g.strokeStyle = 'rgba(205,184,120,0.7)'; g.lineWidth = 5; for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.5; g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + 74 * Math.cos(a), 256 + 74 * Math.sin(a)); g.stroke(); }
  g.fillStyle = '#4a3a26'; for (let i = 0; i < 16; i++) { const a = (i % 3) * 2.094 + 0.5 + (hash(i, 4) - 0.5) * 0.5, r = 16 + 50 * hash(i, 5); g.beginPath(); g.ellipse(256 + r * Math.cos(a), 256 + r * Math.sin(a), 4.5, 3, a, 0, 7); g.fill(); }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx; })();
function makeSlice(key: string) { const u = { uBrown: { value: 0 }, uC: { value: new THREE.Vector3() } }, face = toned(new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.7 }), BAN, 'vBanP', 'bananaTone()', u, `// ${key}`);
  const m = mesh(new THREE.CylinderGeometry(R, R, SH, 40), [peel, face, face] as any, [0, 0, 0], scene); return { m, u }; }
{ const pts: any[] = []; for (let i = 0; i <= 12; i++) { const k = i / 12; pts.push(new THREE.Vector3(CUTX + 0.19 * k, BY + R, Z0 - 0.03 * Math.sin(PI * k * 0.9))); } const tube = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, R, 24, false), peel, [0, 0, 0], scene);
  const cap = mesh(new THREE.CircleGeometry(R, 40), new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.7 }), [CUTX - 0.0002, BY + R, Z0], scene, false); cap.rotation.y = -PI / 2;
  const tip = mesh(new THREE.ConeGeometry(R, 0.03, 20), mat(0xcdb63a, { roughness: 0.6 }), [CUTX + 0.2, BY + R, Z0 - 0.008], scene); tip.rotation.z = -PI / 2; void tube;
  const end = mesh(new THREE.ConeGeometry(R * 0.95, 0.024, 20), mat(0xb9a336, { roughness: 0.6 }), [BX - 0.13, BY + 0.012, Z0 + 0.07], scene); end.rotation.set(0, 0.6, PI / 2); }              // the trimmed tip, already off
const fresh = makeSlice('fresh'), earlier = makeSlice('earlier'), lapse = makeSlice('lapse');
const knife = new THREE.Group(); scene.add(knife); { box(0.0022, 0.032, 0.13, mat(0xd7dade, { roughness: 0.22, metalness: 1 }), [0, 0.016, 0.065], knife); rbox(0.014, 0.022, 0.09, 0.005, mat(0x2b2b30, { roughness: 0.5 }), [0, 0.018, -0.045], knife); }
const MY = DY + 0.012, PF: Vec3 = [0.12, MY, Z0], PE: Vec3 = [-0.08, MY, Z0], PE2: Vec3 = [-0.3, DY, Z0 - 0.07], OFF = 20, PT = 0.012;
function plate(tag: [string, number, string][]) { const g = new THREE.Group(); scene.add(g); const w = mat(0xf6efdc, { roughness: 0.3 }); mesh(new THREE.CylinderGeometry(0.075, 0.055, PT, 40), w, [0, PT / 2, 0], g); const rim = mesh(new THREE.TorusGeometry(0.075, 0.004, 10, 40), w, [0, PT, 0], g); rim.rotation.x = PI / 2;
  mesh(new THREE.SphereGeometry(0.006, 12, 8), mat(0x3f7fc4, { roughness: 0.4 }), [-0.062, PT + 0.003, 0.04], g);                                                              // the plate mark
  const l = mesh(new THREE.PlaneGeometry(0.12, 0.052), tagMat(tag), [0, 0.03, 0.105], g, false); l.rotation.x = -0.5; return g; }
rbox(0.46, 0.012, 0.3, 0.005, toned(new THREE.MeshStandardMaterial({ color: 0x17605d, roughness: 1 }), await loadChunk('felt'), 'vFeltP', 'feltTone()'), [0.02, DY, Z0 + 0.02], scene);
const plF = plate([['just cut', 84, '#2a2f3a']]), plE = plate([['cut earlier', 70, '#2a2f3a'], ['about 1 hour ago', 50, '#7a1420']]), plL = plate([['', 10, '#2a2f3a']]); plL.children[plL.children.length - 1].visible = false;
plF.position.set(PF[0], PF[1], PF[2]); plL.position.set(OFF, DY, Z0); box(1.2, 0.06, 1.2, mat(0x17605d, { roughness: 1 }), [OFF, DY - 0.03, Z0], scene);
lapse.m.position.set(OFF, DY + PT + SH / 2, Z0); lapse.u.uC.value.set(OFF, 0, Z0);
const NBK: Vec3 = [NX + 0.02, DY + 0.012, 0.7]; { rbox(0.2, 0.012, 0.15, 0.004, mat(0xe76f51, { roughness: 0.8 }), [NBK[0], DY + 0.006, NBK[2]], scene); box(0.185, 0.002, 0.135, mat(0xfdfbf3, { roughness: 0.9 }), [NBK[0], DY + 0.013, NBK[2]], scene);
  const p = mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.14, 6), mat(0x27407a, { roughness: 0.5 }), [NBK[0] + 0.03, DY + 0.019, NBK[2] + 0.01], scene); p.rotation.set(0, 0.5, PI / 2); }

// ---------- cast
const noor = buildPerson({ ...NOOR, headScale: 1.5 }), amina = buildPerson({ ...AMINA, headScale: 1.4 });
const S0: Spot = [-0.62, -0.3, 0.02, 0], N0: Spot = [NX, FLOOR + 0.3, 0.38, 0], AX = 0.62;

// ---------- timing
const B = SHT['1B'].start, C = SHT['1C'].start, D = SHT['1D'].start, E = SHT['1E'].start;
T.dn0 = 0.7; T.cut = 1.05; T.up = 1.45; T.kd0 = 1.6; T.kd1 = 2.4; T.krel = 2.6; T.mv0 = 3.0; T.mv1 = 4.5; T.srel = 4.7; T.tl0 = B + 1.2; T.tl1 = C - 1.2; T.p0 = E + 0.5; T.p1 = E + 2.0; T.prel = E + 2.3;
const IL: Record<string, [number, number, string, any]> = {}; IL.rx = [C, D - 0.1, 'rx', { t0: C }];

// ---------- states as functions of time
const KHOV: Vec3 = [CUTX, BY + 0.075, Z0 - 0.065], KCUT: Vec3 = [CUTX, BY + 0.001, Z0 - 0.065], KFLAT: Vec3 = [BX + 0.12, BY + 0.002, Z0 - 0.09];
function knifeAt(t: number) { const lay = ramp(t, T.kd0, T.kd1), p = t < T.up ? lerp3(KHOV, KCUT, ramp(t, T.dn0, T.cut) - ramp(t, T.cut + 0.12, T.up)) : arc(KHOV, KFLAT, lay, 0.02); return { p, roll: lay * PI / 2 }; }
const ONB: Vec3 = [CUTX - 0.03, BY + SH / 2, Z0], ONP: Vec3 = [PF[0], MY + PT + SH / 2, PF[2]];
function sliceAt(t: number): { p: Vec3; rz: number } { const tip = ramp(t, T.cut, T.cut + 0.4); if (t < T.mv0 + 0.35) return { p: lerp3([CUTX - SH / 2, BY + R, Z0], ONB, tip), rz: PI / 2 * (1 - tip) }; return { p: arc(ONB, ONP, (t - T.mv0 - 0.35) / (T.mv1 - T.mv0 - 0.35), 0.07), rz: 0 }; }
const plateEAt = (t: number): Vec3 => arc(PE, PE2, (t - T.p0) / (T.p1 - T.p0), 0.05);
const aminaX = (t: number) => AX - 0.25 * (ramp(t, T.mv0 + 0.4, T.mv1 - 0.2) - ramp(t, T.srel + 0.2, T.srel + 1.5));
const lapseBrown = (t: number) => clamp01((t - T.tl0) / (T.tl1 - T.tl0));
function props(t: number, X: Extra) {
  plF.children[plF.children.length - 1].visible = !(t > T.srel + 0.4 && t < Wd(0, 'Leave') - 0.3);
  const k = knifeAt(t); knife.position.copy(V(k.p)); knife.rotation.set(0, 0, k.roll);
  const s = sliceAt(t); fresh.m.position.copy(V(s.p)); fresh.m.rotation.set(0, 0, s.rz); fresh.u.uC.value.set(s.p[0], 0, s.p[2]);
  const pe = plateEAt(t); plE.position.set(pe[0], pe[1], pe[2]); earlier.m.position.set(pe[0], pe[1] + PT + SH / 2, pe[2]); earlier.u.uC.value.set(pe[0], 0, pe[2]); earlier.u.uBrown.value = 1; lapse.u.uBrown.value = lapseBrown(t);
  const kw = 1 - ramp(t, T.krel, T.krel + 0.5), sw = fio(t, T.mv0 - 0.3, T.srel + 0.3, 0.35), hold = 1 - ramp(t, T.srel + 0.4, T.srel + 1.4);
  const h0: Vec3 = t < T.mv0 - 0.3 ? add3(k.p, k.roll > 0.8 ? [0.0, 0.03, -0.045] : [0, 0.04, -0.045]) : add3(s.p, [0, 0.045, -0.02]);
  X.A = { dx: aminaX(t) - AX, h0, w0: Math.max(kw * (t < T.mv0 - 0.3 ? 1 : 0), sw), h1: [CUTX + 0.12, BY + 2 * R + 0.02, Z0 - 0.03], w1: hold, lean: 0.14 * Math.max(kw, sw) };
  X.N = { h0: [NBK[0] - 0.07, DY + 0.05, NBK[2] + 0.03], w0: 1, h1: [NBK[0] + 0.07, DY + 0.05, NBK[2] + 0.03], w1: 1, lean: 0.1 };
}

// ---------- cameras and shots
const CUT: Cam = [0.56, 1.02, 1.85, 0.57, 0.69, Z0, 22], WIDE: Cam = [0.1, 1.5, 5.2, 0.02, 0.95, 0.4, 36], MACF: Cam = [0.14, 1.0, 1.36, PF[0], 0.665, Z0 + 0.01, 13], FACE: Cam = [S0[0] + 0.12, 1.32, 3.5, S0[0], 1.1, 0.2, 24],
  PLATES: Cam = [0.02, 1.5, 2.0, 0.02, 0.67, Z0 - 0.02, 30], TL: Cam = [OFF, 1.02, 1.42, OFF, 0.64, Z0 + 0.01, 13], MOVE: Cam = [-0.2, 1.3, 2.0, -0.22, 0.72, Z0 - 0.06, 32], TWO: Cam = [-0.25, 1.45, 4.3, -0.3, 0.98, 0.4, 32];
const stay = (): Record<string, Spot> => ({ S: S0, N: N0, A: [AX, FLOOR, 0.42, -0.1] });
const open = (P: Vec3, w: number): Hand => ({ pos: P, f: nrm([1, -0.12, 0.25]), n: nrm([0, 1, 0.1]), curl: [0.1, 0.1, 0.12, 0.15, 0.2], w, pole: [0.9, -0.5, -0.3] } as Hand);
const pinch = (P: Vec3, w: number): Hand => ({ pos: add3(P, [0, 0.165, 0.035]), f: nrm([0, -1, -0.2]), n: nrm([0, -0.2, 1]), curl: [0.5, 0.45, 0.85, 0.9, 0.9], w, pole: [0.9, -0.5, -0.3] } as Hand);
const SD: Record<string, Shot> = {
  '1A': { place: stay, focus: 'CAM', ins: [[0, T.mv0 - 0.1, CUT], [T.mv0 - 0.1, T.srel + 0.5, WIDE], [T.srel + 0.5, Wd(0, 'Leave') - 0.3, MACF], [Wd(0, 'Leave') - 0.3, 999, TWO]],
    ov: [['S', 0, Wd(0, 'Leave') - 0.4, 'SLICE'], ['S', Wd(0, 'Leave') - 0.4, Wd(0, 'turning') + 0.2, 'PE']] },
  '1B': { place: stay, focus: 'CAM', ins: [[B, 999, TL]],
    act(t: number, _p: Pose, X: Extra) { const m = Math.round(lapseBrown(t) * 12) * 5; X.pills = [['p1', `time-lapse, recorded earlier<small>about ${m} min since cutting</small>`, 540, 230, fio(t, B + 0.2, C - 0.2, 0.3), '']]; } },
  '1C': { place: stay, focus: 'CAM', ins: [[C, 999, TWO]] },
  '1D': { place: stay, focus: 'CAM', ins: [[D, Wd(3, 'It') - 0.3, PLATES], [Wd(3, 'It') - 0.3, 999, FACE]], ov: [['S', D, Wd(3, 'It') - 0.5, 'PE']],
    act(t: number, _p: Pose, X: Extra) { const w = fio(t, D + 0.5, Wd(3, 'It') - 0.2, 0.5); if (w > 0.01) X.Lw = open([-0.27, 0.75, Z0 - 0.04], w); } },
  '1E': { place: stay, focus: 'CAM', ins: [[E, T.prel + 0.6, MOVE], [T.prel + 0.6, 999, FACE]], ov: [['S', E, T.prel + 0.4, 'PE']],
    act(t: number, p: Pose, X: Extra) { const w = fio(t, T.p0 - 0.6, T.prel + 0.3, 0.45); if (w > 0.01) X.Lw = pinch(add3(plateEAt(t), [-0.075, PT - 0.03, -0.02]), w); p.smile += 0.3 * ramp(t, LE(5) - 0.2, LE(5) + 0.8); } },
};
for (const k in SD) (SD[k].ov ??= []).push(['N', 0, T.srel, 'SLICE'], ['N', T.srel, 999, 'PE'], ['A', 0, T.srel + 0.4, 'SLICE'], ['A', T.srel + 0.4, 999, 'PE']);

// ---------- the reaction schematic (SVG, styled and animated from banana.css)
const go = (name: string, t: number, t0: number, dur: number, extra = '') => `style="animation-name:${name};animation-duration:${dur.toFixed(3)}s;animation-delay:${(-(t - t0)).toFixed(3)}s;${extra}"`;
function illustration(_name: string, t: number, c: any): string {
  const o1 = on(t, c.t0 + 0.4, 0.4), o2 = on(t, c.t0 + 2.6, 0.5), o3 = on(t, c.t0 + 6.4, 0.5);
  let b = txt(540, 420, 'at the cut surface, simplified', 30, 0.85, 'middle', '#b9c6ff');
  b += `<g opacity="${o1.toFixed(2)}"><rect class="node" x="170" y="470" width="330" height="120" rx="60"/><rect class="node" x="580" y="470" width="330" height="120" rx="60"/>` + txt(335, 522, 'compounds', 34, 1) + txt(335, 562, 'in the fruit', 30, 1) + txt(745, 522, 'oxygen', 34, 1) + txt(745, 562, 'from the air', 30, 1) + `</g>`;
  b += `<path class="flow" d="M335 600 L480 740 M745 600 L600 740" opacity="${(0.7 * o2).toFixed(2)}"/><g class="go" ${go('enz-pulse', t, c.t0, 1.6, 'animation-iteration-count:infinite;')} opacity="${o2.toFixed(2)}"><rect class="enz" x="350" y="740" width="380" height="120" rx="28"/></g>` + txt(540, 792, 'enzymes help', 36, o2) + txt(540, 832, 'the reactions', 30, o2);
  for (let i = 0; i < 6; i++) { const left = i % 2 === 0, t0 = c.t0 + 2.8 + i * 0.5; b += `<circle class="${left ? 'cmp' : 'oxy'} go" ${go('dot-travel', t, t0, 1.5, `--dx:${left ? 150 : -150}px;--dy:150px;animation-iteration-count:3;`)} cx="${left ? 335 : 745}" cy="605" r="11"/>`; }
  b += `<path class="flow" d="M540 870 L540 960 m-22 -26 l22 26 l22 -26" opacity="${(0.7 * o3).toFixed(2)}"/><g opacity="${o3.toFixed(2)}"><rect class="sw go" ${go('swatch-brown', t, c.t0 + 6.8, 3.0)} x="390" y="975" width="300" height="120" rx="20"/></g>` + txt(540, 1150, 'brown-coloured material', 36, o3, 'middle', '#ffd84a');
  b += txt(540, 1270, 'Simplified drawing, not to scale.', 30, 0.85, 'middle', '#b9c6ff');
  return card('Enzymatic browning', b, foot('Cut cells let these meet: colour forms at the surface', o3));
}
await F.run({ scene, cast: { N: { p: noor, scale: 0.78, hh: 1.26, rest: [[-0.12, 0.8, 0.14], [0.12, 0.8, 0.14]] }, A: { p: amina, hh: 1.62 } }, hhS: 1.5, SD, IL, illustration, props,
  camFor: (): Cam => TWO, focus: 'CAM', targets: { SLICE: (): Vec3 => [fresh.m.position.x, fresh.m.position.y, fresh.m.position.z], PE: (): Vec3 => [plE.position.x, DY + 0.03, plE.position.z] }, GT: { 0: -1, 1: -1, 2: -1, 3: -1, 4: -1, 5: -1 }, seed: 71, bloom: 0.05, envI: 0.5,
  KEYW: /^(banana|pale|brown|cells|oxygen|enzymes|reactions|brown-coloured|enzymatic|browning|chemical|surface|colour|food-safety)$/, cues: {} });
