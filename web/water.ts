// "Why Can Tap Water Look Cloudy, Then Clear?" - Short for 6 January 2027.
// Amina fills a glass at a brass tap; its microbubble cloudiness clears from the bottom upward while Santa and Noor watch.
import { initFilm, THREE, type Cam, type Shot, type Spot, type Vec3, type Pose, type Extra, type Hand } from './film.js';
import { mat, mesh, box, rbox } from './world.js';
import { buildPerson, NOOR, AMINA } from './people.js';
import { card, foot, txt, on } from './ill.js';
import { loadChunk, toned } from './glsl.js';

const F = await initFilm('water', {});
const { LS, LE, Wd, sm, clamp01, SHT, T, PI, nrm, fio, OPEN } = F;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xbfd3ea);
const add3 = (a: Vec3, b: Vec3, k = 1): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const lerp3 = (a: Vec3, b: Vec3, u: number): Vec3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const ramp = (t: number, a: number, b: number) => sm(clamp01((t - a) / (b - a)));
const hash = (i: number, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 1.3) * 43758.5453; return x - Math.floor(x); };
const arc = (a: Vec3, b: Vec3, u: number, h: number): Vec3 => add3(lerp3(a, b, sm(clamp01(u))), [0, 1, 0], h * Math.sin(PI * clamp01(u)));

// ---------- the kitchen: cream counter, tiled wall, window on the left, a counter-top basin with a brass cold tap
const FLOOR = -0.42, DY = 0.62, DC = 0.98, oakD = mat(0x6e4826, { roughness: 0.6 }), cream = mat(0xf1e9d6, { roughness: 0.55 });
{ const wall = mat(0xe9eee6, { roughness: 1 }); box(6, 0.04, 6, mat(0xb9a98c, { roughness: 0.9 }), [0, FLOOR - 0.02, 0], scene);
  box(1.5, 3.2, 0.1, wall, [-2.15, FLOOR + 1.6, -1.45], scene); box(3.6, 3.2, 0.1, wall, [1.5, FLOOR + 1.6, -1.45], scene); box(1.1, 1.0, 0.1, wall, [-0.85, FLOOR + 0.5, -1.45], scene); box(1.1, 0.75, 0.1, wall, [-0.85, FLOOR + 2.83, -1.45], scene);
  const fr = mat(0xf4efe4, { roughness: 0.6 }); for (const x of [-1.4, -0.3]) box(0.07, 1.5, 0.14, fr, [x, FLOOR + 1.72, -1.45], scene); for (const y of [1.0, 2.45]) box(1.17, 0.07, 0.14, fr, [-0.85, FLOOR + y, -1.45], scene);
  box(0.04, 1.4, 0.06, fr, [-0.85, FLOOR + 1.72, -1.45], scene); box(14, 0.1, 6, mat(0x9fb08a, { roughness: 1 }), [-1, FLOOR + 0.15, -5], scene, false); box(14, 5, 0.2, mat(0xc9b9a2, { roughness: 1 }), [-1, FLOOR + 2.4, -8], scene, false);
  const tile = mat(0xcfe3df, { roughness: 0.35 }); for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) rbox(0.29, 0.29, 0.02, 0.01, tile, [-0.1 + i * 0.3, FLOOR + 1.2 + j * 0.3, -1.39], scene, false);       // tiles behind the counter run
  box(3.6, 0.9, 0.55, mat(0xe6dcc6, { roughness: 0.7 }), [1.5, FLOOR + 0.45, -1.1], scene); box(3.7, 0.05, 0.6, cream, [1.5, FLOOR + 0.93, -1.1], scene);                                                    // back counter with jars
  for (let i = 0; i < 5; i++) mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.2 + 0.08 * hash(i, 1), 20), mat([0xd96a5a, 0xe3b94f, 0x6aa67a, 0x4f86c6, 0xf0e6d2][i], { roughness: 0.5 }), [0.4 + i * 0.36, FLOOR + 1.06, -1.1], scene); }
