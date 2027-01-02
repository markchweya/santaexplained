// "Why Does a Pencil Look Bent in Water?" - Short for 10 January 2027.
// The pencil is one rigid straight piece throughout. Its submerged part is drawn where the camera would see it through the
// vessel's flat front wall: each point is traced from the camera by Snell's law (air to water), so the offset changes with viewpoint.
import { initFilm, THREE, type Cam, type Shot, type Spot, type Vec3, type Pose, type Extra, type Hand } from './film.js';
import { mat, mesh, box, rbox } from './world.js';
import { card, foot, txt, on } from './ill.js';
import { loadChunk, toned } from './glsl.js';

const F = await initFilm('pencil', {});
const { LS, LE, Wd, sm, clamp01, SHT, T, PI, nrm, fio } = F;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xf1e9d6);
const V = (a: Vec3) => new THREE.Vector3(a[0], a[1], a[2]);
const add3 = (a: Vec3, b: Vec3, k = 1): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const lerp3 = (a: Vec3, b: Vec3, u: number): Vec3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const ramp = (t: number, a: number, b: number) => sm(clamp01((t - a) / (b - a)));

// ---------- cream backdrop, oak table, teal mat, diffuse side light
const FLOOR = -0.42, DY = 0.62, DC = 0.98, oakD = mat(0x6e4826, { roughness: 0.6 });
{ box(8, 0.04, 6, mat(0xd9cfb8, { roughness: 0.95 }), [0, FLOOR - 0.02, 0], scene); box(8, 4, 0.1, mat(0xf1e9d6, { roughness: 1 }), [0, FLOOR + 2, -1.45], scene);
  scene.add(new THREE.HemisphereLight(0xfff6ea, 0xb0a084, 0.95)); const key = new THREE.DirectionalLight(0xfff3e0, 1.35); key.position.set(-3.4, 2.6, 2.4); key.target.position.set(0, 0.6, 0.7); key.castShadow = true; const c = key.shadow.camera; c.left = -3; c.right = 3; c.top = 3; c.bottom = -3; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.radius = 8; scene.add(key, key.target);
  const fill = new THREE.DirectionalLight(0xe6eeff, 0.5); fill.position.set(3, 2.2, 4); scene.add(fill); }
rbox(2.1, 0.06, 0.86, 0.02, toned(new THREE.MeshStandardMaterial({ color: 0xa8773f, roughness: 0.5 }), await loadChunk('oak'), 'vOakP', 'oakTone()'), [0, DY - 0.03, DC], scene); box(2.0, 0.5, 0.04, oakD, [0, DY - 0.31, DC + 0.38], scene); for (const x of [-0.98, 0.98]) box(0.06, DY - FLOOR, 0.8, oakD, [x, (DY + FLOOR) / 2 - 0.03, DC], scene);
const MATY = DY + 0.012; rbox(0.5, 0.012, 0.42, 0.005, toned(new THREE.MeshStandardMaterial({ color: 0x17605d, roughness: 1 }), await loadChunk('felt'), 'vFeltP', 'feltTone()'), [0.06, DY, 0.86], scene);

// ---------- the vessel (flat-sided, with wall thickness) and its water
const VX = 0.08, VZ = 0.82, VW = 0.2, VH = 0.16, VD = 0.2, GT = 0.005, ZW = VZ + VD / 2 - GT, WL = MATY + GT + 0.105, NW = 1.333;
{ const glass = new THREE.MeshPhysicalMaterial({ color: 0xeaf6fa, roughness: 0.03, transparent: true, opacity: 0.16, clearcoat: 1, depthWrite: false }), rim = mat(0xdff0f4, { roughness: 0.1, transparent: true, opacity: 0.75 });
  box(VW, GT, VD, glass, [VX, MATY + GT / 2, VZ], scene, false); for (const s of [-1, 1]) { box(GT, VH, VD, glass, [VX + s * (VW / 2 - GT / 2), MATY + VH / 2, VZ], scene, false); box(VW, VH, GT, glass, [VX, MATY + VH / 2, VZ + s * (VD / 2 - GT / 2)], scene, false);
    box(VW, 0.003, GT, rim, [VX, MATY + VH, VZ + s * (VD / 2 - GT / 2)], scene, false); box(GT, 0.003, VD, rim, [VX + s * (VW / 2 - GT / 2), MATY + VH, VZ], scene, false); for (const q of [-1, 1]) box(0.003, VH, 0.003, rim, [VX + s * (VW / 2 - 0.0015), MATY + VH / 2, VZ + q * (VD / 2 - 0.0015)], scene, false); } }
