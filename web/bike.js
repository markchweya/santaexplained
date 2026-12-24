// Burgundy step-through bicycle with a working-looking drivetrain (one chainring, eight sprockets, moving chain), a hill path and a repair stand
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { rng } from './santa.js';
import { mat, mesh, skyDome } from './world.js';
const box = (w, h, d, m, p, parent, sh = true) => mesh(new THREE.BoxGeometry(w, h, d), m, p, parent, sh);
const Y = new THREE.Vector3(0, 1, 0), tA = new THREE.Vector3();
function tube(parent, m, a, b, r = 0.022) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); tA.subVectors(B, A); const l = tA.length(); const t = mesh(new THREE.CylinderGeometry(r, r, l, 12), m, null, parent); t.position.copy(A).addScaledVector(tA, 0.5); t.quaternion.setFromUnitVectors(Y, tA.normalize()); return t; }
export const WR = 0.34, REAR = [0, WR, -0.55], FRONT = [0, WR, 0.62], BB = [0, 0.3, -0.02], CR = 0.16, RF = 0.1, SEAT = [0, 0.93, -0.3], GRIP = [0.34, 1.2, 0.17], XR = -0.085;
export const sprR = g => 0.08 - (0.04 / 7) * g, sprX = g => -0.05 - 0.006 * g;     // g = 0 largest (inboard) .. 7 smallest
export const SLOPE = Math.tan(10 * Math.PI / 180), X0 = -10, X1 = 4;
const soft = (x, w = 1.6) => x < -w ? 0 : x > w ? x : (x + w) * (x + w) / (4 * w);     // smooth ramp start
export const groundY = x => SLOPE * (soft(x - X0) - soft(x - X1));
export const groundPitch = x => Math.atan((groundY(x + 0.05) - groundY(x - 0.05)) / 0.1);

