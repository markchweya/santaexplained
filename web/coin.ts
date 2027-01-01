// "Why Do Some Coins Have Ridges?" - Short for 3 January 2027.
// Santa at a stationery-shop desk with two example coins; two museum-style diagrams give the history.
import { initFilm, THREE, type Cam, type Shot, type Spot, type Vec3, type Pose, type Extra, type Hand } from './film.js';
import { mat, mesh, box, rbox } from './world.js';
import { card, foot, txt, on } from './ill.js';
import { loadChunk, toned } from './glsl.js';

const F = await initFilm('coin', {});
const { LS, LE, Wd, sm, clamp01, SHT, T, PI, nrm, fio, OPEN } = F;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xbfd3ea);
const V = (a: Vec3) => new THREE.Vector3(a[0], a[1], a[2]);
const add3 = (a: Vec3, b: Vec3, k = 1): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const lerp3 = (a: Vec3, b: Vec3, u: number): Vec3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];

// ---------- the shop: oak desk, cream felt mat, green lamp, shelves, a window with a parked car outside
const FLOOR = -0.42, DY = 0.62, MATY = DY + 0.006, oak = mat(0x9a6b3c, { roughness: 0.55 }), oakD = mat(0x6e4826, { roughness: 0.6 });
{ const wall = mat(0xe7dcc8, { roughness: 1 }); box(6, 0.04, 6, mat(0x7b5a3c, { roughness: 0.8 }), [0, FLOOR - 0.02, 0], scene);
  // back wall with a window opening on the left
  box(1.5, 3.2, 0.1, wall, [-2.15, FLOOR + 1.6, -1.45], scene); box(3.6, 3.2, 0.1, wall, [1.5, FLOOR + 1.6, -1.45], scene); box(1.1, 1.0, 0.1, wall, [-0.85, FLOOR + 0.5, -1.45], scene); box(1.1, 0.75, 0.1, wall, [-0.85, FLOOR + 2.83, -1.45], scene);
  const fr = mat(0xf4efe4, { roughness: 0.6 }); for (const x of [-1.4, -0.3]) box(0.07, 1.5, 0.14, fr, [x, FLOOR + 1.72, -1.45], scene); for (const y of [1.0, 2.45]) box(1.17, 0.07, 0.14, fr, [-0.85, FLOOR + y, -1.45], scene);
  box(0.04, 1.4, 0.06, fr, [-0.85, FLOOR + 1.72, -1.45], scene); box(1.3, 0.05, 0.24, fr, [-0.85, FLOOR + 0.98, -1.38], scene);
  const gl = mesh(new THREE.PlaneGeometry(1.06, 1.4), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.08, roughness: 0.05 }), [-0.85, FLOOR + 1.72, -1.45], scene, false);
  // outside: pavement, far wall and a parked silver car
  box(14, 0.1, 6, mat(0x8b8f96, { roughness: 1 }), [-1, FLOOR + 0.15, -5], scene, false); box(14, 5, 0.2, mat(0xc9b9a2, { roughness: 1 }), [-1, FLOOR + 2.4, -8], scene, false);
  const car = new THREE.Group(); car.position.set(-1.25, FLOOR + 0.2, -3.6); scene.add(car); const sil = mat(0xc4c8ce, { roughness: 0.3, metalness: 0.8 }), dark = mat(0x22262c, { roughness: 0.25 });
  rbox(2.6, 0.55, 1.2, 0.16, sil, [0, 0.55, 0], car); rbox(1.5, 0.5, 1.1, 0.18, sil, [-0.1, 1.02, 0], car); rbox(1.36, 0.36, 1.12, 0.1, dark, [-0.1, 1.03, 0], car); box(0.5, 0.2, 0.9, mat(0x3a3d42, { roughness: 0.9 }), [-0.1, 0.86, 0], car, false);
  for (const x of [-0.85, 0.85]) { const w = mesh(new THREE.CylinderGeometry(0.27, 0.27, 1.26, 24), mat(0x18181a, { roughness: 0.9 }), [x, 0.27, 0], car); w.rotation.x = PI / 2; const h = mesh(new THREE.CylinderGeometry(0.15, 0.15, 1.28, 18), sil, [x, 0.27, 0], car); h.rotation.x = PI / 2; }
  // shelves of paper and notebooks on the right of the back wall
  const cols = [0xd96a5a, 0x4f86c6, 0xe3b94f, 0x6aa67a, 0xf0e6d2, 0x9a6fb0, 0x3f6f8f];
  for (let r = 0; r < 4; r++) { box(2.2, 0.04, 0.3, oakD, [1.1, FLOOR + 0.75 + r * 0.55, -1.24], scene); let x = 0.08; for (let i = 0; x < 2.05; i++) { const w = 0.05 + 0.05 * ((i * 7 + r * 3) % 4) / 3, h = 0.3 + 0.14 * ((i * 5 + r) % 5) / 4; box(w, h, 0.22, mat(cols[(i + r * 2) % 7], { roughness: 0.85 }), [0.02 + x + w / 2, FLOOR + 0.77 + r * 0.55 + h / 2, -1.24], scene); x += w + 0.012; } }
  for (const x of [0.0, 2.2]) box(0.05, 2.5, 0.3, oakD, [x, FLOOR + 1.45, -1.24], scene);
}
// desk
const DZ = 0.36;
rbox(2.1, 0.06, 0.86, 0.02, oak, [0, DY - 0.03, 0.62 + DZ], scene); box(2.0, 0.5, 0.04, oakD, [0, DY - 0.31, 1.0 + DZ], scene); for (const x of [-0.98, 0.98]) box(0.06, DY - FLOOR, 0.8, oakD, [x, (DY + FLOOR) / 2 - 0.03, 0.62 + DZ], scene);
const FELT = toned(new THREE.MeshStandardMaterial({ color: 0xf1e6c8, roughness: 1 }), await loadChunk('felt'), 'vFeltP', 'feltTone()');
rbox(0.62, 0.012, 0.36, 0.005, FELT, [0.0, DY + 0.0, 0.6 + DZ], scene);
// reference photographs, a notebook and a pencil cup
{ const ph = mat(0xf7f3ea, { roughness: 0.7 }); for (const [x, z, r, c] of [[0.62, 0.52, -0.25, 0x8d9aa8], [0.72, 0.8, 0.2, 0xa89a7a]] as number[][]) { const g = new THREE.Group(); g.position.set(x, DY + 0.002, z + DZ); g.rotation.y = r; scene.add(g); box(0.26, 0.003, 0.2, ph, [0, 0, 0], g); box(0.22, 0.004, 0.16, mat(c, { roughness: 0.5 }), [0, 0.001, 0], g, false);
    const d = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.005, 40), mat(0xd8d2c0, { roughness: 0.4, metalness: 0.6 }), [0, 0.003, 0], g, false); }
  rbox(0.24, 0.025, 0.32, 0.008, mat(0x2f6f6a, { roughness: 0.8 }), [-0.78, DY + 0.012, 0.8 + DZ], scene).rotation.y = 0.3;
  const cup = mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.11, 24), mat(0xcf5f4a, { roughness: 0.6 }), [0.86, DY + 0.055, 0.5 + DZ], scene); for (let i = 0; i < 4; i++) { const p = mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.17, 8), mat([0xe3b94f, 0x4f86c6, 0x222222, 0xd96a5a][i], { roughness: 0.6 }), [0.86 + 0.018 * Math.cos(i * 1.7), DY + 0.12, 0.5 + DZ + 0.018 * Math.sin(i * 1.7)], scene); p.rotation.z = 0.12 * Math.cos(i * 2.1); p.rotation.x = 0.12 * Math.sin(i * 2.1); } }
