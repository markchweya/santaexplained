// 24 December short - "Why Do Some Kernels Never Pop?"
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildSanta, V } from './santa.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildKitchen, TY, BOWL, RAM, DISH } from './kitchen.js';

const FPS = 24; const TM = await (await fetch('ep3/timing.json')).json(); const DUR = TM.dur;
const q = new URLSearchParams(location.search); const SC = +(q.get('s') || 1);
const canvas = document.getElementById('c'); canvas.width = 1080 * SC; canvas.height = 1920 * SC;
const stage = document.getElementById('stage'); stage.style.transform = `scale(${SC})`;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
const words = await (await fetch('ep3/words.json')).json();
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
const santa = buildSanta(); const KIT = buildKitchen(); KIT.scene.add(santa.root); KIT.scene.environment = env; KIT.scene.environmentIntensity = 0.45;
const cam = new THREE.PerspectiveCamera(30, 1080 / 1920, 0.05, 100);
const rt = new THREE.WebGLRenderTarget(canvas.width, canvas.height, { samples: 4, type: THREE.HalfFloatType });
const composer = new EffectComposer(renderer, rt); composer.addPass(new RenderPass(KIT.scene, cam));
const bokeh = new BokehPass(KIT.scene, cam, { focus: 4, aperture: 0.0009, maxblur: 0.004 }); composer.addPass(bokeh);
composer.addPass(new UnrealBloomPass(new THREE.Vector2(canvas.width, canvas.height), 0.1, 0.6, 1.6)); composer.addPass(new OutputPass());
const S = TM.S, L = TM.L, LE = TM.Lend;
const RREST = { pos: [-0.52, 0.2, 0.14], f: [0.12, -1, 0.3], n: [0.7, 0, -0.5], curl: [0.3, 0.28, 0.3, 0.34, 0.38], pole: [-0.7, -1, -0.35] };
const LREST = { pos: [0.52, 0.2, 0.14], f: [-0.12, -1, 0.3], n: [-0.7, 0, -0.5], curl: [0.3, 0.28, 0.3, 0.34, 0.38], pole: [0.7, -1, -0.35] };
const OPEN = [0.1, 0.06, 0.06, 0.1, 0.15], POLE = [0.9, -0.5, -0.3];
const base = () => ({ pos: [0, 0, 0], rotY: 0, hip: [0, 0, 0], lean: [0, 0, 0], belly: 1, head: [0, 0, 0], eye: [0, 0], blink: 0, wide: 0, browL: 0, browR: 0, browIn: 0, smile: 0.35, mouth: REST, sway: [0, 0], bootR: [0, 0, 0, 0], bootL: [0, 0, 0, 0], R: RREST, L: LREST });
const nrm = a => { const l = Math.hypot(...a); return a.map(x => x / l); };
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const loc = w => [w[0], w[1] - 0.5, w[2]];                                   // world -> Santa's body frame (he stands at the origin)
const rotX = (v, a) => [v[0], v[1] * Math.cos(a) - v[2] * Math.sin(a), v[1] * Math.sin(a) + v[2] * Math.cos(a)];
const rotZ = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a), v[2]];

// ---------- cue times
const tTiltA = 0.9, tTiltB = 2.1, tLevelA = 2.9, tLevelB = 3.7, tFace = 4.0;
const tPut = S[1] + 1.35, tIllA = L[1] - 0.3, tIllB = S[2], tWatch = LE[2] + 0.35;
const tG = S[3] + 0.55, tPourA = tG + 0.8, tPourB = tG + 1.6, tUp = tG + 3.3, tDown = tG + 4.6;
const tPick = Math.max(tDown + 0.9, W(4, 'successful') - 0.7), tShow = tPick + 1.0, tEndLook = W(4, 'Santa') - 0.2;
const drops = KIT.ramK.map((k, i) => tPourB - 0.25 + i * 0.13);
const FALL = 0.2;
export const CUES = { tTiltA, tLevelB, tPut, tIllA, tIllB, tWatch, tG, tDown, tPick, lands: drops.map(d => +(d + FALL).toFixed(3)), tHull: W(2, 'hull'), tMoist: W(2, 'moisture'), tDry: W(3, 'dried'), tDamaged: W(3, 'damaged'), S, L, LE, dur: DUR };

