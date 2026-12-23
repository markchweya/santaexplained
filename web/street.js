// Episode 2 sets: colourful town street, asphalt cutaway, miniature roller demonstration
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { rng, n3, noiseTex } from './santa.js';
import { mat, mesh, skyDome, softTex, cloudTex, woodTex } from './world.js';

export const TH = -0.5;                      // yaw of the street: the lane runs lower-right to upper-left
const KZ = -1.6, RZ = -6.6, ZB = -8.2;       // near kerb, far kerb, building fronts (street-local z)
const box = (w, h, d, m, p, parent, sh = true) => mesh(new THREE.BoxGeometry(w, h, d), m, p, parent, sh);
const rbox = (w, h, d, r, m, p, parent) => mesh(new RoundedBoxGeometry(w, h, d, 4, r), m, p, parent);
const cyl = (r, h, m, p, parent, seg = 20, r2 = r) => mesh(new THREE.CylinderGeometry(r2, r, h, seg), m, p, parent);
const ball = (r, m, p, parent, s) => { const x = mesh(new THREE.SphereGeometry(r, 20, 14), m, p, parent); if (s) x.scale.set(...s); return x; };

export function grainTex({ base = '#1d1a19', n = 7000, cols = ['#8f8c88', '#b9ad98', '#6e6a66', '#d8d0c0'], rmin = 0.5, rmax = 2.2, alpha = 0.8, rep = 6, seed = 3, size = 512 } = {}) {
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'); const r = rng(seed);
  x.fillStyle = base; x.fillRect(0, 0, size, size);
  for (let i = 0; i < n; i++) { x.fillStyle = cols[(r() * cols.length) | 0]; x.globalAlpha = alpha * (0.3 + 0.7 * r()); const rad = rmin + (rmax - rmin) * r() * r(); x.beginPath(); x.ellipse(r() * size, r() * size, rad, rad * (0.6 + 0.4 * r()), r() * 3, 0, 7); x.fill(); }
  x.globalAlpha = 1;
  const mk = srgb => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  return { map: mk(true), bump: mk(false) };
}
const grainMat = (o, m = {}) => { const g = grainTex(o); return new THREE.MeshStandardMaterial({ map: g.map, bumpMap: g.bump, bumpScale: 1.6, roughness: 0.96, ...m }); };
export const ASPHALT = { base: '#1d1a19', n: 7000 }, WEATHERED = { base: '#5d5b58', n: 9000, cols: ['#a9a6a0', '#c7bca8', '#8a8782', '#ded6c6'], rmax: 3, alpha: 0.9, seed: 9 }, CONCRETE = { base: '#8f8c84', n: 2500, cols: ['#a19e96', '#7d7a73', '#aeaba3'], rmax: 4, alpha: 0.35, seed: 5 };

export function stoneGeo(seed, detail = 1) {
  const g = new THREE.IcosahedronGeometry(1, detail); const p = g.attributes.position; const r = rng(seed); const sx = 0.8 + r() * 0.45, sy = 0.62 + r() * 0.45, sz = 0.8 + r() * 0.45, o = r() * 20;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const d = 1 + 0.5 * (n3(x * 1.3 + o, y * 1.3, z * 1.3) - 0.5); p.setXYZ(i, x * d * sx, y * d * sy, z * d * sz); }
  g.computeVertexNormals(); return g;
}
const STONES = [11, 23, 37, 41, 59, 67].map(s => stoneGeo(s));
const STONE_COLS = [0x9c9b98, 0x8d7a66, 0xcbb897, 0x7d7c7a, 0xb4a48c];

// the hero asphalt sample: one cooled, solid chunk with a flat top and rough broken sides
export function buildSample() {
  const g = new THREE.Group(); const W = 0.17, D = 0.15, H = 0.085;
  const geo = new THREE.BoxGeometry(W, H, D, 10, 5, 9); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const side = Math.max(Math.abs(x) / (W / 2), Math.abs(z) / (D / 2));
    const k = 0.02 * (n3(x * 28 + 3, y * 28, z * 28) - 0.5) * 2 * (side > 0.98 ? 1 : 0.25), e = side > 0.98 ? 0.012 * (n3(x * 9, 4, z * 9) - 0.5) * 2 : 0;
    const l = Math.hypot(x, z) || 1; p.setXYZ(i, x + (x / l) * (k + e), y + (y > 0 ? 0.003 : 0.008) * (n3(x * 30, 1, z * 30) - 0.5), z + (z / l) * (k + e)); }
  geo.computeVertexNormals();
  const m = grainMat({ ...ASPHALT, rep: 1, n: 2600, rmax: 5 }, { bumpScale: 2.2 }); mesh(geo, m, null, g);
  const r = rng(8); const sm = STONE_COLS.map(c => mat(c, { roughness: 0.85, flatShading: true }));
  for (let i = 0; i < 46; i++) { const a = r() * 6.283, onTop = i < 10; const s = mesh(STONES[i % 6], sm[i % 5], null, g, false);
    if (onTop) s.position.set((r() - 0.5) * W * 0.8, H / 2 - 0.004, (r() - 0.5) * D * 0.8); else { const fx = Math.abs(Math.cos(a)) > Math.abs(Math.sin(a)); s.position.set(fx ? Math.sign(Math.cos(a)) * W / 2 : (r() - 0.5) * W * 0.9, (r() - 0.5) * H * 0.75, fx ? (r() - 0.5) * D * 0.9 : Math.sign(Math.sin(a)) * D / 2); }
    s.scale.setScalar(onTop ? 0.006 + r() * 0.005 : 0.009 + r() * 0.011); s.rotation.set(r() * 6, r() * 6, r() * 6); }
  g.userData = { W, D, H }; return g;
}

