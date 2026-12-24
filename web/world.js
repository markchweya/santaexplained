import * as THREE from 'three';
import { V, rng, noiseTex } from './santa.js';

// ---------- noise
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return (hash(xi, yi) * (1 - u) + hash(xi + 1, yi) * u) * (1 - v) + (hash(xi, yi + 1) * (1 - u) + hash(xi + 1, yi + 1) * u) * v;
}
export function fbm(x, y, o = 4) { let a = 0.5, f = 1, s = 0; for (let i = 0; i < o; i++) { s += a * vnoise(x * f, y * f); f *= 2.03; a *= 0.5; } return s; }
const ridge = (x, y, o = 5) => { let a = 0.5, f = 1, s = 0; for (let i = 0; i < o; i++) { s += a * (1 - Math.abs(2 * vnoise(x * f + 7, y * f + 3) - 1)); f *= 2.1; a *= 0.5; } return s; };

const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, ...o });
const edgeM = new THREE.LineBasicMaterial({ color: 0x6fa4f0, transparent: true, opacity: 0.8 });
const mesh = (g, m, p, parent, sh = true) => { const x = new THREE.Mesh(g, m); if (m.userData && m.userData.edges) x.add(new THREE.LineSegments(new THREE.EdgesGeometry(g, 20), edgeM)); if (p) x.position.set(...p); x.castShadow = sh; x.receiveShadow = true; parent && parent.add(x); return x; };
const sph = new THREE.SphereGeometry(1, 24, 16);

function skyDome(top, mid, bot, r = 300) {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { a: { value: new THREE.Color(top) }, b: { value: new THREE.Color(mid) }, c: { value: new THREE.Color(bot) } },
    vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform vec3 a,b,c; varying vec3 p; void main(){ float h=clamp(p.y,0.,1.); vec3 col=mix(c,b,smoothstep(0.,.22,h)); col=mix(col,a,smoothstep(.15,.8,h)); gl_FragColor=vec4(col,1.); }',
  });
  return new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16), m);
}

function softTex(kind = 'puff') {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  if (kind === 'puff') { g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); }
  else { g.addColorStop(0, 'rgba(255,255,255,0.35)'); g.addColorStop(0.7, 'rgba(235,245,255,0.55)'); g.addColorStop(0.88, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); }
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  if (kind === 'drop') { x.fillStyle = 'rgba(255,255,255,0.95)'; x.beginPath(); x.ellipse(44, 42, 11, 7, -0.6, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function cloudTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); const r = rng(31);
  for (let i = 0; i < 34; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 74, rad = 20 + r() * 26; const cx = 128 + Math.cos(a) * d, cy = 128 + Math.sin(a) * d * 0.8;
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, rad); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.62, 'rgba(255,255,255,0.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// ---------- snow crystal (shared by the cloud close-up and the village flake)
export function makeCrystal(seed = 5) {
  const r = rng(seed);
  const m = new THREE.MeshPhysicalMaterial({ color: 0xf2f8ff, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05, transparent: true, opacity: 0.96, emissive: 0x7fb4ff, emissiveIntensity: 0.18, flatShading: true, envMapIntensity: 1.2 });
  m.userData.edges = true;
  const g = new THREE.Group();
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex('puff'), color: 0xbfe0ff, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); glow.position.z = -0.2; g.add(glow);
  const plateG = new THREE.CylinderGeometry(1, 1, 1, 6); plateG.rotateX(Math.PI / 2);
  const plate = mesh(plateG, m, null, g, false);
  const inner = mesh(plateG, m, [0, 0, 0], g, false);
  const barG = new THREE.CylinderGeometry(0.12, 1, 1, 6); barG.translate(0, 0.5, 0);   // pointed, faceted needle
  const arms = [], sparks = [];
  for (let k = 0; k < 6; k++) {
    const a = new THREE.Group(); a.rotation.z = k * Math.PI / 3 + Math.PI / 6; g.add(a);
    const v = 0.93 + r() * 0.14, delay = r() * 0.07;
    const bar = mesh(barG, m, [0, 0, 0], a, false);
    const br = [];
    const AT = [0.2, 0.36, 0.52, 0.68, 0.84], LN = [0.3, 0.52, 0.44, 0.3, 0.17];
    for (let j = 0; j < 5; j++) for (const s of [-1, 1]) {
      const b = mesh(barG, m, [0, 0, 0], a, false); b.rotation.z = s * Math.PI / 3;
      const B = { b, at: AT[j] + (r() - 0.5) * 0.03, len: LN[j] * (0.88 + r() * 0.24), start: 0.2 + j * 0.13 + r() * 0.05, sub: [] };
      if (j === 1 || j === 2) for (const s2 of [-1, 1]) { const c = mesh(barG, m, [0, 0, 0], b, false); c.rotation.z = s2 * Math.PI / 3; B.sub.push(c); }
      br.push(B);
    }
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex('puff'), color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); a.add(sp); sparks.push(sp);
    arms.push({ bar, br, sp, v, delay });
  }
  const ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  g.userData.grow = (pa, pb, t = 0) => {
    const R = 0.045 + 0.1 * ease(pa), Rb = 0; plate.visible = inner.visible = false;
    plate.scale.set(R, R, 0.06 + 0.03 * pa); inner.scale.set(R * 0.55, R * 0.55, 0.09 + 0.04 * pa);
    glow.scale.setScalar(1.2 + 4.4 * ease(pb)); glow.material.opacity = 0.16 + 0.1 * pb;
    arms.forEach((A, k) => {
      const L = 1.6 * A.v * (0.03 + 0.09 * ease(pa) + 0.88 * ease((pb - A.delay) * 1.2));
      A.bar.position.y = Rb; A.bar.visible = L > 0.01; A.bar.scale.set(0.085, Math.max(L, 0.001), 0.045);
      A.sp.position.y = Rb + L; A.sp.material.opacity = pb > 0.3 ? (0.35 + 0.45 * Math.max(0, Math.sin(t * 3 + k * 1.7))) * ease((pb - 0.3) * 3) : 0; A.sp.scale.setScalar(0.3);
      for (const B of A.br) {
        const e = ease((pb - B.start) * 3.2); B.b.visible = e > 0.01 && L > B.at * 1.6 * A.v;
        B.b.position.y = Rb + B.at * 1.6 * A.v; B.b.scale.set(0.055, Math.max(B.len * e, 0.001), 0.036);
        B.sub.forEach(c => { const e2 = ease((pb - B.start - 0.22) * 3.5); c.visible = e2 > 0.01; c.position.y = 0.55; c.scale.set(0.8, Math.max(0.42 * e2, 0.001), 0.9); });
      }
    });
  };
  g.userData.grow(1, 1);
  return g;
}

