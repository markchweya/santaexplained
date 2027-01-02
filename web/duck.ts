// "How Does Water Roll Off a Duck?" - Short for 9 January 2027.
// Santa and Noor watch from behind the rail of a pond platform: one bead of water rolls off a mallard's back, the duck preens, the bead reaches the pond.
import { initFilm, THREE, type Cam, type Shot, type Spot, type Vec3, type Pose, type Extra, type Hand } from './film.js';
import { mat, mesh, box, rbox } from './world.js';
import { buildPerson, NOOR } from './people.js';
import { card, foot, txt, on } from './ill.js';
import { loadChunk, toned } from './glsl.js';

const F = await initFilm('duck', {});
const { LS, LE, Wd, sm, clamp01, SHT, T, PI, nrm, fio } = F;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xd5e2ea); scene.fog = new THREE.Fog(0xd5e2ea, 9, 26);
const V = (a: Vec3) => new THREE.Vector3(a[0], a[1], a[2]);
const add3 = (a: Vec3, b: Vec3, k = 1): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const lerp3 = (a: Vec3, b: Vec3, u: number): Vec3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const ramp = (t: number, a: number, b: number) => sm(clamp01((t - a) / (b - a)));
const hash = (i: number, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 1.3) * 43758.5453; return x - Math.floor(x); };
const arc = (a: Vec3, b: Vec3, u: number, h: number): Vec3 => add3(lerp3(a, b, sm(clamp01(u))), [0, 1, 0], h * Math.sin(PI * clamp01(u)));

// ---------- the pond, the viewing platform and its rail, reeds, a bare willow, the far bank
const FLOOR = -0.42, WY = FLOOR - 0.3, RZ = 0.46, RY = FLOOR + 0.66, wood = mat(0x8a6a48, { roughness: 0.8 }), woodD = mat(0x6b5138, { roughness: 0.85 });
const pondU = { uTime: { value: 0 }, uRing: { value: new THREE.Vector3(0, -1, 0) } };
{ const w = mesh(new THREE.PlaneGeometry(60, 60), toned(new THREE.MeshStandardMaterial({ color: 0x6f93a3, roughness: 0.12, metalness: 0.25 }), await loadChunk('pond'), 'vPondP', 'pondTone()', pondU), [0, WY, 0], scene, false); w.rotation.x = -PI / 2; w.receiveShadow = true;
  for (let i = 0; i < 14; i++) box(0.3, 0.04, 2.0, i % 2 ? wood : woodD, [-1.95 + i * 0.3, FLOOR - 0.02, -0.5], scene); for (const x of [-1.9, -0.6, 0.7, 1.9]) for (const z of [-1.4, 0.4]) mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.6, 10), woodD, [x, FLOOR - 0.3, z], scene);
  for (const x of [-1.95, -0.65, 0.65, 1.95]) box(0.07, RY - FLOOR, 0.07, woodD, [x, (RY + FLOOR) / 2, RZ], scene); rbox(4.1, 0.045, 0.13, 0.015, wood, [0, RY, RZ], scene); box(4.0, 0.035, 0.04, woodD, [0, FLOOR + 0.34, RZ], scene);
  for (let i = 0; i < 27; i++) box(0.012, RY - FLOOR - 0.05, 0.012, mat(0x4a4f55, { roughness: 0.6, metalness: 0.6 }), [-1.95 + i * 0.15, (RY + FLOOR) / 2, RZ], scene, false);                          // fence bars
  box(40, 0.5, 14, mat(0x8f9273, { roughness: 1 }), [0, FLOOR - 0.27, -8.4], scene); box(60, 3, 0.5, mat(0xa9b4a6, { roughness: 1 }), [0, FLOOR + 1.0, -16], scene, false);                                   // far bank and a soft tree line
  const bark = mat(0x5d4a3a, { roughness: 0.95 }), twig = mat(0x8a7a52, { roughness: 0.9 }), tr = mesh(new THREE.CylinderGeometry(0.16, 0.26, 2.4, 12), bark, [-2.1, FLOOR + 1.2, -2.6], scene); tr.rotation.z = 0.08;
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, b = mesh(new THREE.CylinderGeometry(0.03, 0.07, 1.3, 8), bark, [-2.2 + 0.45 * Math.cos(a), FLOOR + 2.75, -2.6 + 0.45 * Math.sin(a)], scene); b.rotation.set(0.75 * Math.sin(a), 0, -0.75 * Math.cos(a)); }
  for (let i = 0; i < 70; i++) { const a = 6.283 * hash(i, 1), r = 0.7 + 0.75 * hash(i, 2), L = 1.0 + 1.1 * hash(i, 3); box(0.012, L, 0.012, twig, [-2.2 + r * Math.cos(a), FLOOR + 3.15 - L / 2 + 0.2 * hash(i, 4), -2.6 + r * Math.sin(a)], scene, false); }   // bare hanging withies
  const reed = mat(0xb3a56a, { roughness: 0.9 }), head = mat(0x5a3d24, { roughness: 0.9 }); for (let i = 0; i < 26; i++) { const x = 1.25 + 0.75 * hash(i, 5), z = 0.8 + 1.5 * hash(i, 6), h = 0.7 + 0.5 * hash(i, 7), r = mesh(new THREE.CylinderGeometry(0.006, 0.009, h, 6), reed, [x, WY + h / 2, z], scene); r.rotation.z = 0.12 * (hash(i, 8) - 0.5);
    if (i % 2 === 0) mesh(new THREE.CapsuleGeometry(0.014, 0.07, 4, 8), head, [x, WY + h - 0.03, z], scene); }
  const sunDisc = mesh(new THREE.SphereGeometry(0.9, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff6dc, fog: false }), [5, 8.5, -22], scene, false); void sunDisc; }
{ scene.add(new THREE.HemisphereLight(0xe6eefa, 0x8d927a, 0.85)); const sun = new THREE.DirectionalLight(0xfff1d6, 1.55); sun.position.set(3.2, 3.6, 3.0); sun.target.position.set(0, 0, 1); sun.castShadow = true; const c = sun.shadow.camera; c.left = -4; c.right = 4; c.top = 4; c.bottom = -4; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.radius = 6; scene.add(sun, sun.target);
  const fill = new THREE.DirectionalLight(0xdfeaff, 0.5); fill.position.set(-3, 2.5, 4); scene.add(fill); }

