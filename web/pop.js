// "The Popcorn Mystery" - long film
import * as THREE from 'three';
import * as LD from './land.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildSanta, V } from './santa.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildCinema, CT, MX, MK, KM, AX } from './cinema.js';
import { buildPerson, AMINA, NOOR, MILO } from './people.js';
import { illustration } from './popill.js';
import { rng } from './santa.js';

const FPS = 24; const TM = await (await fetch('pop/timing.json')).json(); const DUR = TM.dur, LINES = TM.lines;
const q = new URLSearchParams(location.search); const SC = +(q.get('s') || 1);
const canvas = document.getElementById('c'); canvas.width = LD.W * SC; canvas.height = LD.H * SC; LD.setup();
const stage = document.getElementById('stage'); stage.style.transform = `scale(${SC})`;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
const words = await (await fetch('pop/words.json')).json();
// ---------- helpers
const sm = u => u * u * u * (u * (u * 6 - 15) + 10);
function mix(a, b, u) {
  if (typeof a === 'number') return a + (b - a) * u;
  if (Array.isArray(a)) return a.map((x, i) => mix(x, b[i], u));
  const o = {}; for (const k in a) o[k] = b[k] === undefined ? a[k] : mix(a[k], b[k], u); return o;
}
function K(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const [t0, v0] = keys[i - 1], [t1, v1] = keys[i]; return mix(v0, v1, sm((t - t0) / (t1 - t0))); }
  return keys[keys.length - 1][1];
}
const pulse = (t, t0, d) => { const u = (t - t0) / d; return u <= 0 || u >= 1 ? 0 : Math.sin(u * Math.PI); };
const blinkAt = (t, times) => Math.max(0, ...times.map(b => { const u = (t - b) / 0.17; return u <= 0 || u >= 1 ? 0 : Math.sin(u * Math.PI) ** 0.6; }));
const clamp01 = x => Math.min(1, Math.max(0, x));
// ---------- lip sync from the recorded voice
const VIS = ch => {
  if ('mbp'.includes(ch)) return { open: 0, wide: 0, round: 0, fv: 0 };
  if ('fv'.includes(ch)) return { open: 0.14, wide: 0.2, round: 0, fv: 1 };
  if ('uʊwɔo'.includes(ch)) return { open: 0.4, wide: 0, round: 1, fv: 0 };
  if ('aɑæʌɒɐ'.includes(ch)) return { open: 0.95, wide: 0.35, round: 0, fv: 0 };
  if ('ɛeɜəᵊ'.includes(ch)) return { open: 0.5, wide: 0.5, round: 0, fv: 0 };
  if ('iɪj'.includes(ch)) return { open: 0.26, wide: 1, round: 0, fv: 0 };
  if ('ʃʒɹʧʤ'.includes(ch)) return { open: 0.22, wide: 0, round: 0.6, fv: 0 };
  return { open: 0.17, wide: 0.35, round: 0, fv: 0 };
};
const DIPH = { A: 'ei', I: 'ai', O: 'ou', Q: 'əu', W: 'au', Y: 'ɔi' };
const REST = { open: 0, wide: 0, round: 0, fv: 0 };
const PI = Math.PI, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const SHOTS = TM.shots.map((s, i, a) => ({ ...s, key: s.seq + s.shot, end: a[i + 1] ? a[i + 1].start : DUR }));
const SHT = Object.fromEntries(SHOTS.map(s => [s.key, s])); const shotAt = t => { let r = SHOTS[0]; for (const s of SHOTS) if (s.start <= t) r = s; return r; };
const LS = i => LINES[i].start, LE = i => LINES[i].end, cl = s => s.toLowerCase().replace(/[^a-z']/g, '');
const Wd = (i, w, n = 0) => (words.filter(x => x.line === i && cl(x.text).startsWith(w.toLowerCase()))[n] ?? { start: LS(i) }).start;
// lip sync, one track per speaker
const LIPK = { S: [], N: [], M: [], A: [] };
for (const who of 'SNMA') { const ws = words.filter(w => w.who === who), k = LIPK[who]; ws.forEach((w, i) => { const ph = [...w.ph.replace(/[ˈˌː\s]/g, '')].flatMap(c => DIPH[c] ? [...DIPH[c]] : [c]); const prev = ws[i - 1], next = ws[i + 1]; if (!prev || w.start - prev.end > 0.2) k.push([w.start - 0.09, REST]); const d = w.end - w.start; ph.forEach((c, j) => k.push([w.start + (j + 0.5) / ph.length * d, VIS(c)])); if (!next || next.start - w.end > 0.2) k.push([w.end + 0.1, REST]); }); k.sort((a, b) => a[0] - b[0]); }
function lipRaw(who, t) { const k = LIPK[who]; if (t <= k[0][0] || t >= k[k.length - 1][0]) return REST; let lo = 0, hi = k.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (k[m][0] <= t) lo = m; else hi = m; } const u = (t - k[lo][0]) / (k[hi][0] - k[lo][0]); return mix(k[lo][1], k[hi][1], u * u * (3 - 2 * u)); }
const lip = (who, t) => mix(mix(lipRaw(who, t - 0.025), lipRaw(who, t + 0.025), 0.5), lipRaw(who, t), 0.5);

// ---------- scene
const santa = buildSanta(), CIN = buildCinema(); CIN.scene.add(santa.root); CIN.scene.environment = env; CIN.scene.environmentIntensity = 0.5;
const PP = { N: buildPerson({ ...NOOR, headScale: 1.5 }), M: buildPerson({ ...MILO, headScale: 1.4 }), A: buildPerson({ ...AMINA, headScale: 1.4 }) }, SCL = { N: 0.78, M: 1, A: 1 }, HH = { S: 1.5, N: 1.2, M: 1.53, A: 1.53 };
for (const k of 'NMA') { CIN.scene.add(PP[k].g); PP[k].g.rotation.order = 'YXZ'; PP[k].g.scale.setScalar(SCL[k]); } CIN.extras.forEach(e => e.g.rotation.order = 'YXZ');
const cam = new THREE.PerspectiveCamera(30, LD.W / LD.H, 0.05, 300);
const rt = new THREE.WebGLRenderTarget(canvas.width, canvas.height, { samples: 4, type: THREE.HalfFloatType });
const composer = new EffectComposer(renderer, rt); composer.addPass(new RenderPass(CIN.scene, cam)); composer.addPass(new UnrealBloomPass(new THREE.Vector2(canvas.width, canvas.height), 0.07, 0.6, 1.9)); composer.addPass(new OutputPass());
const nrm = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); }, add = (a, b, k = 1) => a.map((x, i) => x + b[i] * k), v3 = a => new THREE.Vector3(a[0], a[1], a[2]);
const OPEN = [0.1, 0.06, 0.06, 0.1, 0.15], PINCH = [0.55, 0.5, 0.9, 0.92, 0.92], UP = [0, 1, 0];
const RREST = { pos: [-0.52, 0.2, 0.14], f: [0.12, -1, 0.3], n: [0.7, 0, -0.5], curl: [0.3, 0.28, 0.3, 0.34, 0.38], pole: [-0.7, -1, -0.35] };
const LREST = { pos: [0.52, 0.2, 0.14], f: [-0.12, -1, 0.3], n: [-0.7, 0, -0.5], curl: [0.3, 0.28, 0.3, 0.34, 0.38], pole: [0.7, -1, -0.35] };
const base = () => ({ pos: [0, 0, 0], rotY: 0, hip: [0, 0, 0], lean: [0, 0, 0], belly: 1, head: [0, 0, 0], eye: [0, 0], blink: 0, wide: 0, browL: 0, browR: 0, browIn: 0, smile: 0.35, mouth: REST, sway: [0, 0], bootR: [0, 0, 0, 0], bootL: [0, 0, 0, 0], R: RREST, L: LREST });
// Santa's talking gestures (one per line), in his own frame
const GEST = [{ R: { pos: [-0.5, 0.42, 0.36], f: nrm([-0.35, 0.25, 0.9]), n: [0, 1, 0], curl: OPEN, pole: [-0.8, -0.7, -0.2] } },
  { L: { pos: [0.42, 0.56, 0.4], f: nrm([-0.2, 0.85, 0.45]), n: nrm([0, 0.3, -0.95]), curl: [0.5, 0.05, 0.85, 0.9, 0.9], pole: [0.85, -0.7, -0.2] } },
  { R: { pos: [-0.44, 0.36, 0.42], f: nrm([-0.25, 0.15, 0.95]), n: [0, 1, 0], curl: OPEN, pole: [-0.8, -0.7, -0.2] }, L: { pos: [0.44, 0.36, 0.42], f: nrm([0.25, 0.15, 0.95]), n: [0, 1, 0], curl: OPEN, pole: [0.8, -0.7, -0.2] } },
  { L: { pos: [0.46, 0.4, 0.4], f: nrm([0.3, 0.2, 0.93]), n: [0, 1, 0], curl: OPEN, pole: [0.85, -0.7, -0.2] } }];
const GT = { 1: -1, 3: 0, 7: 2, 9: 3, 11: 1, 13: 3, 14: -1, 16: 3, 18: 1, 19: -1, 23: 3, 25: 1, 33: 3, 36: 3, 37: -1, 42: 3, 52: 1, 54: 3, 61: 3, 64: 1, 67: -1, 69: 3, 73: -1, 76: 3, 81: -1, 83: 3, 85: -1, 87: -1 };
function gesture(t, p) { for (let j = 0; j < LINES.length; j++) { const L = LINES[j]; if (L.who !== 'S' || t < L.start || t > L.end) continue; const g = GT[j] ?? (j % 4); if (g < 0) return; const w = sm(clamp01((t - L.start - 0.15) / 0.45) * clamp01((L.end - 0.05 - t) / 0.5)), G = GEST[g]; if (G.R) p.R = mix(RREST, G.R, w); if (G.L) p.L = mix(LREST, G.L, w); return; } }

