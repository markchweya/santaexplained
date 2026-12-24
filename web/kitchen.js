// Kitchen counter set and popcorn props for the popcorn films
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, n3, noiseTex } from './santa.js';
import { mat, mesh, woodTex } from './world.js';

export const TY = 0.84;                                   // table-top height
export const BOWL = [0.84, TY, 0.1], RAM = [0.62, TY, 0.3], DISH = [0.66, TY, 0.52];
const box = (w, h, d, m, p, parent, sh = true) => mesh(new THREE.BoxGeometry(w, h, d), m, p, parent, sh);

function lump(seed, r0 = 1) {
  const g = new THREE.IcosahedronGeometry(r0, 2); const p = g.attributes.position; const o = seed * 7.3;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const d = 1 + 0.42 * (n3(x * 1.9 + o, y * 1.9, z * 1.9) - 0.5); p.setXYZ(i, x * d, y * d, z * d); }
  return g;
}
export function popcornGeo(seed) {
  const r = rng(seed); const parts = [];
  for (let i = 0; i < 5; i++) { const g = lump(seed + i, 0.42 + r() * 0.22); if (i) g.translate((r() - 0.5) * 1.1, (r() - 0.5) * 0.8, (r() - 0.5) * 1.1); parts.push(g); }
  const m = mergeGeometries(parts); m.computeVertexNormals(); return m;
}
export function kernelGeo() {
  const g = new THREE.SphereGeometry(1, 20, 14); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = 1 - 0.42 * Math.max(0, z) ** 1.5; p.setXYZ(i, x * k * 0.95, y * 0.68 * k, z * 1.28); }
  g.computeVertexNormals(); return g;
}
const lathe = (pts, m, parent) => mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 40), m, null, parent);