// ---------- the mallard: body, layered contour feathers, neck and head that can turn to preen, bill, tail curl, feet
const DP: Vec3 = [0.18, WY, 1.75], A = 0.23, Bh = 0.1, Cw = 0.125, CY = 0.055;
const duck = new THREE.Group(); duck.position.set(DP[0], DP[1], DP[2]); scene.add(duck);
const FTH = await loadChunk('feather'), fth = (c: number) => toned(new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 }), FTH, 'vFthP', 'featherTone()');
{ const body = mesh(new THREE.SphereGeometry(1, 36, 24), fth(0xb9b3a6), [0, CY, 0], duck); body.scale.set(A, Bh, Cw); const chest = mesh(new THREE.SphereGeometry(1, 28, 20), fth(0x6a3a2a), [-0.125, CY + 0.005, 0], duck); chest.scale.set(0.115, 0.095, 0.112);
  const rump = mesh(new THREE.SphereGeometry(1, 20, 14), fth(0x1d1f22), [0.19, CY + 0.03, 0], duck); rump.scale.set(0.07, 0.05, 0.07); const tail = mesh(new THREE.ConeGeometry(0.05, 0.12, 12), fth(0xe9e6de), [0.26, CY + 0.045, 0], duck); tail.rotation.z = -PI / 2 + 0.35; tail.scale.z = 1.5; tail.scale.x = 0.45;
  const curl = mesh(new THREE.TorusGeometry(0.022, 0.006, 8, 16, 4.2), mat(0x15171a, { roughness: 0.5 }), [0.235, CY + 0.085, 0], duck); curl.rotation.set(0, 0, 0.6);
  for (const s of [-1, 1]) { const f = mesh(new THREE.BoxGeometry(0.07, 0.008, 0.05), mat(0xe8862a, { roughness: 0.6 }), [0.03, -0.1, s * 0.05], duck); f.rotation.z = 0.5; } }