// ---------- staging
const LOB = { S: [-0.42, 0, 0.8, PI - 0.35], N: [0.25, 0, 0.62, PI - 0.5], M: [0.2, 0, -0.85, 0] }, MSTAND = [-0.02, 0, -0.62, 0], MMACH = [0.7, 0, -0.68, 0.12];
const DKP = [-0.15, CT, 0.27], DPP = [0.33, CT, 0.27], NBP = [0.28, CT + 0.02, 0.2], MACHP = [MX, CT + 0.62, 0.02];
const SF = [Math.sin(LOB.S[3]), 0, Math.cos(LOB.S[3])], SR = [-Math.cos(LOB.S[3]), 0, Math.sin(LOB.S[3])];   // Santa's forward and right at the counter
const HOLD = { pos: [0.0, 1.12, 0.53], f: nrm(add(add([0, 0.9, 0], SF, 0.45), SR, 0.1)), n: SF, curl: PINCH, w: 1 }, kOf = h => add(add(h.pos, h.f, 0.15), h.n, 0.035);
const PL = {}; const setPL = (o) => { for (const k of 'SNMA') { const a = o[k]; PL[k] = a ? { x: a[0], y: a[1], z: a[2], r: a[3], vis: true, hh: a[4] ?? HH[k] } : { x: 0, y: -50, z: 0, r: 0, vis: false, hh: HH[k] }; } };
const C = { S: [-0.1, 1.75, -3.6, -0.42, 1.6, 0.8, 26], Slow: [-0.05, 1.9, -3.3, -0.3, 1.38, 0.62, 27], N: [0.34, 1.4, -1.35, 0.25, 1.1, 0.62, 30], SN: [0.0, 1.8, -3.6, -0.1, 1.45, 0.75, 35], MACH: [1.0, 1.5, 1.35, 1.05, 1.42, 0, 40] };
const camM = () => [clamp(PL.M.x * 0.5 + 0.17, 0.17, 0.45), 1.52, 0.52, PL.M.x, 1.38, PL.M.z, 56];
const push = (c, k) => [c[0] + (c[3] - c[0]) * k, c[1] + (c[4] - c[1]) * k, c[2] + (c[5] - c[2]) * k, c[3], c[4], c[5], c[6]];
function coverage(t, sh) { let j = sh.first; for (let i = sh.first; i < LINES.length && LINES[i].start < sh.end && LINES[i].start - 0.3 <= t; i++) j = i; const L = LINES[j], cs = sh.def.cams ?? {};
  const c = L.who === 'S' ? (cs.S ?? C.S) : L.who === 'N' ? (L.end - L.start < 2.1 ? (cs.SN ?? C.SN) : (cs.N ?? C.N)) : L.who === 'M' ? camM() : (cs.A ?? [-1.0, 1.55, -1.9, -1.15, 1.46, 0.95, 30]); return push(c, 0.05 * clamp01((t - L.start + 0.3) / (L.end - L.start + 0.6))); }
// who each line is spoken to: the last other speaker in the sequence
const ADDR = LINES.map((L, j) => { for (let i = j - 1; i >= 0 && LINES[i].seq === L.seq; i--) if (LINES[i].who !== L.who) return LINES[i].who; for (let i = j + 1; i < LINES.length && LINES[i].seq === L.seq; i++) if (LINES[i].who !== L.who) return LINES[i].who; return 'CAM'; });
Object.assign(ADDR, { 0: 'S', 1: 'N', 4: 'S', 11: 'N', 13: 'M', 33: 'M', 78: 'M', 81: 'N', 82: 'S', 85: 'N' });
function tpos(key, t, who) { if (key === who) key = 'CAM'; if (key === 'CAM') return cam.position; if (key === 'MACH') return v3(MACHP); if (typeof key === 'string') { const pl = PL[key]; return new THREE.Vector3(pl.x, pl.y + pl.hh, pl.z); } return v3(typeof key === 'function' ? key(t) : key); }
function gkey(who, t, sh) { t = Math.max(t, sh.start); const ov = sh.def.ov; if (ov) for (let i = ov.length - 1; i >= 0; i--) { const o = ov[i]; if (o[0].includes(who) && t >= o[1] && t < o[2]) return o[3]; }
  let j = -1; for (let i = sh.first; i < LINES.length && LINES[i].start < sh.end; i++) if (t >= LINES[i].start - 0.25 && t <= LINES[i].end + 0.7) j = i; if (j < 0) return sh.def.focus ?? 'MACH'; return LINES[j].who !== who ? LINES[j].who : ADDR[j]; }
function ang(who, t, sh) { const P = tpos(gkey(who, t, sh), t, who), pl = PL[who], dx = P.x - pl.x, dy = P.y - (pl.y + pl.hh), dz = P.z - pl.z, c = Math.cos(pl.r), s = Math.sin(pl.r), lx = c * dx - s * dz, lz = s * dx + c * dz; return [clamp(Math.atan2(lx, lz), -1.35, 1.35), clamp(Math.atan2(-dy, Math.hypot(lx, lz)), -0.6, 0.9)]; }
// eyes go first; the head follows a moment later and only part of the way
function gaze(who, t, sh) { let hy = 0, hp = 0, ny = 0, np = 0; for (let k = 0; k < 6; k++) { const a = ang(who, t - 0.1 - 0.08 * k, sh); hy += a[0] / 6; hp += a[1] / 6; } for (let k = 0; k < 3; k++) { const a = ang(who, t - 0.04 * k, sh); ny += a[0] / 3; np += a[1] / 3; } const HY = clamp(hy * 0.66, -0.95, 0.95), HP = clamp(hp * 0.6, -0.35, 0.5); return { hy: HY, hp: HP, ey: clamp(ny - HY, -0.6, 0.6), ep: -clamp(np - HP, -0.45, 0.45) }; }
const BLK = {}; { const r = rng(404); for (const k of 'SNMAefgh') { const a = []; let t = 0.6 + r() * 2; while (t < DUR) { a.push(t); t += 2.2 + r() * 3.6; } BLK[k] = a; } }
const blinkOf = (k, t) => { const a = BLK[k]; let lo = 0, hi = a.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (a[m] <= t) lo = m; else hi = m; } return blinkAt(t, [a[lo], a[hi]]); };

// ---------- popping schedule
const NPc = CIN.machine.NP, POPS = new Array(NPc).fill(-1e9), EXIST = 70; { const r = rng(9); for (let i = EXIST; i < 125; i++) POPS[i] = 17.6 + ((i - EXIST) / 55) ** 0.85 * 50 + r() * 0.7; }
const t4D = SHT['4D'].start, tP1 = LE(52) + 1.05, tP2 = tP1 + 2.0, tP3 = tP2 + 0.16; POPS[125] = tP1; POPS[126] = tP2; POPS[127] = tP3; { const r = rng(12); for (let i = 128; i < NPc; i++) POPS[i] = LE(53) + 0.6 + ((i - 128) / (NPc - 128)) ** 1.25 * 92 + r() * 0.8; }
CIN.machine.setPops(POPS);
const restW = i => { const R = CIN.machine.REST[i].p; return [MX + R[0], CT + R[1], R[2]]; };

// ---------- shots
const X0 = () => ({ hide: '', N: {}, M: {}, A: {}, lid: 0, extra: null });
const T = {}; const SD = {};
const walkS = t => K(t, [[0, 0], [0.55, 0.23], [1.25, 0.63], [1.95, 1.03], [2.65, 1.38], [3.3, 1.5], [3.6, 1.5]]), STEPS = { R: [[-9, 0], [0.55, 0.35], [1.95, 1.15], [3.3, 1.5]], L: [[-9, 0], [1.25, 0.75], [2.65, 1.5]] };
function foot(t, st) { let prev = st[0]; for (let i = 1; i < st.length; i++) { const [Tl, F] = st[i], sw = 0.46; if (t < Tl - sw) break; if (t < Tl) { const u = (t - (Tl - sw)) / sw; return [mix(prev[1], F, sm(u)), 0.075 * Math.sin(u * PI), (u < 0.45 ? 0.35 * Math.sin(u / 0.45 * PI) : -0.32 * Math.sin((u - 0.45) / 0.55 * PI * 0.8))]; } prev = st[i]; if (t < Tl + 0.14) return [F, 0, -0.19 * (1 - (t - Tl) / 0.14)]; } return [prev[1], 0, 0]; }
const SFRONT = { S: [-0.35, 0, 2.45, PI], N: [0.36, 0, 2.58, PI + 0.2], A: [-1.45, 0, 3.0, PI - 0.25] };
SD['1A'] = { focus: 'CAM',
  place: t => t < 5.5 ? { S: [-0.35, 0, 3.95 - walkS(t), PI] } : SFRONT,
  ins: [[0, 5.5, t => K(t, [[0, [2.3, 0.16, 3.45, -0.35, 0.26, 3.45, 36]], [1.6, [2.3, 0.16, 3.3, -0.35, 0.26, 3.25, 36]], [4.1, [2.9, 1.5, 2.95, -0.35, 1.2, 2.45, 38]], [5.5, [2.8, 1.5, 2.9, -0.35, 1.22, 2.45, 38]]])], [5.5, LE(0) + 0.35, [-1.0, 1.55, 0.2, -1.45, 1.45, 3.0, 30]], [LE(0) + 0.35, 99, [-0.02, 1.9, -1.2, -0.08, 1.4, 2.5, 38]]],
  ov: [['S', 0, 3.4, t => [-0.35, 1.2, 0.5]], ['S', 3.4, 5.5, 'MACH'], ['S', Wd(1, 'It') - 0.2, 99, 'CAM'], ['N', 0, LS(0), 'MACH'], ['N', LE(1) - 1.2, 99, 'S']],
  act(t, p, X) { if (t < 5.5) { const s = walkS(t), R = foot(t, STEPS.R), L = foot(t, STEPS.L), mv = clamp01(t / 0.3) * clamp01((3.5 - t) / 0.4); p.bootR = [0, R[1], R[0] - s, R[2]]; p.bootL = [0, L[1], L[0] - s, L[2]]; p.hip = [0.012 * Math.sin(t * 4.5) * mv, 0.014 * Math.abs(Math.sin(t * 4.5)) * mv, 0]; p.lean = [0.05 * mv, 0, 0.025 * Math.sin(t * 4.5) * mv]; p.belly = 1 + 0.02 * Math.sin(t * 9) * mv + 0.03 * pulse(t, 3.3, 0.7); p.sway = [0.1 * Math.sin(t * 4.5 - 0.6) * mv, 0]; }
    const tb = Wd(1, 'belly') - 0.5; p.R = K(t, [[tb, RREST], [tb + 0.5, { pos: [-0.16, 0.14, 0.52], f: nrm([0.8, -0.1, 0.25]), n: [0, 0, -1], curl: OPEN, pole: [-0.8, -0.6, -0.1] }], [LE(1) + 0.5, { pos: [-0.16, 0.12, 0.52], f: nrm([0.8, -0.1, 0.25]), n: [0, 0, -1], curl: OPEN, pole: [-0.8, -0.6, -0.1] }], [LE(1) + 1.1, RREST]]); p.belly += 0.03 * pulse(t, tb + 0.45, 0.5); p.smile = K(t, [[LS(1), 0.35], [LE(1), 0.8]]); p.browL = 0.7 * pulse(t, Wd(1, 'never'), 1.2);
    // the woman in lavender folds her ticket once and puts it in her handbag
    const e = CIN.extras[0], u1 = sm(clamp01((t - 3.5) / 0.6)), u2 = sm(clamp01((t - 4.5) / 0.8)); X.tk = { fold: u1, pos: mix([-2.4 + 0.3, 1.12, 2.9], [-2.4 + 0.12, 0.9, 2.9 - 0.27], u2), vis: u2 < 0.97 }; X.e0 = [mix([-2.4 + 0.3, 1.13, 2.93], [-2.4 + 0.12, 0.92, 2.9 - 0.27], u2), mix([-2.4 + 0.3, 1.13, 2.87], [-2.4 + 0.24, 1.0, 2.86], u2 * 0.6 + u1 * 0.15)]; } };