// ---------- props driven by time; the gripping hand follows them
const tilt = t => K(t, [[tTiltA, 0], [tTiltB, 0.34], [tLevelA, 0.34], [tLevelB, 0]]);
const slid = t => K(t, [[tTiltA + 0.25, 0], [tTiltB + 0.3, 1]]);
const rimGrip = t => { const a = -tilt(t); const o = rotZ([-0.275, 0.2, -0.02], a); return { pos: loc(add3(BOWL, o)), f: rotZ(nrm([0.85, -0.5, 0.15]), a), n: rotZ(nrm([-0.5, -0.85, 0]), a), curl: [0.3, 0.42, 0.42, 0.42, 0.42], pole: POLE }; };
const ramTf = t => ({ c: K(t, [[tG, RAM], [tPourA, add3(RAM, [0.0, 0.17, 0.06])], [tPourB, [DISH[0] - 0.02, TY + 0.2, DISH[2] - 0.1]], [tUp, [DISH[0] - 0.02, TY + 0.2, DISH[2] - 0.1]], [tUp + 0.6, add3(RAM, [0, 0.14, 0.03])], [tDown, RAM]]), a: K(t, [[tPourA - 0.1, 0], [tPourB + 0.2, 1.75], [tUp - 0.1, 1.75], [tUp + 0.6, 0]]) });
const ramGrip = (t, curl = 0.5) => { const { c, a } = ramTf(t); return { pos: loc(add3(c, rotX([-0.085, 0.035, -0.09], a))), f: rotX([0, 0, 1], a), n: [1, 0, 0], curl: [0.25, curl, curl, curl, curl], pole: POLE }; };
const PINCH = [0.3, 0.34, 0.62, 0.72, 0.78];
const fPut = nrm([0.15, -0.8, 0.55]); const putPose = { pos: loc(add3([DISH[0] - 0.01, TY + 0.03, DISH[2]], fPut, -0.2)), f: fPut, n: nrm([0, -0.55, -0.8]), curl: PINCH, pole: POLE };
const holdK = { pos: [0.3, 0.6, 0.46], f: nrm([-0.2, 0.6, 0.75]), n: nrm([0.3, 0.7, -0.6]), curl: PINCH, pole: [0.85, -0.7, -0.2] };
const heroW = add3(BOWL, [0.03, 0.158, 0.035]); const fPick = nrm([0.1, -0.9, 0.4]);
const pickPose = { pos: loc(add3(heroW, fPick, -0.2)), f: fPick, n: nrm([0, -0.4, -0.9]), curl: PINCH, pole: POLE };
const showPose = { pos: [0.3, 0.62, 0.48], f: nrm([-0.25, 0.75, 0.6]), n: nrm([0.2, 0.6, -0.75]), curl: PINCH, pole: [0.85, -0.7, -0.2] };
const TBL = [0.45, 0.4], DSH = [0.42, 0.5];       // head [yaw, pitch] towards the bowl / the dish

