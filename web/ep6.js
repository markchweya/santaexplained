// 27 December short - "Why Does a Bigger Rear Cog Make Pedalling Easier?"
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildSanta, V } from './santa.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildBike, buildHill, EVA, WR, REAR, BB, RF, GRIP, sprR, groundY, groundPitch } from './bike.js';
import { buildPerson } from './people.js';

const FPS = 24; const TM = await (await fetch('ep6/timing.json')).json(); const DUR = TM.dur;
const q = new URLSearchParams(location.search); const SC = +(q.get('s') || 1);
const canvas = document.getElementById('c'); canvas.width = 1080 * SC; canvas.height = 1920 * SC;
const stage = document.getElementById('stage'); stage.style.transform = `scale(${SC})`;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
const words = await (await fetch('ep6/words.json')).json();
const W = (l, w, n = 0) => words.filter(x => x.line === l && x.text.toLowerCase().startsWith(w.toLowerCase()))[n].start;
const WE = (l, w, n = 0) => words.filter(x => x.line === l && x.text.toLowerCase().startsWith(w.toLowerCase()))[n].end;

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
const lipKeys = [];
words.forEach((w, i) => {
  const ph = [...w.ph.replace(/[ˈˌː\s]/g, '')].flatMap(c => DIPH[c] ? [...DIPH[c]] : [c]);
  const prev = words[i - 1], next = words[i + 1];
  if (!prev || w.start - prev.end > 0.2) lipKeys.push([w.start - 0.09, REST]);
  const d = w.end - w.start; ph.forEach((c, j) => lipKeys.push([w.start + (j + 0.5) / ph.length * d, VIS(c)]));
  if (!next || next.start - w.end > 0.2) lipKeys.push([w.end + 0.1, REST]);
});
lipKeys.sort((a, b) => a[0] - b[0]);
function lipRaw(t) {
  if (t <= lipKeys[0][0] || t >= lipKeys[lipKeys.length - 1][0]) return REST;
  let lo = 0, hi = lipKeys.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (lipKeys[m][0] <= t) lo = m; else hi = m; }
  const u = (t - lipKeys[lo][0]) / (lipKeys[hi][0] - lipKeys[lo][0]); return mix(lipKeys[lo][1], lipKeys[hi][1], u * u * (3 - 2 * u));
}
const lip = t => mix(mix(lipRaw(t - 0.025), lipRaw(t + 0.025), 0.5), lipRaw(t), 0.5);

// ---------- scene
const santa = buildSanta(); const HILL = buildHill(); const BIKE = buildBike(); HILL.scene.environment = env; HILL.scene.environmentIntensity = 0.5;
const outer = new THREE.Group(), midG = new THREE.Group(), inner = new THREE.Group(); HILL.scene.add(outer); outer.add(midG); midG.add(inner); midG.rotation.y = Math.PI / 2; inner.add(BIKE.g, santa.root);
// helmet on, hat stowed in the basket
santa.hat.visible = false; { const hm = new THREE.MeshPhysicalMaterial({ color: 0x7a1626, roughness: 0.35, clearcoat: 0.8 }), dk = new THREE.MeshStandardMaterial({ color: 0x1b1c20, roughness: 0.7 }); const H = new THREE.Group(); santa.head.add(H);
  const d = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20, 0, 6.283, 0, 1.75), hm); d.scale.set(0.275, 0.25, 0.295); d.position.set(0, 0.3, -0.03); d.castShadow = true; H.add(d);
  for (const x of [-0.1, 0, 0.1]) { const v = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.2, 4, 8), dk); v.rotation.x = Math.PI / 2 - 0.25; v.position.set(x, 0.3 + 0.235 * Math.sqrt(1 - (x / 0.28) ** 2), -0.02); H.add(v); }
  const vis = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.02, 0.1), dk); vis.position.set(0, 0.33, 0.27); vis.rotation.x = 0.25; H.add(vis); }