T.b1 = SHT['1B'].start; T.tw = T.b1 + 0.7; T.pop1 = T.b1 + 1.5; T.glass = T.pop1 + 0.3; T.land1 = T.pop1 + 0.78;
const KRIM = [MX + 0.03, CT + 0.68, 0.075], GLS = [MX + 0.07, CT + 0.6, 0.238], L1P = add(restW(EXIST - 1), [0.0, 0.03, 0.03]);
SD['1B'] = { place: () => LOB, focus: 'MACH', ins: [[T.b1, LS(2) - 0.3, t => K(t, [[T.b1, [1.0, 1.5, 1.3, 1.06, 1.42, 0.02, 40]], [LS(2), [1.01, 1.5, 1.18, 1.06, 1.4, 0.03, 40]]])]],
  ov: [['N', LS(2) - 0.4, Wd(2, 'The'), 'S'], ['S', 0, 999, 'MACH']],
  act(t, p, X) { X.lid = 0.6 * clamp01((t - T.b1) / 0.3); const kp = CIN.heroK, pp = CIN.heroP; if (t < T.pop1) { const tw = pulse(t, T.tw, 0.35); kp.visible = true; kp.position.set(KRIM[0] + 0.006 * tw, KRIM[1] + 0.004 * tw, KRIM[2]); kp.rotation.set(0.3 + tw * 0.5, 1 + tw, 0); }
    else { pp.visible = true; const gsz = 0.25 + 0.75 * eo(clamp01((t - T.pop1) / 0.12)); pp.scale.setScalar(gsz); let P; if (t < T.glass) { const u = (t - T.pop1) / (T.glass - T.pop1); P = mix(KRIM, GLS, u); P[1] += 0.07 * Math.sin(u * PI * 0.8); } else if (t < T.land1) { const u = (t - T.glass) / (T.land1 - T.glass); P = mix(GLS, add(L1P, [0, 0.012, 0.03]), u); P[1] = mix(GLS[1], L1P[1] + 0.012, u * u); P[2] = GLS[2] - 0.11 * (1 - (1 - u) ** 2); P[0] = mix(GLS[0], L1P[0], u); } else { const u = clamp01((t - T.land1) / 0.5); P = add(L1P, [0.012 * sm(u), 0.012 * (1 - sm(u)) - 0.004 * pulse(t, T.land1, 0.16), 0.03 * (1 - sm(u))]); }
      pp.position.set(...P); const sp = Math.min(t, T.land1 + 0.5) - T.pop1; pp.rotation.set(sp * 9, sp * 5, sp * 2); const d = sm(clamp01((t - T.land1) / 0.45)), ex = []; ex[EXIST - 1] = [0, -0.006 * d, 0]; ex[EXIST - 2] = [0.012 * d, -0.003 * d, 0.006 * d, 0.7 * d]; ex[EXIST - 3] = [-0.008 * d, 0, 0.012 * d, -0.9 * d]; X.extra = ex; }
    X.N.h0 = [0.6, 1.2, 0.42]; X.N.w0 = sm(clamp01((t - LS(2) + 0.2) / 0.5)); p.wide = 0.5 * pulse(t, T.pop1 + 0.25, 0.8); } };
const eo = u => 1 - (1 - u) ** 3;
T.c1 = SHT['1C'].start;
SD['1C'] = { place: () => LOB, focus: 'MACH', ins: [[T.c1, LS(3) - 0.2, t => push(C.S, 0.06 * (t - T.c1))]],
  ov: [['S', T.c1, T.c1 + 0.22, 'N'], ['S', T.c1 + 0.22, Wd(3, 'and'), 'MACH'], ['S', Wd(3, 'dressed'), LE(3) + 0.5, 'N'], ['M', Wd(4, 'You'), Wd(4, 'The'), 'N'], ['M', Wd(4, 'The'), LE(4), 'MACH'], ['S', Wd(7, 'My') - 0.2, 999, 'CAM'], ['N', LS(6), LE(6) + 0.3, 'M']],
  act(t, p, X) { const a = T.c1; p.wide = 0.8 * pulse(t, a + 0.24, 1.1); p.browL = Math.max(0.9 * clamp01((t - a - 0.35) / 0.25) * clamp01((LS(3) + 1.5 - t) / 0.8), 0.6 * pulse(t, Wd(7, 'My'), 1.6)); if (t > a + 0.4 && t < LS(3) - 0.25) p.mouth = { open: 0.22 * clamp01((LS(3) - 0.25 - t) / 0.5) * clamp01((t - a - 0.4) / 0.2), wide: 0.3, round: 0, fv: 0 }; p.smile = K(t, [[a, 0.3], [a + 1.2, 0.3], [LS(3), 0.75], [LE(3), 0.6]]); const ln = sm(clamp01((t - a - 0.5) / 0.7)) * sm(clamp01((LE(3) + 0.8 - t) / 0.8)); p.lean = [0.13 * ln, 0, 0]; } };
T.d1 = SHT['1D'].start;
SD['1D'] = { place: () => LOB, focus: 'MACH', ins: [[T.d1, LS(8) - 0.35, t => K(t, [[T.d1, [0.95, 0.8, 2.5, 0.3, 0.64, 0.6, 34]], [LS(8), [0.9, 0.82, 2.35, 0.3, 0.66, 0.6, 34]]])]], ov: [['N', T.d1, LS(8) - 0.45, 'MACH'], ['S', Wd(11, 'Shall') - 0.2, 999, 'CAM']],
  act(t, p, X) { const a = T.d1, u = K(t, [[a + 0.3, 0], [a + 0.85, 1], [a + 1.5, 1], [a + 1.95, 0]]); X.N.heel = u; X.N.dy = 0.045 * u; if (t < LS(8) + 0.3) { X.N.h0 = [0.37, CT + 0.015, 0.36]; X.N.h1 = [0.13, CT + 0.015, 0.36]; } } };
T.a2 = SHT['2A'].start; T.dDown = T.a2 + 1.65;
SD['2A'] = { place: () => ({ ...LOB, M: MSTAND }), focus: DKP, ins: [[T.a2, LS(12) - 0.3, t => K(t, [[T.a2, [0.09, 2.8, 0.8, 0.09, 0.98, 0.2, 38]], [LS(12), [0.09, 2.6, 0.76, 0.09, 0.98, 0.21, 38]]]), 'SN']], ov: [['M', T.a2, T.dDown + 0.6, DKP], ['M', Wd(12, 'Raw'), Wd(12, 'popped'), DKP], ['M', Wd(12, 'popped'), LE(12), DPP], ['SN', LS(12), LE(12), 'M']],
  act(t, p, X) { const a = T.a2, u = sm(clamp01((t - a - 0.45) / (T.dDown - a - 0.45))), w = sm(clamp01((t - T.dDown - 0.25) / 0.8)); X.dK = mix([-0.3, 1.12, -0.25], DKP, u); X.dP = mix([0.26, 1.12, -0.25], DPP, u); X.dKy = 0.004 * pulse(t, T.dDown - 0.02, 0.12);
    X.M.h0 = mix(add(X.dK, [0, 0.03, -0.085]), [-0.24, 1.0, -0.26], w); X.M.h1 = mix(add(X.dP, [0, 0.03, -0.085]), [0.2, 1.0, -0.26], w); X.M.lean = 0.3 * u * (1 - w); X.roll = K(t, [[T.dDown - 0.3, 0.9], [T.dDown, 1], [T.dDown + 0.3, -0.15], [T.dDown + 0.55, 0]]); } };
T.b2 = SHT['2B'].start; T.pk = LE(13) + 0.35; T.touch = T.pk + 0.95; T.grip = T.touch + 0.3; T.up = T.grip + 1.0;
const K0 = [DKP[0] + 0.012, CT + 0.03, DKP[2] + 0.02], REACH = { pos: add(K0, [0, 0.165, 0.035]), f: nrm([0, -1, -0.2]), n: nrm(add(SF, [0, -0.2, 0])), curl: [0.25, 0.2, 0.8, 0.9, 0.9], w: 1 }, GRIP = { ...REACH, curl: PINCH };
T.d3 = SHT['3D'].start; T.low = T.d3 + 0.3; T.dn = T.d3 + 1.55; T.rel = T.dn + 0.3; T.wd = T.rel + 0.9;
const PALMUP = { pos: [0.02, 1.1, 0.5], f: nrm(add(SF, [0, 0.1, 0])), n: UP, curl: OPEN, w: 1 };
// the kernel hand across the whole middle of the film: reach, pinch, lift, hold ... lower, release, open palm
function kernelHand(t) { if (t < T.pk || t > Wd(37, 'heat') + 1.6) return null; if (t < T.up) return K(t, [[T.pk, { ...REACH, pos: HOLD.pos, w: 0 }], [T.touch, REACH], [T.grip, GRIP], [T.up, HOLD]]); if (t < T.low) return HOLD;
  return K(t, [[T.low, HOLD], [T.dn, GRIP], [T.rel, REACH], [T.wd, PALMUP], [Wd(37, 'heat') + 0.9, PALMUP], [Wd(37, 'heat') + 1.6, { ...PALMUP, w: 0 }]]); }
