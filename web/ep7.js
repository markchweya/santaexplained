// 28 December short - "Can a Wet Finger Touch a Bubble?"
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildSanta, V } from './santa.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildGlasshouse, JULES, TY, FR, FC, TRAY, SURF } from './glasshouse.js';
import { buildPerson } from './people.js';

const FPS = 24; const TM = await (await fetch('ep7/timing.json')).json(); const DUR = TM.dur;
const q = new URLSearchParams(location.search); const SC = +(q.get('s') || 1);
const canvas = document.getElementById('c'); canvas.width = 1080 * SC; canvas.height = 1920 * SC;
const stage = document.getElementById('stage'); stage.style.transform = `scale(${SC})`;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
const words = await (await fetch('ep7/words.json')).json();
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
const santa = buildSanta(); const GH = buildGlasshouse(); GH.scene.add(santa.root); GH.scene.environment = env; GH.scene.environmentIntensity = 0.55;
const jules = buildPerson(JULES); GH.scene.add(jules.g); jules.g.position.set(0.7, -0.06, -0.58);
const cam = new THREE.PerspectiveCamera(26, 1080 / 1920, 0.05, 300);
const rt = new THREE.WebGLRenderTarget(canvas.width, canvas.height, { samples: 4, type: THREE.HalfFloatType });
const composer = new EffectComposer(renderer, rt); composer.addPass(new RenderPass(GH.scene, cam));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(canvas.width, canvas.height), 0.08, 0.6, 1.7)); composer.addPass(new OutputPass());
const S = TM.S, L = TM.L, LE = TM.Lend;
const nrm = a => { const l = Math.hypot(...a); return a.map(x => x / l); };
const OPEN = [0.1, 0.06, 0.06, 0.1, 0.15];
const RREST = { pos: [-0.52, 0.2, 0.14], f: [0.12, -1, 0.3], n: [0.7, 0, -0.5], curl: [0.3, 0.28, 0.3, 0.34, 0.38], pole: [-0.7, -1, -0.35] };
const LREST = { pos: [0.52, 0.2, 0.14], f: [-0.12, -1, 0.3], n: [-0.7, 0, -0.5], curl: [0.3, 0.28, 0.3, 0.34, 0.38], pole: [0.7, -1, -0.35] };
const base = () => ({ pos: [0, 0, 0], rotY: 0, hip: [0, 0, 0], lean: [0, 0, 0], belly: 1, head: [0, 0, 0], eye: [0, 0], blink: 0, wide: 0, browL: 0, browR: 0, browIn: 0, smile: 0.35, mouth: REST, sway: [0, 0], bootR: [0, 0, 0, 0], bootL: [0, 0, 0, 0], R: RREST, L: LREST });

// ---------- cue times
const tPop = W(1, 'pop') + 0.12, tSantaCut = W(1, 'But') - 0.3, tLiftA = S[1] + 0.4, tLiftB = S[1] + 1.5, tNow = W(2, 'Now'), tDipIn = W(2, 'wet') + 0.75, tDipOut = W(2, 'bubble') + 0.2, tUp = tDipOut + 0.7, tDrop = tUp + 0.9, tHit = tDrop + 0.14;
const tTouch = L[2] + 1.6, tIn = tTouch + 1.0, tEase = LE[2] - 1.2;
const tExam = S[3] + 0.9, tPalm = W(4, 'condition') - 0.2, tTray = W(4, 'not') - 0.2, tNod = tTray + 0.9, tFace = W(4, 'Santa') - 0.45;
export const CUES = { tPop, tLiftA, tDipIn, tDipOut, tDrop, tHit, tTouch, tIn, tNod, S, L, LE, dur: DUR };
const FILM = [0.55, 0.3];        // head [yaw, pitch] towards the film frame

