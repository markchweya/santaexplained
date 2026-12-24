// 26 December short - "Which Surface Melts Ice Faster?"
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildSanta, V } from './santa.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildWorkshop, IMANI, TY, OAK, ALU, BH, BW, ICE, SW, SM, SH } from './workshop.js';
import { buildPerson } from './people.js';

const FPS = 24; const TM = await (await fetch('ep5/timing.json')).json(); const DUR = TM.dur;
const q = new URLSearchParams(location.search); const SC = +(q.get('s') || 1);
const canvas = document.getElementById('c'); canvas.width = 1080 * SC; canvas.height = 1920 * SC;
const stage = document.getElementById('stage'); stage.style.transform = `scale(${SC})`;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
const words = await (await fetch('ep5/words.json')).json();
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
const santa = buildSanta(); const WS = buildWorkshop(); WS.scene.add(santa.root); WS.scene.environment = env; WS.scene.environmentIntensity = 0.55;
const imani = buildPerson(IMANI); WS.scene.add(imani.g); imani.g.position.set(0.92, -0.08, -0.52);
const cam = new THREE.PerspectiveCamera(30, 1080 / 1920, 0.05, 300);
const rt = new THREE.WebGLRenderTarget(canvas.width, canvas.height, { samples: 4, type: THREE.HalfFloatType });
const composer = new EffectComposer(renderer, rt); composer.addPass(new RenderPass(WS.scene, cam));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(canvas.width, canvas.height), 0.08, 0.6, 1.7)); composer.addPass(new OutputPass());
const S = TM.S, L = TM.L, LE = TM.Lend;
const nrm = a => { const l = Math.hypot(...a); return a.map(x => x / l); }, add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], loc = w => [w[0], w[1] - 0.5, w[2]];
const OPEN = [0.1, 0.06, 0.06, 0.1, 0.15], POLE = [0.9, -0.5, -0.3];
const RREST = { pos: [-0.52, 0.2, 0.14], f: [0.12, -1, 0.3], n: [0.7, 0, -0.5], curl: [0.3, 0.28, 0.3, 0.34, 0.38], pole: [-0.7, -1, -0.35] };
const LREST = { pos: [0.52, 0.2, 0.14], f: [-0.12, -1, 0.3], n: [-0.7, 0, -0.5], curl: [0.3, 0.28, 0.3, 0.34, 0.38], pole: [0.7, -1, -0.35] };
const base = () => ({ pos: [0, 0, 0], rotY: 0, hip: [0, 0, 0], lean: [0, 0, 0], belly: 1, head: [0, 0, 0], eye: [0, 0], blink: 0, wide: 0, browL: 0, browR: 0, browIn: 0, smile: 0.35, mouth: REST, sway: [0, 0], bootR: [0, 0, 0, 0], bootL: [0, 0, 0, 0], R: RREST, L: LREST });

// ---------- cue times
const tSantaCut = L[0] - 0.25, tLower = S[1] + 0.3, tLand = S[1] + 1.5, tOpen = tLand + 0.25, tGone = tLand + 1.5;
const tTemp = W(2, 'same') - 0.2, tLapseA = S[2] + 0.5, tLapseB = LE[2] + 1.6;
const tTouchW = S[3] + 1.3, tLiftW = W(4, 'takes') - 0.5, tTouchM = W(4, 'takes') + 0.35, tLiftM = W(4, 'Same', 1) + 0.1, tFace = W(4, 'Santa') - 0.5;
export const CUES = { tLand, tOpen, tTemp, tLapseA, tLapseB, tTouchW, tTouchM, S, L, LE, dur: DUR };
const melt = t => K(t, [[tLapseA, 0], [tLapseB, 1]]);
const fP = nrm([0.5, -0.08, 0.86]), palm = (Sx) => ({ pos: loc(add3([Sx[0] - 0.02, TY + SH + 0.04, Sx[2] - 0.02], fP, -0.1)), f: fP, n: [0, -1, 0], curl: [0.12, 0.1, 0.1, 0.12, 0.16], pole: POLE });
const hover = (Sx) => { const p = palm(Sx); return { ...p, pos: add3(p.pos, [0, 0.09, -0.02]), curl: OPEN }; };
const BLK = [0.55, 0.32], SMP = [0.4, 0.5];     // head [yaw, pitch] towards the experiment / the touch samples