const wU = { uTime: { value: 0 } }, pU = { uTime: { value: 0 }, uRing: { value: new THREE.Vector3(0, -1, 0) } };
mesh(new THREE.BoxGeometry(VW - 2 * GT, WL - MATY - GT, VD - 2 * GT), toned(new THREE.MeshPhysicalMaterial({ color: 0x9fd0e6, roughness: 0.05, transparent: true, opacity: 0.38, depthWrite: false }), await loadChunk('tankwater'), 'vTankP', 'tankTone()', wU), [VX, (WL + MATY + GT) / 2, VZ], scene, false);
{ const s = mesh(new THREE.PlaneGeometry(VW - 2 * GT, VD - 2 * GT), toned(new THREE.MeshPhysicalMaterial({ color: 0xd8eef6, roughness: 0.04, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide }), await loadChunk('pond'), 'vPondP', 'pondTone()', pU), [VX, WL, VZ], scene, false); s.rotation.x = -PI / 2; }
const ringM = [0, 1].map(() => { const r = mesh(new THREE.TorusGeometry(1, 0.06, 8, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 }), [0, 0, 0], scene, false); r.rotation.x = PI / 2; return r; });

// ---------- the pencil: one straight piece, drawn as a part in air and a part seen through the water
const PL = 0.2, PR = 0.0042, CONE = 0.02, FER = 0.014, ERA = 0.01, yel = mat(0xf2c21c, { roughness: 0.45 });
const bodyA = mesh(new THREE.CylinderGeometry(PR, PR, 1, 6), yel, [0, 0, 0], scene), bodyW = mesh(new THREE.CylinderGeometry(PR, PR, 1, 6), yel, [0, 0, 0], scene), cone = new THREE.Group(), fer = mesh(new THREE.CylinderGeometry(PR * 1.05, PR * 1.05, 1, 12), mat(0xb9bcc2, { roughness: 0.3, metalness: 1 }), [0, 0, 0], scene), era = mesh(new THREE.CylinderGeometry(PR, PR, 1, 12), mat(0xe58a8a, { roughness: 0.8 }), [0, 0, 0], scene);
scene.add(cone); { const w = mesh(new THREE.ConeGeometry(PR, 1, 12), mat(0xe2c08d, { roughness: 0.7 }), [0, 0, 0], cone); void w; const g = mesh(new THREE.ConeGeometry(PR * 0.32, 0.32, 10), mat(0x2b2b30, { roughness: 0.4 }), [0, 0.345, 0], cone); void g; }
const YV = new THREE.Vector3(0, 1, 0), TMP = new THREE.Vector3();
function span(m: any, a: Vec3, b: Vec3) { TMP.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = TMP.length(); m.visible = L > 0.0005; if (!m.visible) return; m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(YV, TMP.normalize()); }
// where the camera sees a point that is under water behind the flat front wall (glass treated as thin)
function apparent(P: Vec3, C: Vec3): Vec3 { const dC = C[2] - ZW, dP = ZW - P[2]; if (dC <= 0 || dP <= 0) return P; const lx = P[0] - C[0], ly = P[1] - C[1], D = Math.hypot(lx, ly); if (D < 1e-6) return [P[0], P[1], ZW - dP / NW];
  let lo = 0, hi = D; for (let i = 0; i < 30; i++) { const s = (lo + hi) / 2, sa = s / Math.hypot(s, dC), sw = (D - s) / Math.hypot(D - s, dP); if (sa < NW * sw) lo = s; else hi = s; } const s = (lo + hi) / 2, Q: Vec3 = [C[0] + lx / D * s, C[1] + ly / D * s, ZW];
  const dir = nrm([Q[0] - C[0], Q[1] - C[1], Q[2] - C[2]]) as Vec3, len = Math.hypot(P[0] - Q[0], P[1] - Q[1], P[2] - Q[2]) / NW; return add3(Q, dir, len); }

