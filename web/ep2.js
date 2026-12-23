// Episode 2 - "Why Are Roads Black?"
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildSanta, V } from './santa.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildStreet, buildCutaway, buildRollerDemo, TH } from './street.js';

const FPS = 24; const TM = await (await fetch('ep2/timing.json')).json(); const DUR = TM.dur;
const q = new URLSearchParams(location.search); const SC = +(q.get('s') || 1);
const canvas = document.getElementById('c'); canvas.width = 1080 * SC; canvas.height = 1920 * SC;
const stage = document.getElementById('stage'); stage.style.transform = `scale(${SC})`;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
const words = await (await fetch('ep2/words.json')).json();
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

// ---------- scenes
const santa = buildSanta();
const STR = buildStreet(); STR.scene.add(santa.root); STR.scene.environment = env; STR.scene.environmentIntensity = 0.45;
const CUT = buildCutaway(); CUT.scene.environment = env; CUT.scene.environmentIntensity = 0.5;
const ROL = buildRollerDemo(); ROL.scene.environment = env; ROL.scene.environmentIntensity = 0.6;
const cam = new THREE.PerspectiveCamera(30, 1080 / 1920, 0.05, 700);
const DOF = q.get('ao') !== '0';
const rt = new THREE.WebGLRenderTarget(canvas.width, canvas.height, { samples: 4, type: THREE.HalfFloatType });
const composer = new EffectComposer(renderer, rt);
const rp = new RenderPass(STR.scene, cam); composer.addPass(rp);
const bokeh = new BokehPass(STR.scene, cam, { focus: 4, aperture: 0.0011, maxblur: 0.004 }); composer.addPass(bokeh);
const bloom = new UnrealBloomPass(new THREE.Vector2(canvas.width, canvas.height), 0.12, 0.6, 1.6); composer.addPass(bloom);
composer.addPass(new OutputPass());

const S = TM.S, L = TM.L, LE = TM.Lend;
const cT = Math.cos(TH), sT = Math.sin(TH);
const SL = (x, z, y = 0) => [x * cT + z * sT, y, -x * sT + z * cT];             // street-local -> world
const A = [0, 0, 0], RD = SL(-4.0, -4.3, -0.13), C = SL(-2.9, -0.55);
const RREST = { pos: [-0.52, 0.2, 0.14], f: [0.12, -1, 0.3], n: [0.7, 0, -0.5], curl: [0.3, 0.28, 0.3, 0.34, 0.38], pole: [-0.7, -1, -0.35] };
const LREST = { pos: [0.52, 0.2, 0.14], f: [-0.12, -1, 0.3], n: [-0.7, 0, -0.5], curl: [0.3, 0.28, 0.3, 0.34, 0.38], pole: [0.7, -1, -0.35] };
const POINT = [0.85, 0, 1, 1, 1], OPEN = [0.1, 0.06, 0.06, 0.1, 0.15];
const base = () => ({ pos: [0, 0, 0], rotY: 0, hip: [0, 0, 0], lean: [0, 0, 0], belly: 1, head: [0, 0, 0], eye: [0, 0], blink: 0, wide: 0, browL: 0, browR: 0, browIn: 0, smile: 0.35, mouth: REST, sway: [0, 0], bootR: [0, 0, 0, 0], bootL: [0, 0, 0, 0], R: RREST, L: LREST });

// the asphalt sample is gripped from above in the tray, palm on its top face
const GRIPC = [0.22, 0.44, 0.44, 0.44, 0.42];
const GRIP = { pos: [0.56, 0.42, 0.34], f: [0.3, 0, 0.95], n: [0, -1, 0], curl: GRIPC, pole: [0.9, -0.35, -0.3] };
const GRIPO = { ...GRIP, curl: [0.05, 0.08, 0.08, 0.08, 0.08] };
const HOVER = { ...GRIPO, pos: [0.56, 0.56, 0.32] };
const HOLD = { pos: [0.24, 0.47, 0.55], f: [-0.9, 0.3, 0.15], n: [0.12, 0.3, 0.92], curl: GRIPC, pole: [0.85, -0.7, -0.2] };
const HOLD2 = { pos: [0.23, 0.49, 0.55], f: [-0.62, 0.3, 0.6], n: [0.6, 0.42, 0.62], curl: GRIPC, pole: [0.85, -0.7, -0.2] };
const REACH = 0.07;
const gripG = new THREE.Group(); gripG.position.set(0, 0.07, 0.092); gripG.rotation.x = -Math.PI / 2; santa.arms[1].hand.add(gripG);
// find where that grip puts the sample, and build the bench underneath it
const REST_M = new THREE.Matrix4(), restP = V(), restQ = new THREE.Quaternion(), restS = V();
{ const p = base(); p.L = GRIP; p.lean = [REACH, 0, 0]; santa.apply(p); santa.root.updateMatrixWorld(true); gripG.updateMatrixWorld(true);
  gripG.matrixWorld.decompose(restP, restQ, restS); const e = new THREE.Euler().setFromQuaternion(restQ, 'YXZ'); restQ.setFromEuler(new THREE.Euler(0, e.y, 0)); }
