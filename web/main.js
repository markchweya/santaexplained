import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildSanta, V } from './santa.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildVillage, buildCloud, buildGlobe, buildLandscape } from './world.js';

const FPS = 24; const TM = await (await fetch('timing.json')).json(); const DUR = TM.dur;
const q = new URLSearchParams(location.search); const SC = +(q.get('s') || 1);
const canvas = document.getElementById('c'); canvas.width = 1080 * SC; canvas.height = 1920 * SC;
const stage = document.getElementById('stage'); stage.style.transform = `scale(${SC})`;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;

const words = await (await fetch('words.json')).json();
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
const VIL = buildVillage(); VIL.scene.add(santa.root); VIL.scene.environment = env; VIL.scene.environmentIntensity = 0.3;
const CLD = buildCloud(); CLD.scene.environment = env; CLD.scene.environmentIntensity = 1;
const GLB = buildGlobe();
const LANDS = ['africa', 'asia', 'americas', 'australia', 'antarctica'].map(k => ({ k, ...buildLandscape(k) }));
const cam = new THREE.PerspectiveCamera(30, 1080 / 1920, 0.5, 600);
const AO = q.get('ao') !== '0';
const rt = new THREE.WebGLRenderTarget(canvas.width, canvas.height, { samples: 4, type: THREE.HalfFloatType });
const composer = new EffectComposer(renderer, rt);
const rp = new RenderPass(VIL.scene, cam); composer.addPass(rp);
const ao = new BokehPass(VIL.scene, cam, { focus: 4, aperture: 0.0016, maxblur: 0.006 }); composer.addPass(ao);
const bloom = new UnrealBloomPass(new THREE.Vector2(canvas.width, canvas.height), 0.3, 0.6, 1.7); composer.addPass(bloom);
composer.addPass(new OutputPass());

const T = { cloud: TM.cloud, desc: TM.desc, s4: TM.s4, s5: TM.s5, s6: TM.s6, s7: TM.s7, s8: TM.s8 };
const RREST = { pos: [-0.52, 0.2, 0.14], f: [0.12, -1, 0.3], n: [0.7, 0, -0.5], curl: [0.3, 0.28, 0.3, 0.34, 0.38], pole: [-0.7, -1, -0.35] };
const LREST = { pos: [0.52, 0.2, 0.14], f: [-0.12, -1, 0.3], n: [-0.7, 0, -0.5], curl: [0.3, 0.28, 0.3, 0.34, 0.38], pole: [0.7, -1, -0.35] };
const POINT = [0.85, 0, 1, 1, 1], OPEN = [0.1, 0.06, 0.06, 0.1, 0.15];
const base = () => ({ pos: [0, 0, 0], rotY: 0, hip: [0, 0, 0], lean: [0, 0, 0], belly: 1, head: [0, 0, 0], eye: [0, 0], blink: 0, wide: 0, browL: 0, browR: 0, browIn: 0, smile: 0.35, mouth: REST, sway: [0, 0], bootR: [0, 0, 0, 0], bootL: [0, 0, 0, 0], R: RREST, L: LREST });

const land5 = [W(5, 'Africa') - 0.12, W(5, 'Asia') - 0.1, W(5, 'the') - 0.05, W(5, 'Australia') - 0.1, W(5, 'of', 1) - 0.1, WE(5, 'Antarctica') + 0.12];
const globeIn = W(6, 'So') - 0.12, globeOut = W(6, 'But') - 0.2;
const tLand = W(7, 'proper') + 0.05;
export const CUES = { tLand, land5, globeIn, globeOut, drop: W(4, 'melts'), wave: WE(8, 'Explained') + 0.3, T, dur: DUR };