function plasterMat(col, seed) { return new THREE.MeshStandardMaterial({ color: col, roughness: 0.93, bumpMap: noiseTex(seed, 256, 1.2, 3), bumpScale: 1.2 }); }
function paveTex() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); const r = rng(14);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = 196 + r() * 26; x.fillStyle = `rgb(${v},${v - 5},${v - 16})`; x.fillRect(i * 128, j * 128, 128, 128);
    for (let k = 0; k < 90; k++) { x.fillStyle = `rgba(${r() < 0.5 ? 90 : 240},${r() < 0.5 ? 85 : 235},${r() < 0.5 ? 78 : 225},0.12)`; x.fillRect(i * 128 + r() * 126, j * 128 + r() * 126, 2, 2); } }
  x.strokeStyle = 'rgba(70,62,52,0.75)'; x.lineWidth = 4; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 128, 0); x.lineTo(i * 128, 512); x.moveTo(0, i * 128); x.lineTo(512, i * 128); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// ---------- one building front with real recessed openings
function facade(parent, o) {
  const { x, w, h, col, trim = 0xfbf6ea, floors = 3, cols = 2, round = false, shop = false, balcony = false, door = 0x2f5d46, roof = 0x9c5a44, seed = 1, boxes = [] } = o;
  const g = new THREE.Group(); g.position.set(x, 0, ZB); parent.add(g);
  const wall = new THREE.Shape(); wall.moveTo(-w / 2, 0); wall.lineTo(w / 2, 0); wall.lineTo(w / 2, h); wall.lineTo(-w / 2, h); wall.closePath();
  const pm = plasterMat(col, seed), tm = mat(trim, { roughness: 0.8 }), glass = new THREE.MeshStandardMaterial({ color: 0x86a9cf, roughness: 0.12, metalness: 0.35, envMapIntensity: 1.6 });
  const dk = mat(0x3c4046, { roughness: 0.6, metalness: 0.4 }), stone = mat(0xbdb6a8);
  const openings = []; const fh = (h - 0.35) / floors, ww = Math.min(0.95, w / cols * 0.48);
  const path = (cx, y0, y1, hw, rd) => { const q = new THREE.Path(); q.moveTo(cx - hw, y0); q.lineTo(cx + hw, y0); if (rd) { q.lineTo(cx + hw, y1 - hw); q.absarc(cx, y1 - hw, hw, 0, Math.PI, false); } else { q.lineTo(cx + hw, y1); q.lineTo(cx - hw, y1); } q.lineTo(cx - hw, y0); return q; };
  for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) {
    const cx = -w / 2 + w * (c + 0.5) / cols;
    if (f === 0 && shop) continue;
    if (f === 0 && c === cols - 1) { openings.push({ cx, y0: 0.14, y1: 2.2, hw: 0.48, rd: round, door: true }); continue; }
    if (balcony && f === 1 && c === 0) { openings.push({ cx, y0: fh + 0.12, y1: fh + 2.0, hw: 0.5, rd: round, french: true }); continue; }
    openings.push({ cx, y0: f * fh + fh * 0.36, y1: f * fh + fh * 0.36 + fh * 0.5, hw: ww / 2, rd: round });
  }
  if (shop) { openings.push({ cx: -w * 0.15, y0: 0.72, y1: 2.2, hw: w * 0.27, shopwin: true }); openings.push({ cx: w * 0.31, y0: 0.14, y1: 2.2, hw: 0.46, door: true }); }
  for (const q of openings) wall.holes.push(path(q.cx, q.y0, q.y1, q.hw, q.rd));
  const fg = new THREE.ExtrudeGeometry(wall, { depth: 0.3, bevelEnabled: false }); fg.translate(0, 0, -0.3); mesh(fg, pm, null, g);
  box(w, h, 4.2, mat(0x23252c), [0, h / 2, -2.42], g);
  box(w + 0.05, 0.42, 0.07, mat(new THREE.Color(col).multiplyScalar(0.72).getHex()), [0, 0.21, 0.02], g);
  box(w + 0.1, 0.14, 0.16, tm, [0, h - 0.07, 0.05], g);                                  // cornice
  const rf = box(w + 0.3, 0.16, 3.4, mat(roof, { roughness: 0.8 }), [0, h + 0.82, -1.25], g); rf.rotation.x = 0.62;
  const gut = cyl(0.07, w + 0.2, dk, [0, h + 0.03, 0.17], g, 12); gut.rotation.z = Math.PI / 2;
  cyl(0.045, h - 0.3, dk, [w / 2 - 0.16, h / 2 + 0.12, 0.09], g, 10);
  box(0.5, 1.1, 0.5, plasterMat(new THREE.Color(col).multiplyScalar(0.85).getHex(), seed + 3), [-w * 0.25, h + 1.5, -1.6], g);
  for (const q of openings) { const hw = q.hw, H = q.y1 - q.y0, cy = (q.y0 + q.y1) / 2;
    if (q.shopwin) { const t = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.16, roughness: 0.05 }); mesh(new THREE.PlaneGeometry(hw * 2, H), t, [q.cx, cy, -0.2], g, false);
      box(hw * 2 + 0.16, 0.09, 0.2, tm, [q.cx, q.y0 - 0.045, 0.04], g); box(0.05, H, 0.05, tm, [q.cx, cy, -0.18], g);
      box(hw * 2, H + 0.6, 0.05, new THREE.MeshStandardMaterial({ color: 0xf6e3bd, emissive: 0x7a5a2a, emissiveIntensity: 0.35 }), [q.cx, cy, -1.5], g, false);
      const wd = new THREE.MeshStandardMaterial({ map: woodTex(1), color: 0xb98a5a, roughness: 0.7 }), crust = mat(0xc58a48, { roughness: 0.7 }), pale = mat(0xe2b877, { roughness: 0.7 }); const r = rng(5);
      for (const [sy, n] of [[q.y0 + 0.22, 3], [q.y0 + 0.78, 4]]) { box(hw * 2 - 0.1, 0.045, 0.34, wd, [q.cx, sy, -0.5], g);
        for (let i = 0; i < n; i++) { const lx = q.cx - hw + 0.28 + i * (hw * 2 - 0.56) / (n - 1); if ((i + (n === 3 ? 1 : 0)) % 2) { const l = ball(1, crust, [lx, sy + 0.14, -0.5], g, [0.17, 0.12, 0.13]); for (let k = -1; k <= 1; k++) box(0.012, 0.02, 0.16, pale, [lx + k * 0.07, sy + 0.255, -0.5], g, false).rotation.y = 0.5; }
          else { const l = mesh(new THREE.CapsuleGeometry(0.075, 0.26, 6, 12), crust, [lx, sy + 0.1, -0.5], g); l.rotation.z = Math.PI / 2; for (let k = -1; k <= 1; k++) box(0.012, 0.016, 0.1, pale, [lx + k * 0.09, sy + 0.172, -0.5], g, false).rotation.y = 0.6; } } }
      continue; }
    if (q.door) { const dm = mat(door, { roughness: 0.5 }); box(hw * 2, H, 0.06, dm, [q.cx, cy, -0.2], g); for (const py of [0.28, -0.22]) box(hw * 1.3, H * 0.34, 0.03, mat(new THREE.Color(door).multiplyScalar(0.8).getHex()), [q.cx, cy + py * H, -0.165], g, false);
      ball(0.04, mat(0xd9a436, { roughness: 0.25, metalness: 0.9 }), [q.cx - hw * 0.72, cy - 0.05, -0.13], g); cyl(0.012, 0.07, mat(0xd9a436, { metalness: 0.9, roughness: 0.3 }), [q.cx - hw * 0.72, cy - 0.05, -0.15], g, 8).rotation.x = Math.PI / 2;
      box(hw * 2 + 0.3, 0.14, 0.42, stone, [q.cx, 0.07, 0.2], g); }
    else { mesh(new THREE.PlaneGeometry(hw * 2, H), glass, [q.cx, cy, -0.22], g, false); box(0.045, H, 0.045, tm, [q.cx, cy, -0.19], g, false); box(hw * 2, 0.04, 0.045, tm, [q.cx, cy + (q.rd ? -0.05 : 0.1) * H, -0.19], g, false);
      box(hw * 2 + 0.22, 0.075, 0.22, tm, [q.cx, q.y0 - 0.037, 0.05], g); }
    const sur = new THREE.Shape(); const e = 0.085; sur.moveTo(q.cx - hw - e, q.y0); sur.lineTo(q.cx + hw + e, q.y0);
    if (q.rd) { sur.lineTo(q.cx + hw + e, q.y1 - hw); sur.absarc(q.cx, q.y1 - hw, hw + e, 0, Math.PI, false); } else { sur.lineTo(q.cx + hw + e, q.y1 + e); sur.lineTo(q.cx - hw - e, q.y1 + e); }
    sur.lineTo(q.cx - hw - e, q.y0); sur.holes.push(path(q.cx, q.y0, q.y1, hw, q.rd)); const sg = new THREE.ExtrudeGeometry(sur, { depth: 0.05, bevelEnabled: false }); mesh(sg, tm, null, g, false);
    if (q.french) { const iron = mat(0x25262b, { roughness: 0.5, metalness: 0.6 }); box(1.7, 0.09, 0.62, stone, [q.cx, q.y0 - 0.06, 0.31], g); for (const bx of [-0.7, 0.7]) box(0.07, 0.3, 0.45, stone, [q.cx + bx, q.y0 - 0.25, 0.22], g);
      for (let i = 0; i <= 12; i++) cyl(0.012, 0.62, iron, [q.cx - 0.8 + i * 1.6 / 12, q.y0 + 0.3, 0.58], g, 6); for (const sx of [-0.8, 0.8]) for (let i = 0; i < 4; i++) cyl(0.012, 0.62, iron, [q.cx + sx, q.y0 + 0.3, 0.1 + i * 0.16], g, 6);
      box(1.64, 0.035, 0.035, iron, [q.cx, q.y0 + 0.62, 0.58], g); for (const sx of [-0.8, 0.8]) box(0.035, 0.035, 0.6, iron, [q.cx + sx, q.y0 + 0.62, 0.3], g);
      for (let i = 0; i < 5; i++) ball(0.07, mat([0xe8435a, 0xf4a3b8, 0xffd24a][i % 3]), [q.cx - 0.5 + i * 0.25, q.y0 + 0.14, 0.45], g); }
  }
  for (const [c, f] of boxes) { const cx = -w / 2 + w * (c + 0.5) / cols, y = f * fh + fh * 0.36 - 0.02; box(ww + 0.1, 0.13, 0.17, mat(0x7a5236), [cx, y + 0.02, 0.2], g); const r = rng(seed * 7 + c + f * 3);
    for (let i = 0; i < 7; i++) ball(0.055 + r() * 0.02, mat(r() < 0.45 ? 0x4f9a4a : [0xe8435a, 0xffc93c, 0xf48fb1, 0xffffff][(r() * 4) | 0]), [cx - ww / 2 + 0.05 + i * ww / 6.5, y + 0.11 + r() * 0.04, 0.2], g); }
  if (shop) { const gm = mat(0x1f4d38, { roughness: 0.8 }); const cxs = -w * 0.15, aw = w * 0.54 + 0.5; const a = box(aw, 0.05, 1.0, gm, [cxs, 2.62, 0.44], g); a.rotation.x = 0.4;
    for (let i = 0; i < 9; i++) { const s = cyl(aw / 18, 0.04, gm, [cxs - aw / 2 + (i + 0.5) * aw / 9, 2.39, 0.91], g, 14); s.rotation.x = Math.PI / 2; } box(aw, 0.1, 0.04, gm, [cxs, 2.42, 0.91], g);
    box(aw, 0.03, 0.03, mat(0xf3e6c4), [cxs, 2.46, 0.925], g, false); }
  return { g, openings, fh };
}