export function buildBike() {
  const g = new THREE.Group(); const red = new THREE.MeshPhysicalMaterial({ color: 0x7a1626, roughness: 0.3, clearcoat: 0.9 }), steel = new THREE.MeshStandardMaterial({ color: 0xc9ced4, roughness: 0.25, metalness: 0.9 }), dark = mat(0x18191c, { roughness: 0.6 }), tyre = mat(0x1d1d20, { roughness: 0.95 }), cream = mat(0xefe4c8, { roughness: 0.8 }), leather = mat(0x7a4a2a, { roughness: 0.7 });
  const wheel = c => { const w = new THREE.Group(); w.position.set(...c); g.add(w); const ry = (m) => { m.rotation.y = Math.PI / 2; return m; };
    ry(mesh(new THREE.TorusGeometry(WR - 0.022, 0.022, 12, 48), tyre, null, w)); ry(mesh(new THREE.TorusGeometry(WR - 0.04, 0.017, 10, 48), cream, null, w)); ry(mesh(new THREE.TorusGeometry(WR - 0.058, 0.009, 8, 48), steel, null, w));
    for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; tube(w, steel, [i % 2 ? 0.02 : -0.02, 0.02 * Math.cos(a), 0.02 * Math.sin(a)], [0, (WR - 0.06) * Math.cos(a + 0.25), (WR - 0.06) * Math.sin(a + 0.25)], 0.0025); }
    const hub = mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.1, 14), steel, null, w); hub.rotation.z = Math.PI / 2;
    const mark = box(0.05, 0.075, 0.03, new THREE.MeshBasicMaterial({ color: 0xffd21f }), [0, WR - 0.085, 0], w, false); mark.visible = false; w.userData.mark = mark; return w; };
  const rear = wheel(REAR), front = wheel(FRONT);
  // frame (step-through), fork, bars, saddle, rack, mudguards
  const head = [0, 0.98, 0.44], seatT = [0, 0.86, -0.27];
  tube(g, red, BB, seatT, 0.024); tube(g, red, [0, 0.36, 0.0], [0, 0.6, 0.36], 0.03); tube(g, red, [0, 0.6, 0.36], head, 0.026); tube(g, red, [0, 0.5, -0.12], [0, 0.66, 0.32], 0.02);
  for (const s of [-1, 1]) { tube(g, red, [s * 0.05, BB[1], BB[2]], [s * 0.06, REAR[1], REAR[2]], 0.013); tube(g, red, [s * 0.03, 0.8, -0.26], [s * 0.06, REAR[1], REAR[2]], 0.012); tube(g, red, [s * 0.05, 0.62, 0.52], [s * 0.05, FRONT[1], FRONT[2]], 0.014); tube(g, steel, [s * 0.07, 0.72, -0.55], [s * 0.06, REAR[1], REAR[2]], 0.006); }
  tube(g, red, head, [0, 0.6, 0.53], 0.022); tube(g, steel, seatT, [0, SEAT[1] - 0.03, SEAT[2]], 0.014); tube(g, steel, head, [0, 1.16, 0.4], 0.014);
  const sad = mesh(new THREE.SphereGeometry(0.1, 20, 14), leather, SEAT, g); sad.scale.set(1.15, 0.36, 1.45);
  for (const s of [-1, 1]) { tube(g, steel, [0, 1.16, 0.4], [s * 0.2, 1.2, 0.36], 0.012); tube(g, steel, [s * 0.2, 1.2, 0.36], [s * 0.34, 1.2, 0.24], 0.012); tube(g, dark, [s * 0.34, 1.2, 0.25], [s * GRIP[0], GRIP[1], GRIP[2] - 0.07], 0.019); tube(g, steel, [s * 0.3, 1.19, 0.3], [s * 0.36, 1.165, 0.2], 0.005); }
  box(0.05, 0.03, 0.035, dark, [-0.27, 1.215, 0.31], g);                                        // fixed right-hand gear control
  box(0.16, 0.012, 0.46, steel, [0, 0.72, -0.56], g); const bask = mesh(new RoundedBoxGeometry(0.3, 0.2, 0.36, 3, 0.03), mat(0xc79a5a, { roughness: 0.9 }), [0, 0.83, -0.58], g); box(0.31, 0.02, 0.37, mat(0xb0834a), [0, 0.935, -0.58], g); box(0.035, 0.21, 0.37, leather, [0, 0.835, -0.58], g);
  mesh(new THREE.SphereGeometry(0.09, 14, 10), mat(0xc0262c, { roughness: 0.9 }), [0.02, 0.97, -0.56], g).scale.set(1.2, 0.5, 1.4); mesh(new THREE.SphereGeometry(0.045, 12, 10), mat(0xf7f2e8, { roughness: 1 }), [0.08, 0.99, -0.68], g);   // the hat, stowed
  for (const [c, a0, a1] of [[REAR, 0.25, 2.3], [FRONT, 0.9, 2.5]]) { const m = mesh(new THREE.TorusGeometry(WR + 0.03, 0.02, 6, 30, a1 - a0), red, c, g); m.rotation.set(0, -Math.PI / 2, 0); m.rotateZ(a0); m.scale.z = 2.2; }
  // drivetrain on the rider's right (-x)
  const crank = new THREE.Group(); crank.position.set(...BB); g.add(crank); const ring = mesh(new THREE.CylinderGeometry(RF, RF, 0.006, 26), steel, [XR, 0, 0], crank); ring.rotation.z = Math.PI / 2; ring.material = new THREE.MeshStandardMaterial({ color: 0xb9bec4, roughness: 0.3, metalness: 0.9, flatShading: true });
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; tube(crank, dark, [XR - 0.004, 0, 0], [XR - 0.004, 0.085 * Math.cos(a), 0.085 * Math.sin(a)], 0.008); }
  const axle = mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.3, 12), steel, null, crank); axle.rotation.z = Math.PI / 2;
  const pedals = [-1, 1].map(s => { const yy = s < 0 ? CR : -CR; tube(crank, steel, [s * 0.14, 0, 0], [s * 0.14, yy, 0], 0.012); const p = new THREE.Group(); p.position.set(s * 0.2, s < 0 ? CR : -CR, 0); crank.add(p); box(0.1, 0.022, 0.07, dark, null, p); return p; });
  const cmark = box(0.02, 0.07, 0.035, new THREE.MeshBasicMaterial({ color: 0xff5a1f }), [-0.148, CR * 0.6, 0], crank, false); cmark.visible = false;
  const cass = new THREE.Group(); cass.position.set(...REAR); g.add(cass); const sm = new THREE.MeshStandardMaterial({ color: 0xa9aeb4, roughness: 0.3, metalness: 0.9, flatShading: true });
  for (let i = 0; i < 8; i++) { const d = mesh(new THREE.CylinderGeometry(sprR(i), sprR(i), 0.004, 14 + (7 - i) * 2), sm, [sprX(i), 0, 0], cass); d.rotation.z = Math.PI / 2; }
  const der = new THREE.Group(); g.add(der); box(0.02, 0.05, 0.03, dark, [0, -0.05, -0.02], der); const cage = box(0.008, 0.11, 0.025, steel, [0, -0.125, 0.0], der); for (const y of [-0.085, -0.165]) { const j = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.008, 10), dark, [0.006, y, 0], der); j.rotation.z = Math.PI / 2; }
  const NL = 74, links = new THREE.InstancedMesh(new THREE.BoxGeometry(0.009, 0.007, 0.016), mat(0x101012, { roughness: 0.5, metalness: 0.4 }), NL); links.castShadow = true; g.add(links); const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1);
  // crankA / wheelA in radians, gear as a float 0..7
  function set(crankA, wheelA, gear) {
    crank.rotation.x = crankA; for (const p of pedals) p.rotation.x = -crankA; rear.rotation.x = wheelA; front.rotation.x = wheelA; cass.rotation.x = wheelA;
    const rs = sprR(gear), xs = sprX(gear); der.position.set(xs - 0.004, REAR[1], REAR[2]); der.rotation.x = 0.5 - 0.5 * (rs - 0.04) / 0.04;
    const c1 = [BB[2], BB[1]], c2 = [REAR[2], REAR[1]], dz = c1[0] - c2[0], dy = c1[1] - c2[1], d = Math.hypot(dz, dy), u = [dz / d, dy / d], n = [-u[1], u[0]], s = (RF - rs) / d, a = Math.acos(s);
    const run = Math.sqrt(d * d - (RF - rs) * (RF - rs)), arcF = 2 * a * RF, arcR = 2 * (Math.PI - a) * rs, total = 2 * run + arcF + arcR; const pt = (c, r, th) => [c[0] + r * (Math.cos(th) * u[0] + Math.sin(th) * n[0]), c[1] + r * (Math.cos(th) * u[1] + Math.sin(th) * n[1])];
    const p2u = pt(c2, rs, a), p1u = pt(c1, RF, a), p1l = pt(c1, RF, -a), p2l = pt(c2, rs, -a), off = crankA * RF;
    for (let i = 0; i < NL; i++) { let q = ((i / NL * total + off) % total + total) % total, z, y, x, ang;
      if (q < run) { const k = q / run; z = p2u[0] + (p1u[0] - p2u[0]) * k; y = p2u[1] + (p1u[1] - p2u[1]) * k; x = xs + (XR - xs) * k; ang = Math.atan2(p1u[1] - p2u[1], p1u[0] - p2u[0]); }
      else if ((q -= run) < arcF) { const th = a - q / RF; [z, y] = pt(c1, RF, th); x = XR; ang = Math.atan2(u[1], u[0]) + th - Math.PI / 2; }
      else if ((q -= arcF) < run) { const k = q / run; z = p1l[0] + (p2l[0] - p1l[0]) * k; y = p1l[1] + (p2l[1] - p1l[1]) * k; x = XR + (xs - XR) * k; ang = Math.atan2(p2l[1] - p1l[1], p2l[0] - p1l[0]); }
      else { q -= run; const th = -a - q / rs; [z, y] = pt(c2, rs, th); x = xs; ang = Math.atan2(u[1], u[0]) + th - Math.PI / 2; }
      E.set(-ang, 0, 0); Q.setFromEuler(E); P.set(x, y, z); M4.compose(P, Q, ONE); links.setMatrixAt(i, M4); }
    links.instanceMatrix.needsUpdate = true;
  }
  const pedalPos = (crankA, s) => [s * 0.2, BB[1] + (s < 0 ? 1 : -1) * CR * Math.cos(crankA), BB[2] + (s < 0 ? 1 : -1) * CR * Math.sin(crankA)];
  set(0, 0, 6); return { g, set, pedalPos, marks(v) { cmark.visible = v; rear.userData.mark.visible = v; } };
}

