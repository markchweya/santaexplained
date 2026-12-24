import * as THREE from 'three';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

export function noiseTex(seed = 1, size = 256, blur = 0, rep = 4) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const x = c.getContext('2d'); const r = rng(seed);
  const img = x.createImageData(size, size);
  for (let i = 0; i < size * size; i++) { const v = 90 + r() * 165; img.data.set([v, v, v, 255], i * 4); }
  x.putImageData(img, 0, 0);
  if (blur) { x.filter = `blur(${blur}px)`; x.drawImage(c, 0, 0); x.filter = 'none'; }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep);
  return t;
}
// cheap 3D value noise for sculpting fluffy / woolly surfaces
const h3 = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
export function n3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const L = (a, b, t) => a + (b - a) * t;
  return L(L(L(h3(xi, yi, zi), h3(xi + 1, yi, zi), u), L(h3(xi, yi + 1, zi), h3(xi + 1, yi + 1, zi), u), v), L(L(h3(xi, yi, zi + 1), h3(xi + 1, yi, zi + 1), u), L(h3(xi, yi + 1, zi + 1), h3(xi + 1, yi + 1, zi + 1), u), v), w);
}
export function fluff(g, amp = 0.018, f = 28) {
  const p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const d = (n3(x * f, y * f, z * f) - 0.5) * 2 * amp + (n3(x * f * 2.3 + 9, y * f * 2.3, z * f * 2.3) - 0.5) * amp; p.setXYZ(i, x + n.getX(i) * d, y + n.getY(i) * d, z + n.getZ(i) * d); }
  g.computeVertexNormals(); return g;
}
// a tapered, flowing lock of hair along a curve
export function lockGeo(pts, r0, r1, flat = 0.85) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => V(...p))); const seg = 22, rad = 9;
  const g = new THREE.TubeGeometry(curve, seg, 1, rad, false); const p = g.attributes.position; const c = V(), v = V();
  for (let i = 0; i <= seg; i++) { const t = i / seg; curve.getPointAt(t, c); const r = (r0 + (r1 - r0) * t) * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(0.5, t * 2.2 + 0.12))) * (t > 0.93 ? (1 - t) / 0.07 * 0.8 + 0.2 : 1);
    for (let j = 0; j <= rad; j++) { const k = i * (rad + 1) + j; v.fromBufferAttribute(p, k).sub(c).multiplyScalar(r); v.z *= flat; v.add(c); p.setXYZ(k, v.x, v.y, v.z); } }
  g.computeVertexNormals(); return g;
}

const UP = V(0, 1, 0);
function between(mesh, a, b) {
  const d = b.clone().sub(a); const len = d.length();
  mesh.position.copy(a).addScaledVector(d, 0.5);
  mesh.quaternion.setFromUnitVectors(UP, d.normalize());
  mesh.scale.set(1, len, 1);
}