const bodyPt = (x: number, th: number, lift = 0): Vec3 => { const k = Math.sqrt(Math.max(0.02, 1 - (x / A) * (x / A))); return [x, CY + (Bh * k + lift) * Math.cos(th), (Cw * k + lift) * Math.sin(th)]; };
const FE: { x: number; th: number; s: number; i: number }[] = []; for (let r = 0; r < 9; r++) for (let j = -5; j <= 5; j++) { const x = -0.1 + r * 0.034 + (j % 2 ? 0.017 : 0), th = j * 0.25 + 0.03 * (hash(r * 11 + j, 1) - 0.5); if (Math.abs(th) > 1.32) continue; FE.push({ x, th, s: 0.85 + 0.3 * hash(r * 13 + j, 2), i: FE.length }); }
const feathers = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), fth(0xffffff), FE.length); feathers.castShadow = true; feathers.receiveShadow = true; duck.add(feathers);
{ const col = new THREE.Color(); FE.forEach(f => { const side = Math.abs(f.th); const speculum = side > 0.95 && side < 1.2 && f.x > 0.0 && f.x < 0.1; col.set(speculum ? 0x2f4fa8 : side < 0.45 ? 0x7b6a58 : 0xa9a397).multiplyScalar(0.9 + 0.2 * hash(f.i, 3)); feathers.setColorAt(f.i, col); }); }
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), QL = new THREE.Quaternion(), XA = new THREE.Vector3(1, 0, 0), ZA = new THREE.Vector3(0, 0, 1);
const neckG = new THREE.Group(); neckG.position.set(-0.165, CY + 0.06, 0); duck.add(neckG); const headG = new THREE.Group(); headG.position.set(-0.03, 0.125, 0); neckG.add(headG); const billG = new THREE.Group(); headG.add(billG);
{ const green = fth(0x1f5a3c), n = mesh(new THREE.CapsuleGeometry(0.034, 0.1, 6, 12), green, [-0.015, 0.06, 0], neckG); n.rotation.z = 0.22; const ring = mesh(new THREE.TorusGeometry(0.036, 0.006, 8, 20), mat(0xf4f1ea, { roughness: 0.7 }), [-0.004, 0.02, 0], neckG); ring.rotation.set(PI / 2, 0.22, 0);
  const h = mesh(new THREE.SphereGeometry(0.052, 24, 18), green, [0, 0, 0], billG); h.scale.set(1.12, 0.95, 0.92); const yel = mat(0xe3c53a, { roughness: 0.45 });
  const up = mesh(new THREE.SphereGeometry(1, 16, 10), yel, [-0.078, -0.012, 0], billG); up.scale.set(0.045, 0.0095, 0.024); const lo = mesh(new THREE.SphereGeometry(1, 14, 8), mat(0xcfae30, { roughness: 0.5 }), [-0.07, -0.02, 0], billG); lo.scale.set(0.036, 0.006, 0.02);
  mesh(new THREE.SphereGeometry(0.005, 8, 6), mat(0x20160c, { roughness: 0.5 }), [-0.118, -0.008, 0], billG);                                                                               // the nail at the bill tip
  for (const s of [-1, 1]) { mesh(new THREE.SphereGeometry(0.008, 12, 10), mat(0x0c0c0e, { roughness: 0.15 }), [-0.03, 0.012, s * 0.043], billG); mesh(new THREE.SphereGeometry(0.0025, 8, 6), mat(0xffffff, { roughness: 0.2 }), [-0.033, 0.015, s * 0.0495], billG, false); } }
const drop = mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshPhysicalMaterial({ color: 0xe8f5fb, roughness: 0.02, transparent: true, opacity: 0.72, clearcoat: 1 }), [0, 0, 0], scene, false);
const crown = mesh(new THREE.TorusGeometry(1, 0.05, 8, 28), new THREE.MeshPhysicalMaterial({ color: 0xe8f5fb, roughness: 0.05, transparent: true, opacity: 0.7 }), [0, 0, 0], scene, false); crown.rotation.x = PI / 2;
const spray: any[] = []; for (let i = 0; i < 9; i++) spray.push(mesh(new THREE.SphereGeometry(0.004, 8, 6), drop.material as any, [0, 0, 0], scene, false));