function pose(t) {
  const p = base(); p.belly = 1 + 0.012 * Math.sin(t * 1.8); p.hip = [0.005 * Math.sin(t * 0.6), 0.004 * Math.sin(t * 1.8), 0];
  if (t < S[1]) { // ---- 1 discover the leftovers
    const tWhy = W(1, 'Why'), tRef = W(1, 'refuse'), tEnd = LE[0];
    p.L = K(t, [[0, { ...rimGrip(0), curl: OPEN, pos: add3(rimGrip(0).pos, [-0.03, 0.06, 0]) }], [0.6, rimGrip(t)], [tLevelB + 0.1, rimGrip(t)], [tLevelB + 0.45, { ...rimGrip(t), curl: OPEN }], [tLevelB + 1.2, LREST]]);
    p.lean = [0.03 * tilt(t) / 0.34, 0, 0];
    p.head = K(t, [[0, [TBL[0], TBL[1], 0]], [tWhy - 0.45, [TBL[0], TBL[1], 0]], [tWhy + 0.15, [0, 0.03, 0.05]], [tRef, [0, 0.02, 0.05]], [tRef + 0.3, [0.06, -0.03, 0.08]], [tEnd + 0.6, [0, 0, 0.04]]]);
    p.eye = K(t, [[0, [0.25, -0.5]], [tTiltB, [0.3, -0.5]], [tLevelA, [0.12, -0.55]], [tWhy - 0.65, [0.12, -0.55]], [tWhy - 0.42, [0, 0]]]);
    p.wide = K(t, [[tTiltB, 0], [tTiltB + 0.4, 0.5], [tFace + 0.5, 0.2], [tWhy, 0]]);
    p.browL = K(t, [[tFace + 0.1, 0], [tFace + 0.55, 1], [tRef, 0.7], [tEnd + 0.4, 0.4]]); p.browR = K(t, [[tFace, 0], [tRef, 0.1], [tRef + 0.3, 0.5], [tEnd + 0.4, 0.2]]);
    p.browIn = K(t, [[tTiltB, 0], [tLevelA, 0.4], [tWhy, 0.3], [tEnd, 0]]);
    p.smile = K(t, [[0, 0.3], [tWhy, 0.3], [tEnd, 0.6], [tEnd + 0.5, 0.8]]);
    p.blink = blinkAt(t, [0.5, tLevelA + 0.3, tWhy - 0.55, tRef + 0.5, tEnd + 0.35]);
  } else if (t < S[2]) { // ---- 2 one kernel on the white dish
    p.L = K(t, [[S[1], holdK], [S[1] + 0.35, holdK], [tPut - 0.25, { ...putPose, pos: add3(putPose.pos, [0, 0.07, -0.02]) }], [tPut, putPose], [tPut + 0.12, putPose], [tPut + 0.4, { ...putPose, curl: OPEN, pos: add3(putPose.pos, [0, 0.05, -0.03]) }], [tPut + 1.2, LREST]]);
    p.lean = [K(t, [[S[1] + 0.3, 0], [tPut, 0.06], [tPut + 0.3, 0.06], [tPut + 1.1, 0]]), 0, 0];
    p.head = K(t, [[S[1], [0.2, 0.25, 0]], [S[1] + 0.5, [0.2, 0.25, 0]], [tPut - 0.1, [DSH[0], DSH[1], 0]], [tPut + 0.6, [DSH[0], DSH[1], 0]], [tPut + 1.2, [0, 0.03, 0]]]);
    p.eye = K(t, [[S[1], [0.15, -0.35]], [S[1] + 0.3, [0.15, -0.35]], [S[1] + 0.55, [0.25, -0.55]], [tPut + 0.5, [0.25, -0.55]], [tPut + 0.75, [0, 0]]]);
    p.blink = blinkAt(t, [S[1] + 0.42, tPut + 0.62]); p.smile = 0.4;
  } else if (t < S[3]) { // ---- 3 watching, chin lowered, lips at rest
    p.head = [DSH[0], DSH[1] - 0.05, 0]; p.eye = K(t, [[tWatch, [0.25, -0.5]], [S[3] - 0.5, [0.25, -0.5]], [S[3], [0.18, -0.5]]]); p.browIn = 0.35; p.smile = 0.25; p.blink = blinkAt(t, [tWatch + 0.9]);
  } else { // ---- 4 separate and conclude
    const tSo = W(4, 'So'), tIts = W(4, 'Its'), tSuc = W(4, 'The'), tNoise = WE(4, 'noise.'), tSa = W(4, 'Santa'), tEnd = LE[3];
    const g = ramGrip(t), open = { ...ramGrip(t, 0.12), pos: add3(ramGrip(t).pos, [-0.05, 0.02, -0.03]) };
    p.L = K(t, [[S[3], LREST], [tG - 0.15, open], [tG, g], [tDown + 0.08, g], [tDown + 0.3, open], [tPick - 0.3, { ...pickPose, curl: OPEN, pos: add3(pickPose.pos, [0, 0.06, 0]) }], [tPick, pickPose], [tPick + 0.12, pickPose], [tShow, showPose], [99, showPose]]);
    p.lean = [K(t, [[S[3], 0], [tG, 0.04], [tPourB, 0.07], [tUp, 0.07], [tDown + 0.3, 0.03], [tPick, 0.05], [tShow, 0]]), 0, 0];
    p.head = K(t, [[S[3], [DSH[0], DSH[1] - 0.05, 0]], [tUp - 0.2, [DSH[0], DSH[1], 0]], [tSo + 0.25, [0.05, 0.05, 0]], [tIts - 0.2, [0.05, 0.03, 0.04]], [tDown - 0.5, [DSH[0], DSH[1] - 0.08, 0]], [tDown + 0.3, [DSH[0], DSH[1] - 0.08, 0]], [tPick - 0.5, [TBL[0], TBL[1], 0]], [tPick + 0.2, [TBL[0], TBL[1], 0]], [tShow, [0.16, 0.22, 0]], [tNoise, [0.14, 0.2, 0]], [tSa, [0, 0, 0.05]], [tEnd + 0.5, [0, -0.03, 0.05]]]);
    p.eye = K(t, [[S[3], [0.2, -0.5]], [tSo - 0.15, [0.2, -0.5]], [tSo + 0.08, [0, 0]], [tDown - 0.8, [0, 0]], [tDown - 0.6, [0.25, -0.5]], [tPick + 0.2, [0.3, -0.5]], [tShow, [0.14, -0.3]], [tNoise - 0.1, [0.14, -0.3]], [tSa - 0.15, [0, 0]]]);
    p.browL = K(t, [[tSo, 0], [tSo + 0.3, 0.6], [tIts, 0.3], [tShow, 0.5], [tSa, 0.4], [tEnd, 0.7]]); p.browR = K(t, [[tSo, 0], [tSo + 0.3, 0.3], [tIts, 0.1], [tShow, 0.5], [tEnd, 0.5]]);
    p.browIn = K(t, [[S[3], 0.3], [tSo, 0.1], [tIts, 0.3], [tSuc, 0]]);
    p.smile = K(t, [[S[3], 0.3], [tSo, 0.4], [tSuc, 0.5], [tNoise, 0.85], [tEnd, 1]]);
    p.blink = blinkAt(t, [S[3] + 0.4, tSo - 0.1, tIts + 1.2, tDown - 0.7, tPick + 0.45, tSa - 0.1, tEnd + 0.6, tEnd + 2.4]);
  }
  p.mouth = lip(t); p.head = [p.head[0], p.head[1] - p.mouth.open * 0.02, p.head[2]]; return p;
}
// what the left hand carries: its transform relative to the hand at the moment of contact
const hand = santa.arms[1].hand; const tmpM = new THREE.Matrix4();
function relAt(t, obj, parentFix) { santa.apply(pose(t)); santa.root.updateMatrixWorld(true); KIT.scene.updateMatrixWorld(true); return hand.matrixWorld.clone().invert().multiply(obj.matrixWorld); }
KIT.slide(0); const relKernel = relAt(tPut, KIT.sample);
const heroRest = KIT.hero.matrix.clone(); KIT.scene.updateMatrixWorld(true); const relHero = relAt(tPick, KIT.hero); const heroScale = KIT.hero.scale.x;
const follow = (obj, rel) => { tmpM.multiplyMatrices(hand.matrixWorld, rel); tmpM.decompose(obj.position, obj.quaternion, obj.scale); };
const sampleRest = { p: KIT.sample.position.clone(), q: KIT.sample.quaternion.clone(), s: KIT.sample.scale.clone() };