function buildCar(col) {
  const g = new THREE.Group(); const p = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.35, clearcoat: 0.8 }), gl = mat(0x24303c, { roughness: 0.15, metalness: 0.4 }), rub = mat(0x18181a), hub = mat(0xc9ccd2, { metalness: 0.7, roughness: 0.3 });
  rbox(2.5, 0.62, 1.28, 0.22, p, [0, 0.62, 0], g); rbox(1.45, 0.56, 1.14, 0.22, p, [-0.1, 1.12, 0], g); rbox(1.3, 0.38, 1.17, 0.12, gl, [-0.1, 1.13, 0], g);
  for (const sx of [-0.8, 0.8]) for (const sz of [-0.62, 0.62]) { const w = cyl(0.3, 0.2, rub, [sx, 0.3, sz], g, 22); w.rotation.x = Math.PI / 2; const h = cyl(0.16, 0.21, hub, [sx, 0.3, sz], g, 14); h.rotation.x = Math.PI / 2; }
  for (const sz of [-0.42, 0.42]) { ball(0.09, mat(0xfff3c4, { emissive: 0x554422 }), [1.22, 0.68, sz], g, [0.5, 1, 1]); ball(0.07, mat(0xc8322c), [-1.23, 0.7, sz], g, [0.5, 1, 1]); }
  return g;
}