function pose(t) {
  const p = base(); p.belly = 1 + 0.012 * Math.sin(t * 1.8); p.hip = [0, 0.004 * Math.sin(t * 1.8), 0];
  if (t < S[1]) { // ---- 1 his eyes go from the oak-side cube to the metal-side cube, then to the viewer
    const tWhich = W(1, 'Which'), tEnd = LE[0];
    p.eye = K(t, [[0, [0.35, -0.3]], [L[0] - 0.1, [0.35, -0.3]], [L[0] + 0.15, [0.55, -0.3]], [tWhich - 0.5, [0.55, -0.3]], [tWhich - 0.25, [0, 0]]]);
    p.head = K(t, [[0, [0.4, 0.26, 0]], [L[0], [0.42, 0.26, 0]], [L[0] + 0.5, [0.56, 0.26, 0]], [tWhich - 0.35, [0.56, 0.26, 0]], [tWhich + 0.15, [0, 0.02, 0.05]], [tEnd + 0.6, [0, 0, 0.05]]]);
    p.browL = K(t, [[tWhich - 0.2, 0], [tWhich + 0.2, 1], [tEnd + 0.5, 0.7]]); p.browR = K(t, [[tWhich, 0], [tEnd, 0.2]]); p.smile = K(t, [[0, 0.3], [tEnd, 0.55], [tEnd + 0.6, 0.8]]);
    p.blink = blinkAt(t, [0.7, tWhich - 0.3, tEnd + 0.45]);
    p.R = K(t, [[tWhich - 0.2, RREST], [tWhich + 0.3, { pos: [-0.46, 0.4, 0.42], f: nrm([0.2, 0.4, 0.9]), n: nrm([0.1, 0.9, -0.4]), curl: OPEN, pole: [-0.8, -0.6, -0.2] }], [tEnd + 0.3, { pos: [-0.46, 0.4, 0.42], f: nrm([0.2, 0.4, 0.9]), n: nrm([0.1, 0.9, -0.4]), curl: OPEN, pole: [-0.8, -0.6, -0.2] }], [S[1], RREST]]);
  } else if (t < S[3]) { // ---- 2 and 3: he watches the placing and the melt (mostly off screen)
    p.head = [BLK[0], BLK[1], 0]; p.eye = [0.5, -0.3]; p.blink = blinkAt(t, [S[1] + 1.9, S[2] + 0.8, S[2] + 5]);
  } else { // ---- 4 palm on the wood, then on the metal; a small surprised lift when the metal takes heat faster
    const tSame = W(4, 'Same', 1), tSa = W(4, 'Santa'), tEnd = LE[3];
    p.L = K(t, [[S[3], LREST], [tTouchW - 0.45, hover(SW)], [tTouchW, palm(SW)], [tLiftW, palm(SW)], [tLiftW + 0.3, hover(SW)], [tTouchM - 0.3, hover(SM)], [tTouchM, palm(SM)], [tLiftM, palm(SM)], [tLiftM + 0.35, hover(SM)], [tLiftM + 1.3, LREST]]);
    p.lean = [K(t, [[S[3] + 0.4, 0], [tTouchW, 0.07], [tLiftM, 0.08], [tLiftM + 1.2, 0]]), 0, K(t, [[S[3] + 0.4, 0], [tTouchW, -0.05], [tLiftM, -0.07], [tLiftM + 1.2, 0]])];
    p.eye = K(t, [[S[3], [0, 0]], [S[3] + 0.3, [0.3, -0.5]], [tLiftW + 0.1, [0.3, -0.5]], [tLiftW + 0.3, [0.45, -0.5]], [tSame - 0.35, [0.45, -0.5]], [tSame - 0.1, [0, 0]]]);
    p.head = K(t, [[S[3], [0, 0, 0]], [S[3] + 0.6, [SMP[0] - 0.08, SMP[1], 0]], [tLiftW + 0.2, [SMP[0] - 0.08, SMP[1], 0]], [tTouchM, [SMP[0] + 0.06, SMP[1], 0]], [tSame - 0.25, [SMP[0] + 0.06, SMP[1], 0]], [tSame + 0.25, [0, 0.02, 0]], [tSa, [0, 0, 0.04]], [tEnd + 0.5, [0, -0.04, 0.04]]]);
    p.wide = 0.5 * pulse(t, tTouchM + 0.35, 0.9); p.browL = K(t, [[tTouchM, 0], [tTouchM + 0.35, 0.9], [tSame, 0.4], [tEnd, 0.6]]); p.browR = K(t, [[tTouchM, 0], [tTouchM + 0.35, 0.9], [tSame, 0.2], [tEnd, 0.5]]);
    p.smile = K(t, [[S[3], 0.35], [tSame, 0.5], [tEnd, 1]]); p.blink = blinkAt(t, [S[3] + 0.45, tLiftW + 0.2, tSame - 0.2, tSa - 0.2, tEnd + 0.7, tEnd + 2.1]);
  }
  p.mouth = lip(t); p.head = [p.head[0], p.head[1] - p.mouth.open * 0.02, p.head[2]]; return p;
}