const kernelPos = (t, h) => t < T.grip || t >= T.dn ? K0 : kOf(h);
T.nk0 = LS(16) + 0.15; T.nk1 = T.nk0 + 0.8; T.nk2 = T.nk1 + 0.7; T.nk3 = LE(17) + 0.3; T.nk4 = T.nk3 + 0.8;
const NK0 = [DKP[0] + 0.045, CT + 0.03, DKP[2] - 0.01], NKH = [0.1, 1.08, 0.44];
SD['2B'] = { place: () => ({ ...LOB, M: MSTAND }), focus: DKP, cams: { S: C.Slow }, ins: [[LE(13) + 0.15, LS(15) - 0.3, C.Slow]],
  ov: [['S', T.pk - 0.2, T.grip + 0.2, K0], ['S', T.grip + 0.2, LE(14) + 0.3, t => kOf(kernelHand(t))], ['N', LE(13), LS(15) - 0.2, t => kOf(kernelHand(t) ?? HOLD)], ['N', T.nk0, T.nk3, t => X_nk], ['S', LS(17), LE(17), t => X_nk], ['S', Wd(18, 'secret') - 0.5, 999, 'CAM']],
  act(t, p, X) { const u = K(t, [[T.nk0, 0], [T.nk1, 1], [T.nk2, 2], [T.nk3, 2], [T.nk4, 3]]), hp = u <= 1 ? mix([0.15, 1.0, 0.36], add(NK0, [0.02, 0.05, 0.03]), sm(u)) : u <= 2 ? mix(add(NK0, [0.02, 0.05, 0.03]), add(NKH, [0.02, 0.045, 0.03]), sm(u - 1)) : mix(add(NKH, [0.02, 0.045, 0.03]), add(NK0, [0.02, 0.05, 0.03]), sm(u - 2));
    X.N.h1 = hp; X.N.w1 = sm(clamp01((t - T.nk0 + 0.3) / 0.4)) * sm(clamp01((T.nk4 + 0.6 - t) / 0.5)); const sq = t > T.nk2 ? 0.004 * Math.max(0, Math.sin((t - LS(17)) * 7)) * clamp01((LE(17) - t) / 0.3 + 1) * clamp01(t - LS(17) + 0.2) : 0; X.nk = u < 1 || u >= 3 ? NK0 : add(hp, [-0.02, -0.045 + sq, -0.03]); X_nk = X.nk; if (t >= LS(17) && t <= LE(17)) X.N.h1 = add(hp, [0, -sq, 0]); p.browL = 0.8 * pulse(t, Wd(18, 'secret') - 0.4, 1.5); p.smile = Math.max(p.smile, 0.5 * pulse(t, LS(18), 2.2) + 0.35); } };
let X_nk = NK0;
T.c2 = SHT['2C'].start;
SD['2C'] = { place: () => ({ ...LOB, M: MSTAND }), focus: t => kOf(HOLD), ins: [[T.c2, LS(21) - 0.3, t => K(t, [[T.c2, [MK[0] - 0.1, 1.08, 2.1, MK[0], 1.02, 0, 30]], [Wd(19, 'glossy'), [MK[0] - 0.05, 1.08, 1.75, MK[0], 1.03, 0, 30]], [Wd(19, 'tougher'), [MK[0] + 0.16, 1.14, 1.6, MK[0] + 0.02, 1.08, 0, 30]], [LS(20) - 0.2, [MK[0] + 0.16, 1.12, 1.6, MK[0] + 0.02, 1.06, 0, 30]], [LS(20) + 0.9, [MK[0] + 0.02, 0.9, 1.35, MK[0], 0.82, 0, 30]], [LS(21), [MK[0] + 0.02, 0.88, 1.3, MK[0], 0.8, 0, 30]]])]],
  act(t, p, X) { X.macro = 0.22 * Math.sin((t - T.c2) * 0.9); X.pills = [['p1', 'The hull', 250, 520, fio(t, Wd(19, 'That'), LS(20) - 0.2)], ['p2', 'Where it joined the cob', 540, 1290, fio(t, LS(21) - 0.6, LS(21) - 0.3 + 0.01)], ['p3', 'Close-up', 540, 210, fio(t, T.c2 + 0.2, LS(21) - 0.3, 0.2), 's']]; } };
T.e2 = SHT['2D'].start; T.pp0 = T.e2 + 0.25; T.pp1 = T.pp0 + 0.75; T.pp2 = T.pp1 + 0.8; const PP0 = [DPP[0] + 0.01, CT + 0.055, DPP[2]], PPH = [0.44, 1.05, 0.34];
SD['2D'] = { place: () => ({ ...LOB, M: MSTAND }), focus: PPH, ins: [[T.e2, LE(22) + 0.25, t => K(t, [[T.e2, [0.52, 1.36, -1.1, 0.31, 1.1, 0.5, 30]], [LE(22), [0.5, 1.34, -0.98, 0.31, 1.11, 0.5, 30]]])]], ov: [['N', T.e2, Wd(22, 'stuck') + 0.4, t => X_pp], ['N', Wd(24, 'room') - 0.3, 999, 'S'], ['N', LS(24) - 0.5, Wd(24, 'room') - 0.3, t => X_pp], ['S', T.e2, LE(22), t => X_pp], ['S', Wd(25, 'A') - 0.2, 999, 'CAM']],
  act(t, p, X) { const hp = K(t, [[T.pp0, [0.38, 1.0, 0.36]], [T.pp1, add(PP0, [0.03, 0.04, 0.03])], [T.pp2, add(PPH, [0.03, 0.04, 0.03])]]); X.N.h0 = hp; X.N.w0 = sm(clamp01((t - T.pp0 + 0.2) / 0.4)); X.pp = t < T.pp1 ? PP0 : add(hp, [-0.03, -0.04, -0.03]); X_pp = X.pp; X.ppr = [0.3 + 0.5 * sm(clamp01((t - LS(22)) / 1.2)), 0.6 * Math.sin((t - LS(22)) * 1.1) + 2.2 * sm(clamp01((t - Wd(22, 'one') + 0.4) / 0.8)), 0]; p.browL = 0.7 * pulse(t, Wd(25, 'A') - 0.2, 1.6); } };
let X_pp = PP0;
const IL = {}; // illustration windows [start, end, scene, cues]
IL.cut = [SHT['3A'].start, LE(31) + 0.35, 'cut', { tCut: Wd(26, 'cut') - 0.2, tHull: Wd(26, 'hull'), tStarch: Wd(26, 'starch'), tPocket: Wd(27, 'pocket') - 0.3, tNo: LS(28) + 0.1, tSpread: Wd(28, 'spread'), tSeventh: Wd(28, 'About'), right: Wd(30, 'exactly'), tHull2: LS(31) - 0.5, tJacket: Wd(31, 'Water') }];
IL.heat = [SHT['4C'].start, SHT['4D'].start, 'heat', { tHeat: Wd(44, 'heats') - 0.3, tSteam: Wd(45, 'steam'), tRoom: Wd(45, 'room'), tHullNo: Wd(45, 'hull'), tSq: LS(46), tPress: Wd(47, 'pressure'), tSoft: Wd(47, 'softens') - 0.3, t180: Wd(48, 'one'), t9: Wd(48, 'nine'), tIn: Wd(51, 'soft') - 0.2, tOut: Wd(51, 'strong') - 0.2 }];
IL.pop = [SHT['5A'].start, SHT['5B'].start, 'pop', { tCrack: Wd(56, 'cracks') - 0.3, tFlash: Wd(57, 'flashes') - 0.3, tPuff: Wd(57, 'puffs'), tBub: Wd(57, 'bubbles'), tCool: Wd(59, 'cools') - 0.3, tFoam: Wd(59, 'foam') - 0.2 }];
SD['3A'] = { place: () => ({ ...LOB, M: MSTAND }) };
SD['3B'] = { place: () => ({ ...LOB, M: MSTAND }), focus: 'M', ov: [['S', LS(33) - 0.3, LE(34) + 1, 'M'], ['M', LS(32), LE(32), 'N']] };
// Noor's drawing: strokes on the page as [start, end, points]
T.c3 = SHT['3C'].start; const tdp = (a, s) => [0.5 + s * 0.2 * Math.sin(a) * (1 - 0.5 * Math.max(0, -Math.cos(a)) ** 2), 0.4 - s * 0.22 * Math.cos(a) + (Math.cos(a) < 0 ? -0.04 * s * Math.cos(a) : 0)], arc = (a0, a1, s, n = 14) => Array.from({ length: n + 1 }, (_, i) => tdp(a0 + (a1 - a0) * i / n, s));
const STK = [[T.c3 + 0.5, T.c3 + 1.1, arc(-0.2, 1.5, 1)], [T.c3 + 1.25, T.c3 + 1.9, arc(1.5, 3.14, 1)], [T.c3 + 2.05, T.c3 + 2.7, arc(3.14, 4.8, 1)], [T.c3 + 2.85, T.c3 + 3.4, arc(4.8, 6.1, 1)],
  [Wd(35, 'Starch') - 0.5, Wd(35, 'Starch') + 0.3, arc(0, 3.14, 0.78)], [Wd(35, 'Starch') + 0.4, Wd(35, 'Starch') + 1.2, arc(3.14, 6.283, 0.78)],
  ...[[0.45, 0.33], [0.56, 0.36], [0.5, 0.43], [0.42, 0.44], [0.57, 0.47], [0.49, 0.52]].map((d, i) => [Wd(35, 'water') - 0.5 + i * 0.3, Wd(35, 'water') - 0.36 + i * 0.3, [d, [d[0] + 0.012, d[1] + 0.008], [d[0], d[1] + 0.012], d]]),
  [Wd(36, 'Add') + 0.3, Wd(36, 'Add') + 0.9, [[0.9, 0.2], [0.74, 0.3]]], [Wd(36, 'Add') + 1.0, Wd(36, 'Add') + 1.25, [[0.8, 0.31], [0.74, 0.3], [0.77, 0.245]]],
  ...'strong'.split('').map((ch, i) => [Wd(36, 'strong') - 0.5 + i * 0.3, Wd(36, 'strong') - 0.26 + i * 0.3, ch, [0.7 + i * 0.045, 0.165]])];
function drawPage(t) { const N = CIN.notebook, x = N.ctx, w = 512, h = 666; x.fillStyle = '#fdf8ec'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d9e4f2'; x.lineWidth = 2; for (let y = 70; y < h; y += 44) { x.beginPath(); x.moveTo(24, y); x.lineTo(w - 24, y); x.stroke(); }
  x.strokeStyle = '#3b4252'; x.fillStyle = '#3b4252'; x.lineWidth = 5; x.lineCap = 'round'; x.lineJoin = 'round'; x.font = '600 46px Fredoka'; let tip = null, last = [0.55, 0.3], lastT = T.c3;
  for (const s of STK) { if (t < s[0]) { if (!tip) { const u = clamp01((t - lastT) / Math.max(0.05, s[0] - lastT)), st = typeof s[2] === 'string' ? s[3] : s[2][0]; tip = [mix(last[0], st[0], sm(u)), mix(last[1], st[1], sm(u)), 0.012 * Math.sin(u * PI)]; } break; } const u = clamp01((t - s[0]) / (s[1] - s[0]));
    if (typeof s[2] === 'string') { x.save(); x.beginPath(); x.rect(s[3][0] * w - 4, 0, 30 * u, h); x.clip(); x.fillText(s[2], s[3][0] * w, s[3][1] * h + 16); x.restore(); last = [s[3][0] + 0.04 * u, s[3][1] + 0.01]; }
    else { const pts = s[2], n = (pts.length - 1) * u, k = Math.min(pts.length - 2, Math.floor(n)), f = n - k; x.beginPath(); x.moveTo(pts[0][0] * w, pts[0][1] * h); for (let i = 1; i <= k; i++) x.lineTo(pts[i][0] * w, pts[i][1] * h); last = [mix(pts[k][0], pts[k + 1][0], f), mix(pts[k][1], pts[k + 1][1], f)]; x.lineTo(last[0] * w, last[1] * h); x.stroke(); }
    lastT = s[1]; if (u < 1) tip = [last[0], last[1], 0]; }
  N.tex.needsUpdate = true; return tip ?? [last[0], last[1], 0.012]; }