// banker's lamp: brass base and stem, green glass shade, a warm light under it
{ const brass = mat(0xc9a24a, { roughness: 0.3, metalness: 1 }), L: Vec3 = [-0.47, DY, 0.78 + DZ]; mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.02, 32), brass, add3(L, [0, 0.01, 0]), scene); mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 12), brass, add3(L, [0, 0.17, 0]), scene);
  const sh = mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.3, 28, 1, true, 0, PI), new THREE.MeshStandardMaterial({ color: 0x1f8a55, roughness: 0.25, emissive: 0x0e5a34, emissiveIntensity: 0.9, side: THREE.DoubleSide }), add3(L, [0.1, 0.32, 0.05]), scene); sh.rotation.set(0, 0, PI / 2); sh.rotation.y = 0.5; sh.rotation.order = 'YXZ'; sh.rotation.x = PI / 2; sh.rotation.z = -PI / 2;
  const sp = new THREE.SpotLight(0xffe2b0, 2.2, 2.2, 0.95, 0.7, 1.4); sp.position.set(L[0] + 0.12, DY + 0.3, L[2] + 0.06); sp.target.position.set(0.02, DY, 0.68 + DZ); sp.castShadow = true; sp.shadow.mapSize.set(2048, 2048); sp.shadow.bias = -0.0005; sp.shadow.radius = 6; scene.add(sp, sp.target); }