// rounded cartoon road roller; x is the direction of travel
export function buildRoller() {
  const g = new THREE.Group(); const Y = new THREE.MeshPhysicalMaterial({ color: 0xf0b40a, roughness: 0.42, clearcoat: 0.4 }), Yd = mat(0xc98f08, { roughness: 0.5 }), steel = new THREE.MeshStandardMaterial({ color: 0xa3a9b0, roughness: 0.32, metalness: 0.9 }), rub = mat(0x1a1a1c, { roughness: 0.92 }), dark = mat(0x2a2c32, { roughness: 0.55, metalness: 0.3 });
  const drum = new THREE.Group(); drum.position.set(1.3, 0.62, 0); g.add(drum);
  const dm = mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.5, 48), steel, null, drum); dm.rotation.x = Math.PI / 2;
  for (const sz of [-1, 1]) { const cap = cyl(0.3, 0.06, Y, [0, 0, sz * 0.76], drum, 24); cap.rotation.x = Math.PI / 2; for (let i = 0; i < 6; i++) { const b = cyl(0.035, 0.05, dark, [Math.cos(i * 1.047) * 0.44, Math.sin(i * 1.047) * 0.44, sz * 0.755], drum, 8); b.rotation.x = Math.PI / 2; } }
  const wheels = []; for (const sz of [-0.5, 0.5]) { const w = new THREE.Group(); w.position.set(-1.15, 0.58, sz); g.add(w); const t = mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.5, 32), rub, null, w); t.rotation.x = Math.PI / 2; const h = cyl(0.3, 0.52, Y, null, w, 20); h.rotation.x = Math.PI / 2;
    for (let i = 0; i < 5; i++) { const b = cyl(0.04, 0.54, dark, [Math.cos(i * 1.257) * 0.19, Math.sin(i * 1.257) * 0.19, 0], w, 8); b.rotation.x = Math.PI / 2; } wheels.push(w); }
  rbox(2.15, 0.7, 1.24, 0.18, Y, [-0.5, 1.22, 0], g); rbox(1.0, 0.5, 1.1, 0.16, Y, [-1.15, 1.68, 0], g);
  for (const sz of [-0.84, 0.84]) { box(1.15, 0.16, 0.1, Yd, [0.85, 0.68, sz], g).rotation.z = -0.1; box(0.14, 0.62, 0.1, Yd, [0.34, 0.98, sz], g); }
  rbox(0.34, 0.3, 1.78, 0.08, Yd, [0.34, 1.34, 0], g);
  for (const sx of [-0.2, 0.62]) for (const sz of [-0.58, 0.58]) cyl(0.04, 1.25, dark, [sx - 0.5, 2.2, sz], g, 8); rbox(1.2, 0.1, 1.42, 0.05, Y, [-0.3, 2.85, 0], g);
  rbox(0.5, 0.14, 0.6, 0.06, dark, [-0.62, 1.66, 0], g); rbox(0.14, 0.55, 0.6, 0.06, dark, [-0.86, 1.92, 0], g);
  const col = cyl(0.03, 0.5, dark, [-0.08, 1.8, 0], g, 8); col.rotation.z = 0.5; const sw = mesh(new THREE.TorusGeometry(0.17, 0.025, 8, 24), dark, [-0.2, 2.02, 0], g); sw.rotation.y = Math.PI / 2; sw.rotation.z = 0.5;
  cyl(0.055, 0.7, dark, [-1.45, 2.2, 0.38], g, 10); cyl(0.07, 0.12, steel, [-1.45, 2.58, 0.38], g, 10);
  for (const sz of [-0.42, 0.42]) ball(0.085, mat(0xfff3c4, { emissive: 0x443311 }), [0.55, 1.45, sz], g, [0.5, 1, 1]);
  box(0.5, 0.04, 1.5, dark, [1.3, 1.3, 0], g); return { g, drum, wheels, R: 0.62 };
}

function barrier(parent, x, z, yaw) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 32; const k = c.getContext('2d'); for (let i = 0; i < 8; i++) { k.fillStyle = i % 2 ? '#f6f3ea' : '#f26a1b'; k.fillRect(i * 32, 0, 32, 32); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const pm = new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }), om = mat(0xf26a1b, { roughness: 0.6 });
  const g = new THREE.Group(); g.position.set(x, -0.13, z); g.rotation.y = yaw; parent.add(g);
  box(1.95, 0.2, 0.05, pm, [0, 0.95, 0], g); box(1.95, 0.2, 0.05, pm, [0, 0.55, 0], g);
  for (const sx of [-0.8, 0.8]) { box(0.07, 1.1, 0.07, om, [sx, 0.55, 0], g); rbox(0.16, 0.1, 0.7, 0.04, mat(0x3a3a3f), [sx, 0.05, 0], g); } return g;
}