export function buildHill() {
  const scene = new THREE.Scene(); scene.add(skyDome(0x6fa3d8, 0xb7d3ea, 0xe6eef2, 220)); scene.fog = new THREE.Fog(0xdbe7ee, 30, 110);
  scene.add(new THREE.HemisphereLight(0xdcecff, 0x7d8a62, 1.1)); const sun = new THREE.DirectionalLight(0xfff6e4, 2.3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -7; sc.right = 7; sc.top = 7; sc.bottom = -4; sc.far = 50; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03; sun.shadow.radius = 5; scene.add(sun, sun.target);
  const ribbon = (z0, z1, m, lift, xa = -60, xb = 30) => { const n = 180, pos = [], idx = []; for (let i = 0; i <= n; i++) { const x = xa + (xb - xa) * i / n, y = groundY(x) + lift; pos.push(x, y, z0, x, y, z1); if (i < n) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); const me = new THREE.Mesh(geo, m); me.receiveShadow = true; scene.add(me); return me; };
  ribbon(-60, 30, mat(0x8f9a5e, { roughness: 1 }), 0); ribbon(-1.1, 1.1, mat(0x9a9186, { roughness: 0.9 }), 0.01); ribbon(-0.04, 0.04, mat(0xe9e2cf, { roughness: 0.9 }), 0.014);
  ribbon(1.1, 2.3, mat(0xb3a892, { roughness: 0.9 }), 0.012, -4.6, -1.6);                                        // designated stopping area beside the path
  const r = rng(9), bark = mat(0x55463a, { roughness: 1 });
  for (let i = 0; i < 34; i++) { const x = -46 + i * 2.2 + r() * 1.2, z = -3.2 - r() * 9; const t = new THREE.Group(); t.position.set(x, groundY(x), z); scene.add(t); const h = 3.2 + r() * 1.8; mesh(new THREE.CylinderGeometry(0.07, 0.15, h, 8), bark, [0, h / 2, 0], t);
    for (let k = 0; k < 8; k++) { const b = mesh(new THREE.CylinderGeometry(0.02, 0.05, 1.2 + r(), 6), bark, [0, h * 0.5 + k * h * 0.07, 0], t); b.rotation.set((r() - 0.5) * 1.6, r() * 6, 0.6 + r() * 0.6); b.translateY(0.55); } }
  for (let i = 0; i < 12; i++) { const x = -50 + r() * 75, z = -14 - r() * 20; const hl = mesh(new THREE.SphereGeometry(6 + r() * 5, 20, 12), mat(0x7c8b58, { roughness: 1 }), [x, groundY(x) - 3, z], scene, false); hl.scale.y = 0.6; }
  // hilltop pavilion with the seated couple
  const pv = new THREE.Group(); pv.position.set(8.2, groundY(8.2), -3.0); scene.add(pv); const wood = mat(0x9a6b42, { roughness: 0.85 }); for (const px of [-1.3, 1.3]) for (const pz of [-1, 1]) box(0.14, 2.3, 0.14, wood, [px, 1.15, pz], pv); const rf = mesh(new THREE.ConeGeometry(2.5, 1.0, 4), mat(0x5f4a44, { roughness: 0.9 }), [0, 2.8, 0], pv); rf.rotation.y = Math.PI / 4; box(3.0, 0.1, 2.4, wood, [0, 0.05, 0], pv); box(2.0, 0.08, 0.4, wood, [0, 0.5, -0.6], pv);
  for (const [px, c] of [[-0.4, 0x7a3a66], [0.4, 0x4f7a4a]]) { const b = mesh(new THREE.CapsuleGeometry(0.17, 0.3, 6, 12), mat(c), [px, 0.92, -0.6], pv); mesh(new THREE.SphereGeometry(0.15, 16, 12), mat(0xe2b79a), [px, 1.42, -0.6], pv); mesh(new THREE.SphereGeometry(0.155, 16, 12, 0, 6.3, 0, 1.4), mat(0xd9d9d9), [px, 1.45, -0.62], pv); }
  // repair stand on the flat ground by the path
  const XS = -30, st = new THREE.Group(); st.position.set(XS, 0, 0); scene.add(st); const sm = mat(0x2c5f8a, { roughness: 0.4, metalness: 0.4 }); mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.25, 12), sm, [-0.3, 0.625, -0.5], st); box(0.7, 0.04, 0.08, sm, [-0.3, 0.02, -0.5], st); box(0.08, 0.04, 0.7, sm, [-0.3, 0.02, -0.5], st); tube(st, sm, [-0.3, 1.2, -0.5], [-0.3, 1.2, -0.06], 0.025); box(0.08, 0.1, 0.1, mat(0x1a1b1e), [-0.3, 1.2, -0.03], st);
  const shed = new THREE.Group(); shed.position.set(XS - 0.5, 0, -3.4); scene.add(shed); box(4.4, 2.5, 2, mat(0xa5674a, { roughness: 0.9 }), [0, 1.25, 0], shed); box(4.8, 0.14, 2.5, mat(0x4f423e), [0, 2.6, 0.1], shed); box(1.0, 1.9, 0.06, mat(0x2f8a8a), [-1.1, 0.95, 1.02], shed); mesh(new THREE.PlaneGeometry(1.2, 0.9), new THREE.MeshBasicMaterial({ color: 0xffe2a0 }), [0.9, 1.4, 1.02], shed, false);
  return { scene, sun, XS };
}
export const EVA = { skin: 0xf2cfb8, hair: 0xb4552a, style: 'curls', coat: 0x1f7f86, top: 0x3a3d42, eye: 0x3f8a4a, arm: 0.4 };