scene.add(new THREE.HemisphereLight(0xe4ecff, 0x9a8468, 0.6));
{ const sun = new THREE.DirectionalLight(0xf2f6ff, 1.1); sun.position.set(-2.5, 4, 3.5); sun.target.position.set(0, 0.6, 0.3); sun.castShadow = true; const c = sun.shadow.camera; c.left = -3; c.right = 3; c.top = 3; c.bottom = -3; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.radius = 5; scene.add(sun, sun.target);
  const out = new THREE.DirectionalLight(0xffffff, 1.6); out.position.set(2, 6, -5); out.target.position.set(-1.2, 0, -3.6); scene.add(out, out.target); }
// chair with a teal cushion behind the desk
{ rbox(0.7, 0.1, 0.6, 0.04, mat(0x1f8f8a, { roughness: 0.9 }), [0, 0.1, -0.12], scene); rbox(0.66, 0.9, 0.07, 0.03, oakD, [0, 0.55, -0.45], scene); for (const x of [-0.3, 0.3]) for (const z of [-0.38, 0.12]) box(0.05, 0.48, 0.05, oakD, [x, FLOOR + 0.24, z], scene); }

// ---------- the two coins: real ridges in the geometry, a raised rim, a made-up snowflake design
const R = 0.03, TH = 0.0052, KS = 1.9;
function coin(ridged: boolean, color: number) {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color, roughness: 0.3, metalness: 1 }), N = 84, sh = new THREE.Shape();
  for (let i = 0; i <= N * 4; i++) { const a = i / (N * 4) * 2 * PI, k = i % 4, r = ridged ? R - (k === 2 || k === 3 ? 0.00075 : 0) : R; const x = r * Math.cos(a), y = r * Math.sin(a); i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: TH, bevelEnabled: false, curveSegments: 1 }), m); body.rotation.x = -PI / 2; body.position.y = -TH / 2; body.castShadow = body.receiveShadow = true; g.add(body);
  for (const s of [-1, 1]) { const rim = new THREE.Mesh(new THREE.TorusGeometry(R - 0.0024, 0.0011, 8, 72), m); rim.rotation.x = PI / 2; rim.position.y = s * TH / 2; g.add(rim);
    for (let i = 0; i < 6; i++) { const arm = new THREE.Mesh(new THREE.BoxGeometry(0.0022, 0.0007, 0.017), m); arm.position.set(0.0085 * Math.sin(i * PI / 3), s * (TH / 2 + 0.0002), 0.0085 * Math.cos(i * PI / 3)); arm.rotation.y = i * PI / 3; g.add(arm); }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.0008, 6), m); hub.position.y = s * (TH / 2 + 0.0002); g.add(hub); }
  g.scale.setScalar(KS); scene.add(g); return g;
}
const C1 = coin(true, 0xd2d5da), C2 = coin(false, 0xc58a55);
const CY = MATY + 0.006 + TH * KS / 2, MZ = 0.9, M1: Vec3 = [0.09, CY, MZ], M2: Vec3 = [-0.12, CY, MZ], M0: Vec3 = [-0.34, CY, MZ - 0.08], HOLDP: Vec3 = [0.0, 0.88, 0.9], OVERP: Vec3 = [0.1, 0.88, 0.93];