function pose(t) {
  const p = base(); p.belly = 1 + 0.012 * Math.sin(t * 1.8); p.hip = [0, 0.004 * Math.sin(t * 1.8), 0];
  if (t < S[1]) { // ---- 1 his eyes flick to the break; the head follows a little; then the question to the viewer
    const tBut = W(1, 'But'), tEnd = LE[0];
    p.eye = K(t, [[0, [0.45, -0.25]], [tPop, [0.45, -0.25]], [tPop + 0.1, [0.6, -0.4]], [tBut - 0.2, [0.6, -0.4]], [tBut + 0.05, [0, 0]]]);
    p.head = K(t, [[0, [FILM[0], FILM[1], 0]], [tPop + 0.1, [FILM[0], FILM[1], 0]], [tPop + 0.45, [FILM[0] + 0.07, FILM[1] + 0.05, 0]], [tBut - 0.1, [FILM[0] + 0.07, FILM[1] + 0.05, 0]], [tBut + 0.4, [0, 0.02, 0.05]], [tEnd + 0.6, [0, 0, 0.05]]]);
    p.wide = 0.6 * pulse(t, tPop + 0.3, 0.7); p.browL = K(t, [[tPop, 0], [tPop + 0.25, 0.8], [tBut, 0.4], [tBut + 0.4, 1], [tEnd + 0.5, 0.7]]); p.browR = K(t, [[tPop, 0], [tPop + 0.25, 0.8], [tBut, 0.1], [tEnd, 0.2]]);
    p.smile = K(t, [[tBut, 0.3], [tEnd, 0.6], [tEnd + 0.6, 0.8]]); p.blink = blinkAt(t, [0.6, tPop + 0.55, tBut - 0.15, tEnd + 0.5]);
  } else if (t < S[3]) { p.head = [FILM[0], FILM[1], 0]; p.eye = [0.45, -0.3]; p.blink = blinkAt(t, [S[1] + 1.2, 12.0, 16.6, 21.0, 26.4, 30.5]);
  } else { // ---- 4 he studies his own fingertip, turns the palm up, looks to the tray, waits for the nod, then smiles
    const tSa = W(4, 'Santa'), tEnd = LE[3];
    const exam = { pos: [0.27, 0.5, 0.46], f: nrm([-0.2, 0.85, 0.45]), n: nrm([0, 0.3, -0.95]), curl: [0.5, 0.05, 0.85, 0.9, 0.9], pole: [0.85, -0.7, -0.2] }, palmUp = { pos: [0.33, 0.36, 0.5], f: nrm([-0.1, 0.12, 1]), n: [0, 1, 0], curl: OPEN, pole: [0.85, -0.7, -0.2] }, reach = { pos: [0.46, 0.4, 0.5], f: nrm([0.5, -0.1, 0.85]), n: nrm([0, 1, 0]), curl: [0.3, 0.1, 0.5, 0.6, 0.6], pole: [0.85, -0.7, -0.2] };
    p.L = K(t, [[S[3] + 0.2, LREST], [tExam, exam], [tPalm - 0.3, exam], [tPalm + 0.3, palmUp], [tTray, palmUp], [tTray + 0.5, reach], [tNod + 0.7, reach], [tFace + 0.6, LREST]]);
    p.eye = K(t, [[S[3], [0.45, -0.3]], [S[3] + 0.3, [0.2, -0.5]], [L[3] - 0.25, [0.2, -0.5]], [L[3], [0, 0]], [tPalm - 0.3, [0, 0]], [tPalm - 0.1, [0.2, -0.55]], [tTray - 0.1, [0.2, -0.55]], [tTray + 0.1, [0.5, -0.4]], [tFace - 0.25, [0.5, -0.4]], [tFace, [0, 0]]]);
    p.head = K(t, [[S[3], [FILM[0], FILM[1], 0]], [tExam, [0.14, 0.3, 0.05]], [L[3] - 0.15, [0.14, 0.3, 0.05]], [L[3] + 0.3, [0, 0.03, 0]], [tPalm - 0.2, [0, 0.03, 0]], [tPalm + 0.2, [0.14, 0.32, 0]], [tTray, [0.14, 0.32, 0]], [tTray + 0.4, [0.5, 0.32, 0]], [tFace - 0.15, [0.5, 0.32, 0]], [tFace + 0.35, [0, 0, 0.04]], [tEnd + 0.5, [0, -0.04, 0.04]]]);
    p.eye[0] = p.eye[0]; p.browL = K(t, [[tExam, 0.6], [L[3], 0.3], [tNod + 0.3, 0.3], [tNod + 0.7, 0.9], [tEnd, 0.6]]); p.browR = K(t, [[tExam, 0.1], [tNod + 0.3, 0.2], [tNod + 0.7, 0.9], [tEnd, 0.5]]);
    p.smile = K(t, [[S[3], 0.3], [tNod + 0.3, 0.4], [tNod + 0.9, 0.9], [tEnd, 1]]); p.blink = blinkAt(t, [S[3] + 0.5, L[3] - 0.1, tPalm, tTray + 0.25, tFace - 0.1, tEnd + 0.7, tEnd + 2.1]);
  }
  p.mouth = lip(t); p.head = [p.head[0], p.head[1] - p.mouth.open * 0.02, p.head[2]]; return p;
}