function camera(t) {
  if (t < tFace) return K(t, [[0, [BOWL[0] - 0.08, TY + 1.55, BOWL[2] + 0.62, BOWL[0] - 0.05, TY + 0.03, BOWL[2], 30]], [tFace, [BOWL[0] - 0.08, TY + 1.42, BOWL[2] + 0.58, BOWL[0] - 0.05, TY + 0.03, BOWL[2], 30]]]);
  if (t < S[1]) return K(t, [[tFace, [0.32, 1.42, 4.3, 0.06, 1.32, 0, 30]], [S[1], [0.3, 1.42, 4.05, 0.06, 1.33, 0, 30]]]);
  if (t < S[2]) return K(t, [[S[1], [1.15, 1.3, 4.9, 0.42, 1.02, 0.2, 30]], [tIllA, [1.1, 1.3, 4.6, 0.42, 1.02, 0.2, 30]]]);
  if (t < S[3]) return [0.9, 1.34, 4.0, 0.2, 1.2, 0.1, 30];
  const a = [1.15, 1.3, 4.9, 0.42, 1.02, 0.2, 30], b = [1.05, 1.3, 4.5, 0.4, 1.03, 0.2, 30], c = [0.5, 1.4, 4.1, 0.14, 1.26, 0.1, 30];
  return K(t, [[S[3], a], [tDown, b], [W(4, 'Santa') - 0.6, b], [W(4, 'Santa') + 0.5, c], [DUR, c]]);
}