// ---------- towel, cloth, one stray drop, the drop that gathers on the tip
const TW: Vec3 = [-0.33, DY + 0.016, 0.84]; rbox(0.3, 0.016, 0.16, 0.007, mat(0xf3ead8, { roughness: 1 }), [TW[0], DY + 0.008, TW[2]], scene);
const cloth = rbox(0.13, 0.014, 0.1, 0.006, mat(0xe9c46a, { roughness: 1 }), [0, 0, 0], scene), dropM = new THREE.MeshPhysicalMaterial({ color: 0xe8f5fb, roughness: 0.02, transparent: true, opacity: 0.75, clearcoat: 1 });
const stray = mesh(new THREE.SphereGeometry(1, 16, 10), dropM, [0.27, MATY + 0.0015, 0.8], scene, false); stray.scale.set(0.009, 0.0022, 0.008); const bead = mesh(new THREE.SphereGeometry(1, 16, 12), dropM, [0, 0, 0], scene, false);

// ---------- timing
const S0: Spot = [0.06, -0.3, 0.12, 0], B = SHT['1B'].start, C = SHT['1C'].start, D = SHT['1D'].start, E = SHT['1E'].start;
T.dn0 = 1.5; T.dn1 = 3.0; T.up0 = B + 0.4; T.up1 = B + 1.6; T.det = B + 2.9; T.hit = B + 3.2; T.re0 = D + 0.3; T.re1 = D + 1.6; T.mv0 = D + 3.4; T.mv1 = D + 9.6; T.out0 = E + 0.3; T.out1 = E + 1.0; T.tw1 = E + 2.2; T.flat = E + 2.7; T.rel = E + 2.95; T.w0 = E + 3.4; T.w1 = E + 4.7;
const IL: Record<string, [number, number, string, any]> = {}; IL.ray = [C, D - 0.1, 'ray', { t0: C }];

// ---------- the pencil's pose (tip point and direction toward the eraser), always a straight line
const UDIP = nrm([-0.5, 0.86, -0.1]) as Vec3, DOWN: Vec3 = [VX + 0.05, MATY + GT + 0.012, VZ - 0.06], UP: Vec3 = add3(DOWN, [0, 0.17, 0]), ONT: Vec3 = [TW[0] + 0.1, TW[1] + PR, TW[2]], UFLAT = nrm([-1, 0, 0.05]) as Vec3;
function pose(t: number): { tip: Vec3; u: Vec3 } { const dip = ramp(t, T.dn0, T.dn1) - ramp(t, T.up0, T.up1) + ramp(t, T.re0, T.re1) - ramp(t, T.out0, T.out1), q = ramp(t, T.out1, T.tw1), fl = ramp(t, T.tw1 - 0.2, T.flat);
  const a = lerp3(UP, DOWN, dip), tip = add3(lerp3(a, ONT, q), [0, 1, 0], 0.05 * Math.sin(PI * q)); return { tip, u: nrm(lerp3(UDIP, UFLAT, fl)) as Vec3 }; }