// ---------- binoculars on a strap, Noor's closed notebook on the rail
const bino = new THREE.Group(); scene.add(bino); { const bk = mat(0x22252b, { roughness: 0.5 }); for (const s of [-1, 1]) { const c = mesh(new THREE.CylinderGeometry(0.028, 0.034, 0.1, 16), bk, [s * 0.036, 0, 0.01], bino); c.rotation.x = PI / 2; mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.006, 16), mat(0x5a7fa8, { roughness: 0.1, metalness: 0.6 }), [s * 0.036, 0, 0.062], bino).rotation.x = PI / 2; } box(0.04, 0.02, 0.04, bk, [0, 0.008, 0], bino); }
const straps = [0, 1].map(() => mesh(new THREE.CylinderGeometry(0.005, 0.005, 1, 6), mat(0x3a2c20, { roughness: 0.9 }), [0, 0, 0], scene));
const NBK: Vec3 = [0.62, RY + 0.03, RZ - 0.01]; rbox(0.17, 0.016, 0.12, 0.004, mat(0xe76f51, { roughness: 0.8 }), NBK, scene);

// ---------- cast
const noor = buildPerson({ ...NOOR, headScale: 1.5 }), keeper = buildPerson({ skin: 0x8a5a3a, hair: 0x1a1412, style: 'bob', top: 0x1f2f4f, coat: 0x1f2f4f, legs: 0x3b3f46, shoes: 0x2f6b3a, arm: 0.4 });
const S0: Spot = [-0.38, -0.3, -0.12, 0], N0: Spot = [0.6, FLOOR, 0.06, 0];

// ---------- timing
const B = SHT['1B'].start, C = SHT['1C'].start, D = SHT['1D'].start, E = SHT['1E'].start;
T.sh0 = 0.25; T.sh1 = 1.15; T.tn0 = 4.6; T.tn1 = 6.4; T.r0 = 5.0; T.r1 = 7.4; T.pr0 = C + 0.5; T.pr1 = C + 2.0; T.pr2 = C + 6.6; T.pr3 = C + 8.2; T.e0 = D + 0.8; T.e1 = D + 3.2; T.hit = D + 3.55; T.bl0 = E + 0.5; T.bl1 = E + 1.9; T.brel = E + 2.2;
const IL: Record<string, [number, number, string, any]> = {}; IL.fth = [B, C - 0.1, 'fth', { t0: B }];

// ---------- states as functions of time
const duckYaw = (t: number) => 0.85 - 0.4 * ramp(t, T.tn0, T.tn1), duckBob = (t: number) => 0.006 * Math.sin(t * 1.7) + 0.004 * Math.sin(t * 2.9 + 1) - 0.006 * Math.exp(-Math.max(0, t - T.hit) * 3) * Math.sin((t - T.hit) * 9) * (t > T.hit ? 1 : 0);
const preen = (t: number) => ramp(t, T.pr0, T.pr1) - ramp(t, T.pr2, T.pr3);
const DX = 0.0, TH0 = 0.12, TH1 = 0.72, TH2 = 1.5;
const dropTh = (t: number) => TH0 + (TH1 - TH0) * ramp(t, T.r0, T.r1) + (TH2 - TH1) * ramp(t, T.e0, T.e1);
function dropAt(t: number): { p: Vec3; air: number } { duck.updateMatrixWorld(); const l = bodyPt(DX + 0.012 * ramp(t, T.e0, T.e1), dropTh(t), 0.016), w = new THREE.Vector3(l[0], l[1], l[2]).applyMatrix4(duck.matrixWorld);
  if (t <= T.e1) return { p: [w.x, w.y, w.z], air: 0 }; const u = clamp01((t - T.e1) / (T.hit - T.e1)); const ox = w.x - duck.position.x, oz = w.z - duck.position.z, ol = Math.hypot(ox, oz) || 1; return { p: [w.x + 0.06 * u * ox / ol, w.y + (WY - w.y) * u * u, w.z + 0.06 * u * oz / ol], air: u }; }