// ---------- explanatory illustration (SVG card)
const kp = (cx, cy, s) => `M${cx} ${cy - 1.05 * s} C${cx + 0.95 * s} ${cy - 1.05 * s} ${cx + 1.02 * s} ${cy + 0.3 * s} ${cx + 0.16 * s} ${cy + 1.08 * s} Q${cx} ${cy + 1.2 * s} ${cx - 0.16 * s} ${cy + 1.08 * s} C${cx - 1.02 * s} ${cy + 0.3 * s} ${cx - 0.95 * s} ${cy - 1.05 * s} ${cx} ${cy - 1.05 * s}Z`;
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(); const DOTS = Array.from({ length: 140 }, () => [rnd() * 2 - 1, rnd() * 2 - 1, rnd()]).filter(d => Math.abs(d[0]) < 0.62 * (1 - 0.45 * Math.max(0, d[1])) && d[1] > -0.8 && d[1] < 0.8);
const DEFS = `<defs><radialGradient id="kin" cx="42%" cy="36%" r="75%"><stop offset="0" stop-color="#fff3c9"/><stop offset="1" stop-color="#f3c25a"/></radialGradient><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f5f94"/><stop offset="1" stop-color="#1d3f6b"/></linearGradient><filter id="gl"><feGaussianBlur stdDeviation="14"/></filter></defs>`;
const txt = (x, y, s, size, o = 1, anchor = 'middle', col = '#fff') => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Fredoka" font-weight="600" font-size="${size}" fill="${col}" opacity="${o.toFixed(2)}">${s}</text>`;
function kernelSvg(cx, cy, s, { moist = 1, hull = 0, crack = 0, starch = 1 }) {
  let h = `<path d="${kp(cx, cy, s)}" fill="url(#kin)" stroke="#d88a14" stroke-width="${s * 0.11}" stroke-linejoin="round"/>`;
  if (hull > 0) h = `<path d="${kp(cx, cy, s)}" fill="none" stroke="#ffe08a" stroke-width="${s * 0.2}" filter="url(#gl)" opacity="${(hull * 0.9).toFixed(2)}"/>` + h + `<path d="${kp(cx, cy, s)}" fill="none" stroke="#fff3c0" stroke-width="${s * 0.035}" opacity="${hull.toFixed(2)}"/>`;
  DOTS.forEach((d, i) => { const x = cx + d[0] * s, y = cy + d[1] * s * 0.95; if (i % 3) h += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(s * 0.035).toFixed(1)}" fill="#e6ae3c" opacity="${(0.55 * starch).toFixed(2)}"/>`; else { const o = Math.max(0, Math.min(1, moist * 1.6 - d[2] * 0.6)); h += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(s * 0.042).toFixed(1)}" fill="#4fb3ff" stroke="#e8f6ff" stroke-width="2" opacity="${o.toFixed(2)}"/>`; } });
  if (crack > 0) { const x = cx + 0.86 * s, y = cy - 0.25 * s; h += `<path d="M${x - 0.1 * s} ${y - 0.2 * s} L${x + 0.03 * s} ${y - 0.06 * s} L${x - 0.07 * s} ${y + 0.04 * s} L${x + 0.05 * s} ${y + 0.2 * s}" fill="none" stroke="#1d3f6b" stroke-width="${s * 0.1}" stroke-linecap="round" stroke-linejoin="round" opacity="${crack.toFixed(2)}"/>`; }
  return h;
}
const meter = (x, y, lvl, o) => `<g opacity="${o.toFixed(2)}"><rect x="${x}" y="${y}" width="300" height="34" rx="17" fill="#12294a" stroke="#cfe3ff" stroke-width="4"/><rect x="${x + 5}" y="${y + 5}" width="${(290 * lvl).toFixed(0)}" height="24" rx="12" fill="#ffb52e"/><line x1="${x + 245}" y1="${y - 10}" x2="${x + 245}" y2="${y + 44}" stroke="#fff" stroke-width="4" stroke-dasharray="6 6"/>${txt(x, y - 16, 'Pressure', 30, 1, 'start', '#cfe3ff')}${txt(x + 245, y + 78, 'pop', 28, 1, 'middle', '#fff')}</g>`;
const fio = (t, a, b, d = 0.3) => clamp01((t - a) / d) * clamp01((b - t) / d);
function illustration(t) {
  if (t < tIllA || t >= tWatch) return '';
  let h = DEFS + `<rect width="1080" height="1920" fill="url(#bg)"/><rect x="40" y="150" width="1000" height="1240" rx="50" fill="none" stroke="#cfe3ff" stroke-width="5" opacity="0.6"/>` + txt(540, 118, 'ILLUSTRATION', 34, 0.85, 'middle', '#cfe3ff');
  if (t < tIllB) {
    const tm = W(2, 'moisture'), th = W(2, 'hull'), tp = W(2, 'pressure');
    h += txt(540, 250, 'Inside a popcorn kernel', 54);
    h += kernelSvg(540, 780, 330, { moist: clamp01((t - tm + 0.3) / 0.9), hull: fio(t, th - 0.1, tp + 1.6, 0.4) });
    const om = clamp01((t - tm) / 0.4), oh = clamp01((t - th) / 0.4);
    h += `<g opacity="${om.toFixed(2)}"><line x1="640" y1="800" x2="800" y2="1235" stroke="#e8f6ff" stroke-width="5"/><circle cx="640" cy="800" r="9" fill="#e8f6ff"/></g>` + txt(800, 1290, 'Moisture in the starch', 42, om) ;
    h += `<g opacity="${oh.toFixed(2)}"><line x1="258" y1="640" x2="200" y2="400" stroke="#ffe08a" stroke-width="5"/><circle cx="258" cy="640" r="9" fill="#ffe08a"/></g>` + txt(210, 372, 'Hull', 46, oh, 'middle', '#ffe08a');
    const pr = clamp01((t - tp) / 1.6); h += meter(390, 1300 - 2000 * 0, 0, 0);
    if (pr > 0) for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.5, r0 = 120, r1 = 120 + 110 * pr; h += `<line x1="${540 + Math.cos(a) * r0}" y1="${800 + Math.sin(a) * r0 * 1.1}" x2="${540 + Math.cos(a) * r1}" y2="${800 + Math.sin(a) * r1 * 1.1}" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity="${(0.75 * pr).toFixed(2)}"/>`; }
  } else {
    const td = W(3, 'dried'), tc = W(3, 'damaged'), tn = W(3, 'conditions');
    h += txt(540, 250, 'Two ways a kernel can fail', 52);
    const o1 = clamp01((t - tIllB) / 0.4), o2 = clamp01((t - (tc - 0.9)) / 0.4);
    h += `<g opacity="${o1.toFixed(2)}">` + kernelSvg(300, 560, 190, { moist: 1 - 0.85 * clamp01((t - td + 0.2) / 1.0) }) + txt(770, 470, 'Too dry', 56, 1, 'middle', '#ffe08a') + txt(770, 532, 'not enough moisture', 40, 1, 'middle', '#cfe3ff') + meter(620, 630, 0.1 + 0.22 * clamp01((t - td) / 1.2) * (1 - 0.6 * clamp01((t - td - 1.6) / 0.8)), 1) + `</g>`;
    const cr = clamp01((t - tc + 0.1) / 0.3), lk = clamp01((t - tc) / 0.5);
    h += `<g opacity="${o2.toFixed(2)}">` + kernelSvg(300, 1060, 190, { crack: cr }) + txt(770, 970, 'Damaged hull', 56, 1, 'middle', '#ffe08a') + txt(770, 1032, 'pressure escapes', 40, 1, 'middle', '#cfe3ff') + meter(620, 1130, 0.12 + 0.3 * clamp01((t - tc + 0.8) / 0.8) * (1 - 0.7 * lk), 1);
    for (let i = 0; i < 2; i++) { const ph = ((t - tc) * 0.9 + i * 0.5) % 1; if (lk > 0) h += `<path d="M${470 + ph * 70} ${1005 - i * 34 - ph * 26} l34 -12 m-12 -7 l12 7 l-5 13" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity="${(lk * Math.sin(ph * Math.PI)).toFixed(2)}"/>`; }
    h += `</g>`;
  }
  return h;
}