const tv = V(), v3 = a => new THREE.Vector3(...a), FY = FC[1], HREST = [1.75, FY + 0.03, 0.3, 0];
const DIP = [1.04, 0, 0.37];
// fingertip position [x, y, z] and the finger's tilt (0 = level and pointing at the film, 1.3 = pointing down into the tray)
function finger(t) {
  if (t < S[1]) return K(t, [[0, [1.32, FY, FC[2], 0]], [L[0], [1.3, FY, FC[2], 0]], [tPop, [FC[0] + 0.002, FY, FC[2], 0]], [tPop + 0.25, [FC[0] + 0.002, FY, FC[2], 0]], [tPop + 0.9, [FC[0] + 0.07, FY + 0.01, FC[2], 0]], [S[1], [FC[0] + 0.07, FY + 0.01, FC[2], 0]]]);
  if (t < S[2]) return K(t, [[S[1], HREST], [tNow - 0.2, HREST], [tDipIn - 0.5, [DIP[0], SURF + 0.1, DIP[2], 1.3]], [tDipIn, [DIP[0], SURF - 0.014, DIP[2], 1.3]], [tDipOut, [DIP[0], SURF - 0.014, DIP[2], 1.3]], [tUp, [DIP[0], SURF + 0.1, DIP[2], 1.3]], [S[2], [DIP[0], SURF + 0.1, DIP[2], 1.3]]]);
  if (t < S[3]) return K(t, [[S[2], [1.22, FY, FC[2], 0]], [S[2] + 0.7, [1.16, FY, FC[2], 0]], [tTouch, [FC[0] + 0.003, FY, FC[2], 0]], [tIn, [FC[0] - 0.022, FY, FC[2], 0]], [tEase, [FC[0] - 0.022, FY, FC[2], 0]], [S[3], [FC[0] - 0.012, FY, FC[2], 0]]]);
  return HREST;
}
function props(t) {
  // frame: lying in the tray at the start of shot 2, then lifted to vertical with a fresh film
  const lift = t >= S[1] && t < tLiftB ? sm(clamp01((t - tLiftA) / (tLiftB - tLiftA))) : 1; const fp = [mix(TRAY[0] - 0.05, FC[0], lift), mix(SURF + 0.004, FC[1], lift), mix(TRAY[2], FC[2], lift)];
  GH.frame.position.set(...fp); GH.frame.rotation.z = (1 - lift) * Math.PI / 2;
  const f = finger(t); let hole = 0, dimple = 0, on = 1;
  if (t < S[1]) hole = clamp01((t - tPop) / 0.16); else if (t >= S[2] && t < S[3]) dimple = Math.max(0, FC[0] - f[0]) + 0.003 * clamp01((t - tTouch) / 0.3);
  if (t >= S[1] && t < tLiftA) on = 0.25; GH.setFilm({ on, hole, dimple, time: t });
  GH.hand.position.set(f[0], f[1], f[2]); GH.hand.rotation.set(0, 0, f[3]); GH.hand.visible = t < S[3]; GH.wet.visible = t >= tDipIn + 0.1;
  GH.menis.visible = t >= tDipIn - 0.02 && t < tDipOut + 0.2; if (GH.menis.visible) { GH.menis.position.set(DIP[0] + 0.004, SURF + 0.002, DIP[2]); GH.menis.scale.setScalar(1 + 0.25 * pulse(t, tDipIn + 0.1, 0.3)); }
  // bead at the fingertip: grows, stretches, lets go, lands and leaves a ripple
  const b = GH.bead; b.visible = t >= tUp - 0.3 && t < tHit; if (b.visible) { const gsz = clamp01((t - tUp + 0.3) / 0.8), st = clamp01((t - tDrop + 0.35) / 0.35), fall = Math.max(0, t - tDrop); b.scale.set(gsz * (1 - 0.2 * st), gsz * (1 + 0.7 * st * (fall > 0 ? 0.3 : 1)), gsz * (1 - 0.2 * st)); b.position.set(f[0] + 0.001, Math.max(SURF, f[1] - 0.008 - 0.006 * st - 4.9 * fall * fall), f[2]); }
  const rp = GH.ripple, ru = (t - tHit) / 0.9; rp.visible = ru > 0 && ru < 1; if (rp.visible) { rp.position.set(DIP[0], SURF + 0.001, DIP[2]); rp.scale.setScalar(0.012 + 0.09 * ru); rp.material.opacity = 0.6 * (1 - ru); }
  GH.drops.forEach((d, i) => { const dt = t - tPop - 0.05 - i * 0.02; d.visible = t < S[1] && dt > 0 && dt < 0.5; if (d.visible) { const a = 2.2 + i * 0.3; d.position.set(FC[0], Math.max(SURF, FC[1] + FR * Math.cos(a) * 0.9 - 4.9 * dt * dt), FC[2] + FR * Math.sin(a) * 0.9); } });
  // Jules holds the handle; a small nod to Santa near the end
  GH.frame.updateMatrixWorld(true); const hw = GH.frame.localToWorld(tv.set(0, 0, -FR - 0.27)); jules.setHand(0, jules.toLocal(hw), [-0.6, -0.7, -0.4]); jules.setHand(1, v3([0.42, 0.95, 0.3]), [0.7, -0.6, -0.5]);
  const nod = 0.22 * pulse(t, tNod + 0.25, 0.6); jules.turn(t >= S[3] ? K(t, [[S[3], 0.1], [tTray + 0.4, -0.45], [tFace, -0.45], [tFace + 0.8, 0.1]]) : 0.12, (t >= S[3] ? 0.1 : 0.32) + nod); jules.look(t >= S[3] ? -0.3 : 0.1, t >= S[3] ? 0 : -0.5); jules.blink(blinkAt(t, [1.6, 5.2, 8.8, 12.9, 17.4, 22.3, 26.8, 31.0, 35.5, tNod + 0.7, 43.8])); jules.brows(t > tNod ? 0.8 : 0.2);
}