function woodTex(rep = 3) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); const r = rng(91);
  x.fillStyle = '#c9c9c9'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8; i++) { const v = 170 + r() * 70; x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(0, i * 64, 512, 62); x.fillStyle = 'rgba(40,30,20,0.55)'; x.fillRect(0, i * 64 + 61, 512, 3);
    for (let k = 0; k < 26; k++) { x.strokeStyle = `rgba(60,40,25,${0.05 + r() * 0.13})`; x.lineWidth = 1 + r() * 1.5; const y = i * 64 + r() * 60; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(170, y + (r() - 0.5) * 9, 340, y + (r() - 0.5) * 9, 512, y); x.stroke(); }
    for (let k = 0; k < 2; k++) if (r() < 0.6) { x.fillStyle = 'rgba(60,40,25,0.35)'; x.beginPath(); x.ellipse(r() * 512, i * 64 + 14 + r() * 34, 9, 4.5, 0, 0, 7); x.fill(); }
    x.fillStyle = 'rgba(40,30,20,0.5)'; x.fillRect((r() * 512) | 0, i * 64, 3, 62); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const WOOD = woodTex(2.2), WOODB = woodTex(2.2); WOODB.colorSpace = THREE.NoColorSpace;
// ---------- VILLAGE
export function buildVillage() {
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x3a4380, 14, 75);
  scene.add(skyDome(0x151a4a, 0x4a4a9a, 0x9a7fc0));
  const r = rng(42);
  // stars
  { const p = []; for (let i = 0; i < 260; i++) { const a = r() * Math.PI * 2, e = 0.25 + r() * 1.2; p.push(Math.cos(a) * Math.cos(e) * 250, Math.sin(e) * 250, Math.sin(a) * Math.cos(e) * 250); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xdfe6ff, size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.8 }))); }
  { const ct = cloudTex(); const rc = rng(5); for (let k = 0; k < 9; k++) { const cx = -40 + k * 10 + rc() * 4, cy = 46 + rc() * 22, cz = -45 - rc() * 30; for (let i = 0; i < 12; i++) { const ox = (rc() - 0.5) * 22, oy = (rc() - 0.5) * 7;
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ct, color: new THREE.Color(0x5a62a8).lerp(new THREE.Color(0xd9d4f4), 0.4 + 0.6 * Math.min(1, Math.max(0, 0.5 + oy / 7))), transparent: true, opacity: 0.6, depthWrite: false, fog: false, rotation: rc() * 6 })); s.scale.setScalar(12 + rc() * 10); s.position.set(cx + ox, cy + oy, cz + (rc() - 0.5) * 8); scene.add(s); } } }
  // lights
  scene.add(new THREE.HemisphereLight(0x93a6ff, 0x4d5590, 0.85));
  const key = new THREE.DirectionalLight(0xe6eaff, 1.9); key.position.set(-3, 7, 6); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -5, right: 5, top: 6, bottom: -3, near: 1, far: 30 }); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(0x8fb0ff, 2.2); rim.position.set(4, 5, -6); scene.add(rim, rim.target);
  const face = new THREE.PointLight(0xffe2c0, 3.2, 9, 1.6); scene.add(face);

  // ground
  const snowBump = noiseTex(21, 256, 1.2, 40);
  const gm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, vertexColors: true, bumpMap: snowBump, bumpScale: 1.5 });
  const gg = new THREE.PlaneGeometry(90, 70, 260, 200); gg.rotateX(-Math.PI / 2);
  const pos = gg.attributes.position, col = [];
  const pathZ = z => Math.max(0, 1 - Math.abs((z + 0.25) / 0.6) ** 4);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i) - 8; pos.setZ(i, z);
    const pz = pathZ(z); const drift = fbm(x * 0.35 + 5, z * 0.35, 3) * 0.3 - 0.12 + Math.max(0, -z - 12) * 0.05;
    const y = (1 - pz) * (drift + 0.035) + pz * (fbm(x * 5, z * 5, 2) * 0.02 - 0.01);
    if (x > 24) { pos.setY(i, Math.min(y, -0.06)); col.push(0.9, 0.93, 1); continue; }
    const fw = Math.min(1, Math.max(0, 1 - (Math.abs(x + 0.25) - 1.5))) * Math.min(1, Math.max(0, (z - 0.3) / 0.3)) * Math.min(1, Math.max(0, (2.4 - z) / 0.5));
    pos.setY(i, y + (0.03 - y) * fw);
    const c = 1 - pz * (0.1 + fbm(x * 3, z * 3, 2) * 0.1); col.push(0.9 * c, 0.93 * c, 1.0 * (c + (1 - c) * 0.3));
  }
  gg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); gg.computeVertexNormals();
  mesh(gg, gm, null, scene, false);
  // cobbles peeking through along the path edges
  const stoneM = [mat(0x6f7488), mat(0x8a8794), mat(0x5d6278)];
  for (let i = 0; i < 90; i++) { const x = -9 + r() * 18, z = -0.25 + (r() < 0.5 ? -1 : 1) * (0.15 + r() * 0.42); const s = 0.06 + r() * 0.05; const m = mesh(sph, stoneM[i % 3], [x, 0.0, z], scene, false); m.scale.set(s * 1.3, s * 0.45, s); m.rotation.y = r() * 3; }

  // low stone wall with snow cap
  const wall = new THREE.Group(); scene.add(wall);
  const boxG = new THREE.BoxGeometry(1, 1, 1, 2, 2, 2);
  { const p = boxG.attributes.position; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)); const l = v.length(); v.multiplyScalar(0.72 / l * 0.45 + 0.55); p.setXYZ(i, v.x, v.y, v.z); } boxG.computeVertexNormals(); }
  for (let row = 0; row < 3; row++) { let x = -9 + (row % 2) * 0.2; while (x < 9) { const w = 0.34 + r() * 0.3; const m = mesh(boxG, stoneM[Math.floor(r() * 3)], [x + w / 2, 0.11 + row * 0.2, -1.35 + (r() - 0.5) * 0.04], wall); m.scale.set(w * 1.06, 0.215, 0.36 + r() * 0.05); x += w; } }
  for (let x = -9; x < 9; x += 0.3) { const m = mesh(sph, mat(0xf4f7ff), [x, 0.66 + r() * 0.02, -1.35], wall); m.scale.set(0.26, 0.085 + r() * 0.03, 0.24); }

  // lantern
  const lantern = new THREE.Group(); lantern.position.set(-0.98, 0, -2.0); scene.add(lantern);
  const iron = mat(0x1d1d28, { roughness: 0.5, metalness: 0.6 });
  mesh(new THREE.CylinderGeometry(0.045, 0.06, 2.05, 12), iron, [0, 1.02, 0], lantern);
  mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.12, 12), iron, [0, 0.06, 0], lantern);
  mesh(new THREE.CylinderGeometry(0.15, 0.1, 0.07, 6), iron, [0, 2.07, 0], lantern);
  const glass = new THREE.MeshStandardMaterial({ color: 0xffb648, emissive: 0xffa028, emissiveIntensity: 2.6, roughness: 0.4 });
  mesh(new THREE.CylinderGeometry(0.15, 0.11, 0.3, 6), glass, [0, 2.25, 0], lantern, false);
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.32, 6), iron, [Math.cos(a) * 0.135, 2.25, Math.sin(a) * 0.135], lantern, false).rotation.set(Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12); }
  mesh(new THREE.ConeGeometry(0.21, 0.17, 6), iron, [0, 2.48, 0], lantern);
  mesh(sph, mat(0xf4f7ff), [0, 2.55, 0], lantern).scale.set(0.15, 0.07, 0.15);
  const lampL = new THREE.PointLight(0xffa040, 34, 10, 1.6); lampL.position.set(0, 2.25, 0.1); lantern.add(lampL);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex('puff'), color: 0xffb050, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); glow.scale.setScalar(1.3); glow.position.set(0, 2.25, 0); lantern.add(glow);

  // houses
  const winM = new THREE.MeshStandardMaterial({ color: 0xffc670, emissive: 0xffa93a, emissiveIntensity: 1.9 });
  const snowM = mat(0xf4f7ff), woodD = mat(0x3b2418);
  function house(x, z, w, h, d, ry, wall, shut) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
    mesh(new THREE.BoxGeometry(w, h, d), mat(wall, { map: WOOD, bumpMap: WOODB, bumpScale: 2.5 }), [0, h / 2, 0], g);
    mesh(new THREE.BoxGeometry(w + 0.1, 0.5, d + 0.1), mat(0x7b7f92), [0, 0.25, 0], g);
    for (const sx of [-1, 1]) mesh(new THREE.BoxGeometry(0.16, h, 0.16), woodD, [sx * w / 2, h / 2, d / 2], g);
    mesh(new THREE.BoxGeometry(w + 0.2, 0.16, 0.14), woodD, [0, h, d / 2 + 0.02], g);
    const rh = w * 0.72, ov = 0.45;
    const tri = (W, H) => { const s = new THREE.Shape(); s.moveTo(-W, 0); s.lineTo(0, H); s.lineTo(W, 0); s.closePath(); return s; };
    const gable = mesh(new THREE.ExtrudeGeometry(tri(w / 2, rh), { depth: d, bevelEnabled: false }), mat(wall, { roughness: 0.85 }), [0, h, -d / 2], g);
    // roof slabs with thickness + thick snow
    const sl = Math.hypot(w / 2 + ov, rh * (1 + ov / (w / 2))), ang = Math.atan2(rh, w / 2);
    for (const sx of [-1, 1]) {
      const slab = new THREE.Group(); slab.position.set(sx * (w / 4), h + rh / 2, 0); slab.rotation.z = sx * -ang + (sx > 0 ? 0 : Math.PI); g.add(slab);
      mesh(new THREE.BoxGeometry(sl, 0.14, d + 0.7), woodD, [-(ov * 0.5) * (sx > 0 ? -1 : -1) * 0, 0.05, 0], slab).position.x = sx > 0 ? ov * 0.55 : ov * 0.55;
      const sn = mesh(boxG, snowM, [ov * 0.5, 0.3, 0], slab); sn.scale.set(sl * 1.02, 0.42, d + 0.85);
      for (let i = 0; i < 7; i++) { const b = mesh(sph, snowM, [sl / 2 + ov * 0.5 - 0.05, 0.2, -d / 2 + (i + 0.5) * d / 7], slab); b.scale.set(0.24, 0.26 + (i % 3) * 0.04, d / 11); }
      for (let i = 0; i < 6; i++) { const ic = mesh(new THREE.ConeGeometry(0.035, 0.22 + ((i * 7) % 5) * 0.05, 6), mat(0xcfe6ff, { roughness: 0.2, emissive: 0x5577aa, emissiveIntensity: 0.3 }), [sl / 2 + ov * 0.5 - 0.05, 0, d / 2 + 0.2 - i * 0.14], slab, false); ic.rotation.z = Math.PI - (sx * -ang + (sx > 0 ? 0 : Math.PI)); ic.position.y = -0.05; }
    }
    mesh(sph, snowM, [0, h + rh + 0.12, 0], g).scale.set(0.36, 0.3, d / 2 + 0.45);
    // windows, shutters, sills
    const win = (wx, wy, ww = 0.62, wh = 0.8) => {
      mesh(new THREE.BoxGeometry(ww, wh, 0.05), winM, [wx, wy, d / 2 + 0.01], g, false);
      mesh(new THREE.BoxGeometry(ww + 0.14, 0.08, 0.12), woodD, [wx, wy + wh / 2 + 0.03, d / 2 + 0.04], g); mesh(new THREE.BoxGeometry(ww + 0.14, 0.08, 0.16), woodD, [wx, wy - wh / 2 - 0.03, d / 2 + 0.06], g);
      mesh(new THREE.BoxGeometry(0.05, wh, 0.08), woodD, [wx, wy, d / 2 + 0.04], g); mesh(new THREE.BoxGeometry(ww, 0.05, 0.08), woodD, [wx, wy, d / 2 + 0.04], g);
      for (const sx of [-1, 1]) mesh(new THREE.BoxGeometry(0.3, wh + 0.06, 0.06), mat(shut), [wx + sx * (ww / 2 + 0.19), wy, d / 2 + 0.04], g);
      mesh(sph, snowM, [wx, wy - wh / 2 + 0.03, d / 2 + 0.1], g).scale.set(ww / 2 + 0.1, 0.06, 0.1);
    };
    win(-w * 0.24, h * 0.58); win(w * 0.24, h * 0.58); win(0, h + rh * 0.36, 0.5, 0.6);
    mesh(new THREE.BoxGeometry(0.4, 1.0, 0.4), mat(0x6b4a3a), [w * 0.25, h + rh * 0.75, -d * 0.2], g); mesh(sph, snowM, [w * 0.25, h + rh * 0.75 + 0.52, -d * 0.2], g).scale.set(0.3, 0.12, 0.3);
    const pl = new THREE.PointLight(0xffa850, 4, 7, 1.8); pl.position.set(0, h * 0.5, d / 2 + 1.2); g.add(pl);
    return g;
  }
  house(-4.6, -8.5, 4.2, 2.9, 4.5, 0.22, 0xb07850, 0x2f6b62);
  house(1.2, -11.5, 4.8, 3.2, 5, -0.05, 0xc08a5a, 0x8f2f2f);
  house(6.6, -8.0, 3.8, 2.7, 4.2, -0.3, 0xa06a46, 0x35557f);

  // pines
  const pineM = mat(0x1d4a3a), trunkM = mat(0x3a2619);
  function pine(x, z, s) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
    mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.8, 8), trunkM, [0, 0.4, 0], g);
    for (let i = 0; i < 4; i++) { const rr = 1.1 - i * 0.22, y = 0.9 + i * 0.75; mesh(new THREE.ConeGeometry(rr, 1.3, 10), pineM, [0, y + 0.3, 0], g); const sn = mesh(new THREE.ConeGeometry(rr * 0.82, 0.75, 10), snowM, [0.03, y + 0.66, 0.05], g, false); sn.rotation.z = 0.05; }
    return g;
  }
  [[-8.3, -6, 1.3], [-7, -12, 1.7], [-1.9, -13.5, 1.9], [4.3, -13, 1.6], [9.5, -11, 1.8], [10.5, -5.5, 1.2], [-10.5, -9, 1.6], [-3.2, -17, 2.1], [2.5, -18, 2.2], [7.5, -17, 2], [-12, -15, 2.2], [13, -15, 2.1], [-15, -8, 1.5], [15, -9, 1.6], [0, -22, 2.4], [-7, -22, 2.3], [9, -23, 2.5], [-3.4, -5.2, 0.9], [3.9, -4.6, 0.8]].forEach(p => pine(...p));

  // layered mountain silhouettes
  const mountains = (z, hgt, base, snow, seed, w = 260) => {
    const g = new THREE.PlaneGeometry(w, 1, 240, 1); const p = g.attributes.position, c = []; const cb = new THREE.Color(base), cs = new THREE.Color(snow);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i); const top = p.getY(i) > 0; const y = top ? hgt * (0.35 + 0.9 * ridge(x * 0.018 + seed, seed * 1.7, 5)) : -2; p.setY(i, y); const k = top ? 1 : 0; c.push(cb.r + (cs.r - cb.r) * k, cb.g + (cs.g - cb.g) * k, cb.b + (cs.b - cb.b) * k); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })); m.position.set(0, 0, z); scene.add(m);
  };
  mountains(-120, 46, 0x2e3176, 0xb9b4ec, 3.1); mountains(-85, 30, 0x272c66, 0x8f90d6, 8.4); mountains(-55, 15, 0x1c2350, 0x5560a8, 1.2);

  // falling snow, fully deterministic in t
  const N = 900, flakes = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.92, fog: false }), N);
  flakes.frustumCulled = false; scene.add(flakes);
  const fl = []; for (let i = 0; i < N; i++) fl.push([r(), r(), r(), 0.55 + r() * 0.7, r() * 6.28, 0.011 + r() * r() * 0.022]);
  const dm = new THREE.Object3D();
  function snow(t, cx = 0) {
    for (let i = 0; i < N; i++) {
      const f = fl[i]; const z = -20 + f[2] * 23.5; const y = 8 - ((f[1] * 8 + f[3] * t) % 8);
      let x = ((f[0] * 22 + t * 0.22 + Math.sin(t * 0.7 + f[4]) * 0.28 + 1000) % 22) - 11 + cx;
      dm.position.set(x, y, z + Math.sin(t * 0.5 + f[4] * 2) * 0.15); dm.scale.setScalar(f[5] * (y < 0.05 ? 0 : 1)); dm.updateMatrix(); flakes.setMatrixAt(i, dm.matrix);
    }
    flakes.instanceMatrix.needsUpdate = true;
  }
  // hero flake + footprint + breath
  const hero = makeCrystal(9); hero.scale.setScalar(0.03); scene.add(hero);
  const fp = new THREE.Group(); scene.add(fp);
  { const s = new THREE.Shape(); s.absellipse(0, 0, 0.14, 0.235, 0, Math.PI * 2);
    const m = mesh(new THREE.ShapeGeometry(s, 32), new THREE.MeshStandardMaterial({ color: 0x7a8fcc, roughness: 1 }), null, fp, false); m.rotation.x = -Math.PI / 2; m.position.y = 0.036;
    const rimG = new THREE.TorusGeometry(1, 0.11, 8, 40); const rm = mesh(rimG, mat(0xffffff), null, fp, false); rm.rotation.x = Math.PI / 2; rm.scale.set(0.15, 0.245, 0.14); rm.position.y = 0.03;
    for (let i = 0; i < 4; i++) { const tr = mesh(new THREE.BoxGeometry(0.2, 0.004, 0.022), new THREE.MeshStandardMaterial({ color: 0x7486bb, roughness: 1 }), [0, 0.04, -0.13 + i * 0.085], fp, false); }
  }
  const breath = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex('puff'), color: 0xdfe8ff, transparent: true, opacity: 0, depthWrite: false, fog: false })); scene.add(breath);
  const puffs = []; for (let i = 0; i < 10; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex('puff'), color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); scene.add(s); puffs.push(s); }

  // ---------- porch set (far to the side of the village)
  const porch = new THREE.Group(); porch.position.set(30, 0, 0); scene.add(porch);
  const wood = mat(0xb07a50, { map: WOOD, bumpMap: WOODB, bumpScale: 2 }), woodL = mat(0xd09a66, { map: WOOD, bumpMap: WOODB, bumpScale: 1.5, roughness: 0.6 });
  mesh(new THREE.BoxGeometry(7, 0.16, 3.4), wood, [0.2, 0.0, -0.2], porch);
  for (let i = 0; i < 14; i++) mesh(new THREE.BoxGeometry(0.02, 0.165, 3.4), woodD, [-3.3 + i * 0.5, 0.0, -0.2], porch, false);
  mesh(new THREE.BoxGeometry(7, 3.6, 0.3), mat(0xb0744c, { map: WOOD, bumpMap: WOODB, bumpScale: 2.5 }), [0.2, 1.8, -1.9], porch);
  for (let i = 0; i < 8; i++) mesh(new THREE.BoxGeometry(7, 0.02, 0.02), woodD, [0.2, 0.45 + i * 0.42, -1.74], porch, false);
  { const wx = 0.75, wy = 1.75; mesh(new THREE.BoxGeometry(0.9, 1.0, 0.05), winM, [wx, wy, -1.73], porch, false);
    mesh(new THREE.BoxGeometry(1.06, 0.09, 0.14), woodD, [wx, wy + 0.54, -1.7], porch); mesh(new THREE.BoxGeometry(1.06, 0.09, 0.2), woodD, [wx, wy - 0.54, -1.68], porch);
    mesh(new THREE.BoxGeometry(0.05, 1, 0.08), woodD, [wx, wy, -1.7], porch); mesh(new THREE.BoxGeometry(0.9, 0.05, 0.08), woodD, [wx, wy, -1.7], porch);
    for (const sx of [-1, 1]) mesh(new THREE.BoxGeometry(0.36, 1.06, 0.06), mat(0x2f6b62), [wx + sx * 0.66, wy, -1.7], porch); }
  for (const x of [-1.25, 1.75]) mesh(new THREE.BoxGeometry(0.2, 3.4, 0.2), woodD, [x, 1.7, 1.2], porch);
  mesh(new THREE.BoxGeometry(7, 0.26, 0.26), woodD, [0.2, 3.1, 1.2], porch);
  mesh(new THREE.BoxGeometry(7.4, 0.14, 3.9), woodD, [0.2, 3.35, -0.1], porch);
  for (let i = 0; i < 12; i++) { const b = mesh(sph, snowM, [-3 + i * 0.6, 3.3, 1.75], porch); b.scale.set(0.36, 0.2 + (i % 3) * 0.04, 0.3); }
  for (let i = 0; i < 9; i++) mesh(new THREE.ConeGeometry(0.03, 0.2 + (i * 3 % 4) * 0.05, 6), mat(0xcfe6ff, { roughness: 0.2 }), [-0.6 + i * 0.22, 2.9, 1.3], porch, false).rotation.z = Math.PI;
  // table + miniature mountain
  const table = new THREE.Group(); table.position.set(0.62, 0, 0.25); porch.add(table);
  mesh(new THREE.BoxGeometry(0.95, 0.06, 0.62), woodL, [0, 0.9, 0], table);
  for (const [x, z] of [[-0.4, -0.25], [0.4, -0.25], [-0.4, 0.25], [0.4, 0.25]]) mesh(new THREE.BoxGeometry(0.07, 0.82, 0.07), wood, [x, 0.49, z], table);
  mesh(new THREE.BoxGeometry(0.85, 0.06, 0.05), wood, [0, 0.8, 0.25], table);
  const mm = new THREE.Group(); mm.position.set(0.08, 0.93, 0); table.add(mm);
  mesh(new THREE.CylinderGeometry(0.3, 0.31, 0.03, 24), mat(0x4a2f1f), [0, 0.015, 0], mm);
  { const g = new THREE.ConeGeometry(0.28, 0.46, 40, 14); const p = g.attributes.position, c = [];
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = Math.atan2(z, x); const k = 1 + 0.16 * Math.sin(a * 5 + y * 9) * (0.4 + (0.23 - y)) + 0.1 * Math.sin(a * 9 + 2); p.setX(i, x * k); p.setZ(i, z * k);
      const h = (y + 0.23) / 0.46; const sn = h > 0.6 + 0.07 * Math.sin(a * 6); if (sn) c.push(0.96, 0.97, 1); else if (h > 0.42) c.push(0.48, 0.45, 0.42); else c.push(0.2 + h * 0.2, 0.5 - h * 0.25, 0.22); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals();
    mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }), [0, 0.26, 0], mm); }
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.3; mesh(new THREE.ConeGeometry(0.022, 0.07, 6), pineM, [Math.cos(a) * 0.22, 0.09, Math.sin(a) * 0.22], mm, false); }
  const peak = V(30 + 0.62 + 0.08, 0.93 + 0.5, 0.25);
  const pl2 = new THREE.PointLight(0xffb060, 6, 7, 1.6); pl2.position.set(0.3, 2.6, 0.6); porch.add(pl2);
  mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.2, 6), glass, [0.3, 2.72, 0.6], porch, false); mesh(new THREE.ConeGeometry(0.15, 0.1, 6), iron, [0.3, 2.87, 0.6], porch, false); mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.3, 4), iron, [0.3, 3.05, 0.6], porch, false);

  return { scene, key, rim, face, snow, hero, fp, breath, puffs, peak, lampL };
}