let HIT: Vec3 = [0, WY, 0];
function props(t: number, X: Extra) {
  const shake = fio(t, T.sh0, T.sh1, 0.15) * Math.sin(t * 34) * 0.16; duck.position.y = DP[1] + duckBob(t); duck.rotation.set(shake, duckYaw(t), 0.03 * Math.sin(t * 1.3));
  const k = preen(t), draw = k > 0.95 ? Math.sin((t - T.pr1) * 2.6) : 0; neckG.rotation.set(0.45 * k, 0, -0.95 * k); headG.rotation.set(0, (2.35 + 0.22 * draw) * k + 0.12 * Math.sin(t * 0.7) * (1 - k), 0); billG.rotation.set(0, 0, 0.4 * k + 0.1 * shake);
  duck.updateMatrixWorld(true); const tip = new THREE.Vector3(-0.118, -0.008, 0); billG.localToWorld(tip); duck.worldToLocal(tip);
  for (const f of FE) { const p = bodyPt(f.x, f.th, 0.006), d2 = (p[0] - tip.x) ** 2 + (p[1] - tip.y) ** 2 + (p[2] - tip.z) ** 2, lift = 0.1 + 0.55 * k * Math.exp(-d2 / 0.0022) + 0.25 * Math.abs(shake) * hash(f.i, 4);                  // feathers lift where the bill passes, then settle
    Q.setFromAxisAngle(XA, f.th); QL.setFromAxisAngle(ZA, lift); Q.multiply(QL); M4.compose(new THREE.Vector3(p[0], p[1], p[2]), Q, new THREE.Vector3(0.034 * f.s, 0.0045, 0.021 * f.s)); feathers.setMatrixAt(f.i, M4); } feathers.instanceMatrix.needsUpdate = true;
  const d = dropAt(t); if (t > T.e1 - 0.02 && t <= T.hit) HIT = [d.p[0], WY, d.p[2]]; const st = 1 + 0.35 * fio(t, T.r0, T.r1, 0.5) + 0.35 * fio(t, T.e0, T.e1, 0.5) + 0.5 * d.air; drop.visible = t < T.hit; drop.position.copy(V(d.p)); drop.scale.set(0.0062 / Math.sqrt(st), 0.0052 * st, 0.0062 / Math.sqrt(st));
  const a = t - T.hit; pondU.uTime.value = t; pondU.uRing.value.set(HIT[0], a >= 0 ? a : -1, HIT[2]); crown.visible = a >= 0 && a < 0.45; if (crown.visible) { crown.position.set(HIT[0], WY + 0.003 + 0.006 * Math.sin(PI * a / 0.45), HIT[2]); crown.scale.setScalar(0.012 + 0.05 * a / 0.45); (crown.material as any).opacity = 0.7 * (1 - a / 0.45); }
  spray.forEach((s, i) => { const ts = t - T.sh0 - 0.25 - 0.06 * i, ang = i * 0.9, v = ts > 0 && ts < 0.7; s.visible = v; if (v) { const o = new THREE.Vector3(0.02 * Math.cos(ang), 0.14 + 0.35 * ts - 1.6 * ts * ts, 0.3 * ts * Math.sin(ang) + 0.02).applyMatrix4(duck.matrixWorld); s.position.copy(o); } });
  const up = 1 - ramp(t, T.bl0, T.bl1), held = ramp(t, D + 2.0, D + 3.4), rest: Vec3 = [S0[0], 0.74, S0[2] + 0.66], eyes: Vec3 = [S0[0], 1.12, S0[2] + 0.66], raise = ramp(t, D + 2.2, D + 3.6) * up, bp = lerp3(rest, eyes, raise);
  bino.visible = t > D + 1.8; straps.forEach(s => { s.visible = false; });
  bino.position.copy(V(bp)); bino.rotation.set(-0.5 * (1 - raise), 0, 0); straps.forEach((s, i) => { const a0 = new THREE.Vector3(bp[0] + (i ? 0.05 : -0.05), bp[1] + 0.01, bp[2] - 0.02), b0 = new THREE.Vector3(S0[0] + (i ? 0.13 : -0.13), 1.0, S0[2] + 0.3), dd = b0.clone().sub(a0); s.position.copy(a0).addScaledVector(dd, 0.5); s.scale.y = dd.length(); s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dd.normalize()); });
  (props as any).held = held; (props as any).bp = bp;
  X.N = { h0: [NBK[0] - 0.05, RY + 0.07, NBK[2]], w0: 1, h1: [NBK[0] + 0.06, RY + 0.07, NBK[2]], w1: 1, lean: 0.06 };
}
const grip = (P: Vec3, w: number, side: number): Hand => ({ pos: add3(P, [side * 0.075, 0.0, -0.03]), f: nrm([-side * 0.3, 0.5, 0.8]), n: nrm([-side, 0, 0.2]), curl: [0.5, 0.55, 0.6, 0.65, 0.7], w, pole: [side * 0.9, -0.6, -0.2] } as Hand);