function person(parent, o) {
  const g = new THREE.Group(); parent.add(g); const skin = mat(o.skin || 0xe2a57c, { roughness: 0.6 }), coat = mat(o.coat, { roughness: 0.85 }), leg = mat(o.leg || 0x34415e, { roughness: 0.9 }), shoe = mat(0x2a211c);
  const body = mesh(new THREE.CapsuleGeometry(0.21, 0.42, 8, 16), coat, [0, 1.02, 0], g); const head = ball(0.17, skin, [0, 1.56, 0], g); ball(0.175, mat(o.hair || 0x4a3124), [0, 1.6, -0.03], g, [1, 0.9, 1]);
  const mk = (sx, y, len, r, m) => { const pv = new THREE.Group(); pv.position.set(sx, y, 0); g.add(pv); mesh(new THREE.CapsuleGeometry(r, len, 6, 10), m, [0, -len / 2 - r * 0.4, 0], pv); return pv; };
  const lL = mk(-0.1, 0.78, 0.55, 0.075, leg), lR = mk(0.1, 0.78, 0.55, 0.075, leg), aL = mk(-0.27, 1.3, 0.42, 0.06, coat), aR = mk(0.27, 1.3, 0.42, 0.06, coat);
  for (const l of [lL, lR]) rbox(0.13, 0.08, 0.24, 0.03, shoe, [0, -0.74, 0.05], l); for (const a of [aL, aR]) ball(0.062, skin, [0, -0.56, 0], a);
  if (o.hat) { cyl(0.16, 0.16, mat(0xffffff), [0, 1.76, 0], g, 16); ball(0.2, mat(0xffffff), [0, 1.9, 0], g, [1, 0.6, 1]); }
  if (o.scarf) mesh(new THREE.TorusGeometry(0.15, 0.05, 8, 20), mat(o.scarf), [0, 1.37, 0], g).rotation.x = Math.PI / 2;
  return { g, body, head, lL, lR, aL, aR };
}