SD['3C'] = { place: () => ({ ...LOB, M: MSTAND }), focus: NBP, ins: [[T.c3, LS(36) - 0.3, t => K(t, [[T.c3, [0.28, 1.8, 0.47, 0.28, 1.0, 0.2, 30]], [LS(36), [0.28, 1.74, 0.46, 0.28, 1.0, 0.2, 30]]]), 'S'], [Wd(36, 'Add') - 0.25, 999, [0.3, 1.7, 0.45, 0.3, 1.0, 0.19, 30], 'S']], cams: { S: C.S },
  ov: [['SN', T.c3, 999, NBP], ['S', Wd(36, 'diagram'), Wd(36, 'Add'), 'N']], act(t, p, X) { X.nb = { pos: NBP, rot: [0, 0, 0], draw: true }; } };
SD['3D'] = { place: t => ({ ...LOB, M: t < LS(38) - 0.8 ? MSTAND : MSTAND }), focus: DKP, cams: { S: C.Slow }, ins: [[T.d3, LS(37) + 0.2, C.Slow]], ov: [['S', T.d3, T.rel + 0.2, K0], ['S', T.rel + 0.2, Wd(37, 'Now') - 0.2, 'N'], ['S', Wd(37, 'Now') - 0.2, LE(37) + 0.4, 'CAM'], ['M', LS(38), 999, t => X_sc]],
  act(t, p, X) { const u = sm(clamp01((t - LS(38) + 0.5) / 0.8)); X.scoop = { pos: mix([0.3, 1.0, -0.28], [0.22, 1.24, -0.3], u), rot: [0.2 * u, 0.4, 0], k: 1 }; X_sc = X.scoop.pos; X.M.h1 = add(X.scoop.pos, [0, 0.01, -0.13]); p.browL = 0.6 * pulse(t, Wd(37, 'Now'), 2); } };
let X_sc = [0.3, 1.0, -0.28];
T.a4 = SHT['4A'].start; T.pour = T.a4 + 1.25; const KTOP = [MX, CT + 0.675, -0.03];
SD['4A'] = { place: () => ({ ...LOB, M: MMACH }), focus: KTOP, ins: [[T.a4, 999, t => K(t, [[T.a4, [0.98, 1.66, 1.2, 1.02, 1.6, -0.1, 34]], [SHT['4B'].start, [0.99, 1.65, 1.08, 1.02, 1.6, -0.1, 34]]])]], ov: [['MSN', 0, 999, KTOP]],
  act(t, p, X) { const u = sm(clamp01((t - T.a4 - 0.2) / 0.95)), tip = sm(clamp01((t - T.pour) / 0.5)) * sm(clamp01((Wd(39, 'Lid') - 0.1 - t) / 0.5)), out = sm(clamp01((t - Wd(39, 'Lid') + 0.3) / 0.9)); const sp = mix(mix([0.86, 1.3, -0.42], [MX - 0.1, CT + 0.78, -0.05], u), [0.84, 1.2, -0.45], out); X.scoop = { pos: sp, rot: [0, PI / 2, -0.95 * tip], k: 1 - clamp01((t - T.pour - 0.2) / 0.9) }; X.M.h1 = add(sp, [-0.12, 0.01, 0]); X.lid = 0.9 * clamp01((t - T.a4) / 0.6) * clamp01((Wd(39, 'Lid') + 0.45 - t) / 0.35);
    X.loose = []; for (let i = 0; i < 12; i++) { const tt = t - T.pour - 0.15 - i * 0.07; if (tt > 0 && tt < 0.32) X.loose.push(['k', [MX - 0.05 + 0.006 * (i % 4), CT + 0.775 - 2.2 * tt * tt - 0.02 * tt, -0.05 + 0.006 * (i % 3)], [tt * 12, i, tt * 7]]); } } };
T.b4 = SHT['4B'].start;
SD['4B'] = { place: () => ({ ...LOB, M: MMACH }), focus: 'MACH', ins: [[T.b4, LE(40) + 0.25, t => K(t, [[T.b4, [KM[0], 2.9, 1.25, KM[0], 0, 0.05, 40]], [LE(40), [KM[0] + 0.1, 2.7, 1.1, KM[0], 0, 0.05, 40]]])]], ov: [['N', LS(40), LE(40), 'MACH'], ['S', LS(42) - 0.3, LE(42), 'M']],
  act(t, p, X) { X.kth = (t - T.b4) * 2.3 + 0.6; X.pills = [['p3', 'Inside the kettle', 540, 210, fio(t, T.b4 + 0.2, LE(40) + 0.25, 0.2), 's'], ['p1', 'Stirrer', 540, 640, fio(t, Wd(40, 'arm') - 0.2, LE(40) + 0.2)]]; } };
SD['4C'] = { place: () => ({ ...LOB, M: MMACH }) };
SD['4D'] = { place: () => ({ ...LOB, M: MMACH }), focus: 'MACH', ins: [[t4D, LS(52) - 0.3, [0.38, 1.38, -1.25, 0.25, 1.06, 0.6, 32]], [LE(52) + 0.3, LS(53) - 0.35, t => K(t, [[LE(52), [1.0, 1.5, 1.35, 1.05, 1.42, 0, 40]], [LS(53), [1.0, 1.5, 1.22, 1.05, 1.41, 0, 40]]])]],
  ov: [['S', 0, LS(52) + 0.9, 'N'], ['S', Wd(52, 'Watch') - 0.3, LS(53), t => [MX + 0.05 * Math.sin(t * 2.1), CT + 0.66, 0.05 * Math.sin(t * 3.3)]], ['N', 0, Wd(52, 'Watch'), t => X_nb], ['N', Wd(52, 'Watch'), LS(53) + 1.2, 'MACH']],
  act(t, p, X) { const wr = clamp01((Wd(52, 'Watch') - 0.2 - t) / 0.3), pos = [0.25, 1.0, 0.44]; X.nb = { pos, rot: [0.55, PI, 0], held: true, write: wr, done: true }; X_nb = pos; X.lid = 0.25; p.wide = 0.5 * pulse(t, tP2 + 0.2, 0.9); } };
let X_nb = NBP;
SD['5A'] = { place: () => ({ ...LOB, M: MMACH }) };
T.b5 = SHT['5B'].start; T.f0 = T.b5 + 0.45; T.hit = T.f0 + 0.62; T.rl = T.hit + 0.75; const TOPI = 150, L2P = add(restW(TOPI), [0.01, 0.034, 0.02]);
SD['5B'] = { place: () => ({ ...LOB, M: MMACH }), focus: 'MACH', ins: [[T.b5, LS(60) - 0.3, t => K(t, [[T.b5, [1.0, 1.52, 1.3, 1.05, 1.38, 0.03, 36]], [LS(60), [1.0, 1.5, 1.2, 1.05, 1.36, 0.03, 36]]])]],
  act(t, p, X) { X.lid = 0.5; const pp = CIN.heroP; if (t >= T.f0 && t < LS(60) + 3) { pp.visible = true; pp.scale.setScalar(1.05); let P, rot; if (t < T.hit) { const u = (t - T.f0) / (T.hit - T.f0); P = mix([MX + 0.03, CT + 0.66, 0.06], add(L2P, [0, 0.012, 0]), u); P[1] = mix(CT + 0.66, L2P[1] + 0.012, u * u) + 0.03 * Math.sin(u * PI); rot = [u * 5.5, u * 3, u * 2]; } else { const u = clamp01((t - T.hit) / (T.rl - T.hit)), e = sm(u); P = add(L2P, [0.03 * e, 0.012 * (1 - e) - 0.016 * e - 0.004 * pulse(t, T.hit, 0.14), 0.022 * e]); rot = [5.5 + 2.2 * e, 3 + 0.7 * e, 2 + 0.5 * e]; }
      pp.position.set(...P); pp.rotation.set(...rot); const d = sm(clamp01((t - T.hit) / 0.5)), ex = []; ex[TOPI] = [-0.006 * d, -0.007 * d, 0]; ex[TOPI - 1] = [0.01 * d, -0.004 * d, -0.008 * d, 0.6 * d]; ex[TOPI - 2] = [-0.012 * d, 0, 0.008 * d, -0.8 * d]; ex[TOPI - 4] = [0.004 * d, -0.003 * d, 0.01 * d, 0.4 * d]; X.extra = ex; } } };
T.c5 = SHT['5C'].start; T.pop3 = LS(64) - 1.6;
SD['5C'] = { place: () => ({ ...LOB, M: MMACH }), focus: 'MACH', ins: [[LE(63) + 0.2, T.pop3 + 0.7, [1.0, 1.5, 1.35, 1.05, 1.42, 0, 40]], [T.pop3 + 0.7, LS(64) - 0.2, C.S]], ov: [['S', LE(63), Wd(64, 'Did') - 0.2, 'MACH'], ['N', LE(62), Wd(64, 'Did'), 'MACH'], ['S', Wd(64, 'like') - 0.3, 999, 'CAM']],
  act(t, p, X) { X.lid = 0.5; const pp = CIN.heroK, ph = CIN.loose[1].p; if (t > LE(63) && t < T.pop3) { pp.visible = true; pp.position.set(KRIM[0] - 0.02 + 0.005 * pulse(t, T.pop3 - 0.4, 0.3), KRIM[1], KRIM[2]); pp.rotation.set(0.3, 2, 0); } else if (t >= T.pop3 && t < T.pop3 + 0.55) { const u = (t - T.pop3) / 0.55; ph.visible = true; ph.scale.setScalar(0.3 + 0.7 * eo(clamp01(u * 5))); const e = restW(160); ph.position.set(mix(KRIM[0] - 0.02, e[0], u), mix(KRIM[1], e[1] + 0.03, u * u) + 0.2 * Math.sin(u * PI) * (1 - u * 0.4), mix(KRIM[2], e[2], u)); ph.rotation.set(u * 9, u * 6, 0); } else if (t >= T.pop3 + 0.55 && t < LE(64) + 2) { const e = restW(160); ph.visible = true; ph.position.set(e[0], e[1] + 0.03, e[2]); ph.rotation.set(9, 6, 0); }
    p.blink = Math.max(p.blink, blinkAt(t, [T.pop3 + 0.85])); p.smile = Math.max(p.smile, K(t, [[T.pop3 + 0.9, 0.3], [T.pop3 + 1.5, 0.85], [LE(64), 0.6]])); p.wide = 0.5 * pulse(t, T.pop3 + 0.2, 0.6); } };