rbox(2.3, 0.06, 0.86, 0.02, cream, [0, DY - 0.03, DC], scene); box(2.2, DY - FLOOR - 0.06, 0.78, mat(0xe3d8c0, { roughness: 0.7 }), [0, (DY + FLOOR) / 2 - 0.03, DC], scene);
const MATY = DY + 0.012; rbox(0.46, 0.012, 0.36, 0.005, toned(new THREE.MeshStandardMaterial({ color: 0x17605d, roughness: 1 }), await loadChunk('felt'), 'vFeltP', 'feltTone()'), [0.02, DY, 0.9], scene);
const TX = 0.62, TZ = 0.88, brass = mat(0xc9a24a, { roughness: 0.28, metalness: 1 }), white = mat(0xfbfaf6, { roughness: 0.25 });
{ box(0.4, 0.02, 0.34, white, [TX, DY + 0.01, TZ], scene); for (const s of [-1, 1]) { rbox(0.03, 0.09, 0.34, 0.012, white, [TX + s * 0.185, DY + 0.045, TZ], scene); rbox(0.4, 0.09, 0.03, 0.012, white, [TX, DY + 0.045, TZ + s * 0.155], scene); }
  mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.32, 16), brass, [TX, DY + 0.16, TZ - 0.21], scene); const arm = mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.2, 14), brass, [TX, DY + 0.315, TZ - 0.12], scene); arm.rotation.x = PI / 2;
  mesh(new THREE.SphereGeometry(0.022, 14, 10), brass, [TX, DY + 0.315, TZ - 0.21], scene); mesh(new THREE.CylinderGeometry(0.014, 0.017, 0.05, 14), brass, [TX, DY + 0.295, TZ - 0.02], scene); }
const lever = new THREE.Group(); lever.position.set(TX, DY + 0.34, TZ - 0.21); scene.add(lever); { const l = mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.1, 10), brass, [0.05, 0.01, 0], lever); l.rotation.z = PI / 2; mesh(new THREE.SphereGeometry(0.016, 12, 10), white, [0.1, 0.01, 0], lever); }
const SPOUT: Vec3 = [TX, DY + 0.27, TZ - 0.02];
const stream = mesh(new THREE.CylinderGeometry(0.006, 0.0075, 1, 12), new THREE.MeshStandardMaterial({ color: 0xeaf4fa, roughness: 0.1, transparent: true, opacity: 0.8 }), [0, 0, 0], scene, false);
{ scene.add(new THREE.HemisphereLight(0xe8f0ff, 0xa89878, 0.72)); const sun = new THREE.DirectionalLight(0xfff6e2, 1.9); sun.position.set(-3.5, 3.6, 2.6); sun.target.position.set(0.1, 0.6, 0.6); sun.castShadow = true; const c = sun.shadow.camera; c.left = -3; c.right = 3; c.top = 3; c.bottom = -3; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.radius = 6; scene.add(sun, sun.target);
  const fill = new THREE.DirectionalLight(0xdfeaff, 0.45); fill.position.set(3, 2.5, 4); scene.add(fill); }
rbox(0.42, 0.3, 0.34, 0.02, mat(0x9a6b3c, { roughness: 0.55 }), [0.2, FLOOR + 0.15, 0.36], scene);                     // Noor's step stool