const SH = STR.sample.userData.H; const benchY = restP.y - SH / 2 - 0.013;
STR.bench.position.set(restP.x, benchY, restP.z);
for (const l of STR.legs) { l.scale.y = benchY - 0.07; l.position.y = -0.07 - (benchY - 0.07) / 2; } STR.str.position.y = -benchY * 0.62;
STR.scene.updateMatrixWorld(true);
const boardW = STR.board.getWorldPosition(V()); const sampW = STR.samples.map(s => s.getWorldPosition(V()));
const rotB = TH; const B = [boardW.x + 1.0 * sT * -1, 0, boardW.z + 1.0 * cT * -1];
const toLocal = (mark, rotY, v) => { const dx = v.x - mark[0], dz = v.z - mark[2]; const c = Math.cos(-rotY), s = Math.sin(-rotY); return [dx * c + dz * s, v.y - mark[1] - 0.5, -dx * s + dz * c]; };
const sampL = sampW.map(v => toLocal(B, rotB, v));

// ---------- cue times
const tStep = 1.2;
const tGrip = S[1] + 0.78, tW5 = WE(5, 'black'), tPlace = tW5 + 1.2;
const tCoat = W(3, 'bitumen') - 0.15, tMatch = LE[3] + 1.05;
const tHeatCut = W(8, "That's") - 0.2;
const tEndCut = WE(10, 'Explained') + 0.75;
const rollA = S[5] + 0.15, rollB = LE[5] + 0.45;
export const CUES = { tStep, tGrip, tPlace, tCoat, tMatch, tAnswer: W(4, 'bitumen'), tHeatCut, tEndCut, rollA, rollB, tSmooth: W(9, 'My'), tChuckle: LE[8] + 0.35, S, L, LE, dur: DUR };

