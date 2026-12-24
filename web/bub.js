// "The Bubble That Wouldn't Last" - long film
import { initFilm, THREE } from './film.js';
import { buildGlasshouse, JULES, TY, FR, SURF } from './glasshouse.js';
import { buildPerson, NOOR } from './people.js';
import { mat, mesh, box, rbox } from './world.js';
import { illustration } from './bubill.js';
const F = await initFilm('bub', {});
const { LS, LE, Wd, K, sm, mix, pulse, clamp01, SHT, DUR, T, PI, add, nrm, santa } = F;
const GH = buildGlasshouse(), scene = GH.scene, V = (...a) => new THREE.Vector3(...a), v3 = a => new THREE.Vector3(...a);
scene.traverse(o => { if (o.isDirectionalLight) { const c = o.shadow.camera; c.left = -8; c.right = 5; c.top = 5; c.bottom = -3; c.updateProjectionMatrix(); o.shadow.mapSize.set(4096, 4096); } });
// ---- the big tray on its low platform, and a long mat to walk back along
const TR = [-1.5, 0.5, 0.45], LIQ = 0.538, oak = mat(0xb98a58, { roughness: 0.7 }), teal = mat(0x2f9a9a, { roughness: 0.4 });
{ const m = mesh(new THREE.PlaneGeometry(8.6, 4.2), mat(0x3a3c40, { roughness: 1 }), [-1.6, 0.006, 0.1], scene, false); m.rotation.x = -PI / 2; m.receiveShadow = true;
  rbox(1.1, 0.5, 1.1, 0.03, oak, [TR[0], 0.25, TR[2]], scene); rbox(0.9, 0.012, 0.9, 0.005, teal, [TR[0], 0.507, TR[2]], scene);
  for (const [w, d, px, pz] of [[0.92, 0.02, 0, 0.45], [0.92, 0.02, 0, -0.45], [0.02, 0.92, -0.45, 0], [0.02, 0.92, 0.45, 0]]) box(w, 0.07, d, teal, [TR[0] + px, 0.545, TR[2] + pz], scene);
  const l = mesh(new THREE.PlaneGeometry(0.88, 0.88), new THREE.MeshPhysicalMaterial({ color: 0x8fd3d8, roughness: 0.03, transparent: true, opacity: 0.72, clearcoat: 1 }), [TR[0], LIQ, TR[2]], scene, false); l.rotation.x = -PI / 2;
  rbox(0.16, 0.2, 0.16, 0.03, mat(0xe9eef2, { roughness: 0.3 }), [TR[0] + 0.85, 0.1, TR[2] - 0.4], scene); rbox(0.5, 0.3, 0.4, 0.04, mat(0xdfe6ea, { roughness: 0.4 }), [0.3, 0.15, -2.4], scene); }