function pose(t) {
  const p = base();
  p.belly = 1 + 0.012 * Math.sin(t * 1.8);
  p.hip = [0.006 * Math.sin(t * 0.6), 0.004 * Math.sin(t * 1.8), 0];
  if (t < T.cloud) { // ---- S1 the question
    const tE = W(1, 'Ever'), tSnow = W(1, 'snow'), tRain = WE(1, 'rain'), tLets = W(1, "Let"), tCl = WE(1, 'cloud');
    const palm = { pos: [-0.27, 0.66, 0.47], f: [0.35, 0.12, 1], n: [0, 1, -0.1], curl: [0.15, 0.12, 0.12, 0.15, 0.2], pole: [-0.7, -1, -0.2] };
    const present = { pos: [-0.34, 0.74, 0.5], f: [0.05, 0.3, 1], n: [-0.25, 1, -0.2], curl: OPEN, pole: [-0.7, -1, -0.2] };
    p.R = K(t, [[0, palm], [tSnow - 0.25, palm], [tSnow + 0.45, present], [tRain + 0.25, present], [tLets + 0.5, palm]]);
    const point = { pos: [0.34, 1.12, 0.26], f: [0.04, 1, 0.08], n: [-0.3, 0, 1], curl: POINT, pole: [0.9, -0.5, -0.4] };
    p.L = K(t, [[0, LREST], [tLets - 0.2, LREST], [tLets + 0.45, point]]);
    p.head = K(t, [[0, [-0.32, 0.45, 0.05]], [tE - 0.05, [-0.32, 0.45, 0.05]], [tE + 0.4, [0, 0.02, 0.05]], [tSnow, [0, 0.02, 0.05]], [tSnow + 0.4, [-0.08, 0.06, -0.04]], [tRain + 0.2, [0, 0, 0]], [tLets + 0.05, [0, 0.02, 0]], [tLets + 0.65, [0.14, -0.45, 0]]]);
    p.eye = K(t, [[0, [-0.4, -0.5]], [tE - 0.2, [-0.4, -0.5]], [tE + 0.02, [0, 0]], [tLets - 0.1, [0, 0]], [tLets + 0.25, [0.12, 0.55]]]);
    p.browL = K(t, [[tE - 0.1, 0], [tE + 0.3, 1], [tRain, 0.8], [tRain + 0.4, 0.2], [tLets, 0.3], [tLets + 0.4, 1]]);
    p.browR = K(t, [[tLets, 0], [tLets + 0.4, 1]]);
    p.smile = K(t, [[0, 0.3], [tE, 0.45], [tCl, 0.5], [tCl + 0.4, 0.9]]);
    p.blink = blinkAt(t, [tE - 0.16, W(1, 'sometimes'), tRain + 0.3, tLets - 0.05]);
    p.lean = [K(t, [[tLets, 0], [tLets + 0.6, -0.06]]), 0, 0];
  } else if (t >= T.s4 && t < T.s5) { // ---- S4 journey to the ground
    const tIf = W(4, 'If'), tCold = W(4, 'cold'), tG = WE(4, 'ground'), tTh = W(4, 'Through'), tLayer = W(4, 'layer'), tAir = WE(4, 'air'), tEnd = WE(4, 'rain');
    const level = { pos: [-0.3, 0.66, 0.46], f: [0.55, 0, 0.85], n: [0, -1, 0], curl: [0.2, 0.05, 0.05, 0.05, 0.08], pole: [-0.9, -0.6, -0.2] };
    p.R = K(t, [[tCold - 0.55, RREST], [tCold - 0.05, level], [tG + 0.1, level], [tG + 0.7, RREST]]);
    const up = { pos: [0.4, 0.98, 0.4], f: [0.1, -0.2, 1], n: [-0.1, -1, -0.2], curl: POINT, pole: [0.9, -0.5, -0.3] }, dn = { pos: [0.4, 0.42, 0.46], f: [0.1, -0.75, 0.7], n: [-0.1, -0.7, -0.75], curl: POINT, pole: [0.9, -0.5, -0.3] };
    p.L = K(t, [[tTh - 0.3, LREST], [tTh + 0.35, up], [tLayer - 0.1, up], [tAir, dn], [tEnd, dn], [tEnd + 0.6, LREST]]);
    p.head = K(t, [[T.s4, [0.4, -0.28, 0.05]], [tIf - 0.35, [0.4, -0.28, 0.05]], [tIf + 0.1, [0.02, 0, 0]], [tLayer - 0.2, [0.02, 0, 0]], [tLayer + 0.4, [0.22, 0.1, 0]], [tAir, [0.22, 0.26, 0]], [tAir + 0.5, [0.03, 0.02, 0]]]);
    p.eye = K(t, [[T.s4, [0.3, 0.35]], [tIf - 0.5, [0.3, 0.35]], [tIf - 0.3, [0, 0]], [tLayer - 0.35, [0, 0]], [tLayer - 0.1, [0.4, 0.1]], [tAir - 0.1, [0.4, -0.4]], [tAir + 0.2, [0, 0]]]);
    p.browIn = K(t, [[tTh, 0], [tTh + 0.4, 0.5], [tEnd, 0.4], [tEnd + 0.4, 0]]);
    p.browL = p.browR = K(t, [[T.s4, 0.6], [tIf, 0.2], [tCold, 0.5], [tG, 0.1]]);
    p.blink = blinkAt(t, [tIf - 0.42, tG + 0.25, tAir + 0.12, tEnd + 0.5]);
    p.smile = K(t, [[tIf, 0.5], [tEnd, 0.4], [tEnd + 0.4, 0.75]]);
  } else if (t >= T.s5 && t < T.s6) { // ---- S5 not just European
    const tEu = W(5, 'European'), tIt = W(5, 'It'), back = land5[5];
    p.browL = K(t, [[tEu - 0.2, 0.1], [tEu + 0.2, 1], [tIt + 0.3, 0.9], [tIt + 0.7, 0.3]]); p.browR = K(t, [[tEu - 0.2, 0.1], [tEu + 0.2, 0.25]]);
    p.head = K(t, [[T.s5, [0, 0, 0]], [tEu - 0.2, [0, 0, 0]], [tEu + 0.25, [0.1, 0, 0.14]], [tIt, [0.1, 0, 0.14]], [tIt + 0.5, [0, 0, 0]], [back, [0, -0.02, 0]], [back + 0.25, [0, 0.2, 0]], [back + 0.55, [0, 0, 0]]]);
    p.smile = K(t, [[T.s5, 0.5], [tEu + 0.3, 0.85], [back, 0.9]]);
    p.blink = blinkAt(t, [tEu - 0.4, tIt - 0.05, back + 0.28]);
  } else if (t >= T.s6 && t < T.s7) { // ---- S6 why some places get more
    p.pos = [29.72, 0.08, 0.1]; p.rotY = 0.3;
    const tH = W(6, 'Higher'), tC = WE(6, 'colder'), tB = W(6, 'But'), tM = W(6, 'moisture'), tEnd = WE(6, 'air');
    p.L = { pos: [0.37, 0.4, 0.44], f: [0.5, 0, 0.86], n: [0, -1, 0], curl: [0.3, 0.25, 0.25, 0.3, 0.3], pole: [0.9, -0.6, -0.3] };
    const low = { pos: [-0.15, 0.3, 0.52], f: [0.85, 0.25, 0.4], n: [-0.2, 0.5, 0.9], curl: OPEN, pole: [-0.6, -1, 0] }, hi = { pos: [0.14, 0.44, 0.6], f: [0.8, 0.5, 0.25], n: [-0.3, 0.4, 0.9], curl: OPEN, pole: [-0.6, -1, 0] };
    const cloudH = { pos: [0.16, 0.52, 0.6], f: [0.6, 0.75, 0.25], n: [-0.6, 0.6, 0.6], curl: OPEN, pole: [-0.6, -1, 0] };
    p.R = K(t, [[T.s6, low], [tH - 0.1, low], [tH + 0.5, hi], [tC + 0.2, hi], [globeIn, low], [globeOut, low], [tM - 0.5, low], [tM, cloudH], [tEnd + 0.2, cloudH], [tEnd + 0.8, low]]);
    p.head = K(t, [[T.s6, [0.12, 0, 0]], [tH - 0.05, [0.12, 0, 0]], [tH + 0.4, [0.5, -0.05, 0]], [tC - 0.3, [0.5, -0.05, 0]], [tC + 0.1, [0, 0, 0]], [tM - 0.4, [0, 0, 0]], [tM + 0.1, [0.45, -0.18, 0]], [tEnd - 0.4, [0.45, -0.18, 0]], [tEnd, [0, 0, 0]]]);
    p.eye = K(t, [[T.s6, [0, 0]], [tH - 0.2, [0, 0]], [tH, [0.5, 0.1]], [tC - 0.45, [0.5, 0.1]], [tC - 0.2, [-0.25, 0]], [tM - 0.55, [-0.25, 0]], [tM - 0.3, [0.4, 0.3]], [tEnd - 0.55, [0.4, 0.3]], [tEnd - 0.3, [-0.25, 0]]]);
    p.browL = p.browR = K(t, [[tH, 0], [tH + 0.3, 0.8], [tC, 0.2], [tB, 0], [tB + 0.3, 0.2]]);
    p.browIn = K(t, [[tB - 0.1, 0], [tB + 0.3, 0.55], [tEnd, 0.4], [tEnd + 0.4, 0]]);
    p.blink = blinkAt(t, [tH - 0.15, tC - 0.3, globeOut + 0.25, tM - 0.4, tEnd - 0.42]);
    p.smile = K(t, [[tEnd, 0.4], [tEnd + 0.5, 0.8]]);
  } else if (t >= T.s7 && t < T.s8) { // ---- S7 the snowy entrance
    const tR = W(7, 'right'), tNot = W(7, 'not'), tAd = WE(7, 'address'), tAl = W(7, 'Although'), tEnd = WE(7, 'entrance');
    p.L = K(t, [[tNot - 0.3, LREST], [tNot + 0.2, { pos: [0.42, 0.52, 0.42], f: [0.5, 0.2, 0.85], n: [-0.2, 1, 0], curl: OPEN, pole: [0.8, -1, -0.2] }], [tAd, { pos: [0.42, 0.52, 0.42], f: [0.5, 0.2, 0.85], n: [-0.2, 1, 0], curl: OPEN, pole: [0.8, -1, -0.2] }], [tAd + 0.6, LREST]]);
    p.R = K(t, [[tR - 0.4, RREST], [tR, { pos: [-0.36, 0.62, 0.44], f: [-0.1, 0.6, 0.8], n: [0.4, 0.2, 1], curl: [0.2, 0.15, 0.2, 0.3, 0.4], pole: [-0.8, -1, -0.2] }], [tNot - 0.2, { pos: [-0.36, 0.62, 0.44], f: [-0.1, 0.6, 0.8], n: [0.4, 0.2, 1], curl: [0.2, 0.15, 0.2, 0.3, 0.4], pole: [-0.8, -1, -0.2] }], [tNot + 0.4, RREST]]);
    const lookFp = [-0.28, 0.5, 0];
    p.head = K(t, [[tNot - 0.1, [0, 0, 0]], [tNot + 0.3, [0.16, 0, 0.12]], [tAd + 0.1, [0.16, 0, 0.12]], [tAl - 0.05, [0, 0, 0]], [tAl + 0.35, [-0.15, 0.38, 0]], [tLand - 0.9, [-0.15, 0.38, 0]], [tLand - 0.5, [0, 0.05, 0]], [tLand + 0.75, [0, 0.05, 0]], [tLand + 1.2, lookFp], [tEnd + 0.05, lookFp], [tEnd + 0.5, [0, -0.03, 0.05]]]);
    p.eye = K(t, [[tAl - 0.2, [0, 0]], [tAl, [-0.2, -0.5]], [tLand - 1.05, [-0.2, -0.5]], [tLand - 0.8, [0, 0]], [tLand + 0.6, [0, 0]], [tLand + 0.85, [-0.3, -0.55]], [tEnd - 0.1, [-0.3, -0.55]], [tEnd + 0.15, [0, 0]]]);
    p.browL = K(t, [[tNot - 0.1, 0], [tNot + 0.3, 1], [tAd + 0.2, 0.9], [tAl, 0.1], [tEnd, 0.1], [tEnd + 0.4, 0.7]]); p.browR = K(t, [[tEnd, 0], [tEnd + 0.4, 0.7]]);
    p.smile = K(t, [[tNot, 0.4], [tNot + 0.4, 0.9], [tAl, 0.5], [tEnd, 0.6], [tEnd + 0.4, 1]]);
    p.blink = blinkAt(t, [tR - 0.5, tAl + 0.1, tLand - 0.92, tLand + 0.72, tEnd + 0.02]);
    p.bootR = K(t, [[tLand - 0.85, [0, 0, 0, 0]], [tLand - 0.42, [-0.03, 0.19, 0.24, -0.3]], [tLand - 0.07, [-0.05, 0.06, 0.52, 0.12]], [tLand, [-0.05, 0.0, 0.54, 0]], [tLand + 0.95, [-0.05, 0.0, 0.54, 0]], [tLand + 1.35, [-0.03, 0.14, 0.26, -0.15]], [tLand + 1.7, [0, 0, 0, 0]]]);
    const fwd = K(t, [[tLand - 0.5, 0], [tLand, 1], [tLand + 0.95, 1], [tLand + 1.6, 0]]);
    const shift = K(t, [[tLand - 1.3, 0], [tLand - 0.85, 1], [tLand - 0.2, 1], [tLand + 0.15, 0.25], [tLand + 0.9, 0.3], [tLand + 1.2, 1], [tLand + 1.75, 0]]);
    const settle = pulse(t, tLand, 0.35), ch = t > tEnd + 0.35 ? Math.sin((t - tEnd - 0.35) * 26) * Math.exp(-(t - tEnd - 0.35) * 3.2) : 0;
    p.hip = [0.075 * shift - 0.02 * fwd, -0.03 * settle + 0.012 * ch, 0.13 * fwd];
    p.lean = [0.05 * fwd + 0.02 * settle, 0, -0.05 * shift];
    p.belly = 1 + 0.03 * settle + 0.02 * ch + 0.012 * Math.sin(t * 1.8);
  } else if (t >= T.s8) { // ---- S8 the next question
    const tN = W(8, 'Next'), tWhy = W(8, 'why'), tBl = WE(8, 'black'), tIm = W(8, "I'm"), tEnd = WE(8, 'Explained');
    const fing = { pos: [-0.33, 0.96, 0.36], f: [0, 1, 0.05], n: [0.2, 0, 1], curl: POINT, pole: [-0.9, -0.6, -0.2] };
    const wv = Math.sin((t - tEnd - 0.55) * 9.5) * 0.4 * clamp01((t - tEnd - 0.5) * 4) * clamp01((tEnd + 2.3 - t) * 3);
    const wave = { pos: [-0.46 - wv * 0.05, 1.0, 0.3], f: [-0.15 + wv, 1, 0.1], n: [0.1, 0, 1], curl: [0.05, 0.03, 0.03, 0.05, 0.08], pole: [-0.9, -0.7, -0.2] };
    p.R = K(t, [[tN - 0.35, RREST], [tN + 0.05, fing], [tWhy + 0.1, fing], [tWhy + 0.6, RREST], [tEnd + 0.15, RREST], [tEnd + 0.6, wave], [99, wave]]);
    const offer = { pos: [0.34, 0.62, 0.52], f: [0.25, 0.2, 1], n: [-0.15, 1, -0.2], curl: OPEN, pole: [0.8, -1, -0.2] };
    p.L = K(t, [[tIm + 0.5, LREST], [tIm + 1.0, offer], [tEnd + 0.15, offer], [tEnd + 0.7, LREST]]);
    p.head = K(t, [[tN, [0, 0, 0]], [tWhy, [0, -0.03, 0]], [tWhy + 0.4, [0.1, 0, 0.2]], [tBl + 0.25, [0.1, 0, 0.2]], [tIm + 0.2, [0, 0, 0]], [tEnd + 0.4, [0, 0, 0]], [tEnd + 0.8, [-0.06, 0, -0.08]]]);
    p.browL = K(t, [[tN - 0.2, 0], [tN + 0.1, 0.7], [tWhy, 0.4], [tWhy + 0.3, 1], [tBl + 0.3, 1], [tIm, 0.2]]); p.browR = K(t, [[tN - 0.2, 0], [tN + 0.1, 0.7], [tWhy, 0.3], [tWhy + 0.3, -0.3], [tBl + 0.3, -0.3], [tIm, 0.2]]);
    p.smile = K(t, [[tN, 0.5], [tBl, 0.4], [tIm, 0.7], [tEnd, 0.8], [tEnd + 0.3, 1]]);
    p.blink = blinkAt(t, [tN - 0.3, tBl + 0.45, tIm + 1.4, tEnd + 0.35, tEnd + 2.6]);
  }
  p.mouth = lip(t);
  p.head = [p.head[0], p.head[1] - p.mouth.open * 0.02, p.head[2]];
  return p;
}