const eva = buildPerson(EVA); HILL.scene.add(eva.g);
const cam = new THREE.PerspectiveCamera(30, 1080 / 1920, 0.05, 400);
const rt = new THREE.WebGLRenderTarget(canvas.width, canvas.height, { samples: 4, type: THREE.HalfFloatType });
const composer = new EffectComposer(renderer, rt); composer.addPass(new RenderPass(HILL.scene, cam));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(canvas.width, canvas.height), 0.08, 0.6, 1.7)); composer.addPass(new OutputPass());
const S = TM.S, L = TM.L, LE = TM.Lend, XS = HILL.XS;
const nrm = a => { const l = Math.hypot(...a); return a.map(x => x / l); };
const SEATP = [0, 0.43, -0.28];
const grip = s => ({ pos: [s * GRIP[0], GRIP[1] - SEATP[1] - 0.5 + 0.035, GRIP[2] - SEATP[2] - 0.1], f: nrm([-s * 0.15, -0.25, 0.95]), n: [0, -1, 0], curl: [0.5, 0.7, 0.72, 0.72, 0.72], pole: [s * 0.9, -0.5, -0.3] });
const base = () => ({ pos: [...SEATP], rotY: 0, hip: [0, 0, 0], lean: [0.1, 0, 0], belly: 1, head: [0, 0, 0], eye: [0, 0], blink: 0, wide: 0, browL: 0, browR: 0, browIn: 0, smile: 0.35, mouth: REST, sway: [0, 0], bootR: [0, 0, 0, 0], bootL: [0, 0, 0, 0], R: grip(-1), L: grip(1) });

// ---------- cue times and motion
const G_HI = 6, G_LO = 1, ratio = g => RF / sprR(g);
const tStop1 = 2.7, tFoot1 = 2.85, tShift = W(2, 'larger') - 0.3, tRevA = S[2] + 0.25, tRevA1 = tRevA + 2.5, tSh2 = tRevA1 + 0.25, tSh2b = tSh2 + 1.3, tRevB = tSh2b + 0.25, tRevB1 = tRevB + 2.5;
const tStop4 = L[3] - 0.6, tFoot4 = tStop4 + 0.1;
export const CUES = { tStop1, tFoot1, tShift, tRevA, tRevA1, tSh2, tRevB, tRevB1, tStop4, tFoot4, S, L, LE, dur: DUR };
const scene = t => t < S[1] ? 1 : t < S[3] ? 2 : 4;
const ride = t => scene(t) === 1 ? K(t, [[0, -6.4], [1.4, -4.4], [tStop1, -3.3]]) : K(t, [[S[3], -2.2], [S[3] + 1.2, 0.6], [tStop4 - 0.7, 3.9], [tStop4, 4.7]]);
const gearAt = t => t < S[1] ? G_HI : t < S[2] ? K(t, [[tShift, G_HI], [tShift + 0.9, G_LO]]) : t < S[3] ? K(t, [[tSh2, G_HI], [tSh2b, G_LO]]) : G_LO;
const TAU = Math.PI * 2;
const standCrank = t => t < S[2] ? K(t, [[S[1], 0], [S[2], (S[2] - S[1]) * 2.3]]) : K(t, [[S[2], 0], [tRevA, 0], [tRevA1, TAU], [tSh2, TAU], [tSh2b, 2 * TAU], [tRevB, 2 * TAU], [tRevB1, 3 * TAU], [S[3], 3 * TAU]]);
function standWheel(t) { const t0 = t < S[2] ? S[1] : S[2]; let w = 0, c0 = standCrank(t0); const n = Math.max(1, Math.ceil((t - t0) * 60)); for (let i = 1; i <= n; i++) { const tt = t0 + (t - t0) * i / n, c = standCrank(tt); w += (c - c0) * ratio(gearAt(tt)); c0 = c; } return w; }
// wheel turns counted during each measured pedal revolution
const turnsA = t => (standWheel(Math.min(Math.max(t, tRevA), tRevA1)) - standWheel(tRevA)) / TAU, turnsB = t => (standWheel(Math.min(Math.max(t, tRevB), tRevB1)) - standWheel(tRevB)) / TAU;