const tv = V(), v3 = a => new THREE.Vector3(...a);
function imaniAct(t) {
  const show = t < S[3]; imani.g.visible = show; WS.X.visible = show; WS.Smp.visible = !show; if (!show) return;
  const m = WS.setMelt(melt(t)); const hold = 0.2, up = K(t, [[tLower, 0.2], [tLand, 0]]);
  const placed = t >= tOpen, rise = K(t, [[tOpen + 0.15, 0], [tGone, 1]]);
  [OAK, ALU].forEach((B, i) => { const iy = i ? m.yA : m.yO, restY = WS.yTop + ICE / 2;
    const cube = placed ? [B[0], iy, B[2]] : [B[0], restY + up, B[2]]; WS.ice[i].position.set(...cube);
    const tg = WS.tongs[i]; tg.visible = t < tGone + 0.3; tg.userData.open(K(t, [[tLand + 0.12, 0], [tOpen + 0.15, 1]]));
    const ty = (placed ? restY : restY + up) + hold + 0.42 * rise; tg.position.set(B[0], ty, B[2] - 0.5 * rise * 0.3); tg.rotation.x = -0.25 * rise;
    const h = imani.toLocal(tv.set(B[0], ty + 0.03, B[2] - 0.03 - 0.5 * rise * 0.3)); const rest = [i ? 0.2 : -0.2, 0.9, 0.2];
    imani.setHand(i, v3(K(t, [[tGone - 0.2, [h.x, h.y, h.z]], [tGone + 0.9, rest]])), [i ? 0.7 : -0.7, -0.6, -0.6]); });
  imani.turn(K(t, [[0, -0.1], [tSantaCut, -0.1], [tLower, 0], [tGone + 0.8, 0], [tTemp, 0.12], [S[2], 0.05]]), K(t, [[0, 0.3], [tGone + 0.5, 0.36], [S[2], 0.4]]));
  imani.look(0, -0.5); imani.blink(blinkAt(t, [1.3, 4.4, 7.9, tLand + 0.6, 13.2, 16.8, 20.3, 24.9, 28.5])); imani.brows(K(t, [[tLapseA, 0.2], [tLapseB, 0.8]]));
}

const mid = [(OAK[0] + ALU[0]) / 2, TY + 0.09, 0.2];
function camera(t) {
  const blocks = [mid[0], TY + 1.9, 2.75, mid[0], TY + 0.2, 0.15, 30], blocks2 = [mid[0], TY + 1.75, 2.5, mid[0], TY + 0.14, 0.15, 30];
  if (t < tSantaCut) return K(t, [[0, [mid[0], TY + 1.5, 3.3, mid[0], TY + 0.42, 0.1, 30]], [tSantaCut, [mid[0], TY + 1.45, 3.1, mid[0], TY + 0.42, 0.1, 30]]]);
  if (t < S[1]) return K(t, [[tSantaCut, [0.55, 1.42, 5.2, 0.36, 1.2, 0, 30]], [S[1], [0.5, 1.42, 4.9, 0.34, 1.21, 0, 30]]]);
  if (t < S[3]) return K(t, [[S[1], blocks], [S[2], blocks2], [S[3], blocks2]]);
  const a = [0.95, 1.36, 4.3, 0.34, 1.08, 0.2, 30], b = [0.9, 1.34, 4.0, 0.34, 1.08, 0.2, 30], c = [0.45, 1.4, 4.1, 0.12, 1.26, 0.1, 30];
  return K(t, [[S[3], a], [tLiftM, b], [tFace, b], [tFace + 1.0, c], [DUR, c]]);
}
const proj = v => { cam.updateMatrixWorld(); cam.updateProjectionMatrix(); const p = v.clone().project(cam); return [(p.x * 0.5 + 0.5) * 1080, (-p.y * 0.5 + 0.5) * 1920]; };

