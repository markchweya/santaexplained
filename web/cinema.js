// Cinema lobby, concession counter, popcorn machine, close-up sets and auditorium for "The Popcorn Mystery"
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { rng } from './santa.js';
import { mat, mesh, woodTex } from './world.js';
import { popcornGeo, kernelGeo } from './kitchen.js';
import { buildPerson } from './people.js';

export const CT = 0.98, MX = 1.05, KET = [MX, CT + 0.6, -0.03], PILE = [MX, CT + 0.125, 0], MK = [60, 0, 0], KM = [70, 0, 0], AX = 40;
export const DK = [-0.2, CT, 0.14], DP = [0.3, CT, 0.14];
const box = (w, h, d, m, p, parent, sh = true) => mesh(new THREE.BoxGeometry(w, h, d), m, p, parent, sh);
const cyl = (r0, r1, h, m, p, parent, sh = true, seg = 24) => mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m, p, parent, sh);
function canvasTex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } t.anisotropy = 8; return t; }
const terrazzo = () => canvasTex(512, 512, (x, w, h) => { const r = rng(5); x.fillStyle = '#efe6d2'; x.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { x.fillStyle = ['#23346e', '#2d417f', '#c9bda2', '#d8ceb6', '#8d99c4', '#b9a98a'][Math.floor(r() * 6)]; x.beginPath(); x.ellipse(r() * w, r() * h, 2 + r() * 6, 2 + r() * 4, r() * 3, 0, 6.3); x.fill(); } }, [7, 8]);
const stripes = () => canvasTex(256, 128, (x, w, h) => { x.fillStyle = '#fbf3e3'; x.fillRect(0, 0, w, h); x.fillStyle = '#c62f2f'; for (let i = 0; i < 8; i++) x.fillRect(i * 32, 0, 16, h); });
export const EXTRAS = [
  { skin: 0xe8c4a8, hair: 0xc9c9cf, style: 'bun', top: 0xb9a3d9, coat: 0xb9a3d9, legs: 0x55506a, shoes: 0x3a3340, arm: 0.36 },   // silver-haired woman in lavender, with a ticket
  { skin: 0xd9a37c, hair: 0x4a3526, top: 0x6b7340, coat: 0x6b7340, legs: 0x34363c, shoes: 0x2a211a, arm: 0.38 },                // olive-parka man holding a cup
  { skin: 0xb88660, hair: 0x1d1714, top: 0x24345e, coat: 0x24345e, legs: 0x3a3d48, shoes: 0xe6e6e6, arm: 0.34 },                // navy-hoodie teenager
  { skin: 0xf0cdb4, hair: 0xb4582a, style: 'bun', top: 0x8a8f96, coat: 0x8a8f96, legs: 0x2f3138, shoes: 0x4a2f22, arm: 0.36 } ]; // copper-haired woman, rust scarf