T.d5 = SHT['5D'].start; T.give = T.d5 + 1.5; const PALMW = { pos: [0.0, 1.08, 0.42], f: nrm(add(SF, [0, 0.12, 0])), n: UP, curl: [0.28, 0.22, 0.24, 0.26, 0.3], w: 1 }, PALMC = add(PALMW.pos, add(PALMW.f.map(x => x * 0.09), [0, 0.035, 0]));
SD['5D'] = { place: () => ({ ...LOB, M: MSTAND }), focus: PALMC, cams: { S: C.Slow }, ins: [[T.d5, LS(66) - 0.3, [0.85, 1.85, -0.75, 0.0, 1.12, 0.42, 36], '+'], [LS(66) - 0.3, LE(67) + 0.25, t => K(t, [[LS(66), [0.1, 1.5, -1.0, 0.0, 1.1, 0.42, 26]], [LE(67), [0.09, 1.48, -0.9, 0.0, 1.1, 0.42, 26]]])]],
  ov: [['SNM', T.d5, LS(68) - 0.3, PALMC], ['S', Wd(67, 'So') - 0.2, LE(67) + 0.5, 'N'], ['N', LS(68), LE(68), 'S'], ['S', Wd(69, 'A') - 0.2, 999, 'CAM']],
  act(t, p, X) { const a = T.d5, w = sm(clamp01((t - a - 0.2) / 0.8)) * sm(clamp01((LE(69) + 0.3 - t) / 0.8)); X.palm = { ...PALMW, w }; const g = sm(clamp01((t - a - 0.5) / (T.give - a - 0.5))), back = sm(clamp01((t - T.give - 0.25) / 0.8)); const hp = mix(mix([0.2, 1.05, -0.26], add(PALMC, [0, 0.05, -0.06]), g), [0.2, 1.0, -0.26], back); X.M.h1 = hp; X.M.lean = 0.4 * g * (1 - back);
    X.palmP = t < T.give ? add(hp, [0, -0.05, 0.06]) : t < LE(69) + 0.3 ? PALMC : null; X.palmR = [0.4, 0.5 + 1.6 * sm(clamp01((t - Wd(66, 'And') + 0.5) / 1.2)), 0]; const pt = sm(clamp01((t - LS(66) + 0.2) / 0.6)) * sm(clamp01((LE(67) - t) / 0.6)); if (pt > 0.01) { X.N.h1 = add(PALMC, [0.075, 0.045, 0.03]); X.N.w1 = pt; } } };
T.a6 = SHT['6A'].start; T.uD = T.a6 + 1.6; T.tl0 = LS(73) + 0.35; T.tl1 = Wd(73, 'And') - 0.7;
SD['6A'] = { place: () => ({ ...LOB, M: MSTAND }), focus: DKP, cams: { S: C.Slow }, ins: [[T.a6, LS(71) - 0.3, t => K(t, [[T.a6, [0.02, 1.66, 1.0, -0.1, 1.0, 0.2, 36]], [LS(71), [0.02, 1.6, 0.94, -0.1, 1.0, 0.22, 36]]]), 'SN']], ov: [['M', T.a6, T.uD + 0.5, DKP], ['SN', T.a6, LS(72) - 0.3, DKP], ['S', T.tl0 - 0.4, T.tl1 + 0.3, DKP], ['N', LS(73), T.tl1, DKP], ['S', Wd(76, 'They') - 0.2, 999, 'CAM']],
  act(t, p, X) { const a = T.a6, u = sm(clamp01((t - a - 0.4) / (T.uD - a - 0.4))), w = sm(clamp01((t - T.uD - 0.25) / 0.8)); X.dU = mix([-0.2, 1.12, -0.25], DKP, u); X.M.h0 = mix(add(X.dU, [0, 0.03, -0.085]), [-0.24, 1.0, -0.26], w); X.M.lean = 0.3 * u * (1 - w);
    const tl = K(t, [[T.tl0, 0], [T.tl0 + 0.9, 1], [T.tl1 - 0.5, 1], [T.tl1 + 0.2, 0]]), hw = sm(clamp01((t - T.tl0 + 0.9) / 0.8)) * sm(clamp01((T.tl1 + 1.1 - t) / 0.8)); X.tilt = tl; X.rollU = K(t, [[T.tl0 + 0.1, 0], [T.tl0 + 1.2, 1], [T.tl1, 1], [T.tl1 + 0.6, 0.12]]); if (hw > 0.01) X.palm = { pos: add(DKP, [0, 0.185 + 0.02 * tl, 0.115]), f: nrm([0, -1, -0.1]), n: nrm(add(SF, [0, -0.1, 0])), curl: [0.3, 0.15, 0.2, 0.3, 0.4], w: hw }; } };
T.b6 = SHT['6B'].start; T.sc0 = T.b6 + 0.4; T.sc1 = T.sc0 + 0.9; T.sc2 = T.sc1 + 0.7; T.sc3 = T.sc2 + 0.6; T.sc4 = T.sc3 + 1.0; T.cset = LS(77) + 0.3; const CARH = [0.58, 1.16, -0.4], CAR1 = [0.56, CT, 0.02], CAR0 = [0.38, CT, 0.1], ALOB = [-1.15, 0, 0.95, PI - 0.3];
T.nc0 = LS(79) + 0.6; T.nc1 = T.nc0 + 0.8; T.nc2 = LE(80) + 0.2; const NCH = [0.25, 1.0, 0.42];
SD['6B'] = { place: t => ({ ...LOB, M: t < T.cset - 0.4 ? MMACH : [0.5, 0, -0.66, 0], A: ALOB }), focus: CAR1, ins: [[T.b6, LS(77) - 0.3, t => K(t, [[T.b6, [0.9, 1.42, 1.3, 0.9, 1.22, -0.2, 38]], [LS(77), [0.9, 1.4, 1.18, 0.9, 1.22, -0.2, 38]]])]], cams: { A: [-1.0, 1.55, -1.9, -1.15, 1.46, 0.95, 30] },
  ov: [['M', T.b6, T.sc4 + 0.3, t => X_sc], ['SN', T.b6, LS(77), 'MACH'], ['N', LS(79) + 0.3, LE(79), 'A'], ['N', T.nc0, 999, CAR0], ['A', LS(80), 999, 'N'], ['S', LE(78), 999, 'N']],
  act(t, p, X) { const pile = [MX - 0.05, CT + 0.27, -0.1], over = add(CARH, [0.1, 0.19, 0.02]); const sp = K(t, [[T.sc0, [0.86, 1.22, -0.44]], [T.sc1, add(pile, [0, 0.0, -0.06])], [T.sc2, add(pile, [0.0, 0.08, -0.14])], [T.sc3, over], [T.sc4, over], [T.sc4 + 0.6, [0.84, 1.14, -0.44]]]), tip = sm(clamp01((t - T.sc3) / 0.4)) * sm(clamp01((T.sc4 + 0.25 - t) / 0.3)), fill = sm(clamp01((t - T.sc3 - 0.2) / 0.8));
    if (t < T.cset - 0.4) { X.scoop = { pos: sp, rot: [0.5 * clamp01((T.sc2 - t) / 0.7) * clamp01((t - T.sc0) / 0.6), PI, 0, 0.9 * tip], load: t > T.sc1 + 0.35 ? 1 - fill : 0 }; X_sc = sp; X.M.h1 = add(sp, [0.0, 0.01, -0.13]); }
    const cu = sm(clamp01((t - T.cset + 0.2) / 0.8)), cp = t < T.cset - 0.4 ? CARH : mix([0.5, 1.12, -0.3], CAR1, cu), cw = sm(clamp01((t - T.cset - 0.75) / 0.7)); X.car = [{ pos: t < T.nc1 ? CAR0 : mix(CAR0, add(NCH, [0, -0.1, 0]), sm(clamp01((t - T.nc1) / (T.nc2 - T.nc1)))), fill: 1 }, { pos: cp, fill }]; X.M.h0 = mix(add(cp, [-0.07, 0.07, 0]), [0.3, 1.0, -0.28], cw); if (t >= T.cset - 0.4) X.M.lean = 0.1 * cu * (1 - cw);
    X.loose = []; for (let i = 0; i < 9; i++) { const tt = t - T.sc3 - 0.2 - i * 0.07; if (tt > 0 && tt < 0.3) X.loose.push(['p', [CARH[0] + 0.03 - 0.012 * (i % 3), CARH[1] + 0.3 - 2.4 * tt * tt, CARH[2] + 0.01 * (i % 2)], [tt * 10, i, tt * 6]]); }
    if (t > T.nc0) { const u = sm(clamp01((t - T.nc0) / 0.8)), c = X.car[0].pos; X.N.h0 = mix([0.37, 1.0, 0.36], add(c, [0.07, 0.1, 0.02]), u); X.N.h1 = mix([0.13, 1.0, 0.36], add(c, [-0.07, 0.1, 0.02]), u); } X.lid = 0; } };
// auditorium
T.c6 = SHT['6C'].start; T.sitS = T.c6 + 2.4; T.sitN = T.c6 + 3.5; T.sitA = T.c6 + 4.3; const SCREEN = [AX + 0.5, 1.6, 9], sitU = (t, t0) => sm(clamp01((t - t0) / 1.1));
const audi = t => { const uS = sitU(t, T.sitS), uN = sitU(t, T.sitN), uA = sitU(t, T.sitA), sx = K(t, [[T.c6, -0.5], [T.c6 + 0.9, -0.25], [T.c6 + 1.1, -0.25], [T.c6 + 2.0, 0]]); return { S: [AX + sx, 0, 0.3 - 0.06 * uS, 0, 1.5 - 0.2 * uS], N: [AX + 0.55, -0.24 * uN, 0.34 - 0.12 * uN, 0, 1.2], A: [AX + 1.1, -0.31 * uA, 0.34 - 0.12 * uA, 0, 1.53], u: [uS, uN, uA], sx }; };
const ACAM = { S: [AX + 0.22, 1.3, 4.4, AX + 0.18, 1.2, 0.25, 30], N: [AX + 0.55, 1.05, 2.0, AX + 0.55, 0.95, 0.25, 32], SN: [AX + 0.3, 1.25, 4.6, AX + 0.2, 1.15, 0.25, 34], A: [AX + 1.06, 1.28, 2.6, AX + 1.1, 1.2, 0.25, 32] };
function audiAct(t, p, X) { const P = audi(t), u = P.u[0]; p.hip = [0, -0.2 * u, -0.06 * u]; p.bootR = [0, 0, 0.2 * u, -0.1 * u]; p.bootL = [0, 0, 0.2 * u, -0.1 * u]; X.N.sit = P.u[1]; X.A.sit = P.u[2]; X.cush = [1 - 0.22 * sm(clamp01((u - 0.7) / 0.3)), 1 - 0.15 * sm(clamp01((P.u[1] - 0.7) / 0.3)), 1 - 0.18 * sm(clamp01((P.u[2] - 0.7) / 0.3))];
  if (t < T.c6 + 2.1) { const st = t - T.c6, sw = pulse(st, 0.05, 0.85), sw2 = pulse(st, 1.15, 0.85); p.bootL = [0.1 * sw - 0.0, 0.05 * sw, 0, 0]; p.bootR = [0.1 * sw2, 0.05 * sw2, 0, 0]; p.hip = [0, 0.012 * (sw + sw2), 0]; }
  const cy = 0.98 - 0.16 * u; X.sc = { pos: [PL.S.x + 0.33, cy, 0.62 - 0.04 * u], w: 1 }; X.car = [{ pos: [AX + 0.55, 0.86 - 0.26 * P.u[1], 0.6], fill: 1 }, { pos: add(X.sc.pos, [0.0, -0.1, 0.0]), fill: 1 }]; const c = X.car[0].pos; X.N.h0 = add(c, [-0.07, 0.1, 0.0]); X.N.h1 = add(c, [0.07, 0.1, 0.0]); }