// ---------- cameras [px,py,pz, tx,ty,tz]
function camera(t) {
  if (t < T.cloud) { const tCl = WE(1, 'cloud');
    return K(t, [[0, [-0.22, 1.42, 1.55, -0.27, 1.16, 0.45]], [0.75, [-0.22, 1.42, 1.55, -0.27, 1.16, 0.45]], [2.3, [-0.05, 1.4, 4.45, -0.05, 1.3, 0]], [tCl + 0.1, [-0.05, 1.4, 4.45, -0.05, 1.3, 0]], [T.cloud, [-0.05, 1.5, 4.45, 0.1, 7, -3]]]); }
  if (t < T.s5) return [0.36, 1.27, 5.15, 0.36, 1.1, 0];
  if (t < T.s6) return K(t, [[T.s5, [0, 1.52, 3.7, 0, 1.45, 0]], [T.s6, [0, 1.52, 3.55, 0, 1.45, 0]]]);
  if (t < T.s7) return [30.2, 1.36, 6.5, 30.2, 1.18, 0];
  if (t < T.s8) { const tAl = W(7, 'Although'); return K(t, [[T.s7, [0, 1.36, 4.05, 0, 1.24, 0]], [tAl - 0.7, [0, 1.36, 4.0, 0, 1.24, 0]], [tAl + 0.9, [0.12, 1.12, 5.1, -0.04, 0.92, 0.1]]]); }
  return K(t, [[T.s8, [-0.05, 1.4, 4.45, -0.05, 1.3, 0]], [DUR, [-0.05, 1.4, 4.3, -0.05, 1.3, 0]]]);
}