export function buildKitchen() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x2c3a34);
  scene.add(new THREE.HemisphereLight(0xfff0dc, 0x6a5038, 0.95));
  const key = new THREE.DirectionalLight(0xffe2bd, 2.7); key.position.set(-3.5, 6, 5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); const sc = key.shadow.camera; sc.left = -3; sc.right = 3; sc.top = 3.5; sc.bottom = -1; sc.near = 1; sc.far = 20; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 4; scene.add(key);
  const fill = new THREE.PointLight(0xffd9a8, 2.4, 8, 1.6); fill.position.set(1.6, 1.9, 2.8); scene.add(fill);
  const rim = new THREE.DirectionalLight(0xbcd8ff, 0.8); rim.position.set(4, 3, -4); scene.add(rim);
  // room
  const fl = woodTex(3); const floor = mesh(new THREE.PlaneGeometry(12, 8), new THREE.MeshStandardMaterial({ map: fl, color: 0x9a7350, roughness: 0.8 }), [0, 0, 0.5], scene, false); floor.rotation.x = -Math.PI / 2;
  const wall = new THREE.MeshStandardMaterial({ color: 0x4f7a68, roughness: 0.95, bumpMap: noiseTex(4, 256, 1.2, 3), bumpScale: 0.8 });
  box(12, 4.5, 0.2, wall, [0, 2.25, -2.3], scene); const wd = new THREE.MeshStandardMaterial({ map: woodTex(1.5), color: 0xe9dcc2, roughness: 0.8 });
  box(12, 1.05, 0.06, wd, [0, 0.525, -2.17], scene); box(12, 0.08, 0.1, wd, [0, 1.08, -2.15], scene);
  for (let i = 0; i < 16; i++) box(0.03, 1.0, 0.02, mat(0xcfc2a8), [-5.6 + i * 0.75, 0.52, -2.13], scene, false);
  // window with a cold blue view
  const wf = mat(0xf7f1e3, { roughness: 0.7 }); const wx = -1.35, wy = 2.1;
  mesh(new THREE.PlaneGeometry(1.3, 1.5), new THREE.MeshBasicMaterial({ color: 0x9cc4ec }), [wx, wy, -2.18], scene, false);
  for (const [w, h, x, y] of [[1.5, 0.1, 0, 0.8], [1.5, 0.1, 0, -0.8], [0.1, 1.7, -0.7, 0], [0.1, 1.7, 0.7, 0], [0.06, 1.5, 0, 0], [1.3, 0.06, 0, 0]]) box(w, h, 0.1, wf, [wx + x, wy + y, -2.15], scene);
  box(1.7, 0.07, 0.24, wf, [wx, wy - 0.86, -2.08], scene);
  // shelf with jars
  const sw = new THREE.MeshStandardMaterial({ map: woodTex(1), color: 0xa9794a, roughness: 0.75 }); box(2.1, 0.07, 0.34, sw, [1.35, 1.9, -2.03], scene);
  for (const bx of [0.5, 2.2]) box(0.06, 0.26, 0.28, sw, [bx, 1.75, -2.05], scene);
  const r = rng(3); [[0.65, 0xe8a521], [1.05, 0xf3ead2], [1.42, 0xb8322e], [1.8, 0x7fb0d8]].forEach(([jx, c], i) => { const h = 0.3 + (i % 2) * 0.08;
    mesh(new THREE.CylinderGeometry(0.12, 0.12, h, 24), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.28, roughness: 0.08 }), [jx, 1.935 + h / 2, -2.03], scene, false);
    mesh(new THREE.CylinderGeometry(0.105, 0.105, h * 0.7, 20), mat(c, { roughness: 0.8 }), [jx, 1.94 + h * 0.35, -2.03], scene, false); mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.05, 24), mat(0x8a5a34), [jx, 1.96 + h, -2.03], scene); });
  // evergreen garland with red berries
  const gm = mat(0x2f6b3c, { roughness: 1 }), bm = mat(0xc92a2a, { roughness: 0.4 });
  for (let i = 0; i <= 46; i++) { const u = i / 46, x = -4.2 + u * 8.4, y = 3.55 - 0.3 * Math.sin((u * 4 % 1) * Math.PI); const b = mesh(new THREE.SphereGeometry(0.1 + r() * 0.04, 10, 8), gm, [x, y, -2.12], scene); b.scale.set(1.2, 0.8, 0.7); if (i % 4 === 2) mesh(new THREE.SphereGeometry(0.045, 10, 8), bm, [x + 0.03, y - 0.07, -2.03], scene); }
  // rug
  const rug = mesh(new THREE.CircleGeometry(1.5, 48), mat(0x8f2f2f, { roughness: 1 }), [0.3, 0.004, 0.3], scene, false); rug.rotation.x = -Math.PI / 2; const rug2 = mesh(new THREE.RingGeometry(1.25, 1.33, 48), mat(0xf3e6c4, { roughness: 1 }), [0.3, 0.006, 0.3], scene, false); rug2.rotation.x = -Math.PI / 2;
  // side table
  const top = new THREE.MeshStandardMaterial({ map: woodTex(1.4), color: 0xc49a66, roughness: 0.7 }), leg = new THREE.MeshStandardMaterial({ map: woodTex(0.6), color: 0x9a6a40, roughness: 0.8 });
  mesh(new RoundedBoxGeometry(0.86, 0.06, 1.0, 4, 0.02), top, [0.93, TY - 0.03, 0.25], scene);
  for (const lx of [0.56, 1.3]) for (const lz of [-0.18, 0.68]) box(0.07, TY - 0.06, 0.07, leg, [lx, (TY - 0.06) / 2, lz], scene);
  box(0.8, 0.08, 0.04, leg, [0.93, TY - 0.12, 0.7], scene); box(0.04, 0.08, 0.86, leg, [1.3, TY - 0.12, 0.25], scene);
  // popcorn bowl
  const bowl = new THREE.Group(); bowl.position.set(...BOWL); scene.add(bowl);
  const prof = []; for (let i = 0; i <= 12; i++) { const u = i / 12; prof.push([0.07 + 0.09 * Math.sin(u * 1.5), 0.105 * u ** 1.6]); } for (let i = 12; i >= 0; i--) { const u = i / 12; prof.push([0.06 + 0.09 * Math.sin(u * 1.5), 0.012 + 0.093 * u ** 1.6]); } prof.push([0, 0.012]);
  lathe(prof, new THREE.MeshPhysicalMaterial({ color: 0xb8322e, roughness: 0.35, clearcoat: 0.6, side: 2 }), bowl); lathe([[0.158, 0.098], [0.163, 0.106], [0.152, 0.107]], mat(0xfbf3e2, { roughness: 0.4 }), bowl);
  const PG = [1, 2, 3].map(popcornGeo), popM = new THREE.MeshStandardMaterial({ color: 0xfff3d6, roughness: 0.92 }); const N = 96; const rr = rng(21); const pieces = [];
  const pops = PG.map(g => { const im = new THREE.InstancedMesh(g, popM, N / 3); im.castShadow = im.receiveShadow = true; bowl.add(im); return im; });
  for (let i = 0; i < N; i++) { const a = rr() * 6.283, rad = Math.sqrt(rr()) * 0.122, h = 0.095 * (1 - (rad / 0.15) ** 2) + 0.02; pieces.push({ x: Math.cos(a) * rad, z: Math.sin(a) * rad, y: 0.04 + h * rr() ** 0.6, s: 0.027 + rr() * 0.009, rot: [rr() * 6, rr() * 6, rr() * 6], w: 0.6 + rr() * 0.6 }); }
  const KG = kernelGeo(), kM = new THREE.MeshPhysicalMaterial({ color: 0xe9a31c, roughness: 0.32, clearcoat: 0.5 }), tipM = mat(0xf7e3b0, { roughness: 0.6 });
  const mkKernel = (parent, s = 0.017) => { const k = new THREE.Group(); const m = mesh(KG, kM, null, k); const t = mesh(new THREE.SphereGeometry(0.4, 10, 8), tipM, [0, 0, 1.08], k, false); k.scale.setScalar(s); parent.add(k); return k; };
  const bowlK = []; for (let i = 0; i < 9; i++) { const k = mkKernel(bowl); const x = -0.1 + rr() * 0.075, z = (rr() - 0.5) * 0.13, rad = Math.hypot(x, z); k.position.set(x, 0.026 + Math.max(0, rad - 0.06) * 0.6, z); k.rotation.set((rr() - 0.5) * 0.5, rr() * 6, (rr() - 0.5) * 0.5); bowlK.push(k); }
  const dm = new THREE.Object3D();
  // u: how far the pile has slid (0..1); it stays slid after the bowl is level again
  function slide(u) {
    pieces.forEach((p, i) => { const mv = (p.x < 0.03 ? 0.105 : 0.03) * Math.min(1, u * p.w * 1.3); let x = p.x + mv, y = p.y - 0.012 * u; const rad = Math.hypot(x, p.z); let z = p.z; if (rad > 0.122) { x *= 0.122 / rad; z *= 0.122 / rad; y += (rad - 0.122) * 0.9; }
      dm.position.set(x, y, z); dm.rotation.set(p.rot[0] + mv * 9, p.rot[1], p.rot[2] + mv * 14); dm.scale.setScalar(p.s); dm.updateMatrix(); pops[i % 3].setMatrixAt((i / 3) | 0, dm.matrix); });
    pops.forEach(p => p.instanceMatrix.needsUpdate = true);
  }
  slide(0);
  const hero = mesh(PG[0], popM, [0.03, 0.158, 0.035], bowl); hero.scale.setScalar(0.037); hero.rotation.set(0.4, 1.1, 0.2);
  const flake = mesh(new THREE.SphereGeometry(0.22, 8, 6), mat(0x9a5a22, { roughness: 0.6 }), [0.2, -0.55, 0.3], hero, false); flake.scale.set(1, 0.4, 1.3);
  // white dish
  const cer = new THREE.MeshPhysicalMaterial({ color: 0xfbfaf6, roughness: 0.25, clearcoat: 0.7, side: 2 });
  const dish = new THREE.Group(); dish.position.set(...DISH); scene.add(dish); lathe([[0, 0.006], [0.055, 0.006], [0.088, 0.02], [0.09, 0.024], [0.055, 0.013], [0, 0.013]], cer, dish); lathe([[0, 0], [0.05, 0], [0.055, 0.006], [0, 0.006]], cer, dish);
  // ramekin for the sorted hard kernels
  const ram = new THREE.Group(); ram.position.set(...RAM); scene.add(ram);
  lathe([[0, 0], [0.048, 0], [0.058, 0.06], [0.05, 0.06], [0.043, 0.008], [0, 0.008]], new THREE.MeshPhysicalMaterial({ color: 0x3f7f8f, roughness: 0.3, clearcoat: 0.6, side: 2 }), ram);
  const ramK = []; for (let i = 0; i < 11; i++) { const k = mkKernel(scene); const a = rr() * 6.283, d = Math.sqrt(rr()) * 0.03; ramK.push({ k, loc: new THREE.Vector3(Math.cos(a) * d, 0.02 + (i > 6 ? 0.014 : 0) + rr() * 0.004, Math.sin(a) * d), rot: new THREE.Euler((rr() - 0.5), rr() * 6, (rr() - 0.5)), land: [(rr() - 0.5) * 0.07, (rr() - 0.5) * 0.06 - 0.01], roll: [(rr() - 0.5) * 0.03, (rr() - 0.5) * 0.03], spin: (rr() - 0.5) * 9 }); }
  const sample = mkKernel(scene, 0.019); sample.position.set(DISH[0] - 0.01, TY + 0.026, DISH[2] + 0.005); sample.rotation.set(0.1, 0.9, 0);
  return { scene, bowl, slide, bowlK, hero, dish, ram, ramK, sample };
}