// ---------- CLOUD INTERIOR
export function buildCloud() {
  const scene = new THREE.Scene();
  scene.add(skyDome(0x24368f, 0x5a6fd0, 0xa9a6e8, 80));
  scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x6f78d0, 0.55));
  const d = new THREE.DirectionalLight(0xffffff, 1.5); d.position.set(3, 5, 6); scene.add(d);
  const d2 = new THREE.DirectionalLight(0xc0b0ff, 1.4); d2.position.set(-4, -2, 3); scene.add(d2);
  const r = rng(77), puff = softTex('puff'), drop = softTex('drop');
  const cloudT = cloudTex(); const puffs = [];
  const cluster = (cx, cy, cz, S, n) => { for (let i = 0; i < n; i++) { const u0 = r() * 2 - 1, ox = u0 * 1.1 * S, up = r() * (1 - u0 * u0), oy = up * 0.75 * S, oz = (r() - 0.5) * 0.6 * S - up;
      const col = new THREE.Color(0x8e9be6).lerp(new THREE.Color(0xffffff), Math.min(1, 0.25 + up * 1.3));
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudT, color: col, transparent: true, opacity: 0.92, depthWrite: false, toneMapped: false, rotation: r() * 6.28 })); const sc = S * (0.55 + r() * 0.35) * (0.7 + 0.5 * (1 - Math.abs(u0))); s.scale.set(sc, sc, 1);
      s.userData = { x: cx + ox, y: cy + oy + 14, z: cz + oz, v: 0.3 }; scene.add(s); puffs.push(s); }
    puffs.slice(-n).sort((p, q) => p.userData.z - q.userData.z).forEach((p, i) => p.renderOrder = -50 + cz + i * 0.01); };
  [[-5.2, -11, -15, 3.4, 22], [5.4, -6.5, -16, 3.6, 22], [-5.6, -1.5, -17, 3.8, 22], [5.2, 3.5, -15, 3.4, 22], [-5, 8, -16, 3.6, 22], [5.6, 11.5, -17, 3.6, 22], [0.5, -13.5, -24, 5, 24]].forEach(c => cluster(...c));
  const drops = []; for (let i = 0; i < 90; i++) { const far = r(); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: far > 0.45 ? puff : drop, color: 0xdcebff, transparent: true, opacity: far > 0.45 ? 0.5 : 0.85, depthWrite: false })); const sc = far > 0.45 ? 0.1 + r() * 0.16 : 0.09 + r() * 0.1; s.scale.setScalar(sc); s.userData = { x: -6 + r() * 12, y: r() * 16, z: far > 0.45 ? -9 + r() * 6 : -3 + r() * 4.5, v: 0.25 + r() * 0.3, ph: r() * 6 }; if (Math.hypot(s.userData.x, s.userData.z) < 1.6) s.userData.x += 2.5; scene.add(s); drops.push(s); }
  const crystal = makeCrystal(5); scene.add(crystal);
  const others = []; const om = new THREE.MeshPhysicalMaterial({ color: 0xe8f3ff, roughness: 0.2, transparent: true, opacity: 0.6, flatShading: true, emissive: 0x88a8dd, emissiveIntensity: 0.3 });
  const pg = new THREE.CylinderGeometry(1, 1, 0.14, 6), cg = new THREE.CylinderGeometry(0.3, 0.3, 1.6, 6);
  [[-2.6, 2.2, -3.5, 0], [2.9, -1.6, -4.5, 1], [-3.1, -2.6, -5, 1], [2.4, 3.3, -6, 0], [-1.2, 4.4, -7, 1], [3.6, 0.8, -7.5, 0]].forEach(([x, y, z, col], i) => { const m = new THREE.Mesh(col ? cg : pg, om); m.scale.setScalar(col ? 0.34 : 0.4); m.userData = { x, y, z, i }; scene.add(m); others.push(m); });
  // translucent vapour flow toward the crystal's edges
  const vap = [], TR = 7; const streak = softTex('puff');
  for (let i = 0; i < 54; i++) { const a = r() * 6.283; const u = { a, ea: Math.floor(r() * 6) * Math.PI / 3 + Math.PI / 6 + (r() - 0.5) * 0.25, R: 2.6 + r() * 1.6, ph: r(), z: (r() - 0.5) * 1.6, sw: (r() < 0.5 ? -1 : 1) * (0.9 + r() * 0.9), sp: 0.13 + r() * 0.07, s: [] };
    for (let k = 0; k < TR; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: streak, color: [0xcfeaff, 0xb9c8ff, 0xe4d8ff][i % 3], transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(s); u.s.push(s); }
    vap.push(u); }
  function update(t, a, b, edgeR, vapAmt, fall) {
    crystal.userData.grow(a, b, t);
    for (const s of puffs) { const u = s.userData; s.position.set(u.x + Math.sin(t * 0.08 + u.y) * 0.25, ((u.y + t * u.v * (1 + fall)) % 28) - 14, u.z); s.material.rotation += 0; }
    for (const s of drops) { const u = s.userData; s.position.set(u.x + Math.sin(t * 0.4 + u.ph) * 0.12, ((u.y + t * u.v * (1 + fall * 1.5)) % 16) - 8, u.z); }
    for (const m of others) { const u = m.userData; m.position.set(u.x, u.y + Math.sin(t * 0.3 + u.i) * 0.3, u.z); m.rotation.set(1.2 + t * 0.12 + u.i, u.i * 1.3 + t * 0.09, u.i); m.visible = false; m.material.opacity = 0.6 * Math.min(1, b * 6); }
    for (const u of vap) for (let k = 0; k < TR; k++) { const s = u.s[k]; const p = ((u.ph + t * u.sp) % 1) - k * 0.022; if (p < 0) { s.material.opacity = 0; continue; }
      const e = p * p * (3 - 2 * p); const ang = u.a + (u.ea - u.a) * 0 + (1 - e) * u.sw; const rho = u.R + (edgeR - u.R) * e;
      const ax = u.ea + (1 - e) * u.sw; 
      s.position.set(Math.cos(ax) * rho, Math.sin(ax) * rho, u.z * (1 - e) + 0.06);
      s.position.applyEuler(crystal.rotation).add(crystal.position);
      s.material.opacity = vapAmt * 0.42 * Math.sin(Math.min(1, p * 1.08) * Math.PI) ** 0.8 * (1 - k / TR); s.scale.setScalar((0.3 - 0.17 * e) * (1 - k / TR * 0.55)); }
  }
  return { scene, crystal, update };
}