function pose(t) {
  const p = base();
  p.belly = 1 + 0.012 * Math.sin(t * 1.8); p.hip = [0.006 * Math.sin(t * 0.6), 0.004 * Math.sin(t * 1.8), 0];
  if (t < S[1]) { // ---- 1 the black mystery (on the lane)
    p.pos = [...RD]; const tWhy = W(1, 'Why'), tBl = WE(1, 'black'), tDid = W(1, 'Did'), tOther = W(1, 'the'), tEnd = WE(1, 'colours');
    p.bootR = K(t, [[0, [-0.02, 0.17, -0.3, -0.4]], [tStep - 0.5, [-0.03, 0.22, -0.02, -0.3]], [tStep - 0.08, [-0.04, 0.07, 0.27, 0.14]], [tStep, [-0.04, 0, 0.3, 0]]]);
    const fwd = K(t, [[tStep - 0.6, 0], [tStep + 0.1, 1]]), settle = pulse(t, tStep, 0.4);
    p.hip = [0.05 * (1 - fwd), -0.035 * settle, -0.08 + 0.18 * fwd]; p.lean = [0.03 * settle, 0, 0]; p.belly = 1 + 0.035 * settle + 0.012 * Math.sin(t * 1.8);
    p.head = K(t, [[0, [-0.12, 0.55, 0]], [tWhy + 0.5, [-0.1, 0.5, 0]], [tWhy + 1.0, [0, 0.03, 0.05]], [tBl + 0.1, [0, 0.03, 0.05]], [tDid + 0.35, [0.5, -0.06, 0]], [tOther - 0.25, [0.5, -0.06, 0]], [tOther + 0.25, [0.08, 0, 0.1]], [tEnd + 0.5, [0.06, 0, 0.1]]]);
    p.eye = K(t, [[0, [-0.1, -0.5]], [tWhy + 0.35, [-0.1, -0.5]], [tWhy + 0.6, [0, 0]], [tDid - 0.1, [0, 0]], [tDid + 0.12, [0.5, 0.1]], [tOther - 0.4, [0.5, 0.1]], [tOther - 0.15, [0, 0]]]);
    p.browIn = K(t, [[tWhy, 0.2], [tWhy + 0.5, 0.75], [tBl, 0.6], [tDid + 0.2, 0]]);
    p.browL = K(t, [[tOther - 0.2, 0], [tOther + 0.2, 1], [tEnd + 0.5, 0.8]]); p.browR = K(t, [[tOther - 0.2, 0], [tOther + 0.2, 0.2]]);
    const palm = { pos: [0.6, 0.5, 0.16], f: [0.85, 0.2, -0.05], n: [0.1, 1, 0.25], curl: OPEN, pole: [0.8, -1, -0.3] };
    p.L = K(t, [[tOther - 0.45, LREST], [tOther + 0.1, palm], [tEnd + 0.45, palm], [tEnd + 0.9, LREST]]);
    p.smile = K(t, [[0, 0.2], [tDid, 0.3], [tOther, 0.5], [tEnd, 0.85]]);
    p.blink = blinkAt(t, [0.5, tWhy + 0.42, tBl + 0.2, tOther - 0.32, tEnd + 0.4]);
  } else if (t < S[2] || (t >= S[4] && t < S[5])) { // ---- 2 meet asphalt / 5 the test (at the bench)
    const two = t < S[2];
    const reach = two ? K(t, [[S[1], 0], [S[1] + 0.45, 1], [tGrip + 0.2, 1], [tGrip + 1.0, 0]]) : K(t, [[tW5 + 0.35, 0], [tPlace - 0.2, 1], [tPlace + 0.25, 1], [tPlace + 0.5, 0.6]]);
    p.lean = [REACH * reach, 0, 0];
    if (two) {
      const tSt = W(2, 'stones'), tSa = W(2, 'sand'), tBi = W(2, 'bitumen'), tEnd = LE[1];
      p.L = K(t, [[S[1], HOVER], [S[1] + 0.5, GRIPO], [tGrip, GRIP], [tGrip + 0.2, GRIP], [tGrip + 1.1, HOLD]]);
      const g1 = { pos: [-0.4, 0.62, 0.42], f: [0.25, 0.75, 0.6], n: [0.75, 0, 0.6], curl: [0.2, 0.2, 0.25, 0.3, 0.35], pole: [-0.8, -1, -0.2] }, g2 = { pos: [-0.5, 0.54, 0.42], f: [0.15, 0.6, 0.75], n: [0.8, 0.1, 0.55], curl: [0.2, 0.2, 0.25, 0.3, 0.35], pole: [-0.8, -1, -0.2] };
      p.R = K(t, [[tSt - 0.4, RREST], [tSt, g1], [tSa - 0.22, g1], [tSa + 0.04, g2], [tSa + 0.45, g2], [tSa + 1.0, RREST]]);
      p.head = K(t, [[S[1], [0.32, 0.42, 0]], [tGrip + 0.25, [0.32, 0.42, 0]], [tGrip + 1.0, [0.12, 0.3, 0]], [tSt - 0.2, [0.1, 0.26, 0]], [tSt + 0.3, [0, 0.04, 0]], [tBi - 0.1, [0, 0.03, 0]], [tBi + 0.25, [0, 0.2, 0]], [tBi + 0.6, [0, 0, 0]]]);
      p.eye = K(t, [[S[1], [0.3, -0.5]], [tGrip + 0.4, [0.3, -0.5]], [tGrip + 0.9, [0.15, -0.4]], [tSt - 0.3, [0.15, -0.4]], [tSt - 0.1, [0, 0]]]);
      p.browL = p.browR = K(t, [[tGrip, 0], [tGrip + 0.8, 0.5], [tSt, 0.2], [tBi, 0.6], [tEnd, 0.3]]);
      p.smile = K(t, [[S[1], 0.3], [tBi, 0.5], [tEnd, 0.8]]);
      p.blink = blinkAt(t, [S[1] + 0.3, tGrip + 0.55, tSt - 0.22, tBi - 0.25, tEnd + 0.2]);
    } else {
      const tSo = W(5, 'So'), tMat = W(5, 'material'), tIt = WE(5, 'itself'), tRoad = W(5, 'The'), tPa = W(5, 'painted');
      p.L = K(t, [[S[4], HOLD], [tSo, HOLD], [tSo + 0.9, HOLD2], [tW5 + 0.3, HOLD2], [tPlace - 0.25, { ...GRIP, pos: [0.56, 0.5, 0.33] }], [tPlace, GRIP], [tPlace + 0.1, GRIP], [tPlace + 0.28, GRIPO], [tPlace + 0.5, HOVER]]);
      const pt = { pos: [-0.05, 0.55, 0.64], f: [0.95, -0.12, 0.25], n: [0, 0.3, 0.95], curl: POINT, pole: [-0.7, -1, 0] };
      p.R = K(t, [[tMat - 0.5, RREST], [tMat, pt], [tIt + 0.25, pt], [tIt + 0.85, RREST]]);
      p.head = K(t, [[S[4], [0.14, 0.3, 0]], [tRoad - 0.1, [0.14, 0.3, 0]], [tRoad + 0.3, [0, 0.03, 0]], [tPa + 0.1, [0.05, 0, 0.1]], [tW5 + 0.3, [0.05, 0, 0.1]], [tW5 + 0.75, [0.32, 0.42, 0]], [S[5], [0.32, 0.42, 0]]]);
      p.eye = K(t, [[S[4], [0.12, -0.42]], [tRoad - 0.3, [0.12, -0.42]], [tRoad - 0.1, [0, 0]], [tW5 + 0.2, [0, 0]], [tW5 + 0.45, [0.3, -0.5]]]);
      p.browL = K(t, [[tSo, 0.3], [tPa, 0.2], [tPa + 0.3, 0.9], [tW5 + 0.4, 0.2]]); p.browR = K(t, [[tSo, 0.3], [tPa, 0.1]]);
      p.smile = K(t, [[S[4], 0.4], [tPa, 0.5], [tW5, 0.9], [tW5 + 0.6, 0.5]]);
      p.blink = blinkAt(t, [tSo - 0.2, tIt + 0.3, tRoad - 0.22, tW5 + 0.5, tPlace + 0.35]);
    }
  } else if (t >= S[6] && t < S[7]) { // ---- 7 some roads are grey (behind the comparison board)
    p.pos = [...B]; p.rotY = rotB;
    const tBut = W(7, 'But'), tAll = WE(7, 'black'), tCon = W(7, 'concrete'), tOld = W(7, 'older'), tGr = W(7, 'greyer'), tAs = W(7, 'as'), tEnd = LE[6];
    const hp = i => { const s = sampL[i]; const pos = [s[0] * 0.55 - 0.1, 0.56, 0.44]; const d = [s[0] - pos[0], s[1] - pos[1], s[2] - pos[2]]; return { pos, f: d, n: [0.3, 0.9, -0.3], curl: POINT, pole: [-0.8, -0.8, -0.1] }; };
    const P0 = hp(0), P1 = hp(1), P2 = hp(2); const cmpA = { ...P1, pos: [P1.pos[0] + 0.07, 0.58, 0.44] }, cmpB = { ...P0, pos: [P0.pos[0] + 0.04, 0.58, 0.44] };
    p.R = K(t, [[tBut - 0.1, RREST], [tBut + 0.45, P0], [tAll + 0.1, P0], [tCon - 0.15, P2], [tCon + 0.6, P2], [tOld + 0.2, P1], [tGr - 0.15, P1], [tGr + 0.15, cmpB], [tGr + 0.45, cmpA], [tAs + 0.2, P1], [tEnd, P1], [tEnd + 0.55, RREST]]);
    const look = i => [sampL[i][0] * 0.9 - 0.05, 0.42, 0];
    p.head = K(t, [[S[6], [0, 0.4, 0]], [tBut - 0.15, [0, 0.4, 0]], [tBut + 0.3, [0, 0.03, 0]], [tAll, [0, 0.03, 0]], [tCon - 0.35, look(2)], [tCon + 0.5, look(2)], [tOld, look(1)], [tGr, look(0)], [tGr + 0.4, look(1)], [tAs + 0.5, [0, 0.05, 0]], [tEnd, [0, 0.03, 0]]]);
    p.eye = K(t, [[S[6], [0, -0.45]], [tBut - 0.3, [0, -0.45]], [tBut - 0.1, [0, 0]], [tAll - 0.1, [0, 0]], [tCon - 0.6, [-0.3, -0.45]], [tCon + 0.35, [-0.3, -0.45]], [tOld - 0.2, [0, -0.45]], [tGr - 0.2, [0.25, -0.45]], [tGr + 0.25, [0, -0.45]], [tAs + 0.3, [0, 0]]]);
    p.browL = p.browR = K(t, [[tBut, 0], [tBut + 0.3, 0.7], [tAll, 0.3], [tGr, 0.2], [tGr + 0.3, 0.6], [tEnd, 0.3]]);
    p.browIn = K(t, [[tOld, 0], [tOld + 0.4, 0.35], [tAs, 0.35], [tEnd, 0]]);
    p.smile = K(t, [[S[6], 0.35], [tEnd, 0.5], [tEnd + 0.4, 0.8]]);
    p.blink = blinkAt(t, [tBut - 0.24, tAll + 0.25, tOld - 0.3, tAs + 0.2, tEnd + 0.3]);
  } else if (t >= S[7] && t < S[8]) { // ---- 8 the warm road: shading his eyes
    p.pos = t < tHeatCut ? [...A] : [...C]; const t0 = tHeatCut, tEnd = LE[7];   // Santa waits off-camera during the road close-up
    const shade = { pos: [-0.24, 1.25, 0.4], f: [0.95, 0.12, 0.22], n: [0, -1, 0.25], curl: [0.2, 0.05, 0.05, 0.05, 0.08], pole: [-1, -0.2, -0.2] };
    p.R = K(t, [[t0, shade], [W(8, 'summer') + 0.15, shade], [W(8, 'feel') + 0.2, RREST]]);
    p.head = K(t, [[t0, [-0.5, -0.3, 0]], [W(8, 'summer') + 0.2, [-0.5, -0.3, 0]], [W(8, 'feel'), [-0.05, 0, 0]], [tEnd + 0.6, [0, 0, 0]]]);
    p.eye = K(t, [[t0, [-0.35, 0.3]], [W(8, 'summer'), [-0.35, 0.3]], [W(8, 'summer') + 0.25, [0, 0]]]);
    p.browIn = 0.3; p.browL = p.browR = K(t, [[W(8, 'feel'), 0.1], [tEnd, 0.7]]); p.smile = K(t, [[t0, 0.4], [tEnd, 0.7]]);
    p.blink = blinkAt(t, [t0 + 0.5, W(8, 'summer') + 0.12, tEnd + 0.3]);
  } else if (t >= S[8] && t < S[9]) { // ---- 9 the little joke
    p.pos = [...C]; const tSo = W(9, 'So'), tSt = WE(9, 'story'), tMy = W(9, 'My'), tHow = W(9, 'however'), tFa = W(9, 'fashion'), tEnd = LE[8];
    const s1 = { pos: [-0.3, 0.52, 0.46], f: [0.8, -0.35, 0.3], n: [0.4, -0.3, -0.85], curl: [0.12, 0.1, 0.1, 0.1, 0.12], pole: [-0.9, -0.5, 0.1] }, s2 = { pos: [-0.26, 0.24, 0.56], f: [0.85, -0.25, 0.25], n: [0.35, 0.1, -0.93], curl: [0.12, 0.1, 0.1, 0.1, 0.12], pole: [-0.9, -0.5, 0.1] };
    p.R = K(t, [[tMy - 0.5, RREST], [tMy, s1], [tMy + 0.12, s1], [tHow + 0.1, s2], [tHow + 0.5, s2], [tHow + 1.0, RREST]]);
    p.head = K(t, [[S[8], [0, 0, 0]], [tSt - 0.5, [0, 0, 0]], [tSt - 0.15, [0, 0.2, 0]], [tSt + 0.15, [0, 0, 0]], [tMy - 0.25, [0, 0, 0]], [tMy + 0.1, [-0.1, 0.4, 0]], [tHow, [-0.1, 0.4, 0]], [tHow + 0.4, [0, 0, 0]], [tFa - 0.1, [0, 0, 0]], [tFa + 0.25, [0.06, -0.16, 0.06]], [tEnd + 1.2, [0.06, -0.14, 0.06]]]);
    p.eye = K(t, [[tMy - 0.4, [0, 0]], [tMy - 0.2, [-0.1, -0.5]], [tHow - 0.15, [-0.1, -0.5]], [tHow + 0.08, [0, 0]], [tFa, [0, 0]], [tFa + 0.3, [0, -0.12]]]);
    p.browL = K(t, [[tSo, 0.2], [tHow, 0.2], [tHow + 0.3, 0.9], [tFa, 0.6], [tFa + 0.3, 1]]); p.browR = K(t, [[tSo, 0.2], [tFa, 0.2], [tFa + 0.3, 0.8]]);
    p.smile = K(t, [[S[8], 0.5], [tSt, 0.75], [tMy, 0.5], [tFa, 0.7], [tEnd, 1]]);
    p.blink = blinkAt(t, [tSo - 0.2, tSt + 0.35, tMy - 0.3, tHow - 0.05, tEnd + 0.15, tEnd + 1.3]);
    const ch = t > tEnd + 0.3 ? Math.sin((t - tEnd - 0.3) * 27) * Math.exp(-(t - tEnd - 0.3) * 2.8) : 0, st = pulse(t, tHow + 0.45, 0.5);
    p.hip = [p.hip[0], p.hip[1] + 0.012 * ch, 0]; p.belly = 1 + 0.022 * ch + 0.02 * st + 0.012 * Math.sin(t * 1.8); p.lean = [-0.03 * K(t, [[tFa, 0], [tFa + 0.3, 1]]), 0, 0];
  } else if (t >= S[9]) { // ---- 10 next episode
    p.pos = [...C]; const tN = W(10, 'Next'), tWhy = W(10, 'why'), tBl = WE(10, 'blue'), tSa = W(10, 'Santa'), tEnd = LE[9];
    const up = { pos: [-0.36, 1.08, 0.3], f: [-0.05, 1, 0.1], n: [0.3, 0, 1], curl: POINT, pole: [-0.9, -0.5, -0.3] };
    p.R = K(t, [[tWhy - 0.35, RREST], [tWhy + 0.15, up], [tSa + 0.2, up], [tEnd + 0.1, { ...up, pos: [-0.38, 1.0, 0.3] }], [99, { ...up, pos: [-0.38, 1.0, 0.3] }]]);
    p.head = K(t, [[S[9], [0, 0, 0]], [tWhy - 0.2, [0, 0, 0]], [tWhy + 0.3, [-0.1, -0.42, 0]], [tBl + 0.2, [-0.1, -0.42, 0]], [tSa + 0.15, [0, 0, 0]], [tEnd + 0.4, [0, -0.04, 0.05]]]);
    p.eye = K(t, [[tWhy - 0.4, [0, 0]], [tWhy - 0.15, [-0.1, 0.55]], [tBl + 0.05, [-0.1, 0.55]], [tBl + 0.3, [0, 0]]]);
    p.browL = p.browR = K(t, [[tN - 0.1, 0.1], [tN + 0.15, 0.6], [tWhy, 0.5], [tWhy + 0.3, 1], [tBl, 0.9], [tSa, 0.3]]);
    p.smile = K(t, [[S[9], 0.6], [tBl, 0.6], [tEnd, 0.9], [tEnd + 0.3, 1]]);
    p.blink = blinkAt(t, [tN - 0.2, tBl + 0.22, tEnd + 0.45, tEnd + 2.4]);
    if (t >= tEndCut) { p.head = [0, -0.4, 0]; p.eye = [0, 0.5]; p.R = { ...up, pos: [-0.38, 1.02, 0.3] }; }
  } else p.pos = [...C];
  p.mouth = lip(t);
  p.head = [p.head[0], p.head[1] - p.mouth.open * 0.02, p.head[2]];
  return p;
}