// ---------- DOM overlays
const $ = id => document.getElementById(id);
const show = (el, o) => { el.style.opacity = o; el.style.visibility = o <= 0.001 ? 'hidden' : 'visible'; };
const KEYW = /^(snow|rain|cloud|clouds|vapour|ice|crystals|crystal|snowflake|six-sided|branches|cold|warmer|melts|european|africa|asia|americas|australia|antarctica|higher|colder|poles|moisture|conditions|boots|roads|black|santa|explained)$/;
function captions(t) {
  const cap = $('cap'); let cur = null;
  for (let i = 0; i < words.length; i++) { const w = words[i], n = words[i + 1]; const end = n && n.start - w.end < 0.35 ? n.start : w.end + 0.22; if (t >= w.start - 0.02 && t < end) { cur = w; break; } }
  if (!cur) { show(cap, 0); return; }
  cap.textContent = cur.text; cap.className = KEYW.test(cur.text.toLowerCase().replace(/[^a-z-]/g, '')) ? 'key' : ''; show(cap, 1);
  const len = cur.text.length; cap.style.fontSize = (len > 10 ? 88 : 104) + 'px';
}
const fadeIO = (t, a, b, d = 0.3) => clamp01((t - a) / d) * clamp01((b - t) / d);
function pill(el, text, x, y, o) { if (el._t !== text) { el.innerHTML = text; el._t = text; } el.style.left = x + 'px'; el.style.top = y + 'px'; show(el, o); el.style.transform = `translate(-50%,-50%) scale(${0.9 + 0.1 * Math.min(1, o * 1.5)})`; }
const flakeSvg = (x, y, s, o = 1, c = '#fff') => { let d = ''; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; d += `M${x},${y}L${(x + Math.cos(a) * s).toFixed(1)},${(y + Math.sin(a) * s).toFixed(1)}`; for (const sg of [-1, 1]) { const bx = x + Math.cos(a) * s * 0.6, by = y + Math.sin(a) * s * 0.6; d += `M${bx.toFixed(1)},${by.toFixed(1)}L${(bx + Math.cos(a + sg) * s * 0.32).toFixed(1)},${(by + Math.sin(a + sg) * s * 0.32).toFixed(1)}`; } } return `<path d="${d}" stroke="${c}" stroke-width="3.2" stroke-linecap="round" fill="none" opacity="${o.toFixed(2)}"/>`; };
const dropSvg = (x, y, s, o) => `<path d="M${x},${y - s} C${x + s * 0.9},${y + s * 0.2} ${x + s * 0.7},${y + s} ${x},${y + s} C${x - s * 0.7},${y + s} ${x - s * 0.9},${y + s * 0.2} ${x},${y - s}Z" fill="#3f8fe8" stroke="#fff" stroke-width="2" opacity="${o.toFixed(2)}"/>`;
function panel(t) {
  const el = $('panel'); const tIf = W(4, 'If'), tTh = W(4, 'Through'), tEnd = T.s5;
  const o = fadeIO(t, tIf + 0.15, tEnd + 0.3, 0.4); show(el, o); if (o <= 0) return;
  const A = clamp01((t - tIf - 0.5) / 0.5), B = clamp01((t - tTh + 0.1) / 0.5);
  let s = `<svg viewBox="0 0 490 860" width="490" height="860" font-family="Fredoka" font-weight="700" text-anchor="middle">
  <defs><linearGradient id="cold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a8fe0"/><stop offset="1" stop-color="#9cc4f5"/></linearGradient>
  <linearGradient id="warm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a8fe0"/><stop offset="0.36" stop-color="#8fb4ee"/><stop offset="0.5" stop-color="#ffb37a"/><stop offset="1" stop-color="#ff8f5a"/></linearGradient></defs>
  <g opacity="${A}"><rect x="30" y="190" width="200" height="540" rx="24" fill="url(#cold)"/><text x="130" y="700" font-size="30" fill="#fff">COLD AIR</text></g>
  <g opacity="${B}"><rect x="260" y="190" width="200" height="540" rx="24" fill="url(#warm)"/><text x="360" y="250" font-size="26" fill="#fff">COLD AIR</text><text x="360" y="700" font-size="30" fill="#fff">WARM LAYER</text>
  <line x1="260" y1="440" x2="460" y2="440" stroke="#fff" stroke-width="3" stroke-dasharray="8 8" opacity="0.8"/></g>
  <g fill="#fff" stroke="#c9cfe8" stroke-width="3"><ellipse cx="150" cy="120" rx="95" ry="52"/><ellipse cx="250" cy="96" rx="110" ry="66"/><ellipse cx="350" cy="122" rx="95" ry="50"/><rect x="90" y="110" width="320" height="64" rx="32" stroke="none"/></g>
  <text x="245" y="132" font-size="32" fill="#3b5fae">COLD CLOUD</text>`;
  for (let i = 0; i < 4; i++) {
    const ph = ((t * 0.3 + i * 0.25) % 1), y = 200 + ph * 500, wob = Math.sin(t * 2 + i * 2) * 10;
    if (A > 0) s += flakeSvg(80 + i * 34 + wob, y, 20, A * Math.min(1, (1 - ph) * 6, ph * 8));
    if (B > 0) { const ph2 = ((t * 0.3 + i * 0.25 + 0.12) % 1), y2 = 200 + ph2 * 500, k = clamp01((y2 - 440) / 70); const x2 = 310 + i * 34 + wob * (1 - k); const al = B * Math.min(1, (1 - ph2) * 6, ph2 * 8);
      if (k < 1) s += flakeSvg(x2, y2, 20 * (1 - k * 0.5), al * (1 - k)); if (k > 0) s += dropSvg(x2, y2, 15, al * k); }
  }
  s += `<g opacity="${A}"><rect x="50" y="752" width="160" height="72" rx="36" fill="#2f86e0"/><text x="130" y="802" font-size="40" fill="#fff">SNOW</text></g>
  <g opacity="${B}"><rect x="280" y="752" width="160" height="72" rx="36" fill="#ff7a45"/><text x="360" y="802" font-size="40" fill="#fff">RAIN</text></g></svg>`;
  el.innerHTML = s;
}
const proj = v => { const p = v.clone().project(cam); return [(p.x * 0.5 + 0.5) * 1080, (-p.y * 0.5 + 0.5) * 1920]; };

