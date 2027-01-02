// "Why Does Ice Float in Water?" - Short for 11 January 2027.
// Amina lowers one ordinary ice cube into a deep clear bowl with tongs; it dips, bobs and settles with about nine-tenths below the surface.
import { initFilm, THREE, type Cam, type Shot, type Spot, type Vec3, type Pose, type Extra, type Hand } from './film.js';
import { mat, mesh, box, rbox } from './world.js';
import { buildPerson, NOOR, AMINA } from './people.js';
import { card, foot, txt, on } from './ill.js';
import { loadChunk, toned } from './glsl.js';

const F = await initFilm('ice', {});
const { LS, LE, Wd, sm, clamp01, SHT, T, PI, nrm, fio } = F;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xdfe7ee);
const V = (a: Vec3) => new THREE.Vector3(a[0], a[1], a[2]);
const add3 = (a: Vec3, b: Vec3, k = 1): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const lerp3 = (a: Vec3, b: Vec3, u: number): Vec3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const ramp = (t: number, a: number, b: number) => sm(clamp01((t - a) / (b - a)));
const hash = (i: number, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 1.3) * 43758.5453; return x - Math.floor(x); };
const arc = (a: Vec3, b: Vec3, u: number, h: number): Vec3 => add3(lerp3(a, b, sm(clamp01(u))), [0, 1, 0], h * Math.sin(PI * clamp01(u)));

// ---------- room: cream table, pale wall, cool daylight from the left and a warm fill from the right
const FLOOR = -0.42, DY = 0.62, DC = 0.98, cream = mat(0xf1e9d6, { roughness: 0.55 });
{ box(8, 0.04, 6, mat(0xb9ad98, { roughness: 0.95 }), [0, FLOOR - 0.02, 0], scene); box(8, 4, 0.1, mat(0xe9eef0, { roughness: 1 }), [0, FLOOR + 2, -1.45], scene);
  for (let r = 0; r < 2; r++) { box(1.7, 0.04, 0.26, mat(0x8a6a48, { roughness: 0.7 }), [1.2, FLOOR + 1.3 + r * 0.55, -1.27], scene); for (let i = 0; i < 5; i++) rbox(0.2 + 0.08 * hash(i + r * 5, 1), 0.18 + 0.14 * hash(i + r * 5, 2), 0.2, 0.015, mat([0x4f86c6, 0xf0e6d2, 0x6aa67a, 0xe3b94f, 0x8fa3b8][(i + r) % 5], { roughness: 0.8 }), [0.5 + i * 0.34, FLOOR + 1.44 + r * 0.55, -1.27], scene); }
  scene.add(new THREE.HemisphereLight(0xe6eefc, 0xa89a80, 0.8)); const key = new THREE.DirectionalLight(0xdcebff, 1.6); key.position.set(-3.4, 3.2, 2.6); key.target.position.set(0, 0.6, 0.7); key.castShadow = true; const c = key.shadow.camera; c.left = -3; c.right = 3; c.top = 3; c.bottom = -3; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.radius = 7; scene.add(key, key.target);
  const fill = new THREE.DirectionalLight(0xffe2bd, 0.7); fill.position.set(3.2, 2.2, 3.6); scene.add(fill); }
rbox(2.3, 0.06, 0.86, 0.02, cream, [0, DY - 0.03, DC], scene); box(2.2, DY - FLOOR - 0.06, 0.78, mat(0xe3d8c0, { roughness: 0.7 }), [0, (DY + FLOOR) / 2 - 0.03, DC], scene);
const MATY = DY + 0.012; rbox(0.46, 0.012, 0.36, 0.005, toned(new THREE.MeshStandardMaterial({ color: 0x17605d, roughness: 1 }), await loadChunk('felt'), 'vFeltP', 'feltTone()'), [0.2, DY, 0.86], scene);
const NX = -0.04; rbox(0.42, 0.3, 0.34, 0.02, mat(0x9a6b3c, { roughness: 0.55 }), [NX, FLOOR + 0.15, 0.36], scene);