const at = (p: { tip: Vec3; u: Vec3 }, s: number): Vec3 => add3(p.tip, p.u, s);
const inTank = (p: Vec3) => Math.abs(p[0] - VX) < VW / 2 && Math.abs(p[2] - VZ) < VD / 2;
let CAMP: Vec3 = [0.8, 0.8, 2.2], EVT: [number, number, number][] = [];
function props(t: number, X: Extra) {
  { const c = camOf(t); CAMP = [c[0], c[1], c[2]]; }
  const p = pose(t), sub = p.tip[1] < WL && inTank(p.tip) && p.u[1] > 0.05, sw = sub ? Math.min(PL, (WL - p.tip[1]) / p.u[1]) : 0, bodyEnd = PL - FER - ERA, ap = (s: number) => apparent(at(p, s), CAMP);
  span(bodyA, at(p, Math.max(sw, CONE)), at(p, bodyEnd)); if (sw > CONE) span(bodyW, ap(CONE), ap(Math.min(sw, bodyEnd))); else bodyW.visible = false;
  { const a = sw > CONE * 0.5 ? ap(0) : p.tip, b = sw > CONE * 0.5 ? ap(CONE) : at(p, CONE); TMP.set(a[0] - b[0], a[1] - b[1], a[2] - b[2]); const L = TMP.length(); cone.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); cone.scale.set(1, L, 1); cone.quaternion.setFromUnitVectors(YV, TMP.normalize()); }
  span(fer, at(p, bodyEnd), at(p, bodyEnd + FER)); span(era, at(p, bodyEnd + FER), at(p, PL));
  // surface rings: at each entry, and where the bead lands
  const ex = (tt: number): [number, number, number] => { const q = pose(tt), s = (WL - q.tip[1]) / q.u[1], e = at(q, s); return [tt, e[0], e[2]]; };
  if (!EVT.length) { const cross = (a: number, b: number) => { let lo = a, hi = b; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (pose(m).tip[1] > WL) lo = m; else hi = m; } return hi; }; EVT = [ex(cross(T.dn0, T.dn1)), [T.hit, UP[0], UP[2]], ex(cross(T.re0, T.re1))]; T.in1 = EVT[0][0]; T.in2 = EVT[2][0]; }
  let ev: [number, number, number] | null = null; for (const e of EVT) if (t >= e[0]) ev = e; const age = ev ? t - ev[0] : -1; wU.uTime.value = t; pU.uTime.value = t; pU.uRing.value.set(ev ? ev[1] : 0, ev && age < 2.5 ? age : -1, ev ? ev[2] : 0);
  ringM.forEach((r, i) => { const a = age - i * 0.18, v = !!ev && a > 0 && a < 1.1; r.visible = v; if (v && ev) { r.position.set(ev[1], WL + 0.0012, ev[2]); const rad = 0.008 + 0.04 * a; r.scale.set(rad, rad, 0.35 * rad); (r.material as any).opacity = 0.55 * (1 - a / 1.1); } });
  // the bead: gathers on the lower tip after the lift, detaches, falls
  const g = ramp(t, T.up1 - 0.2, T.det - 0.3), fall = clamp01((t - T.det) / (T.hit - T.det)); bead.visible = t > T.up1 - 0.2 && t < T.hit; if (bead.visible) { const bp = add3(p.tip, [0, -0.004 * g - (p.tip[1] - WL) * fall * fall, 0]); bead.position.copy(V(bp)); bead.scale.set(0.0038 * g, 0.0046 * g * (1 + 0.3 * fall), 0.0038 * g); }
  const wu = clamp01((t - T.w0) / (T.w1 - T.w0)), cx = 0.43 - 0.26 * sm(wu); cloth.position.set(cx, MATY + 0.008, 0.8); stray.visible = stray.position.x < cx - 0.055;
}
const pinch = (P: Vec3, w: number, side: number, closed = 1): Hand => ({ pos: add3(P, [0, 0.165, 0.035]), f: nrm([0, -1, -0.2]), n: nrm([0, -0.2, 1]), curl: [0.25 + 0.3 * closed, 0.2 + 0.3 * closed, 0.85, 0.9, 0.9], w, pole: [side * 0.9, -0.5, -0.3] } as Hand);