// ---------- the glass and its water
const GR = 0.05, GH = 0.17, WR = 0.0455, FULL = 0.135, glass = new THREE.Group(); scene.add(glass);
{ const gm = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.04, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false, clearcoat: 1 });
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(GR, GR, GH, 48, 1, true), gm); wall.position.y = GH / 2; wall.renderOrder = 3; glass.add(wall);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(GR, GR, 0.012, 48), new THREE.MeshPhysicalMaterial({ color: 0xeaf4f6, roughness: 0.05, transparent: true, opacity: 0.5 })); base.position.y = 0.006; glass.add(base);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(GR, 0.0022, 8, 48), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.7 })); rim.rotation.x = PI / 2; rim.position.y = GH; glass.add(rim); }
const WU = { uFront: { value: 0 }, uCloud: { value: 1 }, uTime: { value: 0 } };
const water = new THREE.Mesh(new THREE.CylinderGeometry(WR, WR, 1, 48, 24), new THREE.ShaderMaterial({ uniforms: WU, vertexShader: await loadChunk('microbubbles.vert'), fragmentShader: await loadChunk('microbubbles'), transparent: true, depthWrite: false })); water.renderOrder = 1; glass.add(water);
const NB = 170, bub = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }), NB); bub.renderOrder = 2; bub.frustumCulled = false; glass.add(bub); const M4 = new THREE.Matrix4();
const big = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, transparent: true, opacity: 0.5, clearcoat: 1 })); big.renderOrder = 2; glass.add(big);
const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 6, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 })); ring.rotation.x = PI / 2; ring.renderOrder = 4; glass.add(ring);
// the note Santa points to at the end
const NOTE: Vec3 = [-0.36, DY + 0.1, 0.96]; { const c = document.createElement('canvas'); c.width = 640; c.height = 440; const g = c.getContext('2d')!; g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 640, 440); g.strokeStyle = '#7a1420'; g.lineWidth = 10; g.strokeRect(12, 12, 616, 416); g.textAlign = 'center';
  g.fillStyle = '#7a1420'; g.font = '700 46px Fredoka, sans-serif'; g.fillText('Check with your', 320, 82); g.fillText('water supplier if:', 320, 136); g.fillStyle = '#2a2f3a'; g.font = '600 38px Fredoka, sans-serif'; ['it stays cloudy', 'you see particles', 'the colour or smell', 'is unusual'].forEach((s, i) => g.fillText((i < 3 ? '• ' : '  ') + s, 320, 212 + i * 56));
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; const n = new THREE.Group(); n.position.set(NOTE[0], NOTE[1], NOTE[2]); n.rotation.set(-0.28, 0.12, 0); scene.add(n);
  box(0.27, 0.19, 0.006, mat(0xfffaf0, { roughness: 0.8 }), [0, 0, 0], n); mesh(new THREE.PlaneGeometry(0.262, 0.18), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.8 }), [0, 0, 0.0035], n, false); box(0.1, 0.012, 0.09, oakD, [0, -0.094, -0.03], n); }

// ---------- cast
const noor = buildPerson({ ...NOOR, headScale: 1.5 }), amina = buildPerson({ ...AMINA, headScale: 1.4 });
const S0: Spot = [-0.56, -0.3, 0.02, 0], N0: Spot = [0.2, FLOOR + 0.3, 0.38, 0];