// ---------- GLOBE
export function buildGlobe() {
  const scene = new THREE.Scene(); scene.add(skyDome(0x141a48, 0x2a3170, 0x40448c, 80));
  scene.add(new THREE.HemisphereLight(0xcfd8ff, 0x303060, 1.3)); const d = new THREE.DirectionalLight(0xfff2dd, 2.4); d.position.set(4, 3, 6); scene.add(d);
  const g = new THREE.Group(); g.rotation.z = 0.3; g.rotation.x = 0.42; scene.add(g);
  const globe = mesh(new THREE.SphereGeometry(1.5, 64, 40), new THREE.MeshStandardMaterial({ color: 0x3f79d6, roughness: 0.55 }), null, g, false);
  const lineM = new THREE.MeshBasicMaterial({ color: 0xbfd6ff, transparent: true, opacity: 0.55 });
  for (let i = -3; i <= 3; i++) { const la = i * Math.PI / 8; const t = mesh(new THREE.TorusGeometry(1.505 * Math.cos(la), 0.006, 6, 80), lineM, [0, 1.505 * Math.sin(la), 0], g, false); t.rotation.x = Math.PI / 2; }
  const mer = new THREE.Group(); g.add(mer); for (let i = 0; i < 6; i++) mesh(new THREE.TorusGeometry(1.505, 0.006, 6, 80), lineM, null, mer, false).rotation.y = i * Math.PI / 6;
  const capM = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xbfe2ff, emissiveIntensity: 0.5, roughness: 0.5 });
  const caps = [0, 1].map(i => { const c = mesh(new THREE.SphereGeometry(1.52, 48, 16, 0, Math.PI * 2, 0, 0.62), capM, null, g, false); if (i) c.rotation.x = Math.PI; return c; });
  const halo = [1, -1].map(s => { const h = mesh(new THREE.TorusGeometry(1.52 * Math.sin(0.62), 0.03, 8, 64), new THREE.MeshBasicMaterial({ color: 0xffe07a, transparent: true }), [0, s * 1.52 * Math.cos(0.62), 0], g, false); h.rotation.x = Math.PI / 2; return h; });
  const eq = mesh(new THREE.TorusGeometry(1.51, 0.014, 6, 80), new THREE.MeshBasicMaterial({ color: 0xffb28a }), null, g, false); eq.rotation.x = Math.PI / 2;
  const north = V(0, 1.52, 0).applyEuler(g.rotation), south = V(0, -1.52, 0).applyEuler(g.rotation);
  return { scene, update(t, k) { mer.rotation.y = t * 0.35; capM.emissiveIntensity = 0.3 + 0.9 * k * (0.75 + 0.25 * Math.sin(t * 5)); halo.forEach(h => { h.material.opacity = k; h.scale.setScalar(1 + 0.03 * Math.sin(t * 5)); }); }, north, south };
}