// ---------- cameras [px,py,pz, tx,ty,tz, fov]
const fB = [Math.sin(rotB), 0, Math.cos(rotB)];
function camera(t) {
  if (t < S[1]) return K(t, [[0, [RD[0] + 0.75, -0.02, RD[2] + 2.0, RD[0] - 0.2, 0.0, RD[2] + 0.2, 30]], [tStep + 0.4, [RD[0] + 0.72, 0.0, RD[2] + 2.05, RD[0] - 0.2, 0.02, RD[2] + 0.2, 30]], [L[0] + 0.25, [RD[0] + 0.5, 1.15, RD[2] + 5.9, RD[0] + 0.35, 0.98, RD[2], 34]], [S[1], [RD[0] + 0.5, 1.15, RD[2] + 5.6, RD[0] + 0.35, 0.98, RD[2], 34]]]);
  if (t < S[2]) return K(t, [[S[1], [0.42, 1.24, 5.3, 0.3, 1.04, 0, 30]], [tGrip + 0.2, [0.42, 1.24, 5.3, 0.3, 1.04, 0, 30]], [tGrip + 2.2, [0.36, 1.28, 4.45, 0.24, 1.1, 0, 30]], [S[2], [0.36, 1.28, 4.35, 0.24, 1.1, 0, 30]]]);
  if (t < tMatch) return null;
  if (t < S[4]) return K(t, [[tMatch, [RD[0] + 0.1, 0.55, RD[2] + 0.9, RD[0], -0.13, RD[2], 34]], [S[4], [RD[0] + 0.3, 1.5, RD[2] + 2.6, RD[0] - 0.2, -0.13, RD[2] - 0.6, 34]]]);
  if (t < S[5]) return K(t, [[S[4], [0.34, 1.3, 3.95, 0.24, 1.12, 0, 30]], [tW5 + 0.3, [0.34, 1.3, 3.85, 0.24, 1.12, 0, 30]], [tPlace, [0.42, 1.24, 4.5, 0.3, 1.02, 0, 30]]]);
  if (t < S[6]) return null;
  if (t < S[7]) { const c0 = [boardW.x + 0.75, benchY + 0.32, boardW.z + 0.95, boardW.x - 0.15, benchY + 0.1, boardW.z - 0.05, 34];
    const c1 = [B[0] + fB[0] * 4.6 + 0.15, 1.3, B[2] + fB[2] * 4.6, B[0] + fB[0] * 0.3, 1.0, B[2] + fB[2] * 0.3, 30];
    return K(t, [[S[6], c0], [S[6] + 0.55, c0], [L[6] + 0.2, c1], [S[7], c1]]); }
  if (t < tHeatCut) return K(t, [[S[7], [RD[0] - 0.6, 0.75, RD[2] + 3.6, RD[0] + 1.6, -0.13, RD[2] - 1.2, 36]], [tHeatCut, [RD[0] - 0.4, 0.85, RD[2] + 3.4, RD[0] + 1.6, -0.13, RD[2] - 1.2, 36]]]);
  if (t < S[8]) return [C[0] + 0.1, 1.42, C[2] + 4.5, C[0], 1.32, C[2], 30];
  if (t < S[9]) return K(t, [[S[8], [C[0] + 0.7, 1.22, C[2] + 6.7, C[0] + 0.25, 1.05, C[2], 34]], [W(9, 'My'), [C[0] + 0.7, 1.22, C[2] + 6.6, C[0] + 0.25, 1.05, C[2], 34]], [LE[8], [C[0] + 0.55, 1.25, C[2] + 5.7, C[0] + 0.2, 1.1, C[2], 34]], [S[9], [C[0] + 0.55, 1.25, C[2] + 5.6, C[0] + 0.2, 1.1, C[2], 34]]]);
  if (t < tEndCut) return [C[0] + 0.05, 1.42, C[2] + 4.6, C[0], 1.36, C[2], 30];
  return K(t, [[tEndCut, [C[0] + 0.1, 0.7, C[2] + 3.3, C[0] - 0.1, 3.3, C[2], 42]], [DUR, [C[0] + 0.1, 0.7, C[2] + 3.15, C[0] - 0.1, 3.4, C[2], 42]]]);
}

