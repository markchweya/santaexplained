// 25 December short - "Why Does Wiping a Foggy Window Not Always Work?"
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildSanta, V } from './santa.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildVan, glassPoint, arcPx, GT } from './van.js';
import { buildPerson, AMINA } from './people.js';

const FPS = 24; const TM = await (await fetch('ep4/timing.json')).json(); const DUR = TM.dur;
const q = new URLSearchParams(location.search); const SC = +(q.get('s') || 1);
const canvas = document.getElementById('c'); canvas.width = 1080 * SC; canvas.height = 1920 * SC;
const stage = document.getElementById('stage'); stage.style.transform = `scale(${SC})`;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
const words = await (await fetch('ep4/words.json')).json();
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
const santa = buildSanta(); santa.root.scale.setScalar(0.8); const VAN = buildVan(); VAN.scene.add(santa.root); VAN.scene.environment = env; VAN.scene.environmentIntensity = 0.5;
const amina = buildPerson(AMINA); VAN.scene.add(amina.g);
const cam = new THREE.PerspectiveCamera(20, 1080 / 1920, 0.05, 300);
const rt = new THREE.WebGLRenderTarget(canvas.width, canvas.height, { samples: 4, type: THREE.HalfFloatType });
const composer = new EffectComposer(renderer, rt); composer.addPass(new RenderPass(VAN.scene, cam));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(canvas.width, canvas.height), 0.1, 0.6, 1.6)); composer.addPass(new OutputPass());
const S = TM.S, L = TM.L, LE = TM.Lend;
const RREST = { pos: [-0.5, 0.16, 0.2], f: [0.12, -1, 0.3], n: [0.7, 0, -0.5], curl: [0.3, 0.28, 0.3, 0.34, 0.38], pole: [-0.7, -1, -0.35] };
const LREST = { pos: [0.5, 0.16, 0.2], f: [-0.12, -1, 0.3], n: [-0.7, 0, -0.5], curl: [0.3, 0.28, 0.3, 0.34, 0.38], pole: [0.7, -1, -0.35] };
const SX = 0.36, SEAT = [SX, 0.16, -0.06]; 
const base = () => ({ pos: [...SEAT], rotY: 0, hip: [0, 0, 0], lean: [0, 0, 0], belly: 1, head: [0, 0, 0], eye: [0, 0], blink: 0, wide: 0, browL: 0, browR: 0, browIn: 0, smile: 0.35, mouth: REST, sway: [0, 0], bootR: [0, 0, 0, 0], bootL: [0, 0, 0, 0], R: RREST, L: LREST });

// ---------- cue times
const tReach = 0.25, tWipeA = 0.95, tWipeB = 2.25, tAway = 3.0;
const tBack = W(1, 'and'), tLater = S[1], tMacroA = S[1] + 1.2, tMacroB = W(2, 'It') - 0.25, tMerge = tMacroA + 1.5;
const tPressCut = W(3, 'Demisting') - 0.9, tPress = tPressCut + 0.75, tWide = WE(3, 'Demisting') + 0.5, tClear = S[3] - 0.3, tCU = S[3];
export const CUES = { tWipeA, tWipeB, tMerge, tMacroA, tMacroB, tPressCut, tPress, tWide, tClear, tCU, S, L, LE, dur: DUR };
const wipeU = t => K(t, [[tWipeA, 0], [tWipeB, 1]]);
const patch = t => K(t, [[tBack, 1], [S[1], 0.72], [S[1] + 2.0, 0.42], [W(2, 'It') + 2.5, 0.16], [S[2] + 2.5, 0.05]]);
const demist = t => K(t, [[tPress + 0.5, 0], [tWide + 0.4, 0.14], [tClear, 1]]);
const clothAt = t => { const [x, y] = arcPx(wipeU(t)); return glassPoint(x, y, 0.035); };