// ---------- WORLD LANDSCAPES
export function buildLandscape(kind) {
  const C = {
    africa: { sky: [0x4f8fe0, 0xf7c98f, 0xfbe3b8], fog: 0xf2cfa0, low: [0.72, 0.5, 0.3], mid: [0.6, 0.42, 0.3], snowAt: 0.62, amp: 9, rough: 0.05, sun: 0xffd9a0, hemi: [0xffe6c0, 0xa06a40], seed: 11 },
    asia: { sky: [0x39489e, 0xf0a0b0, 0xffd9b8], fog: 0xe6b3c0, low: [0.42, 0.4, 0.52], mid: [0.4, 0.38, 0.5], snowAt: 0.36, amp: 17, rough: 0.075, sun: 0xffc9a8, hemi: [0xd8d0ff, 0x554a78], seed: 23 },
    americas: { sky: [0x2f77d8, 0x9fd0ff, 0xdff1ff], fog: 0xbfdcf5, low: [0.2, 0.4, 0.26], mid: [0.42, 0.42, 0.44], snowAt: 0.46, amp: 13, rough: 0.06, sun: 0xfff4e0, hemi: [0xcfe6ff, 0x3a5a48], seed: 37 },
    australia: { sky: [0x5aa0e8, 0xbfe0ff, 0xf2f8ff], fog: 0xdcecfb, low: [0.95, 0.97, 1], mid: [0.95, 0.97, 1], snowAt: 0.0, amp: 4.5, rough: 0.035, sun: 0xfff6e6, hemi: [0xe6f2ff, 0x8a9ab8], seed: 51, soft: true },
    antarctica: { sky: [0x6aa8d8, 0xcfeaf2, 0xfff0dc], fog: 0xdff0f5, low: [0.93, 0.97, 1], mid: [0.8, 0.9, 0.98], snowAt: 0.0, amp: 5, rough: 0.03, sun: 0xffe9cc, hemi: [0xe6f6ff, 0x86b0c8], seed: 67, flat: true },
  }[kind];
  const scene = new THREE.Scene(); scene.add(skyDome(...C.sky, 400)); scene.fog = new THREE.Fog(C.fog, 30, 150);
  scene.add(new THREE.HemisphereLight(C.hemi[0], C.hemi[1], 1.5));
  const sun = new THREE.DirectionalLight(C.sun, 2.6); sun.position.set(-30, 26, 20); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 160 }); sun.shadow.normalBias = 0.3; scene.add(sun);
  const g = new THREE.PlaneGeometry(200, 150, 220, 170); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, col = [], S = C.seed;
  const H = (x, z) => {
    const d = Math.max(0, (-z - 8) / 70);
    let h;
    if (C.flat) h = fbm(x * 0.04 + S, z * 0.04, 3) * 0.6 + Math.max(0, d - 0.75) * C.amp * 3 * ridge(x * 0.02 + S, z * 0.02, 4);
    else if (C.soft) h = fbm(x * C.rough + S, z * C.rough, 4) * C.amp * (0.5 + d * 1.6) + fbm(x * 0.2, z * 0.2, 2) * 0.3;
    else h = Math.pow(ridge(x * C.rough * 0.45 + S, z * C.rough * 0.45, 5), 1.7) * C.amp * 2.6 * Math.min(1.25, d * 1.9) + fbm(x * 0.06 + S, z * 0.06, 3) * 2.2;
    return h;
  };
  let maxH = 0; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) - 55; p.setZ(i, z); const h = H(x, z); p.setY(i, h); maxH = Math.max(maxH, h); }
  g.computeVertexNormals(); const nrm = g.attributes.normal;
  for (let i = 0; i < p.count; i++) { const h = p.getY(i) / maxH, sl = nrm.getY(i); const n = fbm(p.getX(i) * 0.3, p.getZ(i) * 0.3, 2) * 0.12;
    const snow = h + n > C.snowAt && sl > 0.5; const c = snow ? [0.96, 0.97, 1] : (h > C.snowAt * 0.55 ? C.mid : C.low); const k = 0.85 + n * 1.3; col.push(c[0] * k, c[1] * k, c[2] * k); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: false }), null, scene);
  const r = rng(S), snowM = mat(0xf6f9ff);
  const put = (n, zr, f) => { for (let i = 0; i < n; i++) { const x = -45 + r() * 90, z = zr[0] + r() * (zr[1] - zr[0]); f(x, H(x, z), z, r); } };
  if (kind === 'africa') put(26, [-40, 6], (x, y, z, r) => { const s = 1 + r() * 1.2; const t = new THREE.Group(); t.position.set(x, y, z); t.scale.setScalar(s); scene.add(t); mesh(new THREE.CylinderGeometry(0.12, 0.18, 1.6, 6), mat(0x4a3424), [0, 0.8, 0], t); for (let j = 0; j < 3; j++) mesh(sph, mat(0x2f5a3a), [0, 1.5 + j * 0.55, 0], t).scale.set(1.3 - j * 0.35, 0.22, 1.3 - j * 0.35); });
  if (kind === 'africa') put(30, [-30, 8], (x, y, z, r) => { const s = 0.4 + r() * 0.9; mesh(sph, mat(0x9a6a44), [x, y + s * 0.2, z], scene).scale.set(s * 1.3, s * 0.7, s); });
  if (kind === 'asia') put(18, [-18, 8], (x, y, z, r) => { const s = 0.5 + r() * 1.3; const m = mesh(sph, mat(0x5a566e), [x, y + s * 0.2, z], scene); m.scale.set(s * 1.4, s * 0.8, s); mesh(sph, snowM, [x, y + s * 0.75, z], scene).scale.set(s * 1.1, s * 0.3, s * 0.8); });
  if (kind === 'americas') put(110, [-46, 6], (x, y, z, r) => { if (y / maxH > 0.38) return; const s = 1.1 + r() * 1.5; const t = new THREE.Group(); t.position.set(x, y, z); t.scale.setScalar(s); scene.add(t); mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.6, 6), mat(0x3a2619), [0, 0.3, 0], t); for (let j = 0; j < 3; j++) { mesh(new THREE.ConeGeometry(0.75 - j * 0.18, 1.1, 8), mat(0x1e4d38), [0, 0.9 + j * 0.6, 0], t); mesh(new THREE.ConeGeometry((0.75 - j * 0.18) * 0.8, 0.6, 8), snowM, [0.02, 1.2 + j * 0.6, 0.03], t, false); } });
  if (kind === 'australia') { put(24, [-36, 8], (x, y, z, r) => { const s = 1 + r() * 1.1; const t = new THREE.Group(); t.position.set(x, y, z); t.scale.setScalar(s); t.rotation.y = r() * 6; scene.add(t);
      const tr = mat(0xd9cdbb); const a = mesh(new THREE.CylinderGeometry(0.09, 0.14, 1.3, 7), tr, [0.1, 0.6, 0], t); a.rotation.z = -0.25; const b = mesh(new THREE.CylinderGeometry(0.06, 0.09, 1.1, 7), tr, [0.45, 1.5, 0], t); b.rotation.z = -0.75; const c = mesh(new THREE.CylinderGeometry(0.05, 0.08, 1.0, 7), tr, [-0.05, 1.6, 0.1], t); c.rotation.z = 0.5;
      for (const [cx, cy, cz, cs] of [[0.9, 1.95, 0, 0.7], [-0.4, 2.1, 0.15, 0.6], [0.3, 2.3, -0.2, 0.55]]) { mesh(sph, mat(0x6f8a5c), [cx, cy, cz], t).scale.set(cs, cs * 0.5, cs * 0.8); mesh(sph, snowM, [cx, cy + cs * 0.3, cz], t, false).scale.set(cs * 0.8, cs * 0.22, cs * 0.65); } });
    put(16, [-26, 8], (x, y, z, r) => { const s = 0.6 + r() * 1.1; mesh(sph, mat(0x9a8f88), [x, y + s * 0.15, z], scene).scale.set(s * 1.3, s * 0.75, s); mesh(sph, snowM, [x, y + s * 0.62, z], scene).scale.set(s * 1.05, s * 0.28, s * 0.8); }); }
  if (kind === 'antarctica') { const ice = new THREE.MeshStandardMaterial({ color: 0xbfe6f5, roughness: 0.35, flatShading: true, emissive: 0x3f8fb0, emissiveIntensity: 0.25 });
    put(34, [-70, -4], (x, y, z, r) => { const s = 1.5 + r() * 4; const geo = new THREE.DodecahedronGeometry(1, 0); const m = mesh(geo, ice, [x, y + s * 0.35, z], scene); m.scale.set(s * (1 + r()), s * (0.5 + r() * 0.7), s); m.rotation.y = r() * 6; });
    put(40, [-30, 8], (x, y, z, r) => { const m = mesh(sph, snowM, [x, y, z], scene, false); m.scale.set(2 + r() * 3, 0.12 + r() * 0.15, 0.5 + r() * 0.6); m.rotation.y = 0.3; }); }
  return { scene, H };
}
export { mat, mesh, skyDome, softTex, cloudTex, woodTex };

import { RoundedBoxGeometry as _RBG } from 'three/addons/geometries/RoundedBoxGeometry.js';
export const box = (w, h, d, m, p, parent, sh = true) => mesh(new THREE.BoxGeometry(w, h, d), m, p, parent, sh);
export const rbox = (w, h, d, r, m, p, parent) => mesh(new _RBG(w, h, d, 4, r), m, p, parent);