// ---------- cameras and shots. Vessel views sit level with the water line so the submerged part is seen through the front wall.
const view = (ax: number, d = 1.62, f = 20): Cam => [VX + d * Math.sin(ax), WL - 0.004, ZW + d * Math.cos(ax), VX - 0.01, WL + 0.03, VZ, f];
const use = (c: Cam): Cam => { CAMP = [c[0], c[1], c[2]]; return c; };
const WIDE: Cam = [0.25, 1.3, 4.3, -0.06, 0.95, 0.4, 32], FACE: Cam = [S0[0] + 0.12, 1.32, 3.5, S0[0], 1.1, 0.2, 24], TOWEL: Cam = [-0.3, 1.2, 2.0, -0.28, 0.69, 0.84, 30], WIPE: Cam = [0.32, 1.2, 2.0, 0.28, 0.69, 0.82, 30];
const AX0 = -0.62, moveAx = (t: number) => AX0 + 0.8 * ramp(t, T.mv0, T.mv1);
function camOf(t: number): Cam { return t < 1.4 ? WIDE : t < B ? view(AX0) : t < T.hit + 1.4 ? view(AX0, 1.45, 24) : t < D ? FACE : t < E ? view(moveAx(t)) : t < T.w0 - 0.5 ? TOWEL : t < T.w1 + 0.5 ? WIPE : FACE; }
const stay = (): Record<string, Spot> => ({ S: S0 });
const SD: Record<string, Shot> = {
  '1A': { place: stay, focus: 'CAM', ins: [[0, 1.4, () => use(WIDE)], [1.4, 999, () => use(view(AX0))]] as any, ov: [['S', 0, 999, 'WLINE']] },
  '1B': { place: stay, focus: 'CAM', ins: [[B, T.hit + 1.4, () => use(view(AX0, 1.45, 24))], [T.hit + 1.4, 999, () => use(FACE)]] as any, ov: [['S', B, T.hit + 1.0, 'TIP']],
    act(t: number, _p: Pose, X: Extra) { const o = fio(t, T.up1, T.hit + 1.2, 0.3); if (o > 0.01) X.pills = [['p1', 'out of the water<small>the same pencil, still straight</small>', 540, 230, o, '']]; } },
  '1C': { place: stay, focus: 'CAM', ins: [[C, 999, () => use(FACE)]] as any },
  '1D': { place: stay, focus: 'CAM', ins: [[D, 999, (t: number) => use(view(moveAx(t)))]] as any, ov: [['S', D, 999, 'WLINE']],
    act(t: number, p: Pose, X: Extra) { const o = fio(t, T.mv0 - 0.3, T.mv1 + 0.8, 0.3); if (o > 0.01) X.pills = [['p2', 'the viewpoint is moving<small>the pencil is not</small>', 540, 230, o, '']]; (p as any).lean = [0.06 * Math.sin(PI * ramp(t, T.mv0, T.mv1)), 0, 0]; } },
  '1E': { place: stay, focus: 'CAM', ins: [[E, T.w0 - 0.5, () => use(TOWEL)], [T.w0 - 0.5, T.w1 + 0.5, () => use(WIPE)], [T.w1 + 0.5, 999, () => use(FACE)]] as any, ov: [['S', E, T.rel + 0.3, 'TIP'], ['S', T.rel + 0.3, T.w1 + 0.3, 'CLOTH']],
    act(t: number, p: Pose) { const a = ramp(t, T.w1 + 0.6, T.w1 + 1.4); p.browL += 0.35 * a; p.browR += 0.35 * a; p.smile += 0.3 * a; } },
};
for (const k in SD) { const a = SD[k].act; SD[k].act = (t, p, X, sh) => { a?.(t, p, X, sh); const w = 1 - ramp(t, T.rel, T.rel + 0.6); if (w > 0.01) X.Rw = pinch(at(pose(t), 0.165), w, -1); const cw = fio(t, T.w0 - 0.9, T.w1 + 0.4, 0.5); if (cw > 0.01) X.Lw = pinch([cloth.position.x, cloth.position.y - 0.055, cloth.position.z], cw, 1, 0.1); }; }