// ---------- deep clear bowl, water, cube, tongs, tray
const BX = 0.2, BZ = 0.86, BR = 0.095, BH = 0.13, WL = MATY + 0.006 + 0.1, CA = 0.036, FLOATY = WL - 0.42 * CA;
{ const glass = new THREE.MeshPhysicalMaterial({ color: 0xeaf6fa, roughness: 0.03, transparent: true, opacity: 0.16, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide }); mesh(new THREE.CylinderGeometry(BR, BR, BH, 48, 1, true), glass, [BX, MATY + BH / 2, BZ], scene, false); mesh(new THREE.CylinderGeometry(BR, BR, 0.006, 48), glass, [BX, MATY + 0.003, BZ], scene, false);
  const rim = mesh(new THREE.TorusGeometry(BR, 0.0025, 8, 64), mat(0xe6f4f8, { roughness: 0.1, transparent: true, opacity: 0.8 }), [BX, MATY + BH, BZ], scene, false); rim.rotation.x = PI / 2; }
const wU = { uTime: { value: 0 } }, pU = { uTime: { value: 0 }, uRing: { value: new THREE.Vector3(0, -1, 0) } };
mesh(new THREE.CylinderGeometry(BR - 0.004, BR - 0.004, WL - MATY - 0.006, 48), toned(new THREE.MeshPhysicalMaterial({ color: 0x9fd0e6, roughness: 0.05, transparent: true, opacity: 0.36, depthWrite: false }), await loadChunk('tankwater'), 'vTankP', 'tankTone()', wU), [BX, (WL + MATY + 0.006) / 2, BZ], scene, false);
{ const s = mesh(new THREE.CircleGeometry(BR - 0.004, 48), toned(new THREE.MeshPhysicalMaterial({ color: 0xd8eef6, roughness: 0.04, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide }), await loadChunk('pond'), 'vPondP', 'pondTone()', pU), [BX, WL, BZ], scene, false); s.rotation.x = -PI / 2; }
const rings = [0, 1, 2].map(() => { const r = mesh(new THREE.TorusGeometry(1, 0.035, 8, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 }), [0, 0, 0], scene, false); r.rotation.x = PI / 2; return r; });
const cube = rbox(CA, CA, CA, 0.006, toned(new THREE.MeshPhysicalMaterial({ color: 0xe6f4fc, roughness: 0.18, transparent: true, opacity: 0.86, clearcoat: 0.6 }), await loadChunk('ice'), 'vIceP', 'iceTone()'), [0, 0, 0], scene);
const tongs = new THREE.Group(); scene.add(tongs); const arms = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(0, 0.15, 0); tongs.add(g); box(0.006, 0.15, 0.014, mat(0xc9ccd2, { roughness: 0.25, metalness: 1 }), [0, -0.075, 0], g); box(0.008, 0.02, 0.018, mat(0xc9ccd2, { roughness: 0.3, metalness: 1 }), [-s * 0.002, -0.145, 0], g); return { g, s }; });
mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.02, 12), mat(0xb9bcc2, { roughness: 0.3, metalness: 1 }), [0, 0.15, 0], tongs).rotation.x = PI / 2;
const TRAY: Vec3 = [0.47, MATY, 0.82]; { const st = mat(0xbfc4ca, { roughness: 0.35, metalness: 0.9 }); rbox(0.2, 0.008, 0.13, 0.004, st, [TRAY[0], DY + 0.004, TRAY[2]], scene); }

// ---------- cast
const noor = buildPerson({ ...NOOR, headScale: 1.5 }), amina = buildPerson({ ...AMINA, headScale: 1.4 });
const S0: Spot = [-0.62, -0.3, 0.02, 0], N0: Spot = [NX, FLOOR + 0.3, 0.38, 0], AX = 0.56;

// ---------- timing
const B = SHT['1B'].start, C = SHT['1C'].start, D = SHT['1D'].start, E = SHT['1E'].start;
T.lo0 = 0.4; T.touch = 1.7; T.open = 2.0; T.wd0 = 2.2; T.wd1 = 3.2; T.set = 3.9; T.pt0 = B + 0.8; T.pt1 = C - 0.6;
const IL: Record<string, [number, number, string, any]> = {}; IL.arr = [C, D - 0.1, 'arr', { t0: C }]; IL.frc = [D, Wd(3, 'That') - 0.3, 'frc', { t0: D }];