// ---------- DOM overlays
const $ = id => document.getElementById(id);
const show = (el, o) => { el.style.opacity = o; el.style.visibility = o <= 0.001 ? 'hidden' : 'visible'; };
const KEYW = /^(black|roads|road|asphalt|bitumen|stones|stone|sand|colours|colour|dark|answer|material|painted|roller|compacts|concrete|greyer|sunlight|hot|heat|materials|fashion|red|sky|blue|santa|explained)$/;
function captions(t, top) {
  const cap = $('cap'); let cur = null;
  for (let i = 0; i < words.length; i++) { const w = words[i], n = words[i + 1]; const end = n && n.start - w.end < 0.35 ? n.start : w.end + 0.22; if (t >= w.start - 0.02 && t < end) { cur = w; break; } }
  if (!cur) { show(cap, 0); return; }
  cap.textContent = cur.text; cap.className = KEYW.test(cur.text.toLowerCase().replace(/[^a-z-]/g, '')) ? 'key' : ''; show(cap, 1); cap.style.top = top + 'px';
  cap.style.fontSize = (cur.text.length > 10 ? 86 : 104) + 'px';
}
const fadeIO = (t, a, b, d = 0.3) => clamp01((t - a) / d) * clamp01((b - t) / d);
const pills = [1, 2, 3, 4].map(i => $('p' + i));
function pill(i, text, x, y, o, cls = '') { const el = pills[i]; if (el._t !== text) { el.innerHTML = text; el._t = text; } el.className = 'pill ' + cls; el.style.left = x + 'px'; el.style.top = y + 'px'; show(el, o); el.style.transform = `translate(-50%,-50%) scale(${0.9 + 0.1 * Math.min(1, o * 1.5)})`; el._u = true; }
const proj = v => { cam.updateMatrixWorld(); cam.updateProjectionMatrix(); const p = v.clone().project(cam); return [(p.x * 0.5 + 0.5) * 1080, (-p.y * 0.5 + 0.5) * 1920]; };