// ---------- THE STREET
export function buildStreet() {
  const scene = new THREE.Scene(); scene.add(skyDome(0x2470d8, 0x7fb8f2, 0xdcecfa, 300)); scene.fog = new THREE.Fog(0xcfe3f6, 45, 170);
  scene.add(new THREE.HemisphereLight(0xcfe2ff, 0x9a8468, 1.05));
  const sun = new THREE.DirectionalLight(0xffe4bd, 3.1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -8; sc.right = 8; sc.top = 8; sc.bottom = -8; sc.near = 1; sc.far = 60; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4; scene.add(sun, sun.target);
  const face = new THREE.PointLight(0xfff1dc, 2.2, 9, 1.6); scene.add(face);
  const rim = new THREE.DirectionalLight(0xbcd8ff, 0.9); scene.add(rim, rim.target);
  { const ct = cloudTex(), r = rng(3); for (let k = 0; k < 7; k++) for (let i = 0; i < 9; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ct, color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false, fog: false, rotation: r() * 6 })); s.scale.setScalar(16 + r() * 12); s.position.set(-150 + k * 50 + (r() - 0.5) * 30, 70 + (k % 3) * 22 + (r() - 0.5) * 8, -190 + (k % 2) * 40 + (r() - 0.5) * 10); scene.add(s); } }
  const st = new THREE.Group(); st.rotation.y = TH; scene.add(st);
  const plane = (x0, x1, z0, z1, y, m) => { const p = mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), m, [(x0 + x1) / 2, y, (z0 + z1) / 2], st, false); p.rotation.x = -Math.PI / 2; return p; };
  const pt = paveTex(); pt.repeat.set(70 / 2.4, 11 / 2.4); const pavM = new THREE.MeshStandardMaterial({ map: pt, roughness: 0.9, bumpMap: pt, bumpScale: 0.6 });
  plane(-45, 25, KZ, 9.4, 0, pavM); const pt2 = paveTex(); pt2.repeat.set(70 / 2.4, 1.6 / 2.4); plane(-45, 25, ZB, RZ, 0, new THREE.MeshStandardMaterial({ map: pt2, roughness: 0.9 }));
  const rd = grainTex({ ...ASPHALT, n: 9000 }); rd.map.repeat.set(70 / 1.5, 4.8 / 1.5); rd.bump.repeat.copy(rd.map.repeat);
  const roadM = new THREE.MeshStandardMaterial({ map: rd.map, bumpMap: rd.bump, bumpScale: 2.4, roughness: 0.97 }); const road = plane(-45, 25, RZ + 0.18, KZ - 0.18, -0.13, roadM);
  const gran = grainMat({ base: '#d8d4cc', n: 3000, cols: ['#bcb8b0', '#f0ede6', '#9a968f'], rmax: 1.6, alpha: 0.6, rep: 1, seed: 21 }, { roughness: 0.8, bumpScale: 0.5 });
  for (let i = 0; i < 44; i++) { rbox(0.985, 0.17, 0.2, 0.02, gran, [-30 + i + 0.5, -0.075, KZ - 0.09], st); } box(70, 0.17, 0.2, gran, [-10, -0.075, RZ + 0.09], st);
  { const dm = mat(0x25272b, { roughness: 0.5, metalness: 0.6 }); box(0.62, 0.02, 0.3, dm, [1.9, -0.125, KZ - 0.36], st, false); for (let i = 0; i < 6; i++) box(0.035, 0.03, 0.26, mat(0x55585e, { metalness: 0.7, roughness: 0.4 }), [1.66 + i * 0.095, -0.118, KZ - 0.36], st, false);
    const r = rng(12); for (let i = 0; i < 9; i++) { const l = mesh(new THREE.CircleGeometry(0.035 + r() * 0.02, 8), mat([0xc77a2a, 0x8a9a3a, 0xd9a13a, 0x9a5a2a][i % 4], { side: 2 }), [-3 + r() * 7, i < 5 ? 0.004 : -0.125, i < 5 ? KZ + 0.15 + r() * 1.2 : KZ - 0.3 - r() * 0.5], st, false); l.rotation.set(-Math.PI / 2, 0, r() * 6); l.scale.x = 0.55; } }
  // buildings across the street
  const B = {};
  facade(st, { x: -17.6, w: 3.6, h: 6.0, col: 0xf2c1c8, floors: 3, cols: 2, seed: 2, roof: 0x7c6a66, door: 0x6a3a4a, boxes: [[0, 1]] });
  facade(st, { x: -13.8, w: 3.8, h: 6.8, col: 0xbfe3c8, floors: 3, cols: 2, round: true, seed: 3, door: 0x7a4a2a });
  B.blue = facade(st, { x: -9.9, w: 3.8, h: 7.2, col: 0xa9cdea, floors: 3, cols: 2, round: true, seed: 4, door: 0x27466e, roof: 0x5a6676, boxes: [[0, 1], [1, 1]] });
  B.bakery = facade(st, { x: -5.9, w: 4.0, h: 5.9, col: 0xf6d77a, floors: 2, cols: 2, shop: true, seed: 5, door: 0x1f4d38, boxes: [[0, 1], [1, 1]] });
  B.terra = facade(st, { x: -1.7, w: 4.2, h: 6.6, col: 0xd9774f, floors: 3, cols: 2, balcony: true, seed: 6, door: 0x4a2a1c, roof: 0x8a4a3a, boxes: [[1, 2]] });
  facade(st, { x: 2.6, w: 4.2, h: 6.1, col: 0xf3ead2, floors: 3, cols: 2, seed: 7, door: 0x8a2f2f, roof: 0x9c5a44, boxes: [[0, 1], [1, 2]] });
  facade(st, { x: 6.7, w: 3.8, h: 7.0, col: 0xc9b6e4, floors: 3, cols: 2, round: true, seed: 8, door: 0x3d2f5e, roof: 0x6a6272 });
  facade(st, { x: 10.6, w: 3.8, h: 6.2, col: 0xf5b98a, floors: 3, cols: 2, seed: 9, door: 0x2f5d46 });
  for (const tx of [-11.9, 0.5, 8.7]) { cyl(0.07, 1.7, mat(0x6a4a34), [tx, 0.85, RZ - 0.5], st, 8); for (const [dx, dy, s] of [[0, 2.1, 0.62], [0.3, 1.8, 0.45], [-0.32, 1.85, 0.48]]) ball(s, mat(0x5fa052, { roughness: 1 }), [tx + dx, dy, RZ - 0.5], st); }
  // bakery staff and a passer-by
  const bk = person(st, { coat: 0xfbfbf6, hat: true, leg: 0x4a4a52 }); bk.g.position.set(-5.9 - 0.6, 0.1, ZB - 1.05); bk.g.scale.setScalar(1.08);
  const loaf = ball(1, mat(0xc58a48), null, bk.g, [0.13, 0.08, 0.09]);
  const ped = person(st, { coat: 0x3f7f8f, scarf: 0xf2c14e, hair: 0x2c2420, leg: 0x3a3340 }); ped.g.scale.setScalar(1.1); ped.g.rotation.y = Math.PI / 2;
  // closed demonstration lane: barriers, parked roller, parked cars
  for (const z of [-2.9, -5.2]) { barrier(st, 7.6, z, Math.PI / 2 + 0.05); barrier(st, -12.6, z, Math.PI / 2 - 0.04); }
  const roller = buildRoller(); roller.g.position.set(-8.6, -0.13, -4.5); roller.g.rotation.y = 0.12; st.add(roller.g);
  const c1 = buildCar(0x3f8fd0); c1.position.set(-16.5, -0.13, RZ + 1.05); st.add(c1); const c2 = buildCar(0xe8553f); c2.position.set(-21.4, -0.13, RZ + 1.05); c2.rotation.y = Math.PI; st.add(c2);
  // demonstration bench (origin = centre of the tray, on the bench top)
  const bench = new THREE.Group(); scene.add(bench); bench.rotation.y = TH;
  const wd = new THREE.MeshStandardMaterial({ map: woodTex(1.2), color: 0xc49a66, roughness: 0.75 }), wd2 = new THREE.MeshStandardMaterial({ map: woodTex(0.7), color: 0xa9794a, roughness: 0.8 });
  const benchTop = rbox(2.75, 0.07, 0.58, 0.02, wd, [1.1, -0.035, 0], bench); const legs = [];
  for (const lx of [-0.15, 2.35]) for (const lz of [-0.22, 0.22]) legs.push(box(0.08, 1, 0.08, wd2, [lx, -0.57, lz], bench)); const str = box(2.5, 0.06, 0.05, wd2, [1.1, -0.5, 0], bench);
  const steel = new THREE.MeshStandardMaterial({ color: 0xb7bcc2, roughness: 0.35, metalness: 0.85 }); const tray = new THREE.Group(); bench.add(tray);
  box(0.36, 0.012, 0.3, steel, [0, 0.006, 0], tray); for (const [w, d, x, z] of [[0.36, 0.012, 0, 0.15], [0.36, 0.012, 0, -0.15], [0.012, 0.3, 0.18, 0], [0.012, 0.3, -0.18, 0]]) box(w, 0.036, d, steel, [x, 0.018, z], tray);
  { const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(new THREE.Vector2(0.06 + 0.11 * Math.sin(u * 1.45), 0.09 * u * u)); } for (let i = 10; i >= 0; i--) { const u = i / 10; pts.push(new THREE.Vector2(0.048 + 0.105 * Math.sin(u * 1.45), 0.012 + 0.08 * u * u)); }
    const bowl = mesh(new THREE.LatheGeometry(pts, 32), new THREE.MeshStandardMaterial({ color: 0x9a6a3c, roughness: 0.6, side: 2 }), [0.62, 0, 0.02], bench); const r = rng(4); const sm = STONE_COLS.map(c => mat(c, { flatShading: true }));
    for (let i = 0; i < 70; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 0.125; const s = mesh(STONES[i % 6], sm[i % 5], [0.62 + Math.cos(a) * d, 0.04 + (0.125 - d) * 0.42 + r() * 0.012, 0.02 + Math.sin(a) * d], bench, false); s.scale.setScalar(0.014 + r() * 0.012); s.rotation.set(r() * 6, r() * 6, r() * 6); } }
  const board = new THREE.Group(); board.position.set(1.72, 0.015, -0.02); bench.add(board); const tilt = new THREE.Group(); tilt.rotation.x = 0.42; tilt.position.set(0, 0, 0.2); board.add(tilt);
  rbox(1.06, 0.03, 0.46, 0.012, wd2, [0, 0.015, -0.23], tilt); box(0.04, 0.2, 0.04, wd2, [-0.4, 0.085, -0.3], board); box(0.04, 0.2, 0.04, wd2, [0.4, 0.085, -0.3], board); box(1.06, 0.03, 0.03, wd2, [0, 0.045, 0.0], tilt);
  const samples = [ASPHALT, WEATHERED, CONCRETE].map((o, i) => { const s = rbox(0.27, 0.055, 0.33, 0.012, grainMat({ ...o, rep: 1, n: i === 2 ? 700 : 2600, rmax: i === 1 ? 6 : 4.5 }, { bumpScale: i === 2 ? 0.5 : 2 }), [(i - 1) * 0.33, 0.058, -0.225], tilt); return s; });
  // the hero sample starts in the tray
  const sample = buildSample(); scene.add(sample);
  function update(t) {
    const u = (t * 0.32) % 12; const ph = u < 5 ? 0 : u < 6.2 ? (u - 5) / 1.2 : u < 9 ? 1 : u < 10.2 ? 1 - (u - 9) / 1.2 : 0; const e = ph * ph * (3 - 2 * ph);
    bk.g.position.x = -6.75 + 0.5 * e + 0.25 * Math.sin(t * 0.21); bk.aR.rotation.x = -1.0 - 0.5 * e; bk.aL.rotation.x = -0.9 - 0.45 * e; bk.body.rotation.x = 0.06 * Math.sin(t * 0.7); loaf.position.set(0, 0.86 + 0.42 * e, 0.42);
    const px = -16 + ((t * 0.62 + 6) % 30); ped.g.position.set(px, 0, RZ - 0.75); const s = Math.sin(t * 5.2); ped.lL.rotation.x = 0.55 * s; ped.lR.rotation.x = -0.55 * s; ped.aL.rotation.x = -0.4 * s; ped.aR.rotation.x = 0.4 * s; ped.g.position.y = 0.025 * Math.abs(Math.cos(t * 5.2));
  }
  return { scene, st, sun, face, rim, bench, benchTop, legs, str, tray, board, tilt, samples, sample, roller, road, roadM, update, B };
}