// ---------- states as functions of time
const HIGH: Vec3 = [BX, WL + 0.13, BZ], cubeAt = (t: number): Vec3 => { if (t < T.open) return lerp3(HIGH, [BX, WL + CA * 0.5 - 0.002, BZ], ramp(t, T.lo0, T.touch)); const a = t - T.open, fall = Math.min(1, a / 0.16); return [BX + 0.004 * Math.sin(a * 0.8) * Math.exp(-a * 0.3), FLOATY + (WL + CA * 0.5 - 0.002 - FLOATY) * (1 - fall) - 0.011 * Math.exp(-a * 1.5) * Math.sin(a * 7.5) * (a > 0.16 ? 1 : 0), BZ]; };
const ONTRAY: Vec3 = [TRAY[0], DY + 0.016, TRAY[2]];
function tongsAt(t: number): { p: Vec3; open: number; lay: number } { const c = cubeAt(Math.min(t, T.open)), grip: Vec3 = [c[0], c[1] - 0.005, c[2]]; if (t < T.wd0) return { p: grip, open: ramp(t, T.open, T.wd0), lay: 0 }; const up = add3(grip, [0.03, 0.12, 0]); if (t < T.wd1) return { p: lerp3(grip, up, ramp(t, T.wd0, T.wd1)), open: 1, lay: 0 }; const k = ramp(t, T.wd1, T.set); return { p: arc(up, ONTRAY, k, 0.03), open: 1, lay: k }; }
function props(t: number, X: Extra) {
  const c = cubeAt(t), a = t - T.open; cube.position.copy(V(c)); cube.rotation.set(0.05 * Math.exp(-Math.max(0, a) * 0.8) * Math.sin(a * 5), 0.3 + 0.12 * Math.max(0, a) * Math.exp(-Math.max(0, a) * 0.25), 0.04 * Math.exp(-Math.max(0, a) * 0.8) * Math.cos(a * 4));
  const g = tongsAt(t); tongs.position.copy(V(g.p)); tongs.rotation.set(0, 0, -g.lay * PI / 2); arms.forEach(q => { q.g.rotation.z = q.s * (0.115 + 0.1 * g.open); });
  wU.uTime.value = t; pU.uTime.value = t; pU.uRing.value.set(BX, a >= 0 && a < 2.5 ? a : -1, BZ);
  rings.forEach((r, i) => { const q = a - i * 0.3, v = q > 0 && q < 2.4; r.visible = v; if (!v) return; const out = Math.min(1, q / 0.9), back = clamp01((q - 0.9) / 1.5), rad = 0.024 + (BR - 0.03) * (out - 0.55 * back); r.position.set(BX, WL + 0.001, BZ); r.scale.set(rad, rad, rad * 0.3); (r.material as any).opacity = 0.5 * (1 - q / 2.4) * (back > 0 ? 0.5 : 1); });   // rings reach the wall and come back weaker
  const hold = 1 - ramp(t, T.set + 0.15, T.set + 0.8); X.A = { dx: -0.12 * (1 - ramp(t, T.wd1, T.set)), h0: add3(g.p, g.lay > 0.5 ? [0.05, 0.03, 0] : [0, 0.165, 0]), w0: hold, lean: 0.16 * hold };
  const pw = fio(t, T.pt0, T.pt1, 0.5); X.N = { h1: [BX - BR - 0.025, WL + 0.012, BZ + 0.02], w1: pw, h0: [NX - 0.08, DY + 0.05, 0.66], w0: 0.8, lean: 0.12 + 0.12 * pw };
}