// ---------- the ray diagram (SVG, styled and animated from pencil.css)
const go = (name: string, t: number, t0: number, dur: number, extra = '') => `style="animation-name:${name};animation-duration:${dur.toFixed(3)}s;animation-delay:${(-(t - t0)).toFixed(3)}s;${extra}"`;
function illustration(_name: string, t: number, c: any): string {
  const o1 = on(t, c.t0 + 0.3, 0.4), o2 = on(t, c.t0 + 3.6, 0.4), o3 = on(t, c.t0 + 6.2, 0.5);
  let b = `<rect class="water" x="170" y="800" width="740" height="400" rx="6"/><line class="surface" x1="170" y1="800" x2="910" y2="800"/>` + txt(250, 770, 'air', 34, 0.9, 'middle', '#cfd9ff') + txt(262, 850, 'water', 34, 0.9, 'middle', '#bfe6ff') + txt(905, 838, 'boundary', 26, 0.8, 'end', '#bfe6ff');
  b += `<line class="normal" x1="600" y1="660" x2="600" y2="940"/><circle class="real" cx="420" cy="1080" r="15" opacity="${o1.toFixed(2)}"/>` + txt(420, 1132, 'actual point on the pencil', 28, o1);
  b += `<path class="ray go" ${go('ray-draw', t, c.t0 + 0.8, 1.6)} d="M420 1080 L600 800"/><path class="ray go" ${go('ray-draw', t, c.t0 + 3.6, 1.6)} d="M600 800 L848 560"/>`;
  b += `<g opacity="${o2.toFixed(2)}"><ellipse class="eye" cx="872" cy="536" rx="34" ry="22"/><circle cx="866" cy="540" r="10" fill="#1b2a63"/></g>` + txt(872, 490, 'eye', 28, o2) + txt(330, 620, 'the direction changes', 30, o2, 'middle', '#ffd84a') + txt(330, 658, 'at the boundary', 30, o2, 'middle', '#ffd84a');
  b += `<g opacity="${o3.toFixed(2)}"><path class="back" d="M600 800 L414 980"/><g class="go" ${go('seen-pulse', t, c.t0, 1.4, 'animation-iteration-count:infinite;')}><circle class="seen" cx="414" cy="980" r="17"/></g></g>` + txt(300, 960, 'appears', 28, o3, 'middle', '#fff') + txt(300, 994, 'to be here', 28, o3, 'middle', '#fff');
  b += txt(540, 420, 'light from one point under water, simplified', 30, 0.85, 'middle', '#b9c6ff') + txt(540, 1270, 'One ray only; the vessel wall is left out of this drawing.', 28, 0.85, 'middle', '#b9c6ff');
  return card('Refraction at the surface', b, foot('The eye traces the arriving light straight back', o3));
}
await F.run({ scene, cast: {}, hhS: 1.5, SD, IL, illustration, props,
  camFor: (): Cam => use(FACE), focus: 'CAM', targets: { WLINE: (): Vec3 => [VX, WL, VZ], TIP: (): Vec3 => pose(NOWT()).tip, CLOTH: (): Vec3 => [cloth.position.x, cloth.position.y, cloth.position.z] }, GT: { 0: -1, 1: -1, 2: -1, 3: -1, 4: -1, 5: -1 }, seed: 91, bloom: 0.05, envI: 0.5,
  KEYW: /^(pencil|bent|water|straight|light|path|boundary|direction|refraction|displaced|surface|stationery)$/i, cues: {} });
function NOWT() { return wU.uTime.value; }