function state(t) {
  const sc = scene(t);
  if (sc === 2) return { x: XS, y: 0.13, pitch: 0, roll: 0, crank: standCrank(t), wheel: standWheel(t), gear: gearAt(t), rider: false };
  const x = ride(t), x0 = ride(sc === 1 ? 0 : S[3]), dist = x - x0, g = gearAt(t), coast = sc === 1 ? ride(tStop1 - 0.5) - x0 : ride(tStop4 - 0.6) - x0;
  const stopT = sc === 1 ? tFoot1 : tFoot4;
  return { x, y: groundY(x), pitch: groundPitch(x), roll: 0.05 * sm(clamp01((t - stopT) / 0.5)), crank: Math.min(dist, coast) / WR / ratio(g), wheel: dist / WR, gear: g, rider: true, foot: sm(clamp01((t - stopT) / 0.45)) };
}

function pose(t, st) {
  const p = base(); p.belly = 1 + 0.012 * Math.sin(t * 1.8);
  // boots follow the pedals; at a stop the right boot leaves its pedal and is planted on the ground
  const bp = s => { const q = BIKE.pedalPos(st.crank, s); return [0, q[1] - SEATP[1] + 0.012, q[2] - SEATP[2] - 0.02 - 0.075, 0.12 * Math.sin(st.crank + (s < 0 ? 0 : Math.PI))]; };
  p.bootR = bp(-1); p.bootL = bp(1);
  if (st.foot) { const lift = Math.sin(st.foot * Math.PI) * 0.06; p.bootR = K(st.foot, [[0, p.bootR], [1, [-0.12, -SEATP[1] + 0.0 + lift, 0.16, 0]]]); p.bootR[1] += lift; }
  if (t < S[1]) { // ---- 1 a hard grind in the high gear, a stop, an exhale; then he looks to the gear control
    const tTime = W(1, 'Time'), tEnd = LE[0]; const effort = 1 - sm(clamp01((t - tStop1 + 0.6) / 0.8));
    p.lean = [0.1 + 0.1 * effort, 0, 0.035 * effort * Math.sin(st.crank)]; p.hip = [0.012 * effort * Math.sin(st.crank), 0, 0]; p.browIn = 0.8 * effort; p.smile = K(t, [[0, 0.05], [tStop1, 0.1], [L[0], 0.35], [tEnd, 0.5]]);
    p.belly += 0.04 * pulse(t, tFoot1 + 0.75, 1.1); p.head = K(t, [[0, [0, 0.12, 0]], [tStop1, [0, 0.1, 0]], [tFoot1 + 0.2, [-0.2, 0.3, 0]], [tFoot1 + 0.7, [-0.2, 0.3, 0]], [L[0] - 0.1, [-0.62, 0, 0]], [tTime - 0.45, [-0.62, 0, 0.04]], [tTime, [-0.12, 0.3, 0]], [tEnd, [-0.12, 0.3, 0]], [tEnd + 0.5, [-0.5, 0, 0]]]);
    p.eye = K(t, [[0, [0, 0]], [tFoot1, [0, 0]], [tFoot1 + 0.12, [-0.3, -0.5]], [tFoot1 + 0.6, [-0.3, -0.5]], [L[0] - 0.3, [-0.6, 0]], [tTime - 0.6, [-0.6, 0]], [tTime - 0.35, [-0.25, -0.6]], [tEnd, [-0.25, -0.6]], [tEnd + 0.3, [-0.6, 0]]]);
    p.browL = K(t, [[L[0], 0], [L[0] + 0.4, 0.8], [tTime, 0.3]]); p.browR = K(t, [[L[0], 0], [L[0] + 0.4, 0.4], [tTime, 0.2]]); p.blink = blinkAt(t, [0.8, tFoot1 + 0.2, L[0] - 0.25, tTime - 0.4, tEnd + 0.35]);
    const g = grip(-1); p.R = { ...g, curl: K(t, [[tTime + 0.5, g.curl], [tTime + 0.75, [0.75, 0.7, 0.72, 0.72, 0.72]], [tTime + 1.1, g.curl]]) };
  } else if (t >= S[3]) { // ---- 4 steady cadence, eyes forward; he stops at the pavilion, then looks to the viewer
    const tSa = W(4, 'Santa'), tEnd = LE[3], on = sm(clamp01((t - tFoot4 - 0.1) / 0.5));
    p.lean = [0.1, 0, 0.012 * Math.sin(st.crank) * (1 - on)]; p.head = K(t, [[S[3], [0, 0.05, 0]], [tFoot4 + 0.1, [0, 0.05, 0]], [L[3] - 0.05, [-0.66, 0, 0.03]], [tSa, [-0.66, 0, 0.03]], [tEnd + 0.5, [-0.66, -0.04, 0.05]]]);
    p.eye = K(t, [[tFoot4, [0, 0]], [tFoot4 + 0.25, [-0.6, 0]]]); p.smile = K(t, [[S[3], 0.5], [L[3], 0.6], [tEnd, 1]]); p.browL = K(t, [[L[3], 0.2], [W(4, 'More'), 0.9], [tSa, 0.5], [tEnd, 0.7]]); p.browR = K(t, [[L[3], 0.2], [tEnd, 0.5]]);
    p.belly += 0.02 * pulse(t, tFoot4 + 0.3, 0.8); p.blink = blinkAt(t, [S[3] + 1.1, tFoot4 + 0.2, W(4, 'More') - 0.2, tSa - 0.15, tEnd + 0.7, tEnd + 2.2]);
  }
  p.mouth = lip(t); p.head = [p.head[0], p.head[1] - p.mouth.open * 0.02, p.head[2]]; return p;
}