// ---------- timing
const B = SHT['1B'].start, C = SHT['1C'].start, D = SHT['1D'].start, E = SHT['1E'].start;
T.f0 = 0.3; T.f1 = 2.5; T.shut = 2.75; T.m0 = 3.45; T.m1 = 4.9; T.let = 5.15; T.c0 = C + 0.9; T.c1 = D - 0.4; T.bb0 = D + 1.3; T.bb1 = D + 2.9; T.pop = T.bb1 + 0.28; T.note0 = Wd(4, 'Persistent') - 0.5; T.note1 = LE(4) + 0.2;
const IL: Record<string, [number, number, string, any]> = {}; IL.press = [Wd(1, 'including') - 0.4, C - 0.1, 'press', { t0: Wd(1, 'including') - 0.4 }];
const UNDER: Vec3 = [TX, DY + 0.024, TZ - 0.02], ONMAT: Vec3 = [0.02, MATY + 0.006, 0.9];
const glassAt = (t: number): Vec3 => arc(UNDER, ONMAT, (t - T.m0) / (T.m1 - T.m0), 0.13);
const level = (t: number) => FULL * (0.06 + 0.94 * clamp01((t - T.f0) / (T.f1 - T.f0)));
const front = (t: number) => 0.1 * ramp(t, T.m1, T.c0) + 0.98 * clamp01((t - T.c0) / (T.c1 - T.c0)) ** 1.15;          // how far up the water has cleared; the bulk of it is shown speeded up
const fast = (t: number) => t * 0.5 + 5.5 * clamp01((t - T.c0) / (T.c1 - T.c0)) * (T.c1 - T.c0);                       // bubble clock, running faster during the labelled stretch
const aminaX = (t: number) => 0.84 - 0.3 * ramp(t, T.m0 - 0.1, T.m1 - 0.2) + 0.22 * ramp(t, T.let + 0.3, T.let + 1.6);
function props(t: number, X: Extra) {
  const g = glassAt(t), lv = level(t), fr = Math.min(1.2, front(t)); glass.position.set(g[0], g[1], g[2]); water.scale.set(1, lv, 1); water.position.y = 0.012 + lv / 2; WU.uFront.value = fr > 0.97 ? 1.4 : fr; WU.uCloud.value = 1 - 0.55 * ramp(t, T.c1 - 1.5, T.c1 + 1); WU.uTime.value = fast(t);
  const on1 = t > T.f0 && t < T.shut, top = g[1] + 0.012 + lv; stream.visible = on1; if (on1) { const h = SPOUT[1] - 0.025 - top; stream.scale.set(1 + 0.08 * Math.sin(t * 40), h, 1 + 0.08 * Math.cos(t * 37)); stream.position.set(SPOUT[0], top + h / 2, SPOUT[2]); }
  lever.rotation.y = 0.9 - 0.9 * ramp(t, T.shut - 0.25, T.shut + 0.05);
  const tt = fast(t); for (let i = 0; i < NB; i++) { const r = WR * 0.9 * Math.sqrt(hash(i, 1)), a = 6.283 * hash(i, 2), v = 0.012 + 0.03 * hash(i, 3), y = (hash(i, 4) + v * tt / FULL * 2.2) % 1, s = 0.0011 + 0.0017 * hash(i, 5);
    const vis = y > fr - 0.06 * hash(i, 6) || i % 9 === 0 && t < T.c1 + 4 ? 1 : 0, wob = 0.002 * Math.sin(tt * 3 + i); M4.makeScale(s * vis, s * vis, s * vis); M4.setPosition(r * Math.cos(a) + wob, 0.014 + y * (lv - 0.004), r * Math.sin(a)); bub.setMatrixAt(i, M4); } bub.instanceMatrix.needsUpdate = true;
  const u = clamp01((t - T.bb0) / (T.bb1 - T.bb0)), at = clamp01((t - T.bb1) / (T.pop - T.bb1)), sq = 1 - 0.45 * at, bv = t > T.bb0 && t < T.pop; big.visible = bv;                                                   // one larger bubble: rises, flattens against the surface, releases
  if (bv) { big.position.set(0.012 + 0.004 * Math.sin(u * 9), 0.012 + lv * (0.25 + 0.75 * u) - 0.0065 * sq, 0.02); big.scale.set(0.0065 * (1 + 0.35 * at), 0.0065 * sq, 0.0065 * (1 + 0.35 * at)); }
  const rr = clamp01((t - T.pop) / 0.9); ring.visible = t > T.pop && rr < 1; ring.position.set(0.012, 0.0125 + lv, 0.02); ring.scale.setScalar(0.007 + 0.028 * rr); (ring.material as any).opacity = 0.75 * (1 - rr);
  const ax = aminaX(t), hw = 1 - ramp(t, T.let, T.let + 0.5), lw = fio(t, -1, T.shut + 0.5, 0.4);
  X.A = { dx: ax - 0.84, h0: add3(g, [0.06, 0.07, -0.03]), w0: hw, h1: [TX + 0.09, DY + 0.36, TZ - 0.21], w1: lw, lean: 0.14 * Math.max(hw, lw) };
}
// ---------- cameras and shots
const SINK: Cam = [0.42, 1.12, 2.0, 0.6, 0.78, 0.86, 30], WIDE: Cam = [0.1, 1.6, 5.5, 0.02, 0.88, 0.3, 42], TWO: Cam = [0.0, 1.45, 4.2, -0.2, 0.98, 0.3, 32], FACE: Cam = [-0.25, 1.32, 3.5, -0.56, 1.1, 0.1, 24],
  GLS: Cam = [0.06, 0.86, 1.62, 0.02, 0.715, 0.9, 24], MAC: Cam = [0.05, 0.78, 1.42, 0.02, 0.712, 0.9, 19], SURF: Cam = [0.08, 0.97, 1.27, 0.03, 0.772, 0.91, 16], NOOR_C: Cam = [0.3, 1.1, 2.6, 0.2, 0.98, 0.4, 24], NOTEC: Cam = [-0.3, 1.0, 2.3, -0.33, 0.74, 0.9, 26];