// ---------- frame
const tv = V(), tgt = V();
function frame(t) {
  let scene = VIL.scene; const c = camera(t); cam.fov = 30;
  const ui = { lbl: 0, lbl2: 0, end: 0, cold: 0, moist: 0, cloudIll: 0, fade: 0 };
  let inCloud = t >= T.cloud && t < T.s4, land = -1, globe = t >= globeIn && t < globeOut;
  if (t >= land5[0] && t < land5[5]) for (let i = 0; i < 5; i++) if (t >= land5[i] && t < land5[i + 1]) land = i;

  if (inCloud) {
    scene = CLD.scene;
    const L3 = TM.L[2]; const a = K(t, [[T.cloud, 0.03], [T.cloud + 1.5, 0.1], [L3 - 0.3, 1]]), b = K(t, [[T.cloud + 1.0, 0], [L3 - 0.2, 0.36], [T.desc - 0.4, 1]]);
    const sc = 1 / (1 + 2.3 * sm(b));
    const fall = K(t, [[T.desc - 0.1, 0], [T.s4, 5]]);
    CLD.crystal.scale.setScalar(sc); CLD.crystal.rotation.set(-0.22 + 0.06 * Math.sin(t * 0.5), 0.25 * Math.sin(t * 0.33), t * 0.05);
    const drop = K(t, [[T.desc, 0], [T.s4 + 0.05, 1]]); CLD.crystal.position.set(0.15 * drop, -3.4 * drop * drop, 2.2 * drop);
    const vap = K(t, [[W(2, 'water') - 0.3, 0], [W(2, 'water') + 0.5, 1], [T.desc - 0.3, 0.9], [T.desc + 0.5, 0]]);
    CLD.update(t, a, b, (0.04 + 0.1 * a + 1.6 * sm(b)) * sc, vap, fall);
    const ang = K(t, [[L3 - 0.3, 0], [(L3 + T.desc) / 2, -0.55], [T.desc, 0.5]]), dist = K(t, [[T.cloud, 6.5], [L3 - 0.3, 4.0], [L3 + 1.5, 4.6]]);
    cam.position.set(Math.sin(ang) * dist, 0.25 + 0.2 * Math.sin(ang), Math.cos(ang) * dist); cam.lookAt(0, 0, 0);
    ui.lbl = fadeIO(t, W(2, 'water') + 0.3, L3 - 0.4, 0.35); pill($('lbl'), 'Water vapour <small>invisible gas</small>', 540, 380, ui.lbl);
    ui.lbl2 = fadeIO(t, W(3, 'six') - 0.4, T.desc + 0.2, 0.35); pill($('lbl2'), 'Many snow crystals have<br>sixfold symmetry', 540, 330, ui.lbl2); $('lbl2').style.textAlign = 'center'; $('lbl2').style.lineHeight = '1.15';
    ui.fade = Math.max(1 - clamp01((t - T.cloud) / 0.6), 0);
  } else if (land >= 0) {
    const L = LANDS[land]; scene = L.scene; const u = (t - land5[land]) / (land5[land + 1] - land5[land]);
    const y0 = L.H(0, 12) + [2.2, 3, 2.6, 2, 1.8][land];
    cam.position.set(-3 + u * 2.2, y0, 16 - u * 2.5); cam.lookAt(0, y0 + [7, 11.5, 9, 3.2, 3][land], -40); cam.fov = 42;
    const names = ['North Africa <small>Atlas Mountains</small>', 'Asia <small>Himalayas</small>', 'The Americas <small>Andes</small>', 'Australia <small>Snowy Mountains</small>', 'Antarctica <small>the ice sheet</small>'];
    ui.lbl = clamp01(u * 8) * clamp01((1 - u) * 14); pill($('lbl'), names[land], 540, 300, ui.lbl);
  } else if (globe) {
    scene = GLB.scene; const u = (t - globeIn) / (globeOut - globeIn);
    GLB.update(t, clamp01(u * 3)); cam.position.set(0, 0.3, 13.5 - u * 0.6); cam.lookAt(0, 0, 0);
    ui.lbl = clamp01(u * 5 - 0.6) * clamp01((1 - u) * 12);
  } else {
    cam.position.set(c[0], c[1], c[2]); tgt.set(c[3], c[4], c[5]); cam.lookAt(tgt);
    const p = pose(t), p0 = pose(t - 0.13), p1 = pose(t - 0.26);
    p.sway = [(p.head[0] - p0.head[0]) * 1.6 + (p0.head[0] - p1.head[0]) * 0.8 - (p.hip[0] - p0.hip[0]) * 6, (p.head[1] - p0.head[1]) * 1.6 + (p.hip[1] - p0.hip[1]) * 8];
    santa.apply(p);
    VIL.key.target.position.set(p.pos[0], 0.8, 0); VIL.key.position.set(p.pos[0] - 3, 7, 6);
    VIL.rim.target.position.set(p.pos[0], 1.2, 0); VIL.rim.position.set(p.pos[0] + 4, 5, -6);
    VIL.face.position.set(p.pos[0] + 1.1, 1.9, 2.8);
    VIL.snow(t, p.pos[0] > 10 ? 30 : 0);
    // hero snowflake
    const h = VIL.hero; h.visible = false;
    if (t < T.cloud) { h.visible = true; const bp = p.R.pos; const palm = [bp[0] + 0.02, 0.5 + bp[1] + 0.045, bp[2] + 0.085];
      const u = clamp01((t + 0.5) / 1.0); const e = 1 - (1 - u) ** 2; h.position.set(palm[0] + (1 - e) * 0.12 + Math.sin(t * 5) * 0.02 * (1 - e), palm[1] + (1 - e) * 0.62, palm[2]);
      h.rotation.set(-1.15 * e - 0.2, t * 1.2 * (1 - e), 0.4); h.scale.setScalar(0.03 * (1 - 0.55 * clamp01((t - 3) / 5))); }
    else if (t >= T.s4 && t < T.s4 + 2.6) { h.visible = true; const u = t - T.s4; h.position.set(0.62 + Math.sin(u * 2.2) * 0.1, 2.25 - u * 0.95, 1.6); h.rotation.set(u * 0.9, u * 1.3, 0.3); h.scale.setScalar(0.055); }
    // footprint & snow puff
    VIL.fp.visible = t >= tLand && t < T.s8; VIL.fp.position.set(-0.25, 0, 0.63); VIL.fp.rotation.y = 0.12;
    VIL.puffs.forEach((s, i) => { const u = (t - tLand) / 0.55; const a = i / VIL.puffs.length * 6.283; s.material.opacity = u > 0 && u < 1 ? 0.75 * (1 - u) : 0; s.position.set(-0.25 + Math.cos(a) * (0.16 + u * 0.22), 0.04 + u * 0.14 * (1 + (i % 3) * 0.4), 0.63 + Math.sin(a) * (0.24 + u * 0.22)); s.scale.setScalar(0.1 + u * 0.14); });
    // visible breath on an exhale between sentences
    { const tb = WE(1, 'rain') + 0.1, u = (t - tb) / 1.1; VIL.breath.material.opacity = u > 0 && u < 1 ? 0.2 * Math.sin(u * Math.PI) : 0; VIL.breath.position.set(0.02, 1.36 + u * 0.1, 0.5 + u * 0.22); VIL.breath.scale.setScalar(0.16 + u * 0.3); }
    if (t < T.cloud) ui.fade = clamp01((t - (T.cloud - 0.45)) / 0.45);
    if (t >= T.s6 && t < T.s7) { const [px, py] = proj(VIL.peak);
      const tC = W(6, 'colder'), tM = W(6, 'moisture'), tB = W(6, 'But');
      const vis = clamp01((t - W(6, 'often')) / 0.3);
      $('tagCold').style.left = '300px'; $('tagCold').style.top = '330px'; $('tagMoist').style.left = '730px'; $('tagMoist').style.top = '330px';
      $('tagCold').className = 'tag cold' + (t > tC ? ' on' : ''); $('tagMoist').className = 'tag moist' + (t > tM ? ' on' : '');
      ui.cold = vis * (t > tC ? 1 : 0.55); ui.moist = vis * (t > tM ? 1 : 0.5);
      const ci = clamp01((t - tB) / 0.5); ui.cloudIll = ci; const el = $('cloudIll'); el.style.left = (px - 150) + 'px'; el.style.top = (py - 250 - 8 * Math.sin(t * 1.5)) + 'px';
      let s = `<svg width="300" height="230" viewBox="0 0 300 230"><g fill="#fff" stroke="#7a1420" stroke-width="5"><ellipse cx="90" cy="80" rx="62" ry="40"/><ellipse cx="160" cy="62" rx="72" ry="50"/><ellipse cx="225" cy="84" rx="56" ry="36"/></g><rect x="60" y="72" width="190" height="42" rx="21" fill="#fff"/>`;
      for (let i = 0; i < 5; i++) { const ph = (t * 0.55 + i * 0.2) % 1; s += flakeSvg(84 + i * 34, 130 + ph * 85, 11, Math.min(1, (1 - ph) * 4, ph * 6)); }
      el.innerHTML = s + '</svg>'; }
    
  }
  if (globe) { const u = (t - globeIn) / (globeOut - globeIn); pill($('lbl'), 'Colder near the poles', 540, 330, clamp01(u * 5 - 0.6) * clamp01((1 - u) * 12)); }
  else if (!inCloud && land < 0) show($('lbl'), 0);
  if (!inCloud) show($('lbl2'), 0);
  show($('tagCold'), ui.cold); show($('tagMoist'), ui.moist); show($('cloudIll'), ui.cloudIll);
  show($('end'), ui.end); $('end').style.transform = `translate(-50%,-50%) scale(${0.92 + 0.08 * sm(ui.end)})`;
  $('fade').style.opacity = ui.fade;
  if (t >= T.s4 - 0.01 && t < T.s5 + 0.01 && t < T.s5) panel(t); else show($('panel'), 0);
  captions(t);
  cam.updateProjectionMatrix();
  renderer.toneMappingExposure = scene === CLD.scene ? 0.8 : 0.95;
  rp.scene = scene; ao.scene = scene; ao.enabled = AO && scene === VIL.scene; ao.uniforms.focus.value = cam.position.distanceTo(tgt) - 0.1; bloom.strength = scene === VIL.scene ? 0.3 : scene === CLD.scene ? 0.14 : 0.12;
  composer.render();
}
await document.fonts.ready;
for (const f of ['700 80px Fredoka', '600 40px Fredoka', '800 80px "Playfair Display"', 'italic 700 80px "Playfair Display"']) await document.fonts.load(f);
window.CUES = CUES; window.renderFrame = f => frame(f / FPS); window.renderTime = frame;
frame(+(q.get('t') || 0)); window.ready = true;