function camera(t) {
  const film = [1.55, TY + 0.6, 1.75, 0.88, TY + 0.31, 0.26, 24];
  if (t < tSantaCut) return K(t, [[0, film], [tSantaCut, [1.5, TY + 0.58, 1.65, 0.88, TY + 0.31, 0.26, 24]]]);
  if (t < S[1]) return K(t, [[tSantaCut, [0.5, 1.42, 4.9, 0.3, 1.22, 0, 30]], [S[1], [0.46, 1.42, 4.6, 0.28, 1.23, 0, 30]]]);
  if (t < S[2]) { const a = [1.6, TY + 0.85, 2.1, 0.92, TY + 0.2, 0.27, 24], b = [1.5, TY + 0.42, 1.45, 1.02, TY + 0.07, 0.37, 20]; return K(t, [[S[1], a], [tNow - 0.1, a], [tDipIn - 0.3, b], [S[2], b]]); }
  if (t < S[3]) return K(t, [[S[2], [1.4, TY + 0.52, 1.55, 0.9, TY + 0.34, 0.26, 22]], [S[3], [1.33, TY + 0.5, 1.4, 0.9, TY + 0.35, 0.26, 22]]]);
  const a = [0.75, 1.4, 4.8, 0.36, 1.16, 0.1, 30], c = [0.45, 1.42, 4.2, 0.14, 1.27, 0.1, 30]; return K(t, [[S[3], a], [tFace, a], [tFace + 1.0, c], [DUR, c]]);
}
const proj = v => { cam.updateMatrixWorld(); cam.updateProjectionMatrix(); const p = v.clone().project(cam); return [(p.x * 0.5 + 0.5) * 1080, (-p.y * 0.5 + 0.5) * 1920]; };