function pose(t) {
  const p = base(); p.belly = 1 + 0.012 * Math.sin(t * 1.8); p.hip = [0, 0.004 * Math.sin(t * 1.8), 0];
  if (t < S[1]) { // ---- 1 the wipe: his eyes follow the cloth's edge
    const tYou = W(1, 'You'), tIt = W(1, 'It'), tEnd = LE[0]; const cx = clothAt(t).x - SX, on = K(t, [[tWipeA - 0.15, 0], [tWipeA + 0.1, 1], [tWipeB + 0.25, 1], [tWipeB + 0.6, 0]]);
    p.eye = [cx * 1.4 * on, 0.25 * on]; p.head = K(t, [[0, [0, 0.03, 0]], [tWipeA, [-0.1, 0, 0]], [tWipeB, [0.16, -0.02, 0]], [tWipeB + 0.7, [0, 0, 0.03]], [tBack, [0, 0, 0.03]], [tBack + 0.5, [-0.08, 0.05, 0]], [tEnd + 0.6, [-0.05, 0.03, 0]]]);
    p.wide = 0.3 * on; p.browL = p.browR = K(t, [[tWipeB, 0], [tWipeB + 0.5, 0.7], [tIt, 0.5], [tBack, 0.1]]); p.browIn = K(t, [[tBack, 0], [tBack + 0.5, 0.6]]);
    p.smile = K(t, [[0, 0.3], [tWipeB + 0.5, 0.75], [tBack, 0.6], [tEnd, 0.3]]); p.blink = blinkAt(t, [0.4, tWipeB + 0.45, tIt + 1.0, tEnd + 0.5]);
    if (t > tBack) p.eye = K(t, [[tBack, [0, 0]], [tBack + 0.35, [-0.25, 0.3]], [tEnd, [-0.2, 0.25]], [tEnd + 0.4, [0, 0]]]);
  } else if (t < S[2]) { // ---- 2 watching the patch haze over: a small puzzled eyebrow lift
    const tIt = W(2, 'It'), tCool = W(2, 'cool'), tMoist = W(2, 'moist'), tEnd = LE[1];
    p.eye = K(t, [[S[1], [-0.2, 0.25]], [tIt, [-0.2, 0.25]], [tCool - 0.2, [-0.3, 0.4]], [tMoist - 0.2, [0.3, 0.1]], [tEnd, [0, 0]]]); p.head = K(t, [[S[1], [-0.05, 0.03, 0]], [tIt, [-0.06, 0.02, 0.05]], [tMoist, [0.05, 0, 0.05]], [tEnd + 0.4, [0, 0, 0]]]);
    p.browL = K(t, [[tIt - 0.3, 0], [tIt + 0.2, 1], [tEnd, 0.6]]); p.browR = 0.1; p.browIn = 0.4; p.smile = 0.25; p.blink = blinkAt(t, [S[1] + 0.6, tIt - 0.4, tMoist + 0.9]);
  } else if (t < S[3]) { // ---- 3 conditions remain; then the glass clears from the vents upward
    const tDem = W(3, 'Demisting'); p.eye = K(t, [[S[2], [0, 0]], [tDem - 0.6, [0, 0]], [tDem - 0.3, [-0.5, -0.45]], [tWide + 0.2, [-0.5, -0.45]], [tWide + 0.7, [0, -0.35]], [tClear - 1.2, [0, 0.1]], [tClear, [0, 0.15]]]);
    p.head = K(t, [[S[2], [0, 0, 0]], [tDem - 0.4, [0, 0, 0]], [tDem, [-0.3, 0.2, 0]], [tWide + 0.3, [-0.3, 0.2, 0]], [tWide + 1.0, [0, 0.12, 0]], [tClear, [0, -0.02, 0]]]);
    p.browIn = K(t, [[S[2], 0.4], [tWide, 0.2], [tClear, 0]]); p.browL = p.browR = K(t, [[tWide + 1, 0], [tClear, 0.6]]); p.smile = K(t, [[tWide, 0.25], [tClear, 0.7]]); p.blink = blinkAt(t, [S[2] + 0.8, tDem - 0.5, tWide + 0.85, tClear - 0.6]);
  } else { // ---- 4 he picks out the lodge, his chin lifts, and he settles back
    const tAir = W(4, 'Airflow'), tNot = W(4, 'not'), tSa = W(4, 'Santa'), tEnd = LE[3];
    p.eye = K(t, [[S[3], [0.1, 0.2]], [S[3] + 0.5, [0.1, 0.22]], [tAir - 0.25, [0.1, 0.22]], [tAir, [0, 0]]]);
    p.head = K(t, [[S[3], [0, 0, 0]], [S[3] + 0.5, [0.04, -0.14, 0]], [S[3] + 1.2, [0.04, -0.14, 0]], [tAir + 0.2, [0, 0, 0]], [tNot, [0, 0.02, 0]], [tNot + 0.35, [0.06, -0.03, 0.08]], [tSa, [0, 0, 0.04]], [tEnd + 0.5, [0, -0.04, 0.04]]]);
    p.lean = [K(t, [[S[3] + 1.0, 0.04], [S[3] + 1.8, -0.05]]), 0, 0]; p.belly = 1 + 0.03 * pulse(t, S[3] + 1.1, 0.8) + 0.012 * Math.sin(t * 1.8);
    p.browL = K(t, [[S[3], 0.6], [tAir, 0.3], [tNot, 0.3], [tNot + 0.3, 1], [tEnd, 0.6]]); p.browR = K(t, [[S[3], 0.6], [tAir, 0.3], [tEnd, 0.5]]);
    p.smile = K(t, [[S[3], 0.7], [tAir, 0.5], [tNot, 0.6], [tEnd, 1]]); p.blink = blinkAt(t, [S[3] + 0.75, tAir + 1.6, tSa - 0.15, tEnd + 0.6, tEnd + 2.2]);
  }
  p.mouth = lip(t); p.head = [p.head[0], p.head[1] - p.mouth.open * 0.02, p.head[2]]; return p;
}