// ---------- DOM overlays
const $ = id => document.getElementById(id);
const show = (el, o) => { el.style.opacity = o; el.style.visibility = o <= 0.001 ? 'hidden' : 'visible'; };
const KEYW = /^(popcorn|kernels|kernel|party|moisture|hull|pressure|heats|dried|damaged|pop|stubborn|noise|santa|explained)$/;
function captions(t, top) {
  const cap = $('cap'); let cur = null;
  for (let i = 0; i < words.length; i++) { const w = words[i], n = words[i + 1]; const end = n && n.start - w.end < 0.35 ? n.start : w.end + 0.22; if (t >= w.start - 0.02 && t < end) { cur = w; break; } }
  if (!cur) { show(cap, 0); return; }
  cap.textContent = cur.text; cap.className = KEYW.test(cur.text.toLowerCase().replace(/[^a-z-]/g, '')) ? 'key' : ''; show(cap, 1); cap.style.top = top + 'px'; cap.style.fontSize = (cur.text.length > 10 ? 86 : 104) + 'px';
}

// ---------- frame
const tgt = V(), v0 = V(), v1 = V(), qq = new THREE.Quaternion(), G = 9.8;
function frame(t) {
  const c = camera(t); cam.position.set(c[0], c[1], c[2]); tgt.set(c[3], c[4], c[5]); cam.lookAt(tgt); cam.fov = c[6]; cam.updateProjectionMatrix();
  const p = pose(t), p0 = pose(t - 0.13), p1 = pose(t - 0.26);
  p.sway = [(p.head[0] - p0.head[0]) * 1.6 + (p0.head[0] - p1.head[0]) * 0.8, (p.head[1] - p0.head[1]) * 1.6];
  santa.apply(p); santa.root.updateMatrixWorld(true);
  // bowl: tilts under the hand, the pile slides and stays slid
  KIT.bowl.rotation.z = -tilt(t); KIT.slide(slid(t)); const sorted = t >= S[2];
  KIT.bowlK.forEach(k => k.visible = !sorted);
  // the example kernel: carried, then resting on the dish
  KIT.sample.visible = t >= S[1];
  if (t >= S[1] && t < tPut) follow(KIT.sample, relKernel); else { KIT.sample.position.copy(sampleRest.p); KIT.sample.quaternion.copy(sampleRest.q); KIT.sample.scale.copy(sampleRest.s); }
  // ramekin and its kernels
  const { c: rc, a: ra } = ramTf(t); KIT.ram.position.set(...rc); KIT.ram.rotation.x = ra; qq.setFromAxisAngle(v0.set(1, 0, 0), ra);
  KIT.ramK.forEach((o, i) => { const k = o.k; k.visible = sorted; const td = drops[i];
    if (t < td) { v1.copy(o.loc); v1.z += Math.min(0.03, 0.02 * ra); v1.applyQuaternion(qq); k.position.set(rc[0] + v1.x, rc[1] + v1.y, rc[2] + v1.z); k.quaternion.copy(qq).multiply(v0.set(0, 0, 0) && new THREE.Quaternion().setFromEuler(o.rot)); return; }
    const rT = ramTf(td), q2 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), rT.a); const lip = new THREE.Vector3(o.loc.x * 0.6, 0.058, 0.05).applyQuaternion(q2); const sx = rT.c[0] + lip.x, sy = rT.c[1] + lip.y, sz = rT.c[2] + lip.z;
    const ex = DISH[0] + o.land[0], ez = DISH[2] + o.land[1], ey = TY + 0.022 + (i > 7 ? 0.012 : 0); const u = t - td;
    if (u < FALL) { const w = u / FALL; k.position.set(sx + (ex - sx) * w, sy + (ey - sy) * w * w, sz + (ez - sz) * w); k.rotation.set(o.rot.x + u * 14, o.rot.y, o.rot.z + u * 9); }
    else { const v = u - FALL, e = 1 - Math.exp(-v * 7), bn = 0.014 * Math.abs(Math.sin(v * 22)) * Math.exp(-v * 9); k.position.set(ex + o.roll[0] * e, ey + bn, ez + o.roll[1] * e); k.rotation.set(o.rot.x + FALL * 14, o.rot.y + o.spin * e * 0.4, o.rot.z + FALL * 9 + o.spin * e * 0.2); } });
  // the fluffy piece: in the bowl, then in his fingers
  if (t >= tPick) { KIT.scene.attach(KIT.hero); follow(KIT.hero, relHero); } else if (KIT.hero.parent !== KIT.bowl) { KIT.bowl.add(KIT.hero); heroRest.decompose(KIT.hero.position, KIT.hero.quaternion, KIT.hero.scale); }
  const ill = illustration(t); if ($('fx')._h !== ill) { $('fx').innerHTML = ill; $('fx')._h = ill; }
  for (const id of ['p1', 'p2', 'p3', 'p4', 'end']) show($(id), 0);
  $('fade').style.opacity = Math.max(clamp01(1 - t / 0.3), 0); captions(t, ill ? 1560 : t < tFace ? 1500 : 1380);
  $('vig').style.opacity = ill ? 0 : 1;
  bokeh.enabled = q.get('ao') !== '0' && t >= tFace; bokeh.uniforms.focus.value = cam.position.distanceTo(tgt) - 0.1;
  composer.render();
}
await document.fonts.ready; for (const f of ['700 80px Fredoka', '600 40px Fredoka']) await document.fonts.load(f);
window.CUES = CUES; window.renderFrame = f => frame(f / FPS); window.renderTime = frame; frame(+(q.get('t') || 0)); window.ready = true;