// ---------- MAGNIFIED CUTAWAY: stones, sand, fines and the dark binder that coats them
export function buildCutaway() {
  const scene = new THREE.Scene(); scene.add(skyDome(0xe9dcc2, 0xf3ead6, 0xf8f2e4, 120));
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb9a88a, 1.25)); const d = new THREE.DirectionalLight(0xfff1dc, 2.4); d.position.set(-3, 5, 6); scene.add(d); const d2 = new THREE.DirectionalLight(0xcfe0ff, 0.7); d2.position.set(4, -1, 3); scene.add(d2);
  const g = new THREE.Group(); scene.add(g); const r = rng(42); const HW = 1.35, HH = 2.0, HD = 0.42; const placed = [];
  const tryPlace = (rad, n, tries) => { const out = []; for (let i = 0; i < tries && out.length < n; i++) { const x = (r() * 2 - 1) * (HW - rad * 0.6), y = (r() * 2 - 1) * (HH - rad * 0.6), z = (r() * 2 - 1) * (HD - Math.min(rad, HD) * 0.7); let ok = true;
      for (const q of placed) { const dx = q.x - x, dy = q.y - y, dz = (q.z - z) * 1.6; if (dx * dx + dy * dy + dz * dz < (q.rad + rad) * (q.rad + rad) * 0.72) { ok = false; break; } } if (ok) { const o = { x, y, z, rad }; placed.push(o); out.push(o); } } return out; };
  const big = tryPlace(0.33, 26, 4000).concat(tryPlace(0.24, 40, 6000)), mid = tryPlace(0.12, 190, 30000), fineP = tryPlace(0.05, 900, 60000);
  const nat = STONE_COLS.map(c => mat(c, { roughness: 0.88, flatShading: true }));
  const coatM = () => new THREE.MeshStandardMaterial({ color: 0x12100f, roughness: 0.68, transparent: true, opacity: 0, emissive: 0xffa630, emissiveIntensity: 0, flatShading: true });
  const stones = []; const mk = (o, i, cls) => { const s = mesh(STONES[i % 6], nat[(i * 7 + cls) % 5], [o.x, o.y, o.z], g, false); const sc = o.rad * (0.85 + r() * 0.25); s.scale.setScalar(sc); s.rotation.set(r() * 6, r() * 6, r() * 6);
    const sh = new THREE.Mesh(s.geometry, coatM()); sh.scale.setScalar(1.09); s.add(sh); stones.push({ s, sh, o, cls, sc }); };
  big.forEach((o, i) => mk(o, i, 0)); mid.forEach((o, i) => mk(o, i, 1));
  const fines = new THREE.InstancedMesh(STONES[2], new THREE.MeshStandardMaterial({ roughness: 0.9, flatShading: true }), fineP.length); g.add(fines); const dm = new THREE.Object3D(), cA = new THREE.Color(), cB = new THREE.Color(0x12100f);
  const fineCol = fineP.map((_, i) => new THREE.Color(STONE_COLS[i % 5]).multiplyScalar(1.05)); const fineRot = fineP.map(() => [r() * 6, r() * 6, r() * 6]);
  const back = mesh(new THREE.BoxGeometry(HW * 2 - 0.1, HH * 2 - 0.1, 0.3), new THREE.MeshStandardMaterial({ color: 0x15110f, roughness: 0.7, transparent: true, opacity: 0 }), [0, 0, -HD - 0.12], g, false);
  const topY = HH;
  // show: 0..1 big, 1..2 mid, 2..3 fines.  coat: 0..1 from the top down.  hi: highlight strength
  function update(t, show, coat, hi) {
    const front = topY - coat * (HH * 2 + 0.8);
    for (const q of stones) { const a = Math.min(1, Math.max(0, (show - q.cls) * 1.4 - (q.o.y + HH) / (HH * 2) * 0.35 + 0.1)); const e = a * a * (3 - 2 * a); q.s.visible = e > 0.01; q.s.scale.setScalar(q.sc * (0.6 + 0.4 * e));
      const c = Math.min(1, Math.max(0, (q.o.y - front) / 0.5)); q.sh.material.opacity = c; q.sh.visible = c > 0.01; q.sh.material.emissiveIntensity = hi * 0.9 * Math.sin(Math.min(1, c) * Math.PI) + hi * 0.1 * c; }
    fineP.forEach((o, i) => { const a = Math.min(1, Math.max(0, (show - 2) * 1.4 - (o.y + HH) / (HH * 2) * 0.35 + 0.1)); dm.position.set(o.x, o.y, o.z); dm.rotation.set(...fineRot[i]); dm.scale.setScalar(a * o.rad); dm.updateMatrix(); fines.setMatrixAt(i, dm.matrix);
      const c = Math.min(1, Math.max(0, (o.y - front) / 0.5)); cA.copy(fineCol[i]).lerp(cB, c * 0.96); fines.setColorAt(i, cA); });
    fines.instanceMatrix.needsUpdate = true; fines.instanceColor.needsUpdate = true;
    back.material.opacity = Math.min(1, coat * 1.3); back.visible = coat > 0.01; back.scale.y = Math.min(1, coat * 1.25 + 0.001); back.position.y = topY + 0.15 - back.scale.y * (HH + 0.15);
  }
  return { scene, g, update, HW, HH, HD };
}