// ---------- DOM overlays
const $ = id => document.getElementById(id);
const show = (el, o) => { el.style.opacity = o; el.style.visibility = o <= 0.001 ? 'hidden' : 'visible'; };
const pill = (id, text, x, y, o, cls = 'q') => { const el = $(id); if (el._t !== text) { el.innerHTML = text; el._t = text; } el.className = 'pill ' + cls; el.style.left = x + 'px'; el.style.top = y + 'px'; show(el, o); };
const fio = (t, a, b, d = 0.3) => clamp01((t - a) / d) * clamp01((b - t) / d);
const KEYW = /^(finger|soap|film|pop|always|dry|disrupt|wet|solution|wetted|continuous|careful|contact|care|condition|matters|santa|explained)$/;
function captions(t, top) {
  const cap = $('cap'); let cur = null;
  for (let i = 0; i < words.length; i++) { const w = words[i], n = words[i + 1]; const end = n && n.start - w.end < 0.35 ? n.start : w.end + 0.22; if (t >= w.start - 0.02 && t < end) { cur = w; break; } }
  if (!cur) { show(cap, 0); return; }
  cap.textContent = cur.text; cap.className = KEYW.test(cur.text.toLowerCase().replace(/[^a-z-]/g, '')) ? 'key' : ''; show(cap, 1); cap.style.top = top + 'px'; cap.style.fontSize = (cur.text.length > 10 ? 80 : 104) + 'px';
}
const tgt = V();
function frame(t) {
  const c = camera(t); cam.position.set(c[0], c[1], c[2]); tgt.set(c[3], c[4], c[5]); cam.lookAt(tgt); cam.fov = c[6]; cam.updateProjectionMatrix();
  const p = pose(t), p0 = pose(t - 0.13); p.sway = [(p.head[0] - p0.head[0]) * 1.6, (p.head[1] - p0.head[1]) * 1.6]; santa.apply(p); props(t);
  for (const id of ['p1', 'p2', 'p3', 'p4', 'end']) show($(id), 0);
  pill('p1', 'Dry finger', 540, 1345, fio(t, 0.4, tSantaCut + 0.3)); pill('p2', 'Fresh film', 540, 1345, fio(t, tLiftB, tNow)); pill('p3', 'Same bubble solution', 540, 1345, fio(t, tDipIn - 0.2, S[2] + 0.3));
  pill('p4', t < tTouch + 0.6 ? 'Wet finger' : 'Wet finger<small>the film stays whole</small>', 540, 1345, fio(t, S[2] + 0.4, S[3] + 0.3));
  $('fx').innerHTML = ''; $('fade').style.opacity = clamp01(1 - t / 0.3); captions(t, 1500); composer.render();
}
await document.fonts.ready; for (const f of ['700 80px Fredoka', '600 40px Fredoka']) await document.fonts.load(f);
window.CUES = CUES; window.renderFrame = f => frame(f / FPS); window.renderTime = frame; frame(+(q.get('t') || 0)); window.ready = true;