const stay = (): Record<string, Spot> => ({ S: S0, N: N0, A: [0.84, FLOOR, 0.42, -0.15] });
const pillAt = (X: Extra, t: number, a: number, b: number, s: string) => { const o = fio(t, a, b, 0.3); if (o > 0.01) X.pills = [['p1', s, 540, 250, o, '']]; };
const SD: Record<string, Shot> = {
  '1A': { place: stay, focus: 'CAM', ins: [[0, T.m0 - 0.1, SINK], [T.m0 - 0.1, T.let + 0.6, WIDE], [T.let + 0.6, Wd(0, 'then') - 0.2, GLS], [Wd(0, 'then') - 0.2, Wd(0, 'In') - 0.3, TWO], [Wd(0, 'In') - 0.3, 999, FACE]],
    ov: [['S', 0, Wd(0, 'then') + 0.6, 'GLASS'], ['S', Wd(0, 'then') + 0.6, Wd(0, 'In') - 0.2, 'AMINA']],
    act(t: number, p: Pose) { const n = fio(t, T.let, Wd(0, 'then') + 0.5, 0.5); p.browIn = 0.6 * n; p.blink = Math.max(p.blink, 0.3 * n); } },
  '1B': { place: stay, focus: 'CAM', ins: [[B, 999, MAC]], ov: [['S', B, C, 'GLASS']], act(t: number, _p: Pose, X: Extra) { pillAt(X, t, B + 0.5, Wd(1, 'including') - 0.6, 'magnified view'); } },
  '1C': { place: stay, focus: 'CAM', ins: [[C, C + 3.4, GLS], [C + 3.4, C + 5.4, TWO], [C + 5.4, 999, GLS]], ov: [['S', C, D, 'FRONT']],
    act(t: number, p: Pose, X: Extra) { pillAt(X, t, T.c0 - 0.2, T.c1 + 0.2, 'time speeded up'); p.head[0] += 0.05 * fio(t, C + 3.2, C + 5.6, 0.5); } },
  '1D': { place: stay, focus: 'CAM', ins: [[D, T.pop + 1.3, SURF], [T.pop + 1.3, T.pop + 3.4, NOOR_C], [T.pop + 3.4, 999, FACE]], ov: [['S', D, T.pop + 3.2, 'GLASS']],
    act(t: number, _p: Pose, X: Extra) { pillAt(X, t, D + 0.4, T.pop + 1.1, 'one larger bubble<small>shown as an example</small>'); } },
  '1E': { place: stay, focus: 'CAM', ins: [[E, T.note0 - 0.2, FACE], [T.note0 - 0.2, T.note1 - 1.2, NOTEC], [T.note1 - 1.2, 999, TWO]], ov: [['S', T.note0 - 0.4, T.note0 + 1.6, 'NOTE']],
    act(t: number, p: Pose, X: Extra) { const w = fio(t, T.note0 - 0.3, T.note1 - 0.3, 0.55); if (w > 0.01) X.Lw = { pos: [-0.2, 0.8, 0.66], f: nrm([-0.45, -0.1, 0.85]), n: [0, 1, 0], curl: OPEN, w, pole: [0.9, -0.5, -0.3] } as Hand; p.browIn = 0.3 * fio(t, E + 0.2, T.note0, 0.4); } },
};
for (const k in SD) (SD[k].ov ??= []).push(['N', 0, 999, 'GLASS'], ['A', 0, T.let + 1.2, 'GLASS'], ['A', T.let + 1.2, 999, 'GLASS']);