const tv = V(), v3 = a => new THREE.Vector3(...a);
function camera(t, st) {
  if (t < S[1]) { const a = [st.x + 2.6, st.y + 1.3, 8.2, st.x + 0.3, st.y + 0.95, 0, 30], b = [st.x + 2.6, st.y + 1.6, 5.3, st.x + 0.15, st.y + 1.3, 0, 30]; return K(t, [[0, a], [tStop1, a], [L[0], b], [S[1], b]]); }
  if (t < S[2]) return K(t, [[S[1], [XS - 0.2, 0.75, 3.5, XS - 0.3, 0.52, 0, 26]], [S[2], [XS - 0.25, 0.7, 2.9, XS - 0.34, 0.5, 0, 26]]]);
  if (t < S[3]) return [XS - 0.3, 1.0, 5.1, XS - 0.3, 0.9, 0, 26];
  const a = [st.x + 2.4, st.y + 1.3, 8.0, st.x + 0.3, st.y + 0.95, 0, 30], b = [st.x + 2.4, st.y + 1.6, 5.0, st.x + 0.12, st.y + 1.32, 0, 30]; return K(t, [[S[3], a], [tStop4, a], [L[3] + 0.6, b], [DUR, b]]);
}
const proj = v => { cam.updateMatrixWorld(); cam.updateProjectionMatrix(); const p = v.clone().project(cam); return [(p.x * 0.5 + 0.5) * 1080, (-p.y * 0.5 + 0.5) * 1920]; };