// ---------- MINIATURE ROLLER DEMONSTRATION on a tabletop
export function buildRollerDemo() {
  const scene = new THREE.Scene(); scene.add(skyDome(0xbfd6ee, 0xdde9f4, 0xf1ede2, 120));
  scene.add(new THREE.HemisphereLight(0xf4f8ff, 0xb9a88a, 1.1)); const d = new THREE.DirectionalLight(0xffeccb, 2.6); d.position.set(-4, 6, 5); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); const sc = d.shadow.camera; sc.left = -5; sc.right = 5; sc.top = 4; sc.bottom = -4; sc.far = 30; d.shadow.bias = -0.0005; d.shadow.normalBias = 0.02; scene.add(d);
  const wd = new THREE.MeshStandardMaterial({ map: woodTex(2.5), color: 0xc9a06c, roughness: 0.7 }); const top = mesh(new THREE.BoxGeometry(12, 0.3, 5), wd, [0, -0.15, 0], scene);
  const L = 6.4, Wd = 1.5, H0 = 0.2, H1 = 0.125; const fr = mat(0x8b6a48, { roughness: 0.8 }); for (const sz of [-1, 1]) box(L + 0.2, 0.09, 0.08, fr, [0, 0.045, sz * (Wd / 2 + 0.04)], scene); for (const sx of [-1, 1]) box(0.08, 0.09, Wd + 0.16, fr, [sx * (L / 2 + 0.06), 0.045, 0], scene);
  const base = mesh(new THREE.BoxGeometry(L, 0.05, Wd), grainMat({ ...ASPHALT, rep: 3 }), [0, 0.025, 0], scene);
  const cg = grainTex({ ...ASPHALT, n: 9000, rep: 1 }); const compM = new THREE.MeshStandardMaterial({ map: cg.map, bumpMap: cg.bump, bumpScale: 2.2, roughness: 0.96 });
  const comp = mesh(new THREE.BoxGeometry(1, H1, Wd - 0.02), compM, null, scene);
  const N = 4200, r = rng(77); const peb = new THREE.InstancedMesh(STONES[0], new THREE.MeshStandardMaterial({ roughness: 0.92, flatShading: true }), N); peb.castShadow = true; peb.receiveShadow = true; scene.add(peb);
  const P = []; for (let i = 0; i < N; i++) { const lay = r(); P.push({ x: (r() - 0.5) * L * 0.985, z: (r() - 0.5) * (Wd - 0.08), y: 0.04 + lay * (H0 - 0.035) + (lay > 0.75 ? r() * 0.05 : 0), s: 0.02 + r() * 0.022, rot: [r() * 6, r() * 6, r() * 6], top: lay > 0.55 }); const k = r(); peb.setColorAt(i, new THREE.Color(k < 0.82 ? 0x1f1a18 : k < 0.92 ? 0x3a3532 : 0x6a655f)); }
  const roller = buildRoller(); const S = 0.46; roller.g.scale.setScalar(S); scene.add(roller.g); const dm = new THREE.Object3D();
  function update(drumX) {
    const cl = drumX + 0.05; const len = Math.max(0.001, cl + L / 2); comp.scale.x = len; comp.position.set(-L / 2 + len / 2, H1 / 2 + 0.03, 0); comp.visible = len > 0.02; cg.map.repeat.set(len / 1.5, 1); cg.bump.repeat.copy(cg.map.repeat);
    for (let i = 0; i < N; i++) { const p = P[i]; const k = Math.min(1, Math.max(0, (drumX - p.x + 0.12) / 0.24)); dm.position.set(p.x, p.y * (1 - k) + k * Math.min(p.y, H1 + 0.012) * 0.86, p.z); dm.rotation.set(...p.rot); dm.scale.set(p.s, p.s * (1 - 0.45 * k), p.s); dm.updateMatrix(); peb.setMatrixAt(i, dm.matrix); }
    peb.instanceMatrix.needsUpdate = true;
    roller.g.position.set(drumX - 1.3 * S, H1 + 0.035, 0); const trav = drumX; roller.drum.rotation.z = -trav / (roller.R * S); for (const w of roller.wheels) w.rotation.z = -trav / (0.58 * S);
  }
  return { scene, update, roller, S, L, H0, H1 };
}