// ---------- cameras and shots
const DUCKC: Cam = [0.75, WY + 0.6, 3.75, 0.14, WY + 0.13, 1.75, 30], MACD: Cam = [0.42, WY + 0.3, 2.25, 0.21, WY + 0.13, 1.8, 15], ESTAB: Cam = [0.95, WY + 0.5, 5.3, 0.08, 0.3, 0.6, 36], FACE: Cam = [S0[0] + 0.15, 1.3, 3.6, S0[0], 1.08, 0.1, 24],
  PREEN: Cam = [0.62, WY + 0.55, 3.2, 0.12, WY + 0.16, 1.75, 26], RING: Cam = [0.55, WY + 0.32, 2.5, 0.27, WY + 0.04, 1.86, 15], TWO: Cam = [0.2, 1.15, 4.6, 0.08, 0.72, 0.1, 34];
duck.rotation.y = 0.45; duck.updateMatrixWorld(true); const HP = new THREE.Vector3(...bodyPt(0.012, TH2, 0.016)).applyMatrix4(duck.matrixWorld); { const ox = HP.x - DP[0], oz = HP.z - DP[2], ol = Math.hypot(ox, oz); HP.x += 0.06 * ox / ol; HP.z += 0.06 * oz / ol; } RING.splice(0, 7, HP.x + 0.2, WY + 0.3, HP.z + 0.75, HP.x, WY + 0.03, HP.z, 14);
const stay = (t: number): Record<string, Spot> => ({ S: S0, N: N0, K: [-3.6 + 0.045 * t, FLOOR - 0.02, -5.2, 1.2] });
const SD: Record<string, Shot> = {
  '1A': { place: stay, focus: 'CAM', ins: [[0, 1.7, DUCKC], [1.7, 3.3, ESTAB], [3.3, T.r1 + 0.6, MACD], [T.r1 + 0.6, 999, FACE]] },
  '1B': { place: stay, focus: 'CAM', ins: [[B, 999, DUCKC]] },
  '1C': { place: stay, focus: 'CAM', ins: [[C, T.pr3 + 0.3, PREEN], [T.pr3 + 0.3, 999, ESTAB]] },
  '1D': { place: stay, focus: 'CAM', ins: [[D, T.e1 - 0.5, MACD], [T.e1 - 0.5, T.hit + 1.5, RING], [T.hit + 1.5, 999, DUCKC]],
    act(t: number, _p: Pose, X: Extra) { const o = fio(t, T.e1 - 0.4, T.hit + 1.3, 0.25); if (o > 0.01) X.pills = [['p1', 'the same bead<small>reaching the pond</small>', 540, 230, o, '']]; } },
  '1E': { place: stay, focus: 'CAM', ins: [[E, T.brel + 0.9, TWO], [T.brel + 0.9, 999, FACE]], ov: [['S', LE(4) + 0.1, 999, 'CAM'], ['N', LE(4) + 0.1, 999, 'CAM']],
    act(t: number, p: Pose) { p.smile += 0.3 * ramp(t, LE(5) - 0.2, LE(5) + 0.8); } },
};
for (const k in SD) { const a = SD[k].act; SD[k].act = (t, p, X, sh) => { a?.(t, p, X, sh); const h = (props as any).held as number, bp = (props as any).bp as Vec3; if (h > 0.01 && bp) { X.Rw = grip(bp, h, -1); X.Lw = grip(bp, h, 1); } }; (SD[k].ov ??= []).unshift(['S', 0, 999, 'DUCK'], ['N', 0, 999, 'DUCK'], ['K', 0, 999, 'PATH']); }