const AC = [-0.5, -0.06, -0.04]; const v3 = (a) => new THREE.Vector3(...a), tv = V();
function aminaAct(t) {
  const lean = K(t, [[tReach, 0], [tWipeA, 1], [tWipeB, 1], [tAway + 0.5, 0]]);
  amina.g.position.set(AC[0] + 0.2 * lean, AC[1], AC[2] + 0.22 * lean); amina.g.rotation.set(0.12 * lean, 0, -0.14 * lean);
  const lap = [0.16, 0.9, 0.2], cl = amina.toLocal(clothAt(t).add(tv.set(0, 0, -0.05)));
  const hp = K(t, [[tReach, lap], [tWipeA, [cl.x, cl.y, cl.z]], [tWipeB + 0.15, [cl.x, cl.y, cl.z]], [tAway + 0.6, lap]]);
  amina.setHand(1, v3(hp), [0.5, -1, -0.5]); amina.setHand(0, v3(t > tPressCut - 0.4 && t < tWide + 0.6 ? [0.25, 0.98, 0.34] : [-0.14, 1.0, 0.34]), [-0.6, -1, -0.3]);
  const wiping = t > tReach + 0.3 && t < tAway;
  amina.turn(wiping ? K(t, [[tReach, 0], [tWipeA, 0.25], [tWipeB, 0.45], [tAway + 0.4, 0]]) : t >= S[3] ? 0 : K(t, [[S[1], 0], [S[1] + 0.6, 0.3], [W(3, 'Demisting') - 0.7, 0.3], [W(3, 'Demisting') - 0.3, 0.2], [tWide + 0.8, 0]]), wiping ? -0.1 : t > tPressCut - 0.4 && t < tWide + 0.4 ? 0.3 : 0);
  amina.look(wiping ? 0.5 : 0, wiping ? 0.4 : 0.1); amina.blink(blinkAt(t, [1.4, 3.6, 6.1, 9.8, 13.5, 17.2, 21.0, 24.3, 28.8, 32.5, 36.4, 40.2])); amina.brows(t > tClear - 0.5 ? 0.8 : 0.2);
  // the cloth travels with her hand: flat on the glass during the wipe
  VAN.cloth.visible = t > tReach && t < tAway + 0.6; if (VAN.cloth.visible) { amina.g.updateMatrixWorld(true); const hw = amina.arms[1].hand.getWorldPosition(tv); VAN.cloth.position.copy(hw).add(new THREE.Vector3(0, 0, 0.04)); const flat = K(t, [[tWipeA - 0.2, 0], [tWipeA, 1], [tWipeB + 0.1, 1], [tWipeB + 0.4, 0]]); VAN.cloth.rotation.set(GT - 0.7 * (1 - flat), 0, 0.3 * Math.sin(wipeU(t) * 3) + 0.4 * (1 - flat)); VAN.cloth.scale.set(1, 1, 1 + 1.2 * (1 - flat)); }
}