// ---------- the pressure diagram (SVG, styled and animated from water.css)
const go = (name: string, t: number, t0: number, dur: number, inf = true) => `style="animation-name:${name};animation-duration:${dur.toFixed(3)}s;animation-delay:${(-(t - t0)).toFixed(3)}s;${inf ? 'animation-iteration-count:infinite;' : ''}"`;
function illustration(_n: string, t: number, c: any): string {
  const o2 = on(t, c.t0 + 1.4, 0.5); let b = txt(300, 450, 'in the pipe', 36, 1) + txt(300, 498, 'higher pressure', 30, 0.9, 'middle', '#b9c6ff') + `<rect class="pipe" x="150" y="540" width="300" height="190" rx="28"/>`;
  for (let i = 0; i < 26; i++) b += `<circle class="dot go" ${go('dot-drift', t, c.t0 - hash(i, 3) * 2, 1.6 + hash(i, 4))} style="animation-direction:alternate" cx="${(180 + 240 * hash(i, 1)).toFixed(0)}" cy="${(565 + 140 * hash(i, 2)).toFixed(0)}" r="4"/>`;
  b += txt(300, 780, 'air dissolved in the water', 28, 0.9) + `<g class="go" ${go('flow-nudge', t, c.t0, 1.2)}><path class="flow" d="M480 635 h90 m-30 -28 l30 28 l-30 28"/></g>`;
  b += `<g opacity="${o2.toFixed(2)}">` + txt(770, 450, 'in the glass', 36, 1) + txt(770, 498, 'lower pressure', 30, 0.9, 'middle', '#b9c6ff') + `<path class="glass" d="M640 540 V900 Q640 930 670 930 H870 Q900 930 900 900 V540"/><rect x="644" y="600" width="252" height="326" rx="26" fill="#bfe6ff" fill-opacity="0.18"/>`;
  for (let i = 0; i < 16; i++) b += `<circle class="bub go" ${go('bub-grow', t, c.t0 + 1.5 + hash(i, 5) * 2.4, 2.4)} cx="${(670 + 200 * hash(i, 6)).toFixed(0)}" cy="${(800 + 100 * hash(i, 7)).toFixed(0)}" r="${(7 + 6 * hash(i, 8)).toFixed(0)}"/>`;
  b += txt(770, 985, 'some comes out as tiny bubbles', 28, 0.9) + '</g>' + txt(540, 1130, 'One cause of temporary cloudiness.', 34, on(t, c.t0 + 2.6, 0.5), 'middle', '#ffd84a') + txt(540, 1270, 'Simplified drawing, not to scale.', 30, 0.85, 'middle', '#b9c6ff');
  return card('Air coming out of solution', b, foot('Less pressure: less air stays dissolved', o2));
}
let NOW = 0; const headOf = (x: number, y: number, z: number) => (): Vec3 => [x, y, z];
await F.run({ scene, cast: { N: { p: noor, scale: 0.78, hh: 1.26, rest: [[-0.12, 0.8, 0.14], [0.12, 0.8, 0.14]] }, A: { p: amina, hh: 1.62 } }, hhS: 1.5, SD, IL, illustration, props: (t: number, X: Extra) => { NOW = t; props(t, X); },
  camFor: (): Cam => TWO, focus: 'CAM', targets: { GLASS: (): Vec3 => add3(glassAt(NOW), [0, 0.09, 0]), FRONT: (): Vec3 => add3(glassAt(NOW), [0, 0.012 + FULL * Math.min(1, front(NOW)), 0]), AMINA: headOf(0.6, 1.15, 0.42), NOTE: (): Vec3 => NOTE }, GT: { 0: -1, 1: -1, 2: -1, 3: -1, 4: -1, 5: -1 }, seed: 51, bloom: 0.05, envI: 0.5,
  KEYW: /^(milky|clears|bubbles|air|solution|pressure|tap|rise|escape|surface|bottom|light|persistent|particles|colour|supplier)$/, cues: {} });