SD['6C'] = { mode: 'audi', place: audi, focus: SCREEN, cams: ACAM, ins: [[T.c6, LS(82) - 0.3, t => K(t, [[T.c6, [AX + 0.42, 1.45, 5.2, AX + 0.4, 1.1, 0.2, 44]], [LS(82), [AX + 0.44, 1.4, 4.9, AX + 0.4, 1.1, 0.2, 44]]])]], ov: [['S', T.c6, T.sitS + 1.0, t => [AX + 0.2, 0.5, 0.4]], ['S', LS(81), Wd(81, 'five'), 'CAM'], ['S', Wd(81, 'five'), Wd(81, 'and'), 'N'], ['S', Wd(81, 'and'), LE(81), 'A'], ['A', T.c6, LS(82) - 0.3, 'N'], ['N', LS(84) - 0.3, 999, 'S']], act: audiAct };
T.d6 = SHT['6D'].start; T.lf0 = LE(86) + 0.35; T.lf1 = T.lf0 + 0.7; T.lf2 = T.lf1 + 0.9; T.bite = LS(87) - 1.75; const MOUTH = [AX + 0.01, 1.2, 0.62];
SD['6D'] = { mode: 'audi', place: audi, focus: SCREEN, cams: ACAM, ins: [[T.d6, LE(85) + 0.3, t => K(t, [[T.d6, ACAM.SN], [LE(85), push(ACAM.SN, 0.12)]])], [T.lf0 - 0.2, T.bite + 0.75, t => push(ACAM.S, 0.05 * (t - T.lf0))], [T.bite + 0.75, 999, t => K(t, [[T.bite + 0.75, push(ACAM.SN, 0.1)], [DUR, push(ACAM.SN, 0.2)]])]],
  ov: [['S', LS(85), Wd(85, 'A') , 'CAM'], ['S', Wd(85, 'A'), Wd(85, 'Heat'), 'N'], ['S', Wd(85, 'Heat'), LE(85) + 0.4, 'CAM'], ['N', T.d6, LS(86) - 0.3, 'S'], ['N', LS(86), LS(86) + 0.7, 'S'], ['N', LS(86) + 0.7, T.bite + 0.5, SCREEN], ['S', T.lf0, T.lf1 + 0.2, t => X_bp], ['S', T.lf1 + 0.2, T.bite + 0.45, SCREEN], ['S', T.bite + 0.45, Wd(87, 'Even') - 0.2, 'N'], ['N', T.bite + 0.5, Wd(87, 'Even'), 'S'], ['N', Wd(87, 'Even'), 999, SCREEN], ['S', Wd(87, 'Even') - 0.2, 999, 'CAM'], ['A', 0, 999, SCREEN]],
  act(t, p, X) { audiAct(t, p, X); const top = add(X.car[1].pos, [0, 0.22, 0]), hp = t <= T.lf0 || t >= T.bite + 1.3 ? null : K(t, [[T.lf0, add(top, [0, 0.2, 0.06])], [T.lf1, add(top, [0, 0.14, 0.02])], [T.lf2, add(MOUTH, [-0.12, -0.02, 0.16])], [T.bite - 0.25, add(MOUTH, [-0.12, -0.02, 0.16])], [T.bite, add(MOUTH, [-0.06, 0.02, 0.1])], [T.bite + 0.5, add(MOUTH, [-0.14, -0.1, 0.16])], [T.bite + 1.3, add(MOUTH, [-0.2, -0.3, 0.16])]]);
    if (hp) { const w = sm(clamp01((t - T.lf0) / 0.5)) * sm(clamp01((T.bite + 1.3 - t) / 0.6)); X.palm = { pos: hp, f: nrm([0.45, 0.3, -0.85]), n: nrm([0.3, 0.2, 0.9]), curl: PINCH, w }; X.bp = t > T.lf1 && t < T.bite ? add(hp, [0.07, 0.05, -0.12]) : null; X_bp = X.bp ?? top; } if (t > T.bite - 0.2 && t < T.bite + 0.12) p.mouth = { open: 0.9 * pulse(t, T.bite - 0.2, 0.32), wide: 0.3, round: 0, fv: 0 }; else if (t >= T.bite + 0.12 && t < T.bite + 1.5) p.mouth = { open: 0.1 + 0.1 * Math.abs(Math.sin((t - T.bite) * 9)), wide: 0.2, round: 0.2, fv: 0 };
    p.smile = Math.max(p.smile, K(t, [[T.bite + 0.6, 0.3], [T.bite + 1.4, 0.7], [LE(87), 0.95], [DUR, 1]])); p.browL = 0.7 * pulse(t, Wd(87, 'Even') - 0.3, 2.2); X.N.brows = sm(clamp01((t - T.bite - 0.7) / 0.5)); X.N.roll = 0.1 * sm(clamp01((t - T.bite - 0.7) / 0.6)); } };
let X_bp = MOUTH;
for (const s of SHOTS) { s.def = SD[s.key]; if (!s.def) throw new Error('no shot ' + s.key); }

// ---------- per-frame assembly
const fio = (t, a, b, d = 0.3) => clamp01((t - a) / d) * clamp01((b - t) / d);
const inv = new THREE.Matrix4(), tgt = V();
function toBody(sp, pole) { inv.copy(santa.body.matrixWorld).invert(); const P = v3(sp.pos).applyMatrix4(inv), f = v3(sp.f).transformDirection(inv), n = v3(sp.n).transformDirection(inv); return { pos: [P.x, P.y, P.z], f: [f.x, f.y, f.z], n: [n.x, n.y, n.z], curl: sp.curl, pole }; }
const LOOSE = CIN.loose;
function resetProps() { CIN.heroK.visible = CIN.heroP.visible = false; CIN.heroP.scale.setScalar(1); for (const l of LOOSE) { l.k.visible = l.p.visible = false; l.p.scale.setScalar(1); } }
function poseS(t, sh, X) {
  const p = base(), pl = PL.S; p.pos = [pl.x, pl.y, pl.z]; p.rotY = pl.r; p.belly = 1 + 0.012 * Math.sin(t * 1.8); p.hip = [0, 0.004 * Math.sin(t * 1.8), 0];
  const g = gaze('S', t, sh); p.head = [g.hy, g.hp, 0]; p.eye = [g.ey, g.ep]; p.blink = blinkOf('S', t); p.mouth = lip('S', t); gesture(t, p);
  const kh = kernelHand(t); if (kh) X.Rw = kh; X.kh = kh; sh.def.act?.(t, p, X, sh); if (X.palm) X.Rw = X.palm; if (X.sc) X.Lw = { pos: add(X.sc.pos, [0.085, 0, -0.02]), f: nrm([0, 0.15, 1]), n: [-1, 0, 0], curl: [0.3, 0.3, 0.3, 0.3, 0.3], w: 1 };
  p.head = [p.head[0], p.head[1] - p.mouth.open * 0.02, p.head[2]]; return p; }
const DEFH = i => new THREE.Vector3((i ? 1 : -1) * 0.2, 0.86, 0.16);
function applyPerson(k, t, sh, x) { const P = PP[k], pl = PL[k]; P.g.visible = pl.vis; if (!pl.vis) return; P.g.position.set(pl.x, pl.y + (x.dy ?? 0), pl.z); P.g.rotation.set(x.lean ?? 0, pl.r, 0);
  const g = gaze(k, t, sh), m = lip(k, t); P.turn(g.hy, g.hp + 0.035 * m.open, x.roll ?? 0); P.look(clamp(g.ey / 0.75, -0.8, 0.8), clamp(g.ep / 0.6, -0.7, 0.7)); P.blink(blinkOf(k, t)); P.talk(m.open * 0.9 + m.round * 0.15); P.brows(x.brows ?? (m.open > 0.04 ? 0.45 : 0.15)); P.sit(x.sit ?? 0, x.heel ?? 0);
  for (const i of [0, 1]) { const d = DEFH(i), w = x['h' + i]; if (w) d.lerp(P.toLocal(v3(w)), x['w' + i] ?? 1); P.setHand(i, d); } }
const EXP = [[-2.4, 2.9, PI / 2], [0.95, 4.7, PI + 0.4], [-1.25, 5.9, PI * 0.6], [-0.7, 6.3, -PI * 0.45]];
function applyExtras(t, X) { CIN.extras.forEach((e, i) => { const q = EXP[i]; e.g.position.set(q[0], 0, q[1]); e.g.rotation.set(0, q[2], 0); e.turn(0.3 * Math.sin(t * 0.23 + i * 2) + 0.15 * Math.sin(t * 0.51 + i), 0.06 + 0.04 * Math.sin(t * 0.3 + i)); e.blink(blinkOf('efgh'[i], t)); e.look(0, 0); e.talk(i >= 2 ? 0.3 * Math.max(0, Math.sin(t * 6 + i * 3)) * (Math.sin(t * 0.4 + i * PI) > 0 ? 1 : 0) : 0);
    for (const h of [0, 1]) { const d = DEFH(h); if (i === 0) { const w = X.e0 ? X.e0[h] : (t < 3 ? [[-2.1, 1.13, 2.93], [-2.1, 1.13, 2.87]][h] : null); if (w) d.copy(e.toLocal(v3(w))); } if (i === 1 && h === 0) { const sip = sm(clamp01(pulse(t % 13, 4, 3.2) * 1.6)); d.lerp(new THREE.Vector3(-0.06, 1.42, 0.2), 0.25 + 0.75 * sip); e.g.updateMatrixWorld(true); const wp = e.g.localToWorld(d.clone().add(new THREE.Vector3(0, 0.04, 0.03))); CIN.cup.position.copy(wp); } e.setHand(h, d); } });
  const tk = X.tk ?? { fold: t < 3 ? 0 : 1, pos: [-2.1, 1.12, 2.9], vis: t < 3 }; CIN.ticket.visible = tk.vis; CIN.ticket.position.set(...tk.pos); CIN.ticket.scale.set(1 - 0.5 * tk.fold, 1 + tk.fold, 1); CIN.ticket.rotation.y = 0.3; CIN.bag.position.set(-2.37, 0.84, 2.66); }