// ---------- the enlarged feather (SVG, styled and animated from duck.css)
const go = (name: string, t: number, t0: number, dur: number, extra = '') => `style="animation-name:${name};animation-duration:${dur.toFixed(3)}s;animation-delay:${(-(t - t0)).toFixed(3)}s;${extra}"`;
function illustration(_name: string, t: number, c: any): string {
  const o2 = on(t, c.t0 + 3.2, 0.5), o3 = on(t, c.t0 + 6.4, 0.5);
  let b = txt(540, 420, 'one outer feather, enlarged and simplified', 30, 0.85, 'middle', '#b9c6ff') + `<path class="shaft" d="M250 900 C 420 800, 640 640, 850 520"/>` + txt(870, 500, 'shaft', 28, 0.95, 'start', '#f3ead8');
  for (let i = 0; i < 11; i++) { const k = i / 10, x = 300 + 500 * k, y = 872 - 320 * k - 30 * Math.sin(PI * k), L = 110 + 60 * Math.sin(PI * k), t0 = c.t0 + 0.5 + i * 0.13;
    b += `<path class="barb go" ${go('barb-draw', t, t0, 0.9)} d="M${x} ${y} q ${L * 0.25} ${-L * 0.55} ${L * 0.75} ${-L * 0.8}"/><path class="barb go" ${go('barb-draw', t, t0 + 0.06, 0.9)} d="M${x} ${y} q ${L * 0.5} ${L * 0.2} ${L * 0.95} ${L * 0.5}"/>`; }
  b += txt(330, 640, 'barbs branch', 28, on(t, c.t0 + 1.6, 0.4), 'middle', '#b9c9e8') + txt(330, 676, 'off the shaft', 28, on(t, c.t0 + 1.6, 0.4), 'middle', '#b9c9e8');
  b += `<g opacity="${o2.toFixed(2)}"><circle class="lens" cx="700" cy="1000" r="165"/>` + [0, 1, 2].map(i => `<path class="barb" style="stroke-dasharray:none" d="M${570 + i * 90} 1110 l 70 -210"/>`).join('');
  for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) { const x = 600 + i * 90 + j * 12, y = 1060 - j * 42; b += `<path class="hook go" ${go('hook-in', t, c.t0 + 3.6 + 0.12 * (i * 4 + j), 0.5)} d="M${x} ${y} q 26 -14 52 -4 m -26 -22 q 14 10 30 18"/>`; }
  b += `</g>` + txt(700, 1200, 'tiny hooks link the barbs', 28, o2, 'middle', '#ffd84a');
  b += `<g opacity="${o3.toFixed(2)}"><g class="go" ${go('bead-roll', t, c.t0 + 7.2, 2.6)}><ellipse class="bead" cx="420" cy="690" rx="34" ry="28"/></g>` + [0, 1, 2, 3, 4].map(i => `<path class="down" d="M${250 + i * 34} 1120 q 10 -30 -4 -58 m 4 58 q 22 -22 24 -52"/>`).join('') + txt(320, 1170, 'soft down beneath', 26, 1, 'middle', '#8fa0cc') + `</g>`;
  b += txt(540, 1270, 'Simplified drawing, not to scale.', 30, 0.85, 'middle', '#b9c6ff');
  return card('Why the outer feathers shed water', b, foot('Interlocked, overlapping feathers resist water', o3));
}
await F.run({ scene, cast: { N: { p: noor, scale: 0.78, hh: 1.26, rest: [[-0.12, 0.8, 0.14], [0.12, 0.8, 0.14]] }, K: { p: keeper, hh: 1.6 } }, hhS: 1.5, SD, IL, illustration, props,
  camFor: (): Cam => TWO, focus: 'CAM', targets: { DUCK: (): Vec3 => [duck.position.x, WY + 0.15, duck.position.z], PATH: (): Vec3 => [2, FLOOR + 1, -5] }, GT: { 0: -1, 1: -1, 2: -1, 3: -1, 4: -1, 5: -1 }, seed: 81, bloom: 0.05, envI: 0.5,
  KEYW: /^(water|duck's|raincoat|feathers|protective|overlap|water-resistant|barrier|preening|maintain|gland|oil|arrangement|condition|maintenance|coat|indestructible)$/i, cues: {} });