// ---------- timing
const B = SHT['1B'].start, D = SHT['1D'].start, E = SHT['1E'].start;
T.low0 = B + 0.15; T.low1 = B + 1.15; T.p0 = D + 0.2; T.p1 = D + 0.95; T.p2 = D + 1.95; T.l0 = E + 0.2; T.l1 = E + 0.95; T.l2 = E + 1.9; T.r0 = Wd(4, 'Sometimes') - 0.5; T.r1 = T.r0 + 1.0;
const IL: Record<string, [number, number, string, any]> = {};
IL.clip = [B + 1.8, SHT['1C'].start, 'clip', { t0: B + 1.8, tCut: Wd(1, 'shave') - 0.15 }];
IL.edge = [SHT['1C'].start, Wd(2, 'Damage') + 0.0 > 0 ? LE(2) + 0.5 : 0, 'edge', { t0: SHT['1C'].start, tGap: Wd(2, 'Damage') - 0.2 }];

// ---------- the right hand: a pinch from above around a point P, and the coin it carries
const grip = (P: Vec3, closed: number, w: number): Hand => ({ pos: add3(P, [0, 0.165, 0.035]), f: nrm([0, -1, -0.2]), n: nrm([0, -0.2, 1]), curl: [0.25 + 0.3 * closed, 0.2 + 0.3 * closed, 0.8 + 0.1 * closed, 0.9, 0.9], w, pole: [-0.9, -0.5, -0.3] } as Hand);
const arc = (a: Vec3, b: Vec3, u: number, h: number): Vec3 => add3(lerp3(a, b, sm(u)), [0, 1, 0], h * Math.sin(PI * clamp01(u)));
const qUp = new THREE.Quaternion(), qHold = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, PI / 2));       // flat on the mat / on edge between the fingertips
function state(t: number) {
  let P: Vec3 | null = null, closed = 0, w = 0; const q1 = qUp.clone(); let p1: Vec3 = M1, p2: Vec3 = M0;
  if (t < T.low1 + 0.5) {                                             // held on edge and rolled, then lowered flat onto the felt
    const u = clamp01((t - T.low0) / (T.low1 - T.low0)), roll = 0.75 * Math.sin(t * 1.5) * (1 - u); P = arc(HOLDP, M1, u, 0.0); closed = 1; w = 1 - sm(clamp01((t - T.low1 - 0.08) / 0.4));
    q1.copy(qHold).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), roll)).slerp(qUp, sm(u)); p1 = add3(P, [0, -R * KS * 0.62 * (1 - sm(u)), 0]);
  } else if (t >= T.p0 && t < T.p2 + 0.55) {                          // the plain coin: reach, pinch, carry beside the first, release
    const u = clamp01((t - T.p1) / (T.p2 - T.p1)); P = arc(M0, M2, u, 0.05); closed = sm(clamp01((t - T.p0 - 0.45) / 0.3)) * (1 - sm(clamp01((t - T.p2 - 0.05) / 0.25))); w = sm(clamp01((t - T.p0) / 0.5)) * (1 - sm(clamp01((t - T.p2 - 0.15) / 0.4))); p2 = P;
  } else if (t >= T.l0 && t < T.r1 + 0.6) {                           // the ridged coin: lift over the open left palm, then back to the mat
    const up = clamp01((t - T.l1) / (T.l2 - T.l1)), dn = clamp01((t - T.r0) / (T.r1 - T.r0)); P = dn > 0 ? arc(OVERP, M1, dn, 0.02) : arc(M1, OVERP, up, 0.03);
    closed = sm(clamp01((t - T.l0 - 0.45) / 0.3)) * (1 - sm(clamp01((t - T.r1 - 0.03) / 0.2))); w = sm(clamp01((t - T.l0) / 0.5)) * (1 - sm(clamp01((t - T.r1 - 0.15) / 0.4))); p1 = P;
  }
  if (t >= T.p2 + 0.55) p2 = M2; else if (t >= T.p0 && P && t < T.p2 + 0.55) p2 = P;
  const settle = t > T.r1 ? 0.16 * Math.exp(-(t - T.r1) * 9) * Math.cos((t - T.r1) * 26) : 0;                          // set down: a small tilt that dies out
  const Rw = P && w > 0.01 ? grip(P, closed, w) : null;
  const lw = Math.max(t < T.low1 ? 1 - sm(clamp01((t - T.low0) / 0.8)) : 0, fio(t, T.l0 + 0.3, T.r0 + 0.2, 0.5));
  const Lw = lw > 0.01 ? { pos: [0.2, 0.77, 0.83], f: nrm([-0.7, 0.1, 0.65]), n: [0, 1, 0], curl: OPEN, w: lw, pole: [0.9, -0.5, -0.3] } as Hand : null;
  return { p1, p2, q1, settle, Rw, Lw };
}
function props(t: number) { const s = state(t); C1.position.copy(V(s.p1)); C1.quaternion.copy(s.q1); if (s.settle) C1.rotateX(s.settle); C2.position.copy(V(s.p2)); C2.rotation.y = 0.6; }
// ---------- cameras and shots
const S0: Spot = [0, -0.3, 0.12, 0], COIN = (): Vec3 => [C1.position.x, C1.position.y, C1.position.z];
const MAC: Cam = [0.4, 0.93, 1.6, 0.0, 0.84, 0.9, 15], FACE: Cam = [0.35, 1.3, 3.6, 0, 1.08, 0.2, 24], MED: Cam = [0.7, 1.5, 4.6, -0.05, 0.9, 0.4, 32], MAT: Cam = [-0.015, 2.0, MZ + 0.8, -0.015, 0.63, MZ, 24], HANDS: Cam = [0.45, 1.3, 2.7, -0.02, 0.82, 0.8, 26];
const stay = (): Record<string, Spot> => ({ S: S0 });
const SD: Record<string, Shot> = {
  '1A': { place: stay, focus: 'CAM', ins: [[0, 2.1, MAC], [2.1, LS(0) + 1.4, FACE], [LS(0) + 1.4, B, MED]], ov: [['S', 0, LS(0) - 0.25, 'COIN'], ['S', Wd(0, 'edges') - 0.2, Wd(0, 'carry'), 'COIN']],
    act(t: number, p: Pose) { const a = fio(t, 2.5, LS(0) - 0.2, 0.4); p.browL += 0.75 * a; p.browR += 0.15 * a; } },
  '1B': { place: stay, focus: 'CAM', ins: [[B, 999, MED]], ov: [['S', B, T.low1 + 0.4, 'COIN']] },
  '1C': { place: stay, focus: 'CAM', ins: [[SHT['1C'].start, 999, MED]] },
  '1D': { place: stay, focus: 'CAM', ins: [[D, T.p2 + 0.7, HANDS], [T.p2 + 0.7, Wd(3, 'They') - 0.2, MAT], [Wd(3, 'They') - 0.2, 999, MED]], ov: [['S', D, T.p2 + 0.5, 'C2']],
    act(t: number, p: Pose, X: Extra) { const o = fio(t, T.p2 + 1.1, Wd(3, 'They') - 0.3, 0.3); X.pills = [['p1', 'plain edge', 330, 640, o, ''], ['p2', 'ridged edge', 760, 640, o, '']]; } },
  '1E': { place: stay, focus: 'CAM', ins: [[E, LS(4) + 0.6, HANDS], [LS(4) + 0.6, T.r0 - 0.1, MED], [T.r0 - 0.1, T.r1 + 1.1, HANDS], [T.r1 + 1.1, 999, FACE]], ov: [['S', E, LS(4) - 0.1, 'COIN'], ['S', T.r0 - 0.2, T.r1 + 0.8, 'COIN']],
    act(t: number, p: Pose) { p.smile += 0.3 * fio(t, T.l2, T.r0, 0.5) + 0.3 * clamp01((t - T.r1 - 0.8) / 0.5); } },
};
// ---------- diagrams (SVG, styled and animated from coin.css)
const go = (name: string, t: number, t0: number, dur: number) => `style="animation-name:${name};animation-duration:${dur.toFixed(3)}s;animation-delay:${(-(t - t0)).toFixed(3)}s;"`;
const star = (cx: number, cy: number, r: number) => [0, 1, 2].map(i => { const a = i * PI / 3; return `<line class="relief" x1="${(cx - r * Math.cos(a)).toFixed(1)}" y1="${(cy - r * Math.sin(a)).toFixed(1)}" x2="${(cx + r * Math.cos(a)).toFixed(1)}" y2="${(cy + r * Math.sin(a)).toFixed(1)}"/>`; }).join('') + `<circle class="relief" cx="${cx}" cy="${cy}" r="${r * 0.28}"/>`;
function illustration(name: string, t: number, c: any): string {
  if (name === 'clip') {
    const cut = on(t, c.tCut, 0.6), cx = 540, cy = 760, r = 250;
    let b = txt(540, 420, 'a historical precious-metal coin (drawing)', 30, 0.8, 'middle', '#b9c6ff') + `<defs><clipPath id="cc"><rect x="${cx - 300}" y="${cy - 300}" width="${300 + r * 0.86}" height="600"/></clipPath></defs>`;
    b += `<g class="go" ${go('coin-turn', t, c.t0, c.tCut - c.t0 + 0.4)}>`;
    b += `<g opacity="${(1 - cut).toFixed(2)}"><circle class="metal" cx="${cx}" cy="${cy}" r="${r}"/><circle class="teeth" cx="${cx}" cy="${cy}" r="${r - 8}"/></g>`;
    b += `<g opacity="${cut.toFixed(2)}" clip-path="url(#cc)"><circle class="metal" cx="${cx}" cy="${cy}" r="${r}"/><circle class="teeth" cx="${cx}" cy="${cy}" r="${r - 8}"/></g>`;
    b += `<circle class="relief" cx="${cx}" cy="${cy}" r="${r - 34}"/>` + star(cx, cy, 120) + `<line class="cut" x1="${cx + r * 0.86}" y1="${cy - r * 0.51}" x2="${cx + r * 0.86}" y2="${cy + r * 0.51}" opacity="${cut.toFixed(2)}"/></g>`;
    b += txt(540, 1110, 'complete edge', 36, 1 - cut) + txt(540, 1110, 'a sliver of metal is missing', 36, cut, 'middle', '#ffb35a');
    b += txt(540, 1230, 'Shown as a drawing only.', 30, 0.85, 'middle', '#b9c6ff');
    return card('A clue from history', b, foot('Less metal, passed on as a full coin', cut));
  }
  const gap = on(t, c.tGap, 0.6), strip = (y: number, broken: boolean) => { let s = `<rect class="strip" x="150" y="${y}" width="780" height="150" rx="12"/><g clip-path="url(#sc${broken ? 1 : 0})"><g class="go" ${go('coin-slide', t, c.t0, 11)} style="transform-origin:0 0">`;
    for (let i = 0; i < 48; i++) s += `<line class="ridges" x1="${160 + i * 21}" y1="${y + 6}" x2="${160 + i * 21}" y2="${y + 144}"/>`;
    if (broken) s += `<rect class="smooth" x="${560}" y="${y + 4}" width="150" height="142" opacity="${gap.toFixed(2)}"/><ellipse class="ringmark" cx="635" cy="${y + 75}" rx="104" ry="100" opacity="${gap.toFixed(2)}"/>`;
    return s + '</g></g>'; };
  let b = `<defs><clipPath id="sc0"><rect x="153" y="520" width="774" height="150" rx="10"/></clipPath><clipPath id="sc1"><rect x="153" y="850" width="774" height="150" rx="10"/></clipPath></defs>`;
  b += txt(540, 420, 'looking at the edge of the coin, side on', 30, 0.8, 'middle', '#b9c6ff') + txt(150, 500, 'complete ridged edge', 34, 1, 'start') + strip(520, false);
  b += txt(150, 830, 'altered edge', 34, 1, 'start') + strip(850, true) + txt(540, 1070, 'the pattern is interrupted', 34, gap, 'middle', '#ffb35a');
  b += txt(540, 1230, 'Shown as a drawing only.', 30, 0.85, 'middle', '#b9c6ff');
  return card('A pattern that shows damage', b, foot('A break in the ridges is easy to notice', gap));
}
for (const k in SD) { const a = SD[k].act; SD[k].act = (t, p, X, sh) => { const s = state(t); if (s.Rw) X.Rw = s.Rw; if (s.Lw) X.Lw = s.Lw; a?.(t, p, X, sh); }; }
await F.run({ scene, cast: {}, hhS: 1.5, SD, IL, illustration, props, camFor: (): Cam => MED, focus: 'CAM', targets: { COIN, C2: (): Vec3 => [C2.position.x, C2.position.y, C2.position.z] }, GT: { 0: -1, 3: -1, 5: -1 }, seed: 21, bloom: 0.04, envI: 0.45,
  KEYW: /^(ridges|edges|clue|value|shave|metal|patterned|notice|plain|ridged|lettered|decorated|touch|history)$/, cues: {} });