// ---------- cameras and shots
const REL: Cam = [BX + 0.3, 1.05, 1.95, BX, WL + 0.04, BZ, 20], LEVEL: Cam = [BX - 0.45, WL + 0.012, BZ + 1.3, BX, WL - 0.004, BZ, 15], WIDE: Cam = [0.15, 1.45, 4.9, -0.02, 0.95, 0.4, 34], FACE: Cam = [S0[0] + 0.12, 1.32, 3.5, S0[0], 1.1, 0.2, 24], BOWL: Cam = [BX - 0.1, 1.12, 2.0, BX, WL, BZ, 22];
const stay = (): Record<string, Spot> => ({ S: S0, N: N0, A: [AX, FLOOR, 0.42, -0.15] });
const open = (P: Vec3, w: number): Hand => ({ pos: P, f: nrm([1, -0.1, 0.3]), n: nrm([0, 1, 0.1]), curl: [0.1, 0.1, 0.12, 0.15, 0.2], w, pole: [0.9, -0.5, -0.3] } as Hand);
const SD: Record<string, Shot> = {
  '1A': { place: stay, focus: 'CAM', ins: [[0, T.wd1 + 0.2, REL], [T.wd1 + 0.2, Wd(0, 'Why') - 0.3, LEVEL], [Wd(0, 'Why') - 0.3, 999, WIDE]] },
  '1B': { place: stay, focus: 'CAM', ins: [[B, T.pt0 + 0.3, FACE], [T.pt0 + 0.3, 999, LEVEL]],
    act(t: number, _p: Pose, X: Extra) { const o = fio(t, T.pt0 + 0.5, C - 0.3, 0.3); if (o > 0.01) X.pills = [['p1', 'ordinary ice in fresh water<small>roughly nine-tenths sits below the surface</small>', 540, 230, o, '']]; } },
  '1C': { place: stay, focus: 'CAM', ins: [[C, 999, WIDE]] },
  '1D': { place: stay, focus: 'CAM', ins: [[D, Wd(3, 'That') - 0.3, WIDE], [Wd(3, 'That') - 0.3, 999, BOWL]] },
  '1E': { place: stay, focus: 'CAM', ins: [[E, Wd(4, 'That') - 0.3, WIDE], [Wd(4, 'That') - 0.3, 999, FACE]], ov: [['S', Wd(4, 'not') - 0.2, 999, 'CAM']],
    act(t: number, p: Pose, X: Extra) { const w = fio(t, E + 0.6, Wd(4, 'That') - 0.2, 0.5); if (w > 0.01) X.Lw = open([-0.36, 0.78, 0.8], w); p.smile += 0.3 * ramp(t, LE(5) - 0.2, LE(5) + 0.8); } },
};
for (const k in SD) (SD[k].ov ??= []).unshift(['S', 0, 999, 'CUBE'], ['N', 0, 999, 'CUBE'], ['A', 0, 999, 'CUBE']);