export function buildSanta() {
  const fuzz = noiseTex(3, 256, 0.6, 6), curl = noiseTex(7, 128, 1.4, 4), strand = noiseTex(5, 128, 0.8, 1); strand.repeat.set(10, 1);
  const M = {
    red: new THREE.MeshPhysicalMaterial({ color: 0x860811, roughness: 0.95, sheen: 1, sheenColor: 0xe0453f, sheenRoughness: 0.4, bumpMap: fuzz, bumpScale: 2.2 }),
    fleece: new THREE.MeshPhysicalMaterial({ color: 0xead9b8, roughness: 1, sheen: 0.7, sheenColor: 0xfff4dd, bumpMap: curl, bumpScale: 3 }),
    beard: new THREE.MeshPhysicalMaterial({ color: 0xeadbc0, roughness: 0.7, sheen: 0.6, sheenColor: 0xffffff, sheenRoughness: 0.5, bumpMap: strand, bumpScale: 1.4 }),
    beardD: new THREE.MeshStandardMaterial({ color: 0xcdb896, roughness: 0.9 }),
    skin: new THREE.MeshPhysicalMaterial({ color: 0xe9976c, roughness: 0.55, sheen: 0.4, sheenColor: 0xffb090 }),
    nose: new THREE.MeshPhysicalMaterial({ color: 0xe88377, roughness: 0.42, clearcoat: 0.25, clearcoatRoughness: 0.5 }),
    cheek: new THREE.MeshStandardMaterial({ color: 0xea8873, roughness: 0.55 }),
    leather: new THREE.MeshStandardMaterial({ color: 0x4a2a17, roughness: 0.5, bumpMap: fuzz, bumpScale: 0.4 }),
    sole: new THREE.MeshStandardMaterial({ color: 0x24140c, roughness: 0.8 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xd9a436, roughness: 0.25, metalness: 0.95 }),
    white: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 }),
    iris: new THREE.MeshStandardMaterial({ color: 0x2f7fd8, roughness: 0.25 }),
    black: new THREE.MeshStandardMaterial({ color: 0x0b0b12, roughness: 0.2 }),
    glint: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    mouth: new THREE.MeshStandardMaterial({ color: 0x5a0f16, roughness: 0.7 }),
    tongue: new THREE.MeshStandardMaterial({ color: 0xe8747c, roughness: 0.45 }),
    lip: new THREE.MeshStandardMaterial({ color: 0xd97a6a, roughness: 0.5 }),
  };
  const sphG = new THREE.SphereGeometry(1, 48, 32);
  const S = (mat, parent, p, s, sh = true) => {
    const m = new THREE.Mesh(sphG, mat); m.position.set(...p);
    if (typeof s === 'number') m.scale.setScalar(s); else m.scale.set(...s);
    m.castShadow = sh; m.receiveShadow = true; parent.add(m); return m;
  };
  const add = (g, mat, parent, sh = true) => { const m = new THREE.Mesh(g, mat); m.castShadow = sh; m.receiveShadow = true; parent.add(m); return m; };
  const lock = (parent, pts, r0, r1, mat = M.beard, flat = 0.85) => add(lockGeo(pts, r0, r1, flat), mat, parent);
  const limb = (mat, parent, r1, r2) => add(new THREE.CylinderGeometry(r2, r1, 1, 24), mat, parent);
  const fl = (R, tube, amp = 0.02) => fluff(new THREE.TorusGeometry(R, tube, 22, 72), amp * 0.75, 13);

  const root = new THREE.Group();
  const body = new THREE.Group(); body.position.y = 0.5; root.add(body);

  // ---------- torso: pear shape
  const belly = S(M.red, body, [0, 0.3, 0.04], [0.5, 0.46, 0.48]);
  S(M.red, body, [0, 0.6, 0], [0.37, 0.32, 0.31]);
  const skirt = add(new THREE.CylinderGeometry(0.43, 0.5, 0.3, 40), M.red, body); skirt.position.set(0, 0.04, 0.03);
  const hem = add(fl(0.485, 0.085, 0.024), M.fleece, body); hem.rotation.x = Math.PI / 2; hem.position.set(0, -0.11, 0.03);
  const collar = add(fl(0.2, 0.085, 0.022), M.fleece, body); collar.rotation.x = Math.PI / 2; collar.position.set(0, 0.84, 0.02);
  { // continuous fluffy front trim following the belly
    const pts = []; for (let i = 0; i <= 12; i++) { const y = 0.8 - i * 0.076;
      const zb = 0.04 + 0.48 * Math.sqrt(Math.max(0, 1 - ((y - 0.3) / 0.46) ** 2)), zc = 0.31 * Math.sqrt(Math.max(0, 1 - ((y - 0.6) / 0.32) ** 2)), zs = y < 0.19 ? 0.53 - (0.19 - y) * 0.18 : 0;
      pts.push(V(0, y, Math.max(zb, zc, zs) + 0.012)); }
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.072, 16, false); add(fluff(g, 0.014, 13), M.fleece, body); }
  const belt = add(new THREE.TorusGeometry(0.482, 0.045, 12, 56), M.leather, body); belt.rotation.x = Math.PI / 2; belt.scale.set(1.03, 0.985, 1.8); belt.position.set(0, 0.27, 0.04);
  { const rr = (w, h, r) => { const s = new THREE.Shape(); s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h); return s; };
    const sh = rr(0.115, 0.105, 0.03); sh.holes.push(rr(0.07, 0.062, 0.015));
    const b = add(new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 4 }), M.brass, body); b.position.set(0, 0.27, 0.535);
    add(new THREE.BoxGeometry(0.02, 0.14, 0.02), M.brass, body).position.set(0, 0.27, 0.555); }

  // ---------- legs & boots
  const legs = [-1, 1].map(sx => {
    const boot = new THREE.Group(); root.add(boot);
    add(new THREE.CylinderGeometry(0.145, 0.135, 0.25, 24), M.leather, boot).position.y = 0.2;
    const cuff = add(new THREE.TorusGeometry(0.145, 0.04, 12, 28), M.leather, boot); cuff.rotation.x = Math.PI / 2; cuff.position.y = 0.325;
    S(M.leather, boot, [0, 0.11, 0.09], [0.155, 0.115, 0.24]); S(M.leather, boot, [0, 0.105, -0.02], [0.14, 0.105, 0.14]);
    const sole = add(new THREE.CylinderGeometry(1, 1, 0.04, 28), M.sole, boot); sole.scale.set(0.16, 1, 0.255); sole.position.set(0, 0.02, 0.075);
    const leg = limb(M.red, root, 0.16, 0.18);
    return { sx, boot, leg };
  });

  // ---------- arms
  const arms = [-1, 1].map(sx => {
    const sh = V(sx * 0.37, 0.69, 0);
    S(M.red, body, [sh.x, sh.y, sh.z], 0.14);
    const upper = limb(M.red, body, 0.13, 0.115), fore = limb(M.red, body, 0.115, 0.11);
    const elbow = S(M.red, body, [0, 0, 0], 0.117);
    const cuff = add(fl(0.1, 0.07, 0.02), M.fleece, body);
    const hand = new THREE.Group(); body.add(hand);
    S(M.skin, hand, [0, 0.075, 0], [0.082, 0.088, 0.048]);
    const fingers = [];
    const mk = (x, y, len, r, rz, thumb) => {
      const g = new THREE.Group(); g.position.set(x, y, 0); g.rotation.z = rz; hand.add(g);
      const p = new THREE.Group(); g.add(p);
      const a = add(new THREE.CapsuleGeometry(r, len, 6, 12), M.skin, p); a.position.y = len / 2;
      const d = new THREE.Group(); d.position.y = len; p.add(d);
      const b = add(new THREE.CapsuleGeometry(r * 0.92, len * 0.85, 6, 12), M.skin, d); b.position.y = len * 0.42;
      fingers.push({ p, d, thumb });
    };
    mk(-sx * 0.08, 0.045, 0.044, 0.026, sx * 0.95, true);
    mk(-sx * 0.05, 0.142, 0.052, 0.0225, sx * 0.1); mk(-sx * 0.017, 0.155, 0.057, 0.0225, sx * 0.03); mk(sx * 0.018, 0.15, 0.052, 0.0215, -sx * 0.04); mk(sx * 0.051, 0.134, 0.042, 0.0195, -sx * 0.14);
    return { sx, sh, upper, fore, elbow, cuff, hand, fingers };
  });

  // ---------- head (slightly oversized)
  const neck = new THREE.Group(); neck.position.set(0, 0.8, 0.02); neck.scale.setScalar(1.2); body.add(neck);
  const head = new THREE.Group(); head.position.set(0, 0.2, 0.03); neck.add(head);
  S(M.skin, head, [0, 0.01, 0], [0.29, 0.3, 0.28]);
  S(M.skin, head, [-0.285, 0.0, -0.01], [0.04, 0.065, 0.055]); S(M.skin, head, [0.285, 0.0, -0.01], [0.04, 0.065, 0.055]);
  const nose = S(M.nose, head, [0, -0.035, 0.295], [0.112, 0.094, 0.1]);
  const cheeks = [-1, 1].map(sx => S(M.cheek, head, [sx * 0.172, -0.07, 0.185], [0.09, 0.075, 0.075]));
  const eyes = [-1, 1].map(sx => {
    const g = new THREE.Group(); g.position.set(sx * 0.108, 0.055, 0.195); g.rotation.y = sx * 0.12; head.add(g);
    S(M.white, g, [0, 0, 0], [0.08, 0.1, 0.075], false);
    const iris = new THREE.Group(); g.add(iris);
    S(M.iris, iris, [0, 0, 0.068], [0.043, 0.047, 0.012], false); S(M.black, iris, [0, 0, 0.077], [0.024, 0.026, 0.008], false); S(M.glint, iris, [-0.014, 0.018, 0.084], 0.0105, false);
    const lidG = new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    const lid = new THREE.Mesh(lidG, M.skin); lid.scale.set(0.084, 0.104, 0.079); g.add(lid);
    const lower = new THREE.Mesh(lidG, M.skin); lower.scale.set(0.084, 0.104, 0.079); g.add(lower);
    return { sx, g, iris, lid, lower };
  });
  // bushy brows: three short flicked locks each
  const brows = [-1, 1].map(sx => {
    const g = new THREE.Group(); g.position.set(sx * 0.11, 0.185, 0.245); head.add(g);
    for (let i = 0; i < 3; i++) lock(g, [[-sx * 0.07, -0.012 + i * 0.008, -0.012], [-sx * 0.02, 0.01 + i * 0.012, 0.012], [sx * 0.04, 0.012 + i * 0.012, 0.004], [sx * (0.085 + i * 0.008), -0.004 + i * 0.016, -0.03]], 0.034 - i * 0.004, 0.012, M.beard, 1);
    return g;
  });
  // back hair + side curls
  S(M.beardD, head, [0, -0.06, -0.12], [0.3, 0.27, 0.24]);
  for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) {
    const z = 0.06 - i * 0.085, o = 0.265 + (i % 2) * 0.015;
    lock(head, [[sx * 0.24, 0.19, z], [sx * (o + 0.035), 0.08, z + 0.02], [sx * (o + 0.02), -0.04, z + 0.03], [sx * (o + 0.05), -0.14, z + 0.05], [sx * (o + 0.1), -0.15, z + 0.08], [sx * (o + 0.105), -0.1, z + 0.085]], 0.078, 0.028, M.beard, 0.95);
  }
  // beard: dark under-mass + layered sculpted locks that follow the jaw
  const chin = new THREE.Group(); head.add(chin);
  S(M.beardD, chin, [0, -0.25, 0.085], [0.25, 0.24, 0.18]);
  const lr = rng(11);
  const wavy = (x0, y0, z0, len, s, r0, r1, amp, ph) => { const pts = [];
    for (let i = 0; i <= 5; i++) { const t = i / 5; pts.push([x0 * (1 + 0.22 * Math.sin(Math.PI * t)) + s * amp * Math.sin(t * 7.2 + ph), y0 + (-len - y0) * t, z0 + 0.055 * Math.sin(Math.PI * t * 0.9)]); }
    const e = pts[5]; pts.push([e[0] + s * 0.05, e[1] - 0.012, e[2] + 0.045], [e[0] + s * 0.085, e[1] + 0.03, e[2] + 0.06], [e[0] + s * 0.07, e[1] + 0.06, e[2] + 0.05]);
    lock(chin, pts, r0, r1, M.beard, 0.72); };
  for (let k = -4; k <= 4; k++) { const a = k * 0.34, s = Math.sign(k) || 1; // outer layer, long flowing locks
    wavy(Math.sin(a) * 0.225, -0.05 - Math.cos(a) * 0.06, 0.08 + Math.cos(a) * 0.12, 0.5 - Math.abs(k) * 0.04 + lr() * 0.03, s, 0.105, 0.036, 0.03, lr() * 3); }
  for (let k = -2; k <= 2; k++) { const a = k * 0.36, s = k % 2 ? 1 : -1; // front layer, parted around the mouth
    wavy(Math.sin(a) * 0.17, Math.abs(k) === 2 ? -0.16 : -0.285, 0.2 + Math.cos(a) * 0.06, 0.4 - Math.abs(k) * 0.035, k === 0 ? 1 : Math.sign(k), 0.08, 0.03, 0.022, lr() * 3); }
  // moustache: sweeping strands with curled tips
  const mst = [-1, 1].map(sx => {
    const g = new THREE.Group(); g.position.set(sx * 0.008, -0.105, 0.285); head.add(g);
    for (let i = 0; i < 3; i++) { const dy = -i * 0.02, dz = -i * 0.012, e = 1 - i * 0.12;
      lock(g, [[sx * 0.0, 0.012 + dy, 0.02 + dz], [sx * 0.07 * e, -0.004 + dy, 0.02 + dz], [sx * 0.15 * e, -0.03 + dy, -0.012 + dz], [sx * 0.215 * e, -0.03 + dy * 0.6, -0.06 + dz], [sx * 0.255 * e, 0.005, -0.085 + dz], [sx * 0.25 * e, 0.045 - i * 0.008, -0.095 + dz], [sx * 0.225 * e, 0.05 - i * 0.01, -0.09 + dz]], 0.056 - i * 0.006, 0.014, M.beard, 1); }
    return g;
  });
  // mouth
  const mouth = new THREE.Group(); mouth.position.set(0, -0.168, 0.3); head.add(mouth);
  const cav = S(M.mouth, mouth, [0, 0, 0], [0.06, 0.01, 0.022], false);
  const teeth = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.07, 4, 10), M.white); teeth.rotation.z = Math.PI / 2; teeth.position.set(0, -0.004, 0.012); mouth.add(teeth);
  const tongue = S(M.tongue, mouth, [0, 0, 0.008], [0.04, 0.02, 0.016], false);
  const lip = S(M.lip, mouth, [0, 0, 0.012], [0.06, 0.016, 0.02], false);
  // hat
  const hat = new THREE.Group(); head.add(hat);
  S(M.red, hat, [0, 0.34, -0.04], [0.25, 0.2, 0.255]);
  const band = add(fl(0.245, 0.075, 0.02), M.fleece, hat); band.rotation.x = Math.PI / 2 + 0.2; band.position.set(0, 0.325, -0.04);
  const hatSeg = []; for (let i = 0; i < 14; i++) hatSeg.push(S(M.red, hat, [0, 0, 0], 0.1));
  const pom = add(fluff(new THREE.SphereGeometry(0.105, 40, 28), 0.016, 13), M.fleece, hat);

  const tmp = { a: V(), b: V(), c: V(), x: V(), y: V(), z: V(), m: new THREE.Matrix4() };

  function apply(p) {
    root.position.set(...p.pos); root.rotation.y = p.rotY;
    body.position.set(p.hip[0], 0.5 + p.hip[1], p.hip[2]); body.rotation.set(p.lean[0], p.lean[1], p.lean[2]);
    belly.scale.set(0.5 * p.belly, 0.46 * (2 - p.belly), 0.48 * p.belly);
    neck.rotation.set(p.head[1] * 0.35, p.head[0] * 0.35, p.head[2] * 0.4);
    head.rotation.set(p.head[1] * 0.65, p.head[0] * 0.65, p.head[2] * 0.6);
    for (const L of legs) {
      const b = L.sx < 0 ? p.bootR : p.bootL;
      L.boot.position.set(L.sx * 0.21 + b[0], b[1], 0.02 + b[2]); L.boot.rotation.set(b[3] || 0, -L.sx * 0.12, 0);
      tmp.a.set(L.sx * 0.2 + p.hip[0], 0.56 + p.hip[1], p.hip[2]); tmp.b.copy(L.boot.position); tmp.b.y += 0.3;
      between(L.leg, tmp.b, tmp.a);
    }
    for (const A of arms) {
      const h = A.sx < 0 ? p.R : p.L; const a = 0.31, b = 0.3;
      const T = tmp.a.set(...h.pos); const d = T.clone().sub(A.sh); let len = d.length();
      const max = (a + b) * 0.985; if (len > max) { d.multiplyScalar(max / len); len = max; T.copy(A.sh).add(d); }
      const dn = d.clone().normalize();
      const pole = tmp.c.set(...(h.pole || [A.sx * 0.7, -1, -0.35])); pole.addScaledVector(dn, -pole.dot(dn)).normalize();
      const x = (a * a - b * b + len * len) / (2 * len); const hgt = Math.sqrt(Math.max(0, a * a - x * x));
      const E = A.sh.clone().addScaledVector(dn, x).addScaledVector(pole, hgt);
      between(A.upper, A.sh, E); between(A.fore, E, T); A.elbow.position.copy(E);
      const fd = T.clone().sub(E).normalize();
      A.cuff.position.copy(T).addScaledVector(fd, -0.04); A.cuff.quaternion.setFromUnitVectors(V(0, 0, 1), fd);
      tmp.y.set(...h.f).normalize(); tmp.z.set(...h.n); tmp.z.addScaledVector(tmp.y, -tmp.z.dot(tmp.y)).normalize(); tmp.x.crossVectors(tmp.y, tmp.z);
      tmp.m.makeBasis(tmp.x, tmp.y, tmp.z); A.hand.quaternion.setFromRotationMatrix(tmp.m); A.hand.position.copy(T).addScaledVector(tmp.y, -0.02);
      A.hand.scale.setScalar(1.2);
      A.fingers.forEach((f, i) => { const c = h.curl[i]; if (f.thumb) { f.p.rotation.x = c * 0.9; f.d.rotation.x = c * 0.7; } else { f.p.rotation.x = c * 1.35; f.d.rotation.x = c * 1.5; } });
    }
    for (const e of eyes) {
      e.iris.rotation.set(-p.eye[1], p.eye[0] - e.sx * 0.12, 0);
      const open = 1 - p.blink;
      e.lid.rotation.x = THREE.MathUtils.lerp(Math.PI / 2 * 1.02, -0.82 - p.eye[1] * 0.6 - p.wide * 0.25 + p.smile * 0.06, open);
      e.lower.rotation.x = Math.PI + 0.85 - p.smile * 0.3 - p.blink * 0.2;
    }
    brows.forEach((g, i) => {
      const sx = i ? 1 : -1; const up = i ? p.browL : p.browR;
      g.position.y = 0.185 + up * 0.032; g.rotation.z = -sx * (0.1 + up * 0.14) + sx * p.browIn * 0.4; g.position.x = sx * (0.11 - p.browIn * 0.012);
    });
    cheeks.forEach(c => { c.position.y = -0.07 + p.smile * 0.02; c.scale.set(0.09 + p.smile * 0.008, 0.075, 0.075 + p.smile * 0.006); });
    const mo = p.mouth; const w = 0.054 + 0.02 * mo.wide - 0.022 * mo.round + 0.018 * p.smile; const hh = 0.006 + 0.052 * mo.open;
    cav.scale.set(w, hh, 0.02); cav.position.y = -hh + 0.004;
    lip.scale.set(w * 0.92, 0.013, 0.017); lip.position.y = -2 * hh + 0.004 + mo.fv * hh * 1.2;
    teeth.scale.set(1, Math.min(1.25, w / 0.052), 1); teeth.visible = mo.open > 0.16; teeth.position.y = -0.006;
    tongue.visible = mo.open > 0.38; tongue.scale.set(w * 0.62, hh * 0.42, 0.014); tongue.position.y = -1.5 * hh;
    chin.position.y = -mo.open * 0.03; chin.scale.y = 1 + mo.open * 0.03;
    mst.forEach((g, i) => { const sx = i ? 1 : -1; g.position.y = -0.105 + p.smile * 0.01 + mo.open * 0.004 - mo.round * 0.003; g.rotation.z = sx * (p.smile * 0.16 - mo.round * 0.06 + p.sway[0] * 0.15); });
    nose.position.y = -0.035 + p.smile * 0.004;
    const P0 = V(0, 0.45, -0.05), P1 = V(-0.05, 0.71, -0.1), P2 = V(-0.42 + p.sway[0] * 0.45, 0.56, -0.02 + p.sway[1] * 0.4), P3 = V(-0.45 + p.sway[0] * 0.8, 0.22 - Math.abs(p.sway[0]) * 0.1, 0.06 + p.sway[1] * 0.7);
    hatSeg.forEach((s, i) => {
      const t = i / (hatSeg.length - 1), u = 1 - t;
      s.position.set(0, 0, 0).addScaledVector(P0, u * u * u).addScaledVector(P1, 3 * u * u * t).addScaledVector(P2, 3 * u * t * t).addScaledVector(P3, t * t * t);
      s.scale.setScalar(0.22 * u + 0.065 * t + 0.03 * Math.sin(t * Math.PI));
    });
    pom.position.copy(P3).add(V(-0.02, -0.08, 0.02));
    chin.rotation.z = p.sway[0] * 0.25; chin.rotation.x = -p.sway[1] * 0.2;
  }
  return { root, body, head, apply, M, arms, hat };
}