function applyProps(t, X) { const inStory = t >= T.a2 && t < T.a6, placed = t >= T.dDown;
  const dk = CIN.dishK, dp = CIN.dishP, du = CIN.dishU; dk.g.visible = dp.g.visible = inStory; const dkp = X.dK ?? DKP, dpp = X.dP ?? DPP; dk.g.position.set(dkp[0], dkp[1] + (X.dKy ?? 0), dkp[2]); dp.g.position.set(...dpp); dk.roll(X.roll ?? 0);
  const sk = CIN.sampleK; sk.visible = inStory; if (inStory) { const kp = !placed ? add(dkp, [0.012, 0.03, 0.02]) : X.kh ? kernelPos(t, X.kh) : K0; sk.position.set(...kp); const held = X.kh && t >= T.grip && t < T.dn; sk.rotation.set(held ? PI / 2 : 0, 0.5, held ? 0.9 * Math.sin((t - LS(14)) * 1.4) * clamp01(t - LS(14) + 0.5) * clamp01((LE(14) + 1 - t)) : 0); }
  const sp = CIN.sampleP; sp.visible = inStory; if (inStory) { const q = !placed ? add(dpp, [0.01, 0.055, 0]) : (X.pp ?? PP0); sp.position.set(...q); sp.rotation.set(...(X.ppr ?? [0.3, 0, 0])); }
  const nk = LOOSE[0].k; if (t >= T.b2 && t < T.c2) { nk.visible = true; nk.position.set(...(X.nk ?? NK0)); nk.rotation.set(0, 1.9, 0); }
  du.g.visible = t >= T.a6 && t < T.c6; if (du.g.visible) { const q = X.dU ?? DKP, tl = X.tilt ?? 0; du.g.position.set(q[0], q[1] + 0.012 * tl, q[2]); du.g.rotation.x = -0.24 * tl; du.roll(0, X.rollU ?? (t > T.tl1 ? 0.12 : 0)); }
  const N = CIN.notebook; N.g.visible = N.pencil.visible = !!X.nb; if (X.nb) { N.g.position.set(...X.nb.pos); N.g.rotation.set(...X.nb.rot); N.g.updateMatrixWorld(true); const tip = drawPage(X.nb.draw ? t : 1e6); let tw;
    if (X.nb.held) { tw = N.g.localToWorld(N.uv(0.62 + 0.02 * Math.sin(t * 11) * X.nb.write, 0.5 + 0.015 * Math.cos(t * 9) * X.nb.write).add(new THREE.Vector3(0, 0.012 + 0.03 * (1 - X.nb.write), 0))); X.N.h1 = add(X.nb.pos, [-0.1, -0.02, 0.03]); } else { tw = N.g.localToWorld(N.uv(tip[0], tip[1]).add(new THREE.Vector3(0, tip[2], 0))); X.N.h1 = add(X.nb.pos, [-0.115, 0.02, 0.07]); }
    N.pencil.position.copy(tw); N.pencil.rotation.set(0.5, 0, -0.45); X.N.h0 = [tw.x + 0.03, tw.y + 0.065, tw.z + 0.045]; X.N.w0 = X.N.w1 = 1; }
  const S = CIN.scoop; S.visible = !!X.scoop; if (X.scoop) { S.position.set(...X.scoop.pos); const r = X.scoop.rot; S.rotation.set(r[0] + (r[3] ?? 0), r[1], r[2]); CIN.scoopK.visible = (X.scoop.k ?? 0) > 0.35; CIN.scoopLoad.visible = (X.scoop.load ?? 0) > 0.5; }
  CIN.cartons.forEach((c, i) => { const q = X.car?.[i]; c.g.visible = !!q; if (q) { c.g.position.set(...q.pos); c.setFill(q.fill); } });
  (X.loose ?? []).forEach((l, i) => { const o = LOOSE[2 + i][l[0]]; o.visible = true; o.position.set(...l[1]); o.rotation.set(...l[2]); });
  CIN.palmP.visible = !!X.palmP; if (X.palmP) { CIN.palmP.position.set(...X.palmP); CIN.palmP.rotation.set(...(X.palmR ?? [0, 0, 0])); } CIN.biteP.visible = !!X.bp; if (X.bp) { CIN.biteP.position.set(...X.bp); CIN.biteP.rotation.set(0.4, 1, 0); }
  CIN.machine.update(t, X.extra, X.lid); CIN.kettleIn.update(X.kth ?? 0); const mk = CIN.macro; mk.bigK.rotation.set(PI / 2, 0, X.macro ?? 0); mk.pads.forEach((f, i) => f.position.y = 0.9 + 0.02 * (i ? 1 : -1) * Math.sin((X.macro ?? 0) * 4));
  if (X.cush) ['D4', 'D5', 'D6'].forEach((k, i) => CIN.cushions[k].scale.y = X.cush[i]); }
function setMode(mode, t) { const L = CIN.lights, a = mode === 'audi'; CIN.lob.visible = !a; CIN.au.visible = a; L.hemi.intensity = a ? 0.3 : 0.9; L.key.intensity = a ? 0 : 1.9; L.back.intensity = a ? 0 : 2.6; L.glow.intensity = a ? 0 : 1.1; L.fill.intensity = a ? 0 : 1.0;
  L.screenL.intensity = a ? 30 * (0.78 + 0.14 * Math.sin(t * 1.7) + 0.08 * Math.sin(t * 5.3 + 1)) : 0; L.screenL.color.setHSL(0.6 + 0.07 * Math.sin(t * 0.6), 0.45, 0.72); CIN.scene.background.set(a ? 0x05070f : 0x0d1226); CIN.extras.forEach(e => e.g.visible = !a); CIN.ticket.visible = CIN.bag.visible = CIN.cup.visible = !a; }

// ---------- DOM overlays
const $ = id => document.getElementById(id);
const show = (el, o) => { el.style.opacity = o; el.style.visibility = o <= 0.001 ? 'hidden' : 'visible'; };
const pill = (id, text, x, y, o, cls = 'q') => { const el = $(id); if (el._t !== text) { el.innerHTML = text; el._t = text; } el.className = 'pill ' + cls; LD.pillStyle(el, x, y); show(el, o); };
const KEYW = /^(popcorn|kernel|kernels|cloud|hull|starch|water|steam|pressure|heat|heats|gel|foam|pop|popped|cracks|squeezed|soft|strong|nine|seventh|package|snack|performance|secret)$/;
let wi = 0;
function captions(t, top) { const cap = $('cap'); if (wi >= words.length || words[wi].start - 0.02 > t) wi = 0; while (wi < words.length - 1 && words[wi + 1].start - 0.02 <= t) wi++; const w = words[wi], n = words[wi + 1], end = n && n.start - w.end < 0.35 ? n.start : w.end + 0.22;
  if (t < w.start - 0.02 || t >= end) { show(cap, 0); return; } cap.textContent = w.text; cap.className = KEYW.test(cl(w.text)) ? 'key' : ''; show(cap, 1); if (!LD.capStyle(cap, w.text.length, false)) { cap.style.top = top + 'px'; cap.style.fontSize = (w.text.length > 10 ? 84 : 104) + 'px'; } }
function frame(t) {
  const sh = shotAt(t), d = sh.def; let il = null; for (const k in IL) if (t >= IL[k][0] && t < IL[k][1]) il = IL[k]; const io = il ? clamp01((t - il[0]) / 0.35) * clamp01((il[1] - t) / 0.35) : 0;
  for (const id of ['p1', 'p2', 'p3', 'p4']) show($(id), 0);
  if (io < 0.999) {
    setMode(d.mode ?? 'lobby', t); setPL(d.place(t)); let c = null, hide = ''; if (d.ins) for (const q of d.ins) if (t >= q[0] && t < q[1]) { c = typeof q[2] === 'function' ? q[2](t) : push(q[2], 0.04 * (t - q[0]) / Math.max(0.5, Math.min(q[1], sh.end) - q[0])); hide = q[3] ?? ''; break; } c ??= coverage(t, sh);
    cam.position.set(c[0], c[1], c[2]); tgt.set(c[3], c[4], c[5]); cam.lookAt(tgt); cam.fov = LD.fovL(c[6]); cam.updateProjectionMatrix(); if (c[2] < -0.4 && d.mode !== 'audi' && c[0] < 30 && !hide.includes('+')) hide += 'M'; CIN.bw.visible = c[2] > -1.9; for (const k of hide) if (PL[k]) PL[k].vis = false;
    resetProps(); const p1 = poseS(t - 0.26, sh, X0()), p0 = poseS(t - 0.13, sh, X0()); resetProps(); const X = X0(), p = poseS(t, sh, X);
    p.sway = [p.sway[0] + (p.head[0] - p0.head[0]) * 1.6 + (p0.head[0] - p1.head[0]) * 0.8, p.sway[1] + (p.head[1] - p0.head[1]) * 1.6]; santa.root.visible = PL.S.vis; santa.apply(p);
    if (X.Rw || X.Lw) { santa.root.updateMatrixWorld(true); if (X.Rw) p.R = mix(p.R, toBody(X.Rw, RREST.pole), X.Rw.w ?? 1); if (X.Lw) p.L = mix(p.L, toBody(X.Lw, LREST.pole), X.Lw.w ?? 1); santa.apply(p); }
    applyProps(t, X); for (const k of 'NMA') applyPerson(k, t, sh, X[k]); if (d.mode !== 'audi') applyExtras(t, X);
    for (const q of X.pills ?? []) pill(q[0], q[1], q[2], q[3], q[4] * (1 - io), q[5]); composer.render();
  }
  const fx = $('fx'); fx.innerHTML = il ? illustration(il[2], t, il[3]) : ''; fx.style.opacity = io; if (il) LD.fit(fx, il[2] + il[0], il[0], il[1], tt => illustration(il[2], tt, il[3]));
  const eo2 = clamp01((t - LE(87) - 1.3) / 0.6); show($('end'), eo2); $('fade').style.opacity = Math.max(clamp01(1 - t / 0.4), clamp01((t - DUR + 0.5) / 0.45)); captions(t, il ? 1540 : 1500);
}
await document.fonts.ready; for (const f of ['700 80px Fredoka', '600 40px Fredoka']) await document.fonts.load(f);
window.CUES = { T, pops: POPS.filter(x => x > 0).concat([T.pop1, T.pop3]).sort((a, b) => a - b), lines: LINES, shots: SHOTS.map(s => [s.key, s.start]), il: Object.values(IL).map(w => [w[0], w[1], w[2], w[3]]), dur: DUR, tP: [tP1, tP2, tP3] };
window.renderFrame = f => frame(f / FPS); window.renderTime = frame; frame(+(q.get('t') || 0)); window.ready = true;