// ---------- the two sketches (SVG, styled and animated from ice.css)
const go = (name: string, t: number, t0: number, dur: number, extra = '') => `style="animation-name:${name};animation-duration:${dur.toFixed(3)}s;animation-delay:${(-(t - t0)).toFixed(3)}s;${extra}"`;
const mol = (x: number, y: number, rot: number) => `<g transform="translate(${x} ${y}) rotate(${rot})"><circle class="hyd" cx="-17" cy="13" r="9"/><circle class="hyd" cx="17" cy="13" r="9"/><circle class="oxy" cx="0" cy="0" r="17"/></g>`;
function illustration(name: string, t: number, c: any): string {
  if (name === 'arr') { const o2 = on(t, c.t0 + 4.6, 0.5), o3 = on(t, c.t0 + 7.0, 0.5); let b = txt(540, 420, 'the same molecules, the same size', 30, 0.85, 'middle', '#b9c6ff'), pts: [number, number][] = [];
    for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) pts.push([330 + q * 140 + (r % 2 ? 70 : 0), 640 + r * 120]);                                  // open, ordered positions
    const bonds = pts.map((p, i) => pts.slice(i + 1).filter(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 145).map(q => `<line class="bond" x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`).join('')).join('');
    b += `<g class="go" ${go('bond-in', t, c.t0 + 4.4, 1.0)}>${bonds}</g><g class="go" ${go('frame-grow', t, c.t0 + 1.6, 3.0)}><rect class="frame" x="250" y="570" width="650" height="510" rx="18"/></g>`;
    pts.forEach((p, i) => { const dx = (540 + 35 - p[0]) * 0.22 + 14 * (hash(i, 1) - 0.5), dy = (820 - p[1]) * 0.22 + 14 * (hash(i, 2) - 0.5); b += `<g class="go" ${go('to-lattice', t, c.t0 + 1.6, 3.0, `--dx:${dx.toFixed(0)}px;--dy:${dy.toFixed(0)}px;--r:${(120 * (hash(i, 3) - 0.5)).toFixed(0)}deg;`)}>${mol(p[0], p[1], (i * 47) % 360 * 0)}</g>`; });
    b += txt(540, 525, t < c.t0 + 3.2 ? 'liquid water: closer together, always moving' : 'ordinary ice: a more open, ordered pattern', 32, 1, 'middle', '#fff') + txt(540, 1150, 'more space for the same mass', 34, o2, 'middle', '#ffd84a') + txt(540, 1205, 'the molecules themselves do not grow', 30, o3) + txt(540, 1270, 'Simplified flat sketch, not to scale.', 28, 0.85, 'middle', '#b9c6ff');
    return card('A more open arrangement', b, foot('More space, same mass: lower density', o2)); }
  const o1 = on(t, c.t0 + 0.5, 0.4), o2 = on(t, c.t0 + 2.2, 0.5), o3 = on(t, c.t0 + 5.0, 0.5), cx = 540, top = 770, S = 260, sub = 0.92 * S;
  let b = `<rect class="water" x="170" y="800" width="740" height="400" rx="6"/><line class="surface" x1="170" y1="800" x2="910" y2="800"/>` + txt(250, 770, 'air', 32, 0.9, 'middle', '#cfd9ff') + txt(262, 850, 'water', 32, 0.9, 'middle', '#bfe6ff');
  b += `<rect class="cube" x="${cx - S / 2}" y="${800 - (S - sub)}" width="${S}" height="${S}" rx="14" opacity="${o1.toFixed(2)}"/><rect class="disp" x="${cx - S / 2}" y="800" width="${S}" height="${sub}" opacity="${(o2 * 0.9).toFixed(2)}"/>` + txt(795, 985, 'water pushed', 28, o2, 'middle', '#7fd0ff') + txt(795, 1020, 'aside by the cube', 28, o2, 'middle', '#7fd0ff');
  b += `<g opacity="${o2.toFixed(2)}"><g class="go" ${go('arrow-up', t, c.t0 + 2.4, 1.2, 'transform-origin:center bottom;')}><path class="up" d="M${cx + 55} 930 h30 v-170 h28 l-43 -60 l-43 60 h28 z"/></g></g>` + txt(cx + 205, 650, 'buoyant force', 30, o2, 'middle', '#ffd84a') + txt(cx + 205, 688, 'upward', 26, o2, 'middle', '#ffd84a');
  b += `<g opacity="${o3.toFixed(2)}"><g class="go" style="transform-origin:center top;animation-name:arrow-down;animation-duration:1.2s;animation-delay:${(-(t - c.t0 - 5.2)).toFixed(3)}s"><path class="down" d="M${cx - 85} 930 h30 v170 h28 l-43 60 l-43 -60 h28 z"/></g></g>` + txt(cx - 215, 1130, 'weight', 30, o3, 'middle', '#ff9a8a') + txt(cx - 215, 1168, 'downward', 26, o3, 'middle', '#ff9a8a');
  b += txt(540, 420, 'side view, simplified', 30, 0.85, 'middle', '#b9c6ff') + txt(540, 1270, 'Equal arrows: the cube floats where the two balance.', 28, o3, 'middle', '#b9c6ff'); void top;
  return card('What holds the cube up', b, foot('Buoyant force up = weight down', o3));
}
await F.run({ scene, cast: { N: { p: noor, scale: 0.78, hh: 1.26, rest: [[-0.12, 0.8, 0.14], [0.12, 0.8, 0.14]] }, A: { p: amina, hh: 1.62 } }, hhS: 1.5, SD, IL, illustration, props,
  camFor: (): Cam => WIDE, focus: 'CAM', targets: { CUBE: (): Vec3 => [cube.position.x, cube.position.y, cube.position.z] }, GT: { 0: -1, 1: -1, 2: -1, 3: -1, 4: -1, 5: -1 }, seed: 101, bloom: 0.05, envI: 0.5,
  KEYW: /^(ice|float|dense|space|crystal|open|pattern|balloons|displaces|buoyant|weight|arrangement|density|afloat)$/i, cues: {} });