// ---------- frame
const tv = V(), tgt = V(), hq = new THREE.Quaternion(), hs = V();
function frame(t) {
  let scene = STR.scene, capTop = 1320, fxHtml = '', fade = 0, endO = 0; pills.forEach(p => p._u = false);
  const inCut = t >= S[2] && t < tMatch, inRoll = t >= S[5] && t < S[6];
  if (inCut) {
    scene = CUT.scene;
    const showV = K(t, [[S[2], 0.95], [S[2] + 0.7, 1.0], [S[2] + 1.5, 2.0], [S[2] + 2.4, 3.0]]);
    const tWhen = W(4, 'When'), tFresh = W(4, 'fresh');
    const coat = K(t, [[tCoat, 0], [LE[2] + 0.2, 0.5], [tWhen - 0.1, 0.5], [tFresh + 0.4, 1.02]]);
    const hi = K(t, [[tCoat, 0], [tCoat + 0.4, 1], [W(4, 'bitumen'), 1], [WE(4, 'dark') + 0.2, 0], [tWhen, 0], [tWhen + 0.3, 0.3], [tFresh + 0.5, 0]]);
    CUT.update(t, showV, coat, hi); CUT.g.rotation.y = 0.16 * Math.sin((t - S[2]) * 0.25) - 0.08;
    const c = K(t, [[S[2], [0, 0.15, 8.9, 0, 0.1, 0]], [S[3], [0.1, 0.15, 7.2, 0, 0.1, 0]], [W(4, 'bitumen') + 0.6, [0.3, 0.1, 3.9, 0.1, -0.05, 0]], [tWhen + 0.2, [0.3, 0.05, 3.7, 0.1, -0.1, 0]], [LE[3] + 0.9, [0.2, 0.4, 10.5, 0, 0, 0]], [tMatch, [0.2, 0.4, 10.8, 0, 0, 0]]]);
    cam.position.set(c[0], c[1], c[2]); tgt.set(c[3], c[4], c[5]); cam.lookAt(tgt); cam.fov = 30;
    pill(0, 'Stones', 820, 520, fadeIO(t, S[2] + 0.25, tCoat - 0.2), 'q'); pill(1, 'Sand', 800, 760, fadeIO(t, S[2] + 1.2, tCoat - 0.1), 'q'); pill(2, 'Fine mineral', 760, 1000, fadeIO(t, S[2] + 2.1, tCoat), 'q');
    const lo = fadeIO(t, W(3, 'carry') - 0.25, W(3, 'The') + 0.35, 0.3); if (lo > 0) { const dy = 30 * (0.5 - 0.5 * Math.cos((t - W(3, 'carry')) * 5));
      fxHtml += `<g opacity="${lo.toFixed(2)}" transform="translate(540 ${150 + dy})"><path d="M-26 0 H26 V150 H62 L0 236 L-62 150 H-26 Z" fill="#e8622c" stroke="#fff6e6" stroke-width="8" stroke-linejoin="round"/><text x="0" y="-26" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="50" fill="#7a1420" stroke="#fff6e6" stroke-width="10" paint-order="stroke">LOAD</text></g>`; }
    pill(0, 'BITUMEN', 300, 560, fadeIO(t, W(4, 'bitumen'), tFresh + 0.2), 'dark'); pill(1, 'DARK BINDER', 330, 680, fadeIO(t, W(4, 'naturally'), tFresh + 0.2), 'dark');
    fade = Math.max(1 - clamp01((t - S[2]) / 0.3), clamp01((t - (tMatch - 0.25)) / 0.25));
  } else if (inRoll) {
    scene = ROL.scene; const u = K(t, [[rollA, 0], [rollB, 1]]), dx = -2.0 + 3.5 * (u * 0.9 + 0.1 * u * u);
    ROL.update(dx); cam.position.set(dx + 3.7, 1.15, 5.6); tgt.set(dx - 0.55, 0.42, 0); cam.lookAt(tgt); cam.fov = 30;
    const [ax, ay] = proj(tv.set(dx + 0.75, ROL.H0, 0.55)), [bx, by] = proj(tv.set(dx - 1.9, ROL.H1, -0.3));
    pill(0, 'Loose mix', Math.min(900, ax), ay + 130, fadeIO(t, S[5] + 0.8, S[6] - 0.2), 'q'); pill(1, 'Compacted', Math.max(190, bx), by - 150, fadeIO(t, W(6, 'compacts'), S[6] - 0.2), 'q');
    fade = 1 - clamp01((t - S[5]) / 0.25);
  } else {
    const c = camera(t); cam.position.set(c[0], c[1], c[2]); tgt.set(c[3], c[4], c[5]); cam.lookAt(tgt); cam.fov = c[6];
    const p = pose(t), p0 = pose(t - 0.13), p1 = pose(t - 0.26);
    p.sway = [(p.head[0] - p0.head[0]) * 1.6 + (p0.head[0] - p1.head[0]) * 0.8 - (p.hip[0] - p0.hip[0]) * 6, (p.head[1] - p0.head[1]) * 1.6 + (p.hip[1] - p0.hip[1]) * 8];
    santa.apply(p); STR.update(t);
    const sx = p.pos[0], sz = p.pos[2];
    STR.sun.target.position.set(sx, 0.6, sz); STR.sun.position.set(sx - 7, 10, sz + 5.5); STR.rim.target.position.set(sx, 1.2, sz); STR.rim.position.set(sx + 5, 4, sz - 5); STR.face.position.set(sx + 1.4, 1.7, sz + 3.2);
    // the sample: in the tray, or carried by the left hand
    const held = t >= tGrip && t < tPlace;
    if (held) { santa.root.updateMatrixWorld(true); gripG.matrixWorld.decompose(STR.sample.position, STR.sample.quaternion, hs); } else { STR.sample.position.copy(restP); STR.sample.quaternion.copy(restQ); }
    if (t < S[1]) fade = clamp01(1 - t / 0.35);
    if (t >= tMatch && t < S[4]) fade = clamp01(1 - (t - tMatch) / 0.25);
    if (t >= S[6] && t < S[7]) { const o = fadeIO(t, L[6] + 0.3, S[7] - 0.15); const names = ['Fresh asphalt', 'Weathered asphalt', 'Concrete'];
      sampW.forEach((v, i) => { const [x, y] = proj(tv.copy(v)); pill(i, names[i], Math.min(930, Math.max(150, x + (i - 1) * 36)), y + 78 + (i === 1 ? 62 : 0), o, 'q s'); }); capTop = 1560; }
    if (t >= S[7] && t < tHeatCut) { const u = t - S[7], o = fadeIO(t, S[7] + 0.2, tHeatCut - 0.05, 0.35); const heat = clamp01((t - W(8, 'sunlight')) / 2.2);
      let s = `<defs><linearGradient id="ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a0" stop-opacity="0"/><stop offset="0.25" stop-color="#ffd35a" stop-opacity="0.95"/><stop offset="1" stop-color="#ffb52e" stop-opacity="0.95"/></linearGradient>
        <radialGradient id="warm" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ff7a1c" stop-opacity="0.55"/><stop offset="1" stop-color="#ff7a1c" stop-opacity="0"/></radialGradient></defs>
        <ellipse cx="560" cy="1210" rx="620" ry="330" fill="url(#warm)" opacity="${(o * heat * 0.9).toFixed(2)}"/>`;
      for (let i = 0; i < 6; i++) { const ph = (u * 0.55 + i * 0.37) % 1, x0 = 60 + i * 130, y0 = 220 + ph * 620; s += `<g opacity="${(o * Math.sin(ph * Math.PI)).toFixed(2)}" transform="translate(${x0 + ph * 150} ${y0}) rotate(-14)"><rect x="-9" y="0" width="18" height="250" rx="9" fill="url(#ray)"/><path d="M-30 236 L0 296 L30 236 Z" fill="#ffb52e"/></g>`; }
      const th = 300 * heat; s += `<g opacity="${o.toFixed(2)}" transform="translate(930 760)"><rect x="-26" y="-330" width="52" height="390" rx="26" fill="#fff6e6" stroke="#7a1420" stroke-width="7"/><circle cx="0" cy="70" r="48" fill="#fff6e6" stroke="#7a1420" stroke-width="7"/><circle cx="0" cy="70" r="32" fill="#e8472c"/><rect x="-11" y="${(40 - th).toFixed(0)}" width="22" height="${(th + 20).toFixed(0)}" rx="11" fill="#e8472c"/></g>`;
      fxHtml += s; pill(0, 'Sunlight absorbed', 420, 330, fadeIO(t, W(8, 'absorbs'), tHeatCut - 0.05), 'q'); pill(1, 'Surface warms up', 520, 1500, fadeIO(t, W(8, 'heat') - 0.3, tHeatCut - 0.05), 'q'); capTop = 1660; }
    if (t >= tEndCut) endO = clamp01((t - tEndCut - 0.25) / 0.5);
  }
  pills.forEach(p => { if (!p._u) show(p, 0); });
  if ($('fx')._h !== fxHtml) { $('fx').innerHTML = fxHtml; $('fx')._h = fxHtml; }
  show($('end'), endO); $('end').style.transform = `translate(-50%,-50%) scale(${0.94 + 0.06 * sm(endO)})`;
  $('fade').style.opacity = fade; captions(t, inCut || inRoll ? 1500 : capTop);
  cam.updateProjectionMatrix();
  const street = scene === STR.scene; renderer.toneMappingExposure = street ? 0.92 : 1.0;
  rp.scene = scene; bokeh.scene = scene; bokeh.enabled = DOF && street && !(t < L[0]) && !(t >= S[6] && t < L[6]); bokeh.uniforms.focus.value = cam.position.distanceTo(tgt) - 0.1; bloom.strength = street ? 0.14 : 0.08;
  composer.render();
}
await document.fonts.ready;
for (const f of ['700 80px Fredoka', '600 40px Fredoka', '800 80px "Playfair Display"', 'italic 700 80px "Playfair Display"']) await document.fonts.load(f);
window.CUES = CUES; window.renderFrame = f => frame(f / FPS); window.renderTime = frame; window.DBG = { benchY, B, C, RD, boardW };
frame(+(q.get('t') || 0)); window.ready = true;