// ---------- DOM overlays
const $ = id => document.getElementById(id);
const show = (el, o) => { el.style.opacity = o; el.style.visibility = o <= 0.001 ? 'hidden' : 'visible'; };
const pill = (id, text, x, y, o, cls = 'q') => { const el = $(id); if (el._t !== text) { el.innerHTML = text; el._t = text; } el.className = 'pill ' + cls; el.style.left = x + 'px'; el.style.top = y + 'px'; show(el, o); };
const fio = (t, a, b, d = 0.3) => clamp01((t - a) / d) * clamp01((b - t) / d);
const KEYW = /^(hill|harder|gears|help|larger|sprocket|lower|ratio|wheel|less|pedal|push|manageable|trade-off|energy|same|sensible|santa|explained)$/;
function captions(t, top) {
  const cap = $('cap'); let cur = null;
  for (let i = 0; i < words.length; i++) { const w = words[i], n = words[i + 1]; const end = n && n.start - w.end < 0.35 ? n.start : w.end + 0.22; if (t >= w.start - 0.02 && t < end) { cur = w; break; } }
  if (!cur) { show(cap, 0); return; }
  cap.textContent = cur.text; cap.className = KEYW.test(cur.text.toLowerCase().replace(/[^a-z-]/g, '')) ? 'key' : ''; show(cap, 1); cap.style.top = top + 'px'; cap.style.fontSize = (cur.text.length > 10 ? 80 : 104) + 'px';
}
const tgt = V();
function frame(t) {
  const st = state(t); outer.position.set(st.x, st.y, 0); outer.rotation.z = st.pitch; inner.rotation.z = st.roll; BIKE.set(st.crank, st.wheel, st.gear); BIKE.marks(t >= S[2] && t < S[3]);
  santa.root.visible = st.rider; if (st.rider) { const p = pose(t, st), p0 = pose(t - 0.13, state(t - 0.13)); p.sway = [(p.head[0] - p0.head[0]) * 1.6, (p.head[1] - p0.head[1]) * 1.6]; santa.apply(p); }
  // Eva at the repair stand: one hand turns the far pedal, the other rests on the saddle
  eva.g.visible = !st.rider; if (!st.rider) { eva.g.position.set(XS - 0.08, 0, -0.62); outer.updateMatrixWorld(true); const q = BIKE.pedalPos(st.crank, 1); const hw = BIKE.g.localToWorld(tv.set(q[0] + 0.02, q[1] + 0.04, q[2])); eva.setHand(1, eva.toLocal(hw), [0.6, -0.4, -0.7]);
    const sw = BIKE.g.localToWorld(new THREE.Vector3(0.03, 0.99, -0.3)); eva.setHand(0, eva.toLocal(sw), [-0.7, -0.5, -0.5]); eva.turn(-0.25, 0.4); eva.look(-0.3, -0.5); eva.blink(blinkAt(t, [11.2, 14.6, 18.3, 21.5, 25.2, 28.8, 31.6])); }
  const c = camera(t, st); cam.position.set(c[0], c[1], c[2]); tgt.set(c[3], c[4], c[5]); cam.lookAt(tgt); cam.fov = c[6]; cam.updateProjectionMatrix();
  HILL.sun.position.set(c[3] - 5, c[4] + 9, 6); HILL.sun.target.position.set(c[3], c[4], 0);
  for (const id of ['p1', 'p2', 'p3', 'p4', 'end']) show($(id), 0);
  if (t >= S[1] && t < S[2]) { const sp = proj(BIKE.g.localToWorld(new THREE.Vector3(-0.08, REAR[1], REAR[2]))); pill('p1', 'Larger rear sprocket', sp[0] + 40, sp[1] - 330, fio(t, tShift + 0.5, S[2] + 0.3)); pill('p2', 'Lower gear ratio', 540, 1320, fio(t, W(2, 'lower') - 0.1, S[2] + 0.3)); }
  if (t >= S[2] && t < S[3]) { const a = turnsA(t), b = turnsB(t);
    pill('p1', `Smaller sprocket<small>1 pedal turn &rarr; wheel ${a.toFixed(1)} turns</small>`, 540, 190, fio(t, tRevA - 0.1, S[3] + 0.3));
    pill('p2', `Larger sprocket<small>1 pedal turn &rarr; wheel ${b.toFixed(1)} turns</small>`, 540, 330, fio(t, tRevB - 0.1, S[3] + 0.3));
    pill('p3', 'Less distance, easier push', 540, 1660, fio(t, W(3, 'push') - 0.2, S[3] + 0.3), 'dark'); }
  $('fx').innerHTML = ''; $('fade').style.opacity = clamp01(1 - t / 0.3); captions(t, 1500); composer.render();
}
await document.fonts.ready; for (const f of ['700 80px Fredoka', '600 40px Fredoka']) await document.fonts.load(f);
window.CUES = CUES; window.renderFrame = f => frame(f / FPS); window.renderTime = frame; frame(+(q.get('t') || 0)); window.ready = true;