function camera(t) {
  const cu = [0.2, 1.48, 6.2, 0.2, 1.3, 0.6, 20];
  if (t < S[1]) return K(t, [[0, cu], [S[1], [0.22, 1.47, 5.9, 0.22, 1.3, 0.6, 20]]]);
  if (t < tPressCut) return K(t, [[S[1], [0.24, 1.46, 5.6, 0.24, 1.31, 0.6, 20]], [tPressCut, [0.26, 1.45, 5.3, 0.26, 1.31, 0.6, 20]]]);
  if (t < tWide) return K(t, [[tPressCut, [-0.9, -19.55, 3.3, 0.1, -20.02, 0.1, 28]], [tWide, [-0.85, -19.57, 3.1, 0.1, -20.02, 0.1, 28]]]);
  if (t < tCU) return K(t, [[tWide, [0, 1.75, 8.6, 0, 1.22, 0.6, 28]], [tCU, [0, 1.7, 8.0, 0, 1.22, 0.6, 28]]]);
  return K(t, [[tCU, [SX + 0.1, 1.45, 5.0, SX, 1.32, 0.3, 20]], [DUR, [SX + 0.08, 1.45, 4.7, SX, 1.33, 0.3, 20]]]);
}

// ---------- macro view of the droplets on the inside of the glass (SVG)
const rnd = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const DR = Array.from({ length: 200 }, () => ({ x: rnd() * 1080, y: rnd() * 1920, r: 8 + rnd() * rnd() * 34, g: 0.4 + rnd() * 0.6 }));
const drop = (x, y, rx, ry, o = 1) => `<g opacity="${o.toFixed(2)}"><ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="url(#dg)" stroke="rgba(255,255,255,.55)" stroke-width="2"/><ellipse cx="${(x - rx * 0.32).toFixed(1)}" cy="${(y - ry * 0.38).toFixed(1)}" rx="${(rx * 0.22).toFixed(1)}" ry="${(ry * 0.16).toFixed(1)}" fill="#fff" opacity=".9"/><ellipse cx="${x.toFixed(1)}" cy="${(y + ry * 0.55).toFixed(1)}" rx="${(rx * 0.5).toFixed(1)}" ry="${(ry * 0.2).toFixed(1)}" fill="#fff" opacity=".22"/></g>`;
function macro(t) {
  if (t < tMacroA || t >= tMacroB) return '';
  const u = t - tMacroA, grow = 1 + 0.08 * clamp01(u / 1.4); const m = clamp01((t - tMerge) / 0.3), run = Math.max(0, t - tMerge - 0.75);
  const yRun = 880 + 30 * m + 240 * run * run + 60 * run, cx = 548;
  let h = `<defs><radialGradient id="dg" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="#f4fbff" stop-opacity=".55"/><stop offset=".6" stop-color="#9fc0d8" stop-opacity=".35"/><stop offset="1" stop-color="#5f7f98" stop-opacity=".55"/></radialGradient>
   <linearGradient id="mb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b7388"/><stop offset=".55" stop-color="#7d5a58"/><stop offset="1" stop-color="#3f5547"/></linearGradient><filter id="bl"><feGaussianBlur stdDeviation="60"/></filter></defs>
   <rect width="1080" height="1920" fill="url(#mb)"/><circle cx="760" cy="900" r="420" fill="#b8322e" opacity=".55" filter="url(#bl)"/><circle cx="700" cy="560" r="230" fill="#f1e6d6" opacity=".5" filter="url(#bl)"/><rect width="1080" height="1920" fill="#dfe8ee" opacity=".2"/>`;
  if (run > 0) h += `<rect x="${cx - 40}" y="900" width="80" height="${(yRun - 900).toFixed(0)}" rx="40" fill="#3d5262" opacity=".28"/><rect x="${cx - 40}" y="900" width="80" height="${(yRun - 900).toFixed(0)}" rx="40" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2"/>`;
  for (const d of DR) { if (Math.hypot(d.x - cx, d.y - 880) < 190) continue; if (run > 0 && Math.abs(d.x - cx) < 66 + d.r && d.y > 880 && d.y < yRun + 30) continue; h += drop(d.x, d.y, d.r * grow, d.r * grow * 0.96, d.g); }
  if (m < 1) { const gap = 74 * (1 - clamp01(u / 1.45)) * (1 - m); h += drop(cx - 56 - gap / 2 + 34 * m, 880, 60 * grow, 58 * grow) + drop(cx + 50 + gap / 2 - 30 * m, 886, 48 * grow, 46 * grow); if (m > 0) h += drop(cx, 882, 84 * m + 14, 64 * m); }
  else { const st = clamp01(run / 0.5); h += drop(cx, yRun, 78 - 12 * st, 66 + 30 * st + 14 * Math.sin(clamp01((t - tMerge - 0.3) / 0.45) * Math.PI)); }
  return h;
}
const fio = (t, a, b, d = 0.3) => clamp01((t - a) / d) * clamp01((b - t) / d);
function overlay(t) {
  let h = macro(t); if (h) return h;
  if (t >= tWide + 0.2 && t < tWide + 3.0) { const o = fio(t, tWide + 0.2, tWide + 3.0, 0.4); // explanatory airflow arrows from the windscreen vents
    for (let i = 0; i < 5; i++) { const ph = ((t - tWide) * 0.6 + i * 0.21) % 1, x = 250 + i * 145, y = 1060 - ph * 300; h += `<g opacity="${(o * Math.sin(ph * Math.PI)).toFixed(2)}" transform="translate(${x} ${y.toFixed(0)})"><path d="M0 90 C-26 60 26 34 0 0" fill="none" stroke="#ffd35a" stroke-width="12" stroke-linecap="round"/><path d="M-24 22 L0 -12 L24 22" fill="none" stroke="#ffd35a" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></g>`; } }
  return h;
}