// ---------- DOM overlays
const $ = id => document.getElementById(id);
const show = (el, o) => { el.style.opacity = o; el.style.visibility = o <= 0.001 ? 'hidden' : 'visible'; };
const pill = (id, text, x, y, o, cls = 'q') => { const el = $(id); if (el._t !== text) { el.innerHTML = text; el._t = text; } el.className = 'pill ' + cls; el.style.left = x + 'px'; el.style.top = y + 'px'; show(el, o); };
const fio = (t, a, b, d = 0.3) => clamp01((t - a) / d) * clamp01((b - t) / d);
function overlay(t) {
  if (t < tTouchM + 0.25 || t > tLiftM + 0.2) return ''; const o = fio(t, tTouchM + 0.25, tLiftM + 0.2, 0.35); const [hx, hy] = proj(v3([SM[0], TY + SH + 0.02, SM[2]])); let h = '';
  for (let i = 0; i < 4; i++) { const ph = ((t - tTouchM) * 0.9 + i * 0.25) % 1, x = hx - 62 + i * 42, y = hy - 20 + ph * 120; h += `<g opacity="${(o * Math.sin(ph * Math.PI)).toFixed(2)}" transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><path d="M0 -50 L0 0" stroke="#ff7a2e" stroke-width="11" stroke-linecap="round"/><path d="M-18 -16 L0 8 L18 -16" fill="none" stroke="#ff7a2e" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></g>`; }
  return h;
}
const KEYW = /^(metal|colder|wood|ice|faster|same|temperature|warmer|melts|heat|hand|quickly|physics|direction|santa|explained)$/;
function captions(t, top) {
  const cap = $('cap'); let cur = null;
  for (let i = 0; i < words.length; i++) { const w = words[i], n = words[i + 1]; const end = n && n.start - w.end < 0.35 ? n.start : w.end + 0.22; if (t >= w.start - 0.02 && t < end) { cur = w; break; } }
  if (!cur) { show(cap, 0); return; }
  cap.textContent = cur.text; cap.className = KEYW.test(cur.text.toLowerCase().replace(/[^a-z-]/g, '')) ? 'key' : ''; show(cap, 1); cap.style.top = top + 'px'; cap.style.fontSize = (cur.text.length > 10 ? 80 : 104) + 'px';
}
const tgt = V();
function frame(t) {
  const c = camera(t); cam.position.set(c[0], c[1], c[2]); tgt.set(c[3], c[4], c[5]); cam.lookAt(tgt); cam.fov = c[6]; cam.updateProjectionMatrix();
  const p = pose(t), p0 = pose(t - 0.13); p.sway = [(p.head[0] - p0.head[0]) * 1.6, (p.head[1] - p0.head[1]) * 1.6]; santa.apply(p); imaniAct(t);
  const ov = overlay(t); if ($('fx')._h !== ov) { $('fx').innerHTML = ov; $('fx')._h = ov; }
  for (const id of ['p1', 'p2', 'p3', 'p4', 'end']) show($(id), 0);
  const inB = t >= S[1] && t < S[3], oL = proj(v3([OAK[0], TY + 0.02, OAK[2] + 0.3])), aL = proj(v3([ALU[0], TY + 0.02, ALU[2] + 0.3]));
  if (t < tSantaCut || inB) { const o = t < tSantaCut ? fio(t, 0.3, tSantaCut + 0.3) : 1, temp = t >= tTemp && t < S[2] + 0.3 ? '<small>20 °C</small>' : ''; pill('p1', 'Oak' + temp, oL[0], oL[1] + 40, o); pill('p2', 'Aluminium' + temp, aL[0], aL[1] + 40, o); }
  if (t >= tLapseA - 0.2 && t < S[3]) { const mins = Math.round(melt(t) * 8); pill('p3', `TIME-LAPSE &nbsp; ${mins} min`, 540, 300, fio(t, tLapseA - 0.2, S[3] + 0.3), 'dark'); }
  pill('p4', 'Heat flow (illustration)', 540, 380, fio(t, tTouchM + 0.3, tLiftM + 0.2));
  $('fade').style.opacity = clamp01(1 - t / 0.3); captions(t, 1500); composer.render();
}
await document.fonts.ready; for (const f of ['700 80px Fredoka', '600 40px Fredoka']) await document.fonts.load(f);
window.CUES = CUES; window.renderFrame = f => frame(f / FPS); window.renderTime = frame; frame(+(q.get('t') || 0)); window.ready = true;