export function buildCinema() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0d1226);
  const hemi = new THREE.HemisphereLight(0xfff1dd, 0x2a2440, 0.9); scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffe4c2, 1.9); key.position.set(-2.5, 6.5, 4.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); const sc = key.shadow.camera; sc.left = -5; sc.right = 5; sc.top = 6; sc.bottom = -4; sc.near = 1; sc.far = 22; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 4; scene.add(key);
  const back = new THREE.PointLight(0xffe6c4, 2.6, 9, 1.5); back.position.set(-0.2, 2.6, -1.6); scene.add(back);          // lights the customers' faces from the counter side
  const fill = new THREE.DirectionalLight(0xfff0dc, 1.0); fill.position.set(0.6, 3, -4); scene.add(fill);
  const glow = new THREE.PointLight(0xffc98a, 1.1, 3.2, 1.6); glow.position.set(MX, CT + 0.62, 0.05); scene.add(glow);  // the machine's warming lamp
  const lob = new THREE.Group(); scene.add(lob);
  const navy = mat(0x151c40, { roughness: 0.9 }), brass = mat(0xc9a14a, { roughness: 0.3, metalness: 0.85 }), burg = mat(0x6e1a26, { roughness: 0.95 }), oak = new THREE.MeshStandardMaterial({ color: 0xb98a55, roughness: 0.6, map: woodTex(3) }), stone = mat(0xd6cfc0, { roughness: 0.9, envMapIntensity: 0.15 }), red = mat(0xc2262b, { roughness: 0.4, metalness: 0.1 }), steel = mat(0xd8dce2, { roughness: 0.22, metalness: 0.95 }), white = mat(0xf6f3ee, { roughness: 0.35 });
  const fl = mesh(new THREE.PlaneGeometry(14, 16), new THREE.MeshStandardMaterial({ map: terrazzo(), roughness: 0.42 }), [0, 0, 3], lob); fl.rotation.x = -Math.PI / 2;
  const run = mesh(new THREE.PlaneGeometry(1.7, 8.2), burg, [-0.35, 0.006, 4.6], lob); run.rotation.x = -Math.PI / 2;
  for (const sx of [-1, 1]) box(0.035, 0.012, 8.2, brass, [-0.35 + sx * 0.87, 0.008, 4.6], lob);
  // walls, brass edging, shelves, doors
  box(14, 3.6, 0.2, navy, [0, 1.8, -2.1], lob); box(0.2, 3.6, 16, navy, [-5.2, 1.8, 3], lob); box(0.2, 3.6, 16, navy, [5.2, 1.8, 3], lob); box(14, 0.2, 16, mat(0x0c1024, { roughness: 1 }), [0, 3.6, 3], lob, false);
  for (const y of [1.12, 2.75]) { box(14, 0.045, 0.03, brass, [0, y, -1.98], lob, false); box(0.03, 0.045, 16, brass, [-5.08, y, 3], lob, false); box(0.03, 0.045, 16, brass, [5.08, y, 3], lob, false); }
  const sm = new THREE.MeshStandardMaterial({ map: stripes(), roughness: 0.7 });
  for (const y of [1.45, 2.0]) { box(2.6, 0.04, 0.28, oak, [-0.9, y, -1.86], lob); for (let i = 0; i < 6; i++) cyl(0.075, 0.055, 0.2, sm, [-2.0 + i * 0.44, y + 0.12, -1.86], lob, true, 4).rotation.y = Math.PI / 4; }
  const board = box(1.5, 0.8, 0.04, mat(0x0d1226, { roughness: 0.6 }), [1.9, 2.05, -1.97], lob, false); box(1.56, 0.86, 0.03, brass, [1.9, 2.05, -1.985], lob, false); for (let i = 0; i < 4; i++) box(1.0 - (i % 2) * 0.3, 0.035, 0.01, mat(0xe8dcc0, { roughness: 0.8 }), [1.8 - (i % 2) * 0.15, 2.3 - i * 0.16, -1.945], lob, false);
  for (let i = 0; i < 5; i++) { const l = cyl(0.16, 0.2, 0.1, mat(0xfff2d0, { emissive: 0xffd9a0, emissiveIntensity: 2.2 }), [-3 + i * 1.5, 3.44, 0.6 + (i % 2) * 3], lob, false); }
  // glazed entrance, pale daylight and a stationary teal delivery van outside
  box(14, 3.6, 0.2, navy, [0, 1.8, 8.9], lob); const day = mesh(new THREE.PlaneGeometry(5.4, 2.7), new THREE.MeshBasicMaterial({ color: 0xcfe2f1 }), [-0.35, 1.4, 12.5], lob, false); day.rotation.y = Math.PI;
  box(5.4, 2.7, 0.22, mat(0xdcebf5, { emissive: 0xcfe2f1, emissiveIntensity: 0.9, roughness: 1 }), [-0.35, 1.4, 8.92], lob, false);
  for (let i = 0; i <= 4; i++) box(0.07, 2.7, 0.26, brass, [-3.05 + i * 1.35, 1.4, 8.9], lob, false); box(5.5, 0.07, 0.26, brass, [-0.35, 2.76, 8.9], lob, false);
  const van = new THREE.Group(); van.position.set(-0.6, 0, 8.72); lob.add(van); const teal = mat(0x1f8f8a, { roughness: 0.45 }); mesh(new RoundedBoxGeometry(2.6, 1.15, 0.1, 3, 0.05), teal, [0, 0.95, 0], van, false); mesh(new RoundedBoxGeometry(0.9, 0.5, 0.1, 3, 0.05), mat(0x8fa9b8, { roughness: 0.2 }), [0.75, 1.42, 0.005], van, false); box(0.12, 0.16, 0.1, mat(0x111114), [1.28, 1.2, 0.02], van, false); for (const x of [-0.8, 0.8]) cyl(0.3, 0.3, 0.1, mat(0x18181b, { roughness: 0.8 }), [x, 0.36, 0.01], van, false).rotation.x = Math.PI / 2;
  // counter
  const cb = box(3.7, 0.93, 0.56, oak, [0, 0.465, 0], lob); mesh(new RoundedBoxGeometry(3.84, 0.05, 0.68, 3, 0.018), stone, [0, CT - 0.025, 0], lob); box(3.72, 0.03, 0.58, brass, [0, 0.05, 0], lob);
  // ---------- popcorn machine
  const mc = new THREE.Group(); mc.position.set(MX, CT, 0); lob.add(mc);
  mesh(new RoundedBoxGeometry(0.66, 0.12, 0.54, 3, 0.02), red, [0, 0.06, 0], mc); mesh(new RoundedBoxGeometry(0.7, 0.14, 0.58, 3, 0.03), red, [0, 0.94, 0], mc);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.035, 0.76, 0.035, red, [sx * 0.31, 0.5, sz * 0.25], mc);
  const gm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.1, transparent: true, opacity: 0.07, metalness: 0, envMapIntensity: 0.35, depthWrite: false });
  box(0.6, 0.75, 0.008, gm, [0, 0.5, 0.25], mc, false); box(0.008, 0.75, 0.48, gm, [0.31, 0.5, 0], mc, false); box(0.008, 0.75, 0.48, gm, [-0.31, 0.5, 0], mc, false);
  box(0.6, 0.012, 0.5, mat(0xe9e2d2, { roughness: 0.5 }), [0, 0.125, 0], mc);
  cyl(0.03, 0.03, 0.03, mat(0xfff0c8, { emissive: 0xffd08a, emissiveIntensity: 4 }), [0, 0.855, 0.12], mc, false);
  const ket = new THREE.Group(); ket.position.set(0, 0.6, -0.03); mc.add(ket); cyl(0.115, 0.1, 0.12, steel, [0, 0, 0], ket); cyl(0.118, 0.118, 0.012, steel, [0, 0.062, 0], ket);
  for (const sx of [-1, 1]) cyl(0.008, 0.008, 0.26, steel, [sx * 0.105, 0.19, 0], ket, false); cyl(0.012, 0.012, 0.3, steel, [0, 0.2, 0], ket, false);
  const lids = [-1, 1].map(sx => { const h = new THREE.Group(); h.position.set(0, 0.072, 0); ket.add(h); const d = mesh(new THREE.CylinderGeometry(0.118, 0.118, 0.008, 24, 1, false, sx > 0 ? 0 : Math.PI, Math.PI), steel, [0, 0, 0], h); return { h, sx }; });
  // pile and flying pieces: piece i rests at REST[i]; a piece with a pop time flies from the kettle to its place
  const PG = popcornGeo(2), popM = new THREE.MeshStandardMaterial({ color: 0xf6e9c6, roughness: 0.95 }), NP = 200, r = rng(31), REST = [];
  for (let i = 0; i < NP; i++) { const y = r() ** 1.6, rad = (1 - y) * Math.sqrt(r()), a = r() * 6.283; REST.push({ p: [Math.cos(a) * rad * 0.23, 0.145 + y * 0.27, Math.sin(a) * rad * 0.17], rot: [r() * 6, r() * 6, r() * 6], s: 0.021 + r() * 0.006, d: 0.42 + r() * 0.22, h: 0.07 + r() * 0.09, a0: r() * 6.283 }); }
  REST.sort((a, b) => a.p[1] - b.p[1]);
  const pile = new THREE.InstancedMesh(PG, popM, NP); pile.castShadow = true; mc.add(pile); const dm = new THREE.Object3D(); let POP = new Array(NP).fill(-1e9);
  const machine = { g: mc, REST, NP, setPops(times) { POP = times; }, update(t, extra, lidOpen = 0) {
    let open = lidOpen;
    for (let i = 0; i < NP; i++) { const R = REST[i], u = (t - POP[i]) / R.d; let x = R.p[0], y = R.p[1], z = R.p[2], s = R.s, rx = R.rot[0], ry = R.rot[1];
      if (u < 0) s = 0; else if (u < 1) { const sx0 = Math.cos(R.a0) * 0.06, sz0 = -0.03 + Math.sin(R.a0) * 0.06; x = sx0 + (R.p[0] - sx0) * u; z = sz0 + (R.p[2] - sz0) * u; y = 0.69 + (R.p[1] - 0.69) * u * u + R.h * 4 * u * (1 - u); rx += (1 - u) * 7; ry += (1 - u) * 5; s *= Math.min(1, 0.35 + u * 4); open = Math.max(open, 1 - Math.abs(u - 0.15) * 3); }
      else y -= 0.004 * Math.max(0, 1 - (u - 1) * 3) * Math.sin((u - 1) * 18);
      if (extra && extra[i]) { x += extra[i][0]; y += extra[i][1]; z += extra[i][2]; rx += extra[i][3] || 0; }
      dm.position.set(x, y, z); dm.rotation.set(rx, ry, R.rot[2]); dm.scale.setScalar(s); dm.updateMatrix(); pile.setMatrixAt(i, dm.matrix); }
    pile.instanceMatrix.needsUpdate = true; for (const L of lids) L.h.rotation.z = -L.sx * 0.5 * Math.max(0, Math.min(1, open)); } };
  // hero pieces (a raw kernel and a popped piece) that the script places anywhere in the scene
  const KG = kernelGeo(), kM = new THREE.MeshPhysicalMaterial({ color: 0xe9a31c, roughness: 0.3, clearcoat: 0.6 }), hullM = mat(0x8a5a22, { roughness: 0.5 });
  const mkKernel = (s = 0.0062) => { const k = mesh(KG, kM, null, scene); k.scale.setScalar(s); return k; };
  const mkPop = (seed, s = 0.02) => { const g = new THREE.Group(); scene.add(g); mesh(popcornGeo(seed), popM, null, g).scale.setScalar(s); const fl = mesh(new THREE.SphereGeometry(1, 8, 6), hullM, [s * 0.15, -s * 0.5, s * 0.55], g, false); fl.scale.set(s * 0.3, s * 0.1, s * 0.34); return g; };
  const heroK = mkKernel(), heroP = mkPop(7), sampleK = mkKernel(0.0075), sampleP = mkPop(9, 0.024), palmP = mkPop(11, 0.026), biteP = mkPop(4, 0.02);
  // dishes: raw kernels, popped pieces, unpopped leftovers
  function dish(n, popped, seed) { const g = new THREE.Group(); scene.add(g); const rr = rng(seed); mesh(new THREE.LatheGeometry([[0, 0.004], [0.075, 0.004], [0.095, 0.022], [0.1, 0.024], [0.094, 0.016], [0.07, 0.01], [0, 0.01]].map(p => new THREE.Vector2(...p)), 36), white, null, g);
    const items = []; for (let i = 0; i < n; i++) { const a = rr() * 6.283, rad = 0.012 + Math.sqrt(rr()) * 0.05; const o = popped ? mesh(popcornGeo(3 + (i % 3)), popM, null, g) : mesh(KG, kM, null, g); o.scale.setScalar(popped ? 0.017 : 0.0062); o.rotation.set(popped ? rr() * 6 : 0, rr() * 6, popped ? rr() * 6 : 0); items.push({ o, a, rad, y: popped ? 0.028 : 0.0155 }); }
    const api = { g, items, roll(spread, tilt = 0) { for (const it of items) { const k = 1 + 0.22 * spread; it.o.position.set(Math.cos(it.a) * it.rad * k * (1 - 0.3 * tilt), it.y + tilt * 0.003, Math.sin(it.a) * it.rad * k - tilt * (0.058 - Math.abs(Math.cos(it.a)) * 0.022 + Math.sin(it.a) * it.rad * k)); } } }; api.roll(0); return api; }
  const dishK = dish(9, false, 3), dishP = dish(5, true, 4), dishU = dish(7, false, 8);
  // metal scoop and two striped cartons
  const scoop = new THREE.Group(); scene.add(scoop); mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.13, 20, 1, true, 0, Math.PI), new THREE.MeshStandardMaterial({ color: 0xd8dce2, roughness: 0.25, metalness: 0.95, side: THREE.DoubleSide }), null, scoop).rotation.set(Math.PI / 2, 0, Math.PI / 2); cyl(0.013, 0.013, 0.1, mat(0x24262b, { roughness: 0.6 }), [0, 0.012, -0.11], scoop).rotation.x = Math.PI / 2;
  const scoopLoad = new THREE.Group(); scoop.add(scoopLoad); for (let i = 0; i < 9; i++) { const o = mesh(popcornGeo(1 + (i % 3)), popM, [(i % 3 - 1) * 0.026, -0.012 + (i > 5 ? 0.02 : 0), (Math.floor(i / 3) - 1) * 0.034], scoopLoad); o.scale.setScalar(0.016); o.rotation.set(i, i * 2, i * 3); }
  const scoopK = new THREE.Group(); scoop.add(scoopK); for (let i = 0; i < 14; i++) { const o = mesh(KG, kM, [(i % 4 - 1.5) * 0.018, -0.03, (Math.floor(i / 4) - 1.2) * 0.024], scoopK, false); o.scale.setScalar(0.0062); o.rotation.y = i; }
  const cartons = [0, 1].map(i => { const g = new THREE.Group(); scene.add(g); const c = cyl(0.075, 0.052, 0.19, sm, [0, 0.095, 0], g, true, 4); c.rotation.y = Math.PI / 4; const fill = new THREE.Group(); g.add(fill); for (let k = 0; k < 16; k++) { const o = mesh(popcornGeo(1 + (k % 3)), popM, [((k % 4) - 1.5) * 0.03, 0.2 + (k > 9 ? 0.025 : 0) - 0.01 * (k % 3), (Math.floor(k / 4) - 1.5) * 0.03], fill); o.scale.setScalar(0.017); o.rotation.set(k, k * 1.7, k * 0.6); } return { g, fill, setFill(u) { fill.position.y = -0.17 * (1 - u); fill.visible = u > 0.02; } }; });
  // loose pieces for pours (kernels into the kettle, popcorn into a carton)
  const loose = Array.from({ length: 16 }, (_, i) => ({ k: mkKernel(), p: mkPop(1 + (i % 3), 0.017) }));
  // notebook and pencil
  const nb = new THREE.Group(); scene.add(nb); const NBW = 0.2, NBH = 0.26; mesh(new RoundedBoxGeometry(NBW + 0.012, 0.016, NBH + 0.012, 2, 0.005), mat(0xf0786a, { roughness: 0.7 }), [0, -0.01, 0], nb);
  const pc = document.createElement('canvas'); pc.width = 512; pc.height = 666; const pctx = pc.getContext('2d'); const ptex = new THREE.CanvasTexture(pc); ptex.colorSpace = THREE.SRGBColorSpace; const page = mesh(new THREE.PlaneGeometry(NBW, NBH), new THREE.MeshStandardMaterial({ map: ptex, roughness: 0.9 }), [0, 0.0005, 0], nb, false); page.rotation.x = -Math.PI / 2;
  const pencil = new THREE.Group(); scene.add(pencil); cyl(0.0045, 0.0045, 0.14, mat(0x1c2f66, { roughness: 0.5 }), [0, 0.085, 0], pencil); cyl(0.0045, 0.0005, 0.015, mat(0xe8c79a), [0, 0.0075, 0], pencil, false);
  const notebook = { g: nb, pencil, NBW, NBH, ctx: pctx, tex: ptex, uv(u, v) { return new THREE.Vector3((u - 0.5) * NBW, 0.001, (v - 0.5) * NBH); } };
  // ---------- close-up set: a kernel held between thumb and fingertip
  const mk = new THREE.Group(); mk.position.set(...MK); scene.add(mk); const bigK = mesh(KG, kM, [0, 1, 0], mk); bigK.scale.setScalar(0.16); const tip = mesh(new THREE.SphereGeometry(1, 16, 12), mat(0xf7e3b0, { roughness: 0.6 }), [0, 0, 1.18], bigK, false); tip.scale.set(0.34, 0.26, 0.16);
  const skinM = mat(0xf0c0a2, { roughness: 0.55 }); const pads = [-1, 1].map(sx => { const f = mesh(new THREE.CapsuleGeometry(0.16, 0.5, 8, 16), skinM, [sx * 0.31, 0.9, 0], mk); f.rotation.z = sx * 0.5; f.rotation.x = 0.3; return f; });
  const bd = mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshBasicMaterial({ color: 0x1b244e }), [0, 1, -2.2], mk, false);
  // ---------- close-up set: inside the kettle, seen from above
  const km = new THREE.Group(); km.position.set(...KM); scene.add(km); cyl(1, 1, 0.06, steel, [0, 0, 0], km); mesh(new THREE.CylinderGeometry(1.03, 1.03, 0.5, 48, 1, true), new THREE.MeshStandardMaterial({ color: 0xc9ced6, roughness: 0.28, metalness: 0.9, side: THREE.DoubleSide }), [0, 0.25, 0], km);
  const arm = new THREE.Group(); arm.position.y = 0.09; km.add(arm); box(0.94, 0.05, 0.07, mat(0x8d949e, { roughness: 0.35, metalness: 0.9 }), [0.47, 0, 0], arm); cyl(0.07, 0.07, 0.5, steel, [0, 0.2, 0], arm);
  const kr = rng(77), KK = Array.from({ length: 64 }, () => ({ a: kr() * 6.283, r: 0.2 + kr() * 0.72, d: 0.25 + kr() * 0.5, sp: kr() * 6.283, o: mesh(KG, kM, null, km) })); KK.forEach(k => k.o.scale.setScalar(0.05));
  const kettleIn = { g: km, update(th) { arm.rotation.y = -th; for (const k of KK) { const rel = ((th - k.a) % 6.283 + 6.283) % 6.283, n = Math.floor((th - k.a) / 6.283), push = (n + Math.min(1, rel / 0.5) ** 0.7) * k.d, a = k.a + push, wob = Math.max(0, 1 - rel / 0.9); k.o.position.set(Math.cos(a) * k.r, 0.06 + 0.03 * wob * Math.abs(Math.sin(rel * 9)), Math.sin(a) * k.r); k.o.rotation.set(wob * rel * 4, k.sp + push * 2, 0); } } };
  // ---------- auditorium
  const au = new THREE.Group(); au.position.set(AX, 0, 0); scene.add(au); const seatM = mat(0x74202b, { roughness: 0.95 }), armM = mat(0x121214, { roughness: 0.6 }), dk = mat(0x0c1126, { roughness: 1 });
  box(9, 0.1, 9, mat(0x14182c, { roughness: 1 }), [0, -0.05, 0], au); box(9, 4, 0.2, dk, [0, 2, -3.2], au); box(0.2, 4, 9, dk, [-4.2, 2, 0], au); box(0.2, 4, 9, dk, [4.2, 2, 0], au); mesh(new THREE.PlaneGeometry(1.1, 9), mat(0x1c2a5c, { roughness: 1 }), [-2.75, 0.004, 0], au).rotation.x = -Math.PI / 2;
  const cushions = {}; for (const [row, z, y0] of [['C', 1.05, -0.22], ['D', 0, 0], ['E', -1.05, 0.22]]) { if (y0 > 0) box(9, y0, 1.05, mat(0x14182c, { roughness: 1 }), [0, y0 / 2, z - 0.1], au); for (let i = 0; i < 7; i++) { const x = -1.65 + i * 0.55; cushions[row + (i + 1)] = mesh(new RoundedBoxGeometry(0.47, 0.12, 0.46, 3, 0.04), seatM, [x, y0 + 0.4, z + 0.05], au); mesh(new RoundedBoxGeometry(0.47, 0.66, 0.11, 3, 0.04), seatM, [x, y0 + 0.74, z - 0.22], au).rotation.x = -0.12; box(0.4, 0.34, 0.4, armM, [x, y0 + 0.17, z + 0.02], au); }
    for (let i = 0; i <= 7; i++) box(0.055, 0.06, 0.44, armM, [-1.925 + i * 0.55, y0 + 0.6, z + 0.04], au); }
  const screenL = new THREE.PointLight(0xbfd4ff, 0, 14, 1.2); screenL.position.set(AX, 2.4, 6.5); scene.add(screenL);
  // background visitors
  const extras = EXTRAS.map(buildPerson); extras.forEach(e => scene.add(e.g)); const scarf = mesh(new THREE.TorusGeometry(0.1, 0.035, 8, 18), mat(0xa8482a, { roughness: 0.9 }), [0, 1.36, 0], extras[3].g); scarf.rotation.x = Math.PI / 2;
  const ticket = box(0.07, 0.002, 0.035, mat(0xfff6dd), null, scene, false), bag = mesh(new RoundedBoxGeometry(0.2, 0.16, 0.08, 2, 0.02), mat(0x4a3a5c, { roughness: 0.7 }), null, scene), cup = cyl(0.035, 0.028, 0.1, mat(0xf3ede0, { roughness: 0.6 }), null, scene);
  const bw = new THREE.Group(); lob.add(bw); for (const c of [...lob.children]) if (c !== bw && c.isMesh && c.position.z < -1.8) bw.add(c);
  return { scene, lob, au, bw, lights: { hemi, key, back, glow, fill, screenL }, machine, heroK, heroP, sampleK, sampleP, palmP, biteP, dishK, dishP, dishU, scoop, scoopLoad, scoopK, cartons, loose, notebook, macro: { g: mk, bigK, pads }, kettleIn, cushions, extras, ticket, bag, cup };
}