// ---------- DOM overlays
const $ = id => document.getElementById(id);
const show = (el, o) => { el.style.opacity = o; el.style.visibility = o <= 0.001 ? 'hidden' : 'visible'; };
const pill = (id, text, x, y, o, cls = 'q') => { const el = $(id); if (el._t !== text) { el.innerHTML = text; el._t = text; } el.className = 'pill ' + cls; el.style.left = x + 'px'; el.style.top = y + 'px'; show(el, o); };
const KEYW = /^(wipe|window|fog|clears|droplets|cool|glass|moist|air|vapour|condense|demisting|conditions|airflow|moisture|temperature|cloth|santa|explained)$/;
function captions(t, top) {
  const cap = $('cap'); let cur = null;
  for (let i = 0; i < words.length; i++) { const w = words[i], n = words[i + 1]; const end = n && n.start - w.end < 0.35 ? n.start : w.end + 0.22; if (t >= w.start - 0.02 && t < end) { cur = w; break; } }
  if (!cur) { show(cap, 0); return; }
  cap.textContent = cur.text.replace('...', '\u2026'); cap.className = KEYW.test(cur.text.toLowerCase().replace(/[^a-z-]/g, '')) ? 'key' : ''; show(cap, 1); cap.style.top = top + 'px'; cap.style.fontSize = (cur.text.length > 10 ? 80 : 104) + 'px';
}
const tgt = V();
function frame(t) {
  const c = camera(t); cam.position.set(c[0], c[1], c[2]); tgt.set(c[3], c[4], c[5]); cam.lookAt(tgt); cam.fov = c[6]; cam.updateProjectionMatrix();
  const p = pose(t), p0 = pose(t - 0.13); p.sway = [(p.head[0] - p0.head[0]) * 1.6, (p.head[1] - p0.head[1]) * 1.6]; santa.apply(p); aminaAct(t);
  VAN.setFog({ base: 0.8, wipe: wipeU(t), patch: patch(t), demist: demist(t) });
  VAN.setPress(K(t, [[tPressCut + 0.1, 0], [tPress - 0.12, 0.8], [tPress, 1], [tPress + 0.25, 1], [tPress + 0.5, 0.75], [tWide, 0.3]]), t >= tPress);
  const ov = overlay(t); if ($('fx')._h !== ov) { $('fx').innerHTML = ov; $('fx')._h = ov; }
  for (const id of ['p1', 'p2', 'p3', 'p4', 'end']) show($(id), 0);
  pill('p1', 'A little later', 540, 330, fio(t, tLater + 0.1, tMacroB + 1.2, 0.35));
  pill('p2', 'Cool glass', 250, 560, fio(t, W(2, 'cool') - 0.1, S[2] + 3.2)); pill('p3', 'Moist air inside', 760, 1130, fio(t, W(2, 'moist') - 0.1, S[2] + 3.2));
  pill('p4', 'Airflow (illustration)', 540, 640, fio(t, tWide + 0.3, tWide + 3.0));
  $('fade').style.opacity = clamp01(1 - t / 0.3); const inMacro = t >= tMacroA && t < tMacroB; $('vig').style.opacity = inMacro ? 0.6 : 1;
  captions(t, 1500); composer.render();
}
await document.fonts.ready; for (const f of ['700 80px Fredoka', '600 40px Fredoka']) await document.fonts.load(f);
window.CUES = CUES; window.renderFrame = f => frame(f / FPS); window.renderTime = frame; frame(+(q.get('t') || 0)); window.ready = true;