const inTray = (x, z) => Math.abs(x - TR[0]) < 0.44 && Math.abs(z - TR[2]) < 0.44, floorY = (x, z) => inTray(x, z) ? LIQ - 0.004 : Math.abs(x - TR[0]) < 0.55 && Math.abs(z - TR[2]) < 0.55 ? 0.512 : 0.016;
// ---- soap film material: thin-film colour bands, bright window panes curving across it, mostly edge-lit
function soapMat(isFilm) { return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { time: { value: 0 }, op: { value: 1 }, hole: { value: 0 }, hd: { value: new THREE.Vector3(0.3, 0.8, 0.5).normalize() }, film: { value: isFilm ? 1 : 0 } },
  vertexShader: `varying vec3 vN, vW, vO; varying vec2 vU; void main(){ vU = uv; vO = position; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `uniform float time, op, hole, film; uniform vec3 hd; varying vec3 vN, vW, vO; varying vec2 vU;
    vec3 pal(float x){ return 0.6 + 0.4 * cos(6.2832 * (x + vec3(0.0, 0.33, 0.67))); }
    void main(){ if (film > 0.5) { if (length(vU - vec2(0.5, 0.45)) < hole * 0.85) discard; } else if (dot(normalize(vO), hd) > 1.0 - 2.0 * hole) discard;
      vec3 n = normalize(vN), v = normalize(cameraPosition - vW); float d = dot(n, v); n *= sign(d); float f = 1.0 - abs(d);
      vec3 col = pal(vW.y * 1.6 + f * 1.1 + time * 0.05 + 0.12 * sin(vW.x * 4.0 + vW.z * 3.0 + time * 0.6));
      vec3 r = reflect(-v, n); float k = 2.2 / (abs(r.y) + 0.55), gx = abs(fract(r.x * k) - 0.5), gz = abs(fract(r.z * k + 0.3) - 0.5);
      float win = smoothstep(0.15, 0.75, r.y) * (1.0 - smoothstep(0.36, 0.44, max(gx, gz)));
      float a = op * (mix(0.1, 0.3, film) + 0.72 * pow(f, 2.2) + win * 0.4);
      gl_FragColor = vec4(mix(col, vec3(1.0), win * 0.75), clamp(a, 0.0, 0.95)); }` }); }
// ---- a loop wand: two wooden handles, a cotton cord loop, and the film across it
const RL = 0.62, NU = 18, NV = 8;
function makeWand() { const g = new THREE.Group(); scene.add(g); const wood = mat(0xc79b66, { roughness: 0.55 }), cm = mat(0xf2ecdc, { roughness: 1 });
  const rods = [0, 1].map(() => { const r = mesh(new THREE.CylinderGeometry(0.017, 0.02, 1, 12), wood, null, g); return r; });
  const cords = [0, 1].map(() => { const c = new THREE.Mesh(new THREE.BufferGeometry(), cm); c.castShadow = true; g.add(c); return c; });
  const fg = new THREE.PlaneGeometry(1, 1, NU, NV), fm = new THREE.Mesh(fg, soapMat(true)); fm.renderOrder = 5; fm.frustumCulled = false; g.add(fm);
  const beads = Array.from({ length: 6 }, () => mesh(new THREE.SphereGeometry(0.011, 10, 8), new THREE.MeshPhysicalMaterial({ color: 0xcfeef2, roughness: 0.05, transparent: true, opacity: 0.85 }), null, g, false));
  return { g, rods, cords, fm, fg, beads, low: [0, 0, 0], ctr: [0, 0, 0], sag: 0.5 }; }
const Y = new THREE.Vector3(0, 1, 0), tA = new THREE.Vector3();
function seg(m, a, b) { tA.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = tA.length(); m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(Y, tA.normalize()); m.scale.set(1, l, 1); }
// HA/HB handle ends in the hands, A/B the tips, Lc the length of the hanging strand, film {on, hole, bulge, N, beads}
function setWand(W, HA, A, HB, B, Lc, t, film = {}) {
  seg(W.rods[0], HA, A); seg(W.rods[1], HB, B); const d = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]), sag = 0.5 * Math.sqrt(Math.max(0.02, Lc * Lc - d * d)); W.sag = sag;
  const top = [], bot = []; let low = [0, 9, 0]; for (let i = 0; i <= NU; i++) { const u = i / NU, p = mix(A, B, u); top.push(v3(p)); const q = [p[0], p[1] - sag * 4 * u * (1 - u), p[2]]; q[1] = Math.max(q[1], floorY(q[0], q[2])); if (q[1] < low[1]) low = q; bot.push(v3(q)); }
  W.low = low; W.ctr = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - sag * 0.5, (A[2] + B[2]) / 2];
  for (const [c, pts] of [[W.cords[0], top], [W.cords[1], bot]]) { c.geometry.dispose(); c.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.008, 6, false); }
  const on = film.on ?? 0; W.fm.visible = on > 0.01 && (film.hole ?? 0) < 0.99; if (W.fm.visible) { const P = W.fg.attributes.position, N = film.N ?? [0, 0, 1], bl = film.bulge ?? 0; for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const k = j * (NU + 1) + i, v = j / NV, a = top[i], b = bot[i], w = bl * Math.sin(PI * i / NU) * Math.sin(PI * v); P.setXYZ(k, a.x + (b.x - a.x) * v + N[0] * w, a.y + (b.y - a.y) * v + N[1] * w, a.z + (b.z - a.z) * v + N[2] * w); }
    P.needsUpdate = true; W.fg.computeVertexNormals(); const u = W.fm.material.uniforms; u.time.value = t; u.op.value = on; u.hole.value = film.hole ?? 0; }
  W.beads.forEach((b, i) => { b.visible = (film.beads ?? 0) > 0; if (b.visible) { const p = bot[2 + i * 3]; b.position.set(p.x, p.y - 0.012, p.z); b.scale.setScalar(film.beads * (0.7 + 0.3 * Math.sin(i * 2.1 + 1))); } });
}
const WS = makeWand(), WJ = makeWand();
// ---- the free bubble, its droplets and the wet marks they leave
const bubM = soapMat(false), bubble = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), bubM); bubble.renderOrder = 6; bubble.frustumCulled = false; scene.add(bubble);
const dropM = new THREE.MeshPhysicalMaterial({ color: 0xd6f1f4, roughness: 0.05, transparent: true, opacity: 0.9, clearcoat: 1 });
const drops = Array.from({ length: 18 }, () => mesh(new THREE.SphereGeometry(0.009, 8, 6), dropM, null, scene, false)), spots = Array.from({ length: 19 }, () => { const s = mesh(new THREE.CircleGeometry(1, 18), new THREE.MeshBasicMaterial({ color: 0x17181b, transparent: true, opacity: 0 }), null, scene, false); s.rotation.x = -PI / 2; return s; });
const hero = mesh(new THREE.SphereGeometry(0.013, 16, 12), dropM, null, scene, false), rim = mesh(new THREE.TorusGeometry(1, 0.12, 8, 28), dropM, null, scene, false); rim.rotation.x = PI / 2;
const tdrop = mesh(new THREE.SphereGeometry(0.012, 12, 10), dropM, null, scene, false), rings = [0, 1, 2].map(() => { const r = mesh(new THREE.RingGeometry(0.88, 1, 44), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 }), null, scene, false); r.rotation.x = -PI / 2; return r; });
// ---- the small frame demonstration: a dry stick, then the same stick wetted
const TH = 1.0, NRM = [Math.cos(TH), 0, -Math.sin(TH)], FCN = [0.86, TY + 0.36, 0.12], stick = new THREE.Group(); scene.add(stick); { const s = mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.42, 10), mat(0xd9b57c, { roughness: 0.6 }), [0, 0.21, 0], stick); }
const swet = mesh(new THREE.CylinderGeometry(0.0095, 0.0095, 0.12, 10), new THREE.MeshPhysicalMaterial({ color: 0xbfeef2, roughness: 0.02, transparent: true, opacity: 0.55, clearcoat: 1 }), [0, 0.06, 0], stick, false);
// ---- visitors and a gardener
const EXD = [[2.9, 0.1, -0.55, { skin: 0xf0cdb4, hair: 0x6a3a22, style: 'puffs', top: 0x2f6fd0, eye: 0x33404f, scale: 0.74, headScale: 1.4 }, 0], [3.4, -0.1, -0.5, { skin: 0xe6c0a2, hair: 0xd8d8d8, style: 'curls', coat: 0x7a5a3a, top: 0xe8e0d0, eye: 0x33404f, headScale: 1.25 }, 0], [2.6, -1.0, -0.45, { skin: 0xc48f6a, hair: 0x1a1412, style: 'curls', top: 0x3f9a55, eye: 0x2a1c12, scale: 0.8, headScale: 1.4 }, 0], [3.5, -1.25, -0.5, { skin: 0xd9a98a, hair: 0xc9ccd2, style: 'bun', coat: 0x26355a, top: 0x26355a, eye: 0x2a1c12, headScale: 1.25 }, 1], [0, -3.3, PI / 2, { skin: 0xe0b896, hair: 0x4a3626, style: 'curls', coat: 0x6b7a3a, top: 0x6b7a3a, eye: 0x2a1c12 }, 0]];
const EX = EXD.map(([x, z, r, o, sit]) => { const p = buildPerson(o); p.g.position.set(x, sit ? -0.3 : 0, z); p.g.rotation.y = r; p.g.scale.setScalar(o.scale ?? 1); scene.add(p.g); return p; }); rbox(1.1, 0.42, 0.42, 0.03, mat(0x8a6a48, { roughness: 0.8 }), [3.5, 0.21, -1.42], scene);
{ const rm = mat(0xd0282e, { roughness: 0.4 }); for (const s of [-1, 1]) { const g = mesh(new THREE.TorusGeometry(0.05, 0.009, 8, 20), rm, [s * 0.066, 0.15, 0.158], EX[0].head, false); } const w = mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.26, 8), mat(0xe9d27a), [0, 0, 0], scene); w.position.set(2.42, 0.86, -0.82); mesh(new THREE.TorusGeometry(0.04, 0.006, 8, 18), mat(0xe9d27a), [2.42, 1.03, -0.82], scene); }
// ---- cast and places
const jules = buildPerson({ ...JULES, headScale: 1.4 }), noor = buildPerson({ ...NOOR, headScale: 1.5 });
const R0 = 0.95, FW = [Math.sin(R0), 0, Math.cos(R0)], LT = [Math.cos(R0), 0, -Math.sin(R0)], SA = [TR[0] - FW[0] * 1.25, 0, TR[2] - FW[2] * 1.25], JA = [-1.35, 0, -0.62, 0], NA = [-0.4, 0, -0.35, -0.6], S5 = [-0.3, 0, 0.3, 0.35, 1.5], J5 = [0.75, -0.06, -0.42, 0], N5 = [1.75, 0, -0.45, -0.9];
// ---- cue times
T.dip1 = Wd(5, 'Dip') + 0.1; T.lift1 = Wd(5, 'lift'); T.open1 = Wd(5, 'open'); T.tear = T.open1 + 0.6; T.back1 = LE(6) + 1.0;
T.jd = LS(17) + 2.2; T.jl = LS(18) + 0.5; T.jo = Wd(18, 'And') + 0.4;
T.g3 = LS(36) + 0.9; T.dip3 = LS(41) - 1.7; T.lift3 = LS(41) - 0.1; T.w3 = Wd(41, 'One') - 0.2; T.close3 = LS(45) + 0.2; T.det3 = Wd(45, 'And') + 0.4; T.pop3 = LS(51) - 0.3;
T.land4 = Wd(62, 'lands') + 0.35; T.put = LS(72) + 1.6; T.dry = LS(81) - 1.1; T.sd = Wd(84, 'dip') + 0.4; T.wet = LS(85) - 1.9;
T.g6 = LS(89) + 0.5; T.dip6 = Wd(89, 'whole') + 0.2; T.lift6 = Wd(90, 'And') + 0.1; T.w6 = T.lift6 + 2.3; T.close6 = LS(93) + 0.2; T.det6 = LS(94) - 0.1; T.pop6 = LS(99) - 0.4; T.land6 = Wd(100, 'One') + 1.3;
const S2 = SHT['2A'].start, S3 = SHT['3A'].start, S3B = SHT['3B'].start, S4 = SHT['4A'].start, S5B = SHT['5B'].start, S5A = SHT['5A'].start, S6 = SHT['6A'].start, S6B = SHT['6B'].start;
// ---- walking backwards: alternate steps, the root halfway between the boots
function walk(t0, t1, n) { const gap = (t1 - t0 - 1.0) / Math.max(1, n - 1), st = Array.from({ length: n }, (_, k) => t0 + k * gap), tg = k => 0.3 * (k < n - 1 ? k + 1 : n - 1); return t => { const f = [0, 0], lift = [0, 0]; for (let k = 0; k < n; k++) { const i = k % 2, u = clamp01((t - st[k]) / 1.0); if (u <= 0) break; f[i] = mix(f[i], tg(k), sm(u)); lift[i] = Math.max(lift[i], Math.sin(PI * u) * (u < 1 ? 1 : 0)); } return { s: (f[0] + f[1]) / 2, f, lift }; }; }
const W3 = walk(T.w3, LS(45) - 0.4, 5), W6 = walk(T.w6, LS(93) - 0.2, 7), NOW = { s: 0, f: [0, 0], lift: [0, 0] };
const wk = t => t >= S3B && t < S4 ? W3(t) : t >= S6B ? W6(t) : NOW, spos = t => { const s = wk(t).s; return [SA[0] - FW[0] * s, 0, SA[2] - FW[2] * s]; };
const sW = (t, l) => { const p = spos(t); return [p[0] + LT[0] * l[0] + FW[0] * l[2], l[1], p[2] + LT[2] * l[0] + FW[2] * l[2]]; }, sD = l => nrm([LT[0] * l[0] + FW[0] * l[2], l[1], LT[2] * l[0] + FW[2] * l[2]]);
// ---- Santa's wand: [hand half-spread, hand height, hand forward, rod out, rod up, rod forward, strand length]
const CARRY = [0.16, 1.0, 0.46, 0.03, 0.95, 0.3, 2.0], DIPP = [0.2, 0.98, 0.44, 0, -0.72, 0.69, 2.0], LIFTP = [0.17, 1.2, 0.46, 0.02, 0.75, 0.66, 2.0], OPENP = [0.5, 1.22, 0.4, 0.45, 0.6, 0.66, 2.0], YANK = [0.55, 1.3, 0.38, 0.7, 0.5, 0.5, 2.0], LIFT6 = [0.17, 1.2, 0.46, 0.02, 0.75, 0.66, 2.4], OPEN6 = [0.55, 1.24, 0.4, 0.6, 0.5, 0.62, 2.4], DIP6 = [0.2, 0.98, 0.44, 0, -0.72, 0.69, 2.4], CARRY6 = [0.16, 1.0, 0.46, 0.03, 0.95, 0.3, 2.4];
const specS = t => t < S2 ? K(t, [[0, CARRY], [T.dip1 - 0.7, CARRY], [T.dip1, DIPP], [T.lift1, DIPP], [T.lift1 + 0.3, LIFTP], [T.open1, LIFTP], [T.open1 + 0.38, YANK], [T.back1, YANK], [T.back1 + 1.2, CARRY]])
  : t < S4 ? K(t, [[T.g3, DIPP], [T.g3 + 1.0, CARRY], [T.dip3 - 0.8, CARRY], [T.dip3, DIPP], [T.lift3, DIPP], [T.lift3 + 1.7, LIFTP], [T.w3 + 0.4, LIFTP], [T.w3 + 4.0, OPENP], [T.close3, OPENP], [T.close3 + 1.1, LIFTP], [T.det3 + 1.0, LIFTP], [T.det3 + 2.4, CARRY]])
  : t < S6 ? K(t, [[T.put, CARRY], [T.put + 1.3, DIPP]]) : K(t, [[T.g6, DIP6], [T.dip6, DIP6], [T.lift6, DIP6], [T.lift6 + 2.1, LIFT6], [T.w6 + 0.4, LIFT6], [T.w6 + 5.0, OPEN6], [T.close6, OPEN6], [T.close6 + 1.5, LIFT6], [T.det6 + 1.0, LIFT6], [T.det6 + 2.6, CARRY6]]);
// how firmly the wand is in his hands (0 = lying across the tray), and how far his hands have reached for it
const grabS = t => t < S2 ? 1 : t < S3 ? 0 : t < S4 ? sm(clamp01((t - T.g3) / 0.8)) : t < S5A ? 1 : t < S6 ? 1 - sm(clamp01((t - T.put - 0.9) / 0.6)) : sm(clamp01((t - T.g6) / 0.7));
const reachS = t => t < S2 ? 1 : t < S3 ? 0 : t < S4 ? sm(clamp01((t - T.g3 + 0.8) / 0.7)) : t < S5A ? 1 : t < S6 ? 1 - sm(clamp01((t - T.put - 1.5) / 0.7)) : sm(clamp01((t - T.g6 + 0.8) / 0.7));
const RESTS = s => { const o = [-LT[0] * s * 0.28, 0, -LT[2] * s * 0.28]; return { H: [TR[0] - FW[0] * 0.72 + o[0], 0.6, TR[2] - FW[2] * 0.72 + o[2]], A: [TR[0] - FW[0] * 0.1 + o[0], 0.6, TR[2] - FW[2] * 0.1 + o[2]] }; }, RESTJ = s => ({ H: [JA[0] + s * 0.22, 0.6, TR[2] - 0.66], A: [JA[0] + s * 0.22, 0.6, TR[2] - 0.04] });
function wandS(t) { const q = specS(t), g = grabS(t), e = s => { const H = sW(t, [-s * q[0], q[1], q[2]]), d = sD([-s * q[3], q[4], q[5]]), A = add(H, d.map(x => x * RL)), r = RESTS(s); return { H: mix(r.H, H, g), A: mix(r.A, A, g) }; }; return { R: e(1), L: e(-1), Lc: q[6] }; }
// ---- Jules' wand in sequence 2
const JDIP = [0.2, 0.98, 0.28, 0, -0.72, 0.69], JLIFT = [0.12, 1.2, 0.3, 0.02, 0.6, 0.8], JOPEN = [0.38, 1.22, 0.3, 0.35, 0.55, 0.76];
const inJ = t => t >= S2 + 0.0 && t < S3;
function wandJ(t) { const g = inJ(t) ? sm(clamp01((t - T.jd + 1.6) / 0.8)) : 0, q = K(t, [[T.jd - 0.8, JDIP], [T.jl, JDIP], [T.jl + 1.9, JLIFT], [T.jo, JLIFT], [T.jo + 1.3, JOPEN]]); const e = s => { const H = [JA[0] + s * q[0], q[1], JA[2] + q[2]], d = nrm([s * q[3], q[4], q[5]]), A = add(H, d.map(x => x * RL)), r = RESTJ(s); return { H: mix(r.H, H, g), A: mix(r.A, A, g) }; }; return { R: e(-1), L: e(1), g }; }
// ---- the bubble through the film
function bubAt(t) { let det, pop, w0, R, big; if (t >= S3B && t < S4) { det = T.det3; pop = T.pop3; w0 = T.w3; R = 0.36; big = 0; } else if (t >= S6B) { det = T.det6; pop = T.pop6; w0 = T.w6; R = 0.52; big = 1; } else return null; if (t < w0 + 0.3) return null;
  const grow = sm(clamp01((t - w0 - 0.3) / (det - w0 - 1.2))), len = 0.25 + (big ? 1.75 : 1.15) * grow, rr = R * (0.35 + 0.65 * sm(clamp01((t - w0 - 0.3) / 3.5)));
  if (t < det) { const c = WS.ctr, pinch = 1 - 0.25 * sm(clamp01((t - det + 1.0) / 1.0)); return { c: [c[0] + FW[0] * len / 2, c[1] + 0.03, c[2] + FW[2] * len / 2], r: [len / 2 + 0.03, rr * pinch, rr * pinch], hole: 0, att: 1 }; }
  const dt = t - det, c0 = bubAt(det - 0.001), Rs = Math.cbrt(c0.r[0] * c0.r[1] * c0.r[2]), k = sm(clamp01(dt / 1.4)), wob = Math.exp(-dt / 3.5) * Math.cos(dt * 4.4), a = mix(c0.r[0], Rs, k) * (1 + 0.11 * wob), b = mix(c0.r[1], Rs, k) * (1 - 0.055 * wob);
  const drift = big ? [0.06, 0.04, 0.03] : [0.05, 0.035, 0.03], c = [c0.c[0] + drift[0] * dt + 0.05 * Math.sin(dt * 0.7), c0.c[1] + drift[1] * dt + 0.04 * Math.sin(dt * 1.1), c0.c[2] + drift[2] * dt];
  if (t > pop + 0.12) return { c, r: [a, b, b], gone: 1, pop }; return { c, r: [a, b, b], hole: clamp01((t - pop) / 0.12), pop }; }
const bubC = t => { const b = bubAt(t); return b && !b.gone ? b.c : WS.ctr; }, popC = { 3: null, 6: null }; { const a = bubAt(T.pop3), b = null; }
// ---- cameras
const WA = [-1.5, 1.5, 8.4, -1.5, 1.12, 0, 40], WA2 = [-1.7, 1.45, 7.0, -2.0, 1.12, 0, 36], TRAYC = [TR[0] + 0.55, 1.0, TR[2] + 1.5, TR[0] - 0.15, 0.56, TR[2], 30], JW = [-1.2, 1.4, 5.6, -1.25, 1.1, -0.1, 34], FJ = [-1.1, 1.32, 3.1, -1.25, 1.26, 0.15, 26];
const FRAMEC = [1.35, 1.5, 2.9, 0.86, 1.38, 0.0, 26], W5 = [0.75, 1.5, 8.4, 0.78, 1.1, 0, 38], AUD = [3.1, 1.3, 5.4, 3.1, 1.0, -0.4, 30];
const BUBW = t => { const p = spos(t), b = bubAt(t), bx = b && !b.gone ? b.c[0] + b.r[0] * 0.5 : p[0] + 1.2, cx = (p[0] - 0.3 + bx) / 2 + 0.1, wd = Math.max(3.0, bx - p[0] + 1.9); return [cx, 1.5, 0.4 + wd / 0.4, cx, 1.22, 0.3, 40]; };
const BUBC = t => { const b = bubAt(t), c = b ? b.c : WS.ctr, d = b ? 2.6 + b.r[0] * 3 : 3; return [c[0] + 0.3, c[1] + 0.05, c[2] + d, c[0], c[1], c[2], 30]; };
const HM4 = [-1.9, 0, 1.45], HM6 = (() => { const p = [SA[0] - FW[0] * 1.8, 0, SA[2] - FW[2] * 1.8]; return [p[0] + 1.15, 0, p[2] + 1.0]; })(), MATC = h => [h[0] + 0.22, 0.2, h[2] + 0.85, h[0], 0.035, h[2], 30];
const HHS = { J: 1.56, N: 1.26 }, pcam = (pl, hh, fov = 17, d = 4.7) => [pl[0] + 0.15, pl[1] + hh + 0.04, pl[2] + d, pl[0], pl[1] + hh - 0.1, pl[2], fov];
const BSH = { '3B': 1, '3C': 1, '6B': 1 };
const camFor = (who, L, sh, t) => { if (who === 'S') { if (BSH[sh.key]) return BUBW(t); if (sh.def.s5) return [S5[0] + 0.3, 1.4, S5[2] + 6.0, S5[0] + 0.05, 1.12, S5[2], 26]; const p = spos(t); return [p[0] + 2.3, 1.42, p[2] + 5.6, p[0] + 0.3, 1.14, p[2], 26]; } return pcam(sh.def.pl[who], HHS[who], who === 'N' ? 15 : 19); };
const placeA = t => ({ S: [...spos(t), R0, 1.5], J: JA, N: NA }), place5a = t => ({ S: [...spos(t), R0, 1.5], J: J5, N: N5 }), place5 = () => ({ S: S5, J: J5, N: N5 });
const PA = { J: JA, N: NA }, P5 = { J: J5, N: N5 }, mkA = o => ({ pl: PA, place: placeA, ...o }), mk5 = o => ({ pl: P5, place: place5, s5: 1, ...o });
const TRT = [TR[0], 0.56, TR[2]], LJ = t => WJ.ctr, LSc = t => WS.ctr, POP3 = () => bubAt(T.pop3).c, POP6 = () => bubAt(T.pop6).c, HM6T = [HM6[0], 0.03, HM6[2]], HM4T = [HM4[0], 0.03, HM4[2]];
const SD = {};
SD['1A'] = mkA({ focus: TRT, ins: [[0, LS(0) + 2.4, WA]], ov: [['S', LS(1) + 2.6, LE(1), 'N'], ['N', LS(3), LE(4), LSc]] });
SD['1B'] = mkA({ focus: LSc, ins: [[SHT['1B'].start, LS(6) - 0.5, WA2]], ov: [['SJN', 0, 999, LSc]], act(t, p) { p.wide = 0.7 * pulse(t, T.tear + 0.35, 0.9); p.browL = p.browR = K(t, [[T.tear, 0], [T.tear + 0.3, 0.9], [LE(6) + 0.6, 0.4]]); p.smile = K(t, [[T.tear, 0.5], [T.tear + 0.3, 0.05]]); } });
SD['1C'] = mkA({ focus: t => [tdropAt(t)[0], LIQ, tdropAt(t)[2]], ins: [[LS(7) + 1.3, LS(8) + 0.3, TRAYC], [LE(8) + 0.2, LS(10) - 0.2, TRAYC]], ov: [['S', LS(10), LE(10), 'CAM']], act(t, p) { p.smile = 0.15; } });
SD['1D'] = mkA({ focus: LSc, ov: [['S', SHT['1D'].start, LS(11) - 1.2, LSc], ['S', LS(11) - 1.2, LE(11) + 0.6, 'CAM']], act(t, p) { const a = clamp01((LS(11) - 0.9 - t) / 0.3); p.browL = K(t, [[LS(11) - 1.6, 0], [LS(11) - 1.1, 0.9], [LE(11) + 0.5, 0.3]]); p.smile = K(t, [[LS(11) - 1, 0.05], [LE(11), 0.5]]); } });
SD['2A'] = mkA({ focus: LJ, ins: [[LS(17) + 1.6, LS(19) - 0.1, JW], [LE(19), LE(20) + 0.2, JW]], ov: [['SN', 0, 999, LJ], ['J', T.jd - 1, LS(19), LJ]] });
SD['2B'] = mkA({ focus: LJ, ins: [[SHT['2B'].start, LS(21) + 0.2, FJ], [LS(22) + 1.4, LE(23) + 0.3, FJ]], ov: [['SN', 0, 999, LJ], ['S', LS(24) + 2.2, LE(24), 'J']] });
SD['2C'] = mkA({ focus: LJ, ov: [['S', LS(30), LE(30), 'N']] });
SD['2D'] = mkA({ focus: LJ, ov: [['N', SHT['2D'].start, LE(31), LJ], ['S', LS(32), LE(32), 'N'], ['S', LS(35), 999, 'CAM']], act(t, p, X) { X.N.lean = 0.16 * sm(clamp01((t - SHT['2D'].start - 0.6) / 0.8)) * sm(clamp01((LS(33) - t) / 0.6)); } });
SD['3A'] = mkA({ focus: TRT, ins: [[LE(36) + 0.1, LS(37) + 0.2, WA2]], ov: [['S', LS(36), LE(37), LSc], ['J', LS(36), LE(36), LSc], ['N', LS(39), LE(39), 'J']], act(t, p, X) { const a = sm(clamp01((t - LS(36) - 0.6) / 0.5)) * sm(clamp01((LE(36) + 0.3 - t) / 0.5)); X.J.h0 = [JA[0] - 0.3, 1.2, JA[2] + 0.32]; X.J.h1 = [JA[0] + 0.3, 1.2, JA[2] + 0.32]; X.J.w0 = X.J.w1 = a; } });
SD['3B'] = mkA({ focus: LSc, ins: [[S3B, LS(41) + 0.2, WA2]], ov: [['SJN', 0, 999, bubC]] });
SD['3C'] = mkA({ focus: bubC, ins: [[LS(47) - 0.3, LE(48) + 0.4, BUBC]], ov: [['SJN', 0, 999, bubC]], act(t, p) { p.wide = 0.4; p.smile = 0.7; } });
SD['3D'] = mkA({ focus: bubC, ins: [[LS(49) + 1.6, LS(50) - 0.2, BUBC], [T.pop3 - 1.5, T.pop3 + 0.8, BUBC]], ov: [['SJN', 0, T.pop3, bubC], ['SJN', T.pop3, 999, POP3]], act(t, p) { p.wide = K(t, [[T.pop3, 0.4], [T.pop3 + 0.2, 0.8], [LE(51), 0.2]]); p.smile = K(t, [[T.pop3, 0.7], [T.pop3 + 0.3, 0.15]]); } });
SD['4A'] = mkA({ focus: POP3, ov: [['S', 0, LS(53) - 0.3, POP3], ['N', 0, LS(52), POP3]], act(t, p) { p.browL = p.browR = K(t, [[S4, -0.3], [LS(53), 0]]); p.browIn = K(t, [[S4, 0.5], [LS(53), 0.1]]); } });
SD['4B'] = mkA({ focus: 'J' });
SD['4C'] = mkA({ focus: HM4T, ins: [[LS(61) + 0.8, LE(62) + 1.1, MATC(HM4), 'SJN']], ov: [['SN', 0, LS(63), HM4T], ['S', LS(64), LE(64), 'N']] });
SD['4D'] = mkA({ focus: 'N', ov: [['S', LS(66), LE(67), 'N'], ['S', LS(70), LE(70), 'CAM']] });
SD['5A'] = { pl: P5, place: place5a, focus: FCN, ov: [['J', 0, LE(71), FCN], ['S', LS(72), 999, TRT]], ins: [[LS(72) + 1.2, LE(72) + 1.0, WA2]] };
SD['5B'] = mk5({ focus: FCN });
SD['5C'] = mk5({ focus: FCN, ins: [[LS(80) + 2.2, LS(81) + 0.3, FRAMEC]], ov: [['SJN', 0, LS(82), FCN]] });
SD['5D'] = mk5({ focus: FCN, ins: [[LS(84) + 2.6, LS(85) + 0.4, FRAMEC]], ov: [['SJN', 0, LS(86), FCN], ['S', LS(88), LE(88), 'CAM']] });
SD['6A'] = mkA({ focus: TRT, ins: [[LS(90) + 0.5, LE(90) + 1.4, WA2]], ov: [['S', 0, 999, LSc], ['JN', 0, 999, LSc]] });
SD['6B'] = mkA({ focus: bubC, ov: [['SJN', 0, 999, bubC]] });
SD['6C'] = mkA({ focus: bubC, ins: [[SHT['6C'].start, LS(95) - 0.2, BUBC], [LE(95) + 0.1, LE(96) + 0.3, BUBC], [LS(97) + 0.3, LE(97) + 0.2, AUD], [LE(98) + 0.1, T.pop6 + 0.9, BUBC]], ov: [['SJN', 0, T.pop6, bubC], ['SJN', T.pop6, 999, POP6]], act(t, p) { p.wide = 0.35; p.smile = K(t, [[T.pop6, 0.8], [T.pop6 + 0.4, 0.3]]); } });
SD['6D'] = mkA({ focus: HM6T, ins: [[LS(100) + 1.2, T.land6 + 1.5, MATC(HM6), 'SJN'], [LE(104) + 1.0, 999, t => { const p = spos(t); return K(t, [[LE(104) + 1.0, [p[0] + 1.4, 1.5, 7.6, p[0] + 1.0, 1.15, 0.3, 40]], [DUR, [p[0] + 1.4, 1.6, 8.6, p[0] + 1.0, 1.15, 0.3, 40]]]); }]],
  ov: [['S', 0, T.land6 + 1.4, HM6T], ['S', T.land6 + 1.4, LE(103), 'N'], ['S', LS(104), 999, 'CAM'], ['N', LS(101), 999, 'S'], ['J', LS(101), 999, 'S']], act(t, p) { p.smile = K(t, [[T.land6 + 1.4, 0.3], [T.land6 + 2.0, 0.75], [LS(104), 0.6], [LE(104), 1]]); } });
// ---- Santa's hands and boots
const tdropAt = t => { const k = Math.max(0, Math.floor((t - T.tear - 0.5) / 0.85)); return [TR[0] - 0.25 + 0.22 * Math.sin(k * 2.3), LIQ, TR[2] + 0.3 * Math.sin(k * 1.7 + 1)]; };
function sAct(t, p, X, sh) {
  const r = reachS(t); if (r > 0.01) { const w = wandS(t), grip = [0.55, 0.72, 0.76, 0.78, 0.8]; X.Rw = { pos: w.R.H, f: nrm(add(FW, [0, 0.35, 0])), n: nrm([-LT[0], 0, -LT[2]]).map(x => -x), curl: grip, w: r, pole: [-0.9, -0.6, -0.2] }; X.Lw = { pos: w.L.H, f: nrm(add(FW, [0, 0.35, 0])), n: nrm([LT[0], 0, LT[2]]).map(x => -x), curl: grip, w: r, pole: [0.9, -0.6, -0.2] };
    const q = specS(t); p.lean = [0.22 * clamp01((1.05 - q[1]) / 0.1) * (q[4] < 0 ? 1 : 0) * grabS(t) + 0.12 * (1 - grabS(t)) * r, 0, 0]; }
  const w = wk(t); if (w.s > 0 || w.lift[0] || w.lift[1]) { p.bootR = [0, 0.07 * w.lift[0], w.s - w.f[0], -0.15 * w.lift[0]]; p.bootL = [0, 0.07 * w.lift[1], w.s - w.f[1], -0.15 * w.lift[1]]; p.hip = [0, 0.012 * (w.lift[0] + w.lift[1]), 0]; p.sway = [p.sway[0], p.sway[1]]; }
}
const IL = { film: [LS(26) - 0.4, LE(28) + 0.3, 'film', { tWater: LS(26) + 2.2, tSoap: Wd(26, 'soap') - 0.3, tStretch: LS(27) + 0.3, tThin: LS(28) }], burst: [LS(55) - 0.4, LE(57) + 0.4, 'burst', { tHole: Wd(55, 'A') - 0.1, tRim: LS(56) + 0.3, tDrops: LS(57) + 0.5, tStill: LE(57) - 1.2 }], drain: [LS(73) - 0.4, LE(77) + 0.6, 'drain', { t0: LS(73) + 0.6, tEvap: Wd(75, 'evaporating') - 0.8, tThin: LS(76), tBreak: LE(77) - 0.6 }] };
// ---- the small frame and stick: [distance of the tip in front of the film, stick tilt 0 = along the normal, 1 = upright for dipping]
const DIP5 = [1.02, SURF, 0.3], tipAt = (d) => [FCN[0] + NRM[0] * d, FCN[1], FCN[2] + NRM[2] * d];
function stickAt(t) { if (t < SHT['5C'].start) return null; if (t < SHT['5D'].start) return { tip: tipAt(K(t, [[LS(80) + 1.6, 0.3], [T.dry - 1.4, 0.26], [T.dry, 0.0], [T.dry + 0.5, 0.0], [T.dry + 1.2, 0.2]])), up: 0 };
  const u = K(t, [[T.sd - 0.9, 0], [T.sd - 0.2, 1], [T.sd + 1.6, 1], [T.sd + 2.4, 0]]), dn = K(t, [[T.sd - 0.2, 0.14], [T.sd, -0.02], [T.sd + 0.7, -0.02], [T.sd + 1.0, 0.14]]), d = K(t, [[T.wet - 1.6, 0.28], [T.wet - 0.4, 0.004], [T.wet + 0.6, -0.06], [LE(87), -0.06], [LE(87) + 0.8, 0.2]]);
  return { tip: mix(tipAt(d), [DIP5[0], DIP5[1] + dn, DIP5[2]], u), up: u, wet: t > T.sd ? 1 : 0, d }; }
const heroAt = (t, land, h) => { const fall = 0.42, t0 = land - fall, u = clamp01((t - t0) / fall); return { y: 0.03 + 0.85 * (1 - u * u), fl: clamp01((t - land) / 0.12), vis: t > t0 - 0.3 && t < land + 0.12, spot: clamp01((t - land) / 0.3), h }; };
function props(t, X, sh) {
  // wands
  const ws = wandS(t), b = bubAt(t), filmOn = t < S2 ? (t > T.lift1 + 0.1 && t < T.tear + 0.2 ? 1 : 0) : t < S4 ? (t > T.lift3 + 0.3 && !b ? 1 : 0) : t >= S6 ? (t > T.lift6 + 0.3 && !b ? 1 : 0) : 0;
  setWand(WS, ws.R.H, ws.R.A, ws.L.H, ws.L.A, ws.Lc, t, { on: filmOn, hole: t < S2 ? clamp01((t - T.tear) / 0.16) : 0, bulge: 0.08 + (t < S2 ? 0.3 * clamp01((t - T.open1) / 0.4) : 0), N: FW, beads: t < S2 ? clamp01((t - T.tear) / 0.3) * clamp01((LS(11) - t) / 2) : 0 });
  const wj = wandJ(t); setWand(WJ, wj.R.H, wj.R.A, wj.L.H, wj.L.A, 1.7, t, { on: inJ(t) && t > T.jl + 0.3 ? 1 : 0, bulge: 0.03 * Math.sin(t * 1.3), N: [0, 0, 1] });
  if (wj.g > 0.01) { X.J.h0 = wj.R.H; X.J.h1 = wj.L.H; X.J.w0 = X.J.w1 = wj.g; X.J.lean = 0.14 * wj.g * clamp01((1.1 - wj.R.H[1]) / 0.15); }
  // bubble
  bubble.visible = !!b && !b.gone; if (bubble.visible) { bubble.position.set(...b.c); bubble.rotation.y = R0 - PI / 2; bubble.scale.set(...b.r); bubM.uniforms.time.value = t; bubM.uniforms.hole.value = b.hole ?? 0; bubM.uniforms.op.value = 1; }
  // droplets and marks after a burst
  const pb = t >= S6B ? { t: T.pop6, b: bubAt(T.pop6) } : t >= S3B && t < S5A ? { t: T.pop3, b: bubAt(T.pop3) } : null;
  drops.forEach((d, i) => { const s = spots[i]; d.visible = false; s.material.opacity = 0; if (!pb) return; const dt = t - pb.t - 0.04; if (dt < 0) return; const a = i * 2.4, ph = Math.acos(1 - 2 * ((i * 0.618) % 1)), dir = [Math.sin(ph) * Math.cos(a), Math.cos(ph), Math.sin(ph) * Math.sin(a)], c = pb.b.c, r = pb.b.r, k = 1 + 0.5 * (1 - Math.exp(-dt * 4));
    const x = c[0] + dir[0] * r[0] * k, z = c[2] + dir[2] * r[2] * k, y = c[1] + dir[1] * r[1] * k - 1.9 * dt * dt, fy = floorY(x, z); if (y > fy) { d.visible = true; d.position.set(x, y, z); d.scale.set(1, 1 + 0.6 * clamp01(dt), 1); } else { s.position.set(x, fy + 0.002 + i * 0.0002, z); s.scale.setScalar(0.022 + 0.012 * (i % 3)); s.material.opacity = 0.55 * clamp01(1 - (t - pb.t - 9) / 4); } });
  // the one droplet followed down to the mat
  const hs = t >= SHT['4C'].start && t < SHT['4D'].start ? heroAt(t, T.land4, HM4) : t >= SHT['6D'].start ? heroAt(t, T.land6, HM6) : null, hsp = spots[18]; hero.visible = rim.visible = false; hsp.material.opacity = 0;
  if (hs) { hero.visible = hs.vis; hero.position.set(hs.h[0], Math.max(0.018, hs.y) - 0.012 * hs.fl, hs.h[2]); const st = hs.fl > 0 ? 0 : 0.5; hero.scale.set(1 - 0.15 * st + 0.9 * hs.fl, 1 + st - 0.8 * hs.fl, 1 - 0.15 * st + 0.9 * hs.fl); hero.rotation.z = t * 2;
    if (hs.spot > 0) { hsp.position.set(hs.h[0], 0.0085, hs.h[2]); hsp.scale.setScalar(0.012 + 0.03 * sm(hs.spot)); hsp.material.opacity = 0.7; const ru = clamp01((t - (hs.h === HM4 ? T.land4 : T.land6)) / 0.35); rim.visible = ru > 0 && ru < 1; rim.position.set(hs.h[0], 0.012, hs.h[2]); rim.scale.set(0.012 + 0.016 * ru, 0.012 + 0.016 * ru, 0.008 * (1 - ru)); } }
  // drops from the torn loop into the tray, each with its own ring
  tdrop.visible = false; rings.forEach(r => (r.visible = false)); if (t > T.tear + 0.4 && t < LS(11)) { const per = 0.85, k = Math.floor((t - T.tear - 0.5) / per); for (let j = 0; j < 3; j++) { const kk = k - j; if (kk < 0) continue; const t0 = T.tear + 0.5 + kk * per, q = tdropAt(t0 + 0.01), y0 = Math.max(WS.low[1], LIQ + 0.25), fall = Math.sqrt(2 * (y0 - LIQ) / 9.8), dt = t - t0;
      if (j === 0 && dt < 0.25 + fall) { tdrop.visible = true; const f = Math.max(0, dt - 0.25); tdrop.position.set(q[0], y0 - 4.9 * f * f - 0.012, q[2]); const g = clamp01(dt / 0.25); tdrop.scale.set(g * (1 - 0.2 * g), g * (1 + 0.6 * g), g * (1 - 0.2 * g)); }
      const ru = (dt - 0.25 - fall) / 1.6; if (ru > 0 && ru < 1) { const r = rings[kk % 3]; r.visible = true; r.position.set(q[0], LIQ + 0.002, q[2]); r.scale.setScalar(0.02 + 0.3 * ru); r.material.opacity = 0.6 * (1 - ru); } } }
  // small frame demonstration
  const in5 = t >= S5A && t < S6; GH.frame.visible = in5; stick.visible = false; GH.hand.visible = false; GH.bead.visible = GH.menis.visible = GH.ripple.visible = false; GH.drops.forEach(d => (d.visible = false));
  if (in5) { GH.frame.position.set(...FCN); GH.frame.rotation.set(0, TH, 0); const s = stickAt(t), hole = t >= SHT['5C'].start && t < SHT['5D'].start ? clamp01((t - T.dry) / 0.1) : 0, dim = s && s.d !== undefined ? clamp01((0.004 - s.d) / 0.03) * 0.03 * (1 - s.up) : 0; GH.setFilm({ on: 1, hole, dimple: dim, time: t });
    GH.frame.updateMatrixWorld(true); const hw = GH.frame.localToWorld(V(0, 0, -FR - 0.25)); X.J.h0 = [hw.x, hw.y, hw.z]; X.J.w0 = 1;
    if (s) { stick.visible = true; stick.position.set(...s.tip); const dir = nrm(mix([NRM[0], 0.05, NRM[2]], [0.1, 1, -0.25], s.up)); stick.quaternion.setFromUnitVectors(Y, v3(dir)); swet.visible = !!s.wet; const he = add(s.tip, dir.map(x => x * 0.4)); X.J.h1 = he; X.J.w1 = 1; }
    GH.drops.forEach((d, i) => { const dt = t - T.dry - 0.05 - i * 0.02; d.visible = hole > 0 && dt > 0 && dt < 0.6; if (d.visible) { const a = 2.2 + i * 0.3; d.position.set(FCN[0], Math.max(SURF, FCN[1] + FR * Math.cos(a) * 0.9 - 4.9 * dt * dt), FCN[2] + FR * Math.sin(a) * 0.9); } }); }
  // visitors watch the bubble; the gardener keeps to the back path
  const bc = bubC(t); EX.forEach((p, i) => { if (i === 4) { const x = -6 + ((t * 0.45) % 12); p.g.position.set(x, 0, -3.55); p.setHand(0, V(-0.2, 0.86, 0.12 * Math.sin(t * 4))); p.setHand(1, V(0.2, 0.86, -0.12 * Math.sin(t * 4))); p.turn(0, 0, 0); p.look(0, 0); } else { const dx = bc[0] - p.g.position.x, dz = bc[2] - p.g.position.z, yaw = Math.atan2(dx, dz) - p.g.rotation.y, watching = !!b && !b.gone; p.turn(watching ? Math.max(-1.1, Math.min(1.1, yaw * 0.7)) : -0.3 + 0.1 * Math.sin(t * 0.3 + i), watching ? -0.25 : 0, 0); p.look(0, 0); p.setHand(0, V(-0.17, i === 1 ? 0.62 : 0.86, 0.14)); p.setHand(1, V(0.17, i === 2 ? 1.0 : i === 1 ? 0.62 : 0.86, i === 2 ? 0.25 : 0.14)); p.sit(i === 3 ? 1 : 0, 0); p.brows(watching ? 0.6 : 0.15); p.talk(i === 0 && watching ? 0.25 : 0); }
    p.blink(F.blinkOf('efgh'[i % 4], t + i)); });
}
await F.run({ scene, cast: { J: { p: jules, hh: 1.56, rest: [[-0.16, 0.95, 0.2], [0.16, 0.95, 0.2]] }, N: { p: noor, scale: 0.78, hh: 1.26, rest: [[-0.12, 0.8, 0.14], [0.12, 0.8, 0.14]] } }, hhS: 1.5, SD, IL, illustration, props, sAct, camFor, focus: TRT, seed: 77, bloom: 0.1, envI: 0.55,
  KEYW: /^(bubble|film|soap|water|air|wall|thin|thinner|droplets|drops|hole|liquid|dry|wet|gravity|evaporating|longer|forever|rehearsal|complicated|nothing|slowly|soak)$/, cues: {} });
