// Shared engine for the long films: timing, lip sync per speaker, gaze, blinks, dialogue coverage, captions and the frame loop.
// A film script calls initFilm(dir), builds its set and shots with the returned helpers, then F.run(def).
import * as THREE from 'three';
import * as LD from './land.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildSanta, V } from './santa.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { rng } from './santa.js';
export { THREE };
export async function initFilm(dir, opt = {}) {
const FPS = 24; const TM = await (await fetch(dir + '/timing.json')).json(); const DUR = TM.dur, LINES = TM.lines;
const q = new URLSearchParams(location.search); const SC = +(q.get('s') || 1);
const canvas = document.getElementById('c'); canvas.width = LD.W * SC; canvas.height = LD.H * SC; LD.setup();
const stage = document.getElementById('stage'); stage.style.transform = `scale(${SC})`;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = opt.exposure ?? 0.95; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
const words = await (await fetch(dir + '/words.json')).json();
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
const WHO = [...new Set(LINES.map(l => l.who))]; const LIPK = Object.fromEntries(WHO.map(w => [w, []]));
for (const who of WHO) { const ws = words.filter(w => w.who === who), k = LIPK[who]; ws.forEach((w, i) => { const ph = [...w.ph.replace(/[ˈˌː\s]/g, '')].flatMap(c => DIPH[c] ? [...DIPH[c]] : [c]); const prev = ws[i - 1], next = ws[i + 1]; if (!prev || w.start - prev.end > 0.2) k.push([w.start - 0.09, REST]); const d = w.end - w.start; ph.forEach((c, j) => k.push([w.start + (j + 0.5) / ph.length * d, VIS(c)])); if (!next || next.start - w.end > 0.2) k.push([w.end + 0.1, REST]); }); k.sort((a, b) => a[0] - b[0]); }
function lipRaw(who, t) { const k = LIPK[who]; if (!k || !k.length) return REST; if (t <= k[0][0] || t >= k[k.length - 1][0]) return REST; let lo = 0, hi = k.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (k[m][0] <= t) lo = m; else hi = m; } const u = (t - k[lo][0]) / (k[hi][0] - k[lo][0]); return mix(k[lo][1], k[hi][1], u * u * (3 - 2 * u)); }
const lip = (who, t) => mix(mix(lipRaw(who, t - 0.025), lipRaw(who, t + 0.025), 0.5), lipRaw(who, t), 0.5);
const santa = buildSanta(); window.__s = santa; if (opt.santaScale) santa.root.scale.setScalar(opt.santaScale);
const cam = new THREE.PerspectiveCamera(30, LD.W / LD.H, 0.05, 300);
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
const push = (c, k) => [c[0] + (c[3] - c[0]) * k, c[1] + (c[4] - c[1]) * k, c[2] + (c[5] - c[2]) * k, c[3], c[4], c[5], c[6]];
const fio = (t, a, b, d = 0.3) => clamp01((t - a) / d) * clamp01((b - t) / d); const PL = {}, T = {};
const ADDR = LINES.map((L, j) => { for (let i = j - 1; i >= 0 && LINES[i].seq === L.seq; i--) if (LINES[i].who !== L.who) return LINES[i].who; for (let i = j + 1; i < LINES.length && LINES[i].seq === L.seq; i++) if (LINES[i].who !== L.who) return LINES[i].who; return 'CAM'; });
const $ = id => document.getElementById(id);
const show = (el, o) => { el.style.opacity = o; el.style.visibility = o <= 0.001 ? 'hidden' : 'visible'; };
const pill = (id, text, x, y, o, cls = 'q') => { const el = $(id); if (el._t !== text) { el.innerHTML = text; el._t = text; } el.className = 'pill ' + cls; LD.pillStyle(el, x, y); show(el, o); };

function run(def) {
  const scene = def.scene, CAST = def.cast, KEYS = Object.keys(CAST), HH = { S: def.hhS ?? 1.5 }; scene.add(santa.root); scene.environment = env; scene.environmentIntensity = def.envI ?? 0.5;
  for (const k of KEYS) { const c = CAST[k]; scene.add(c.p.g); c.p.g.rotation.order = 'YXZ'; c.p.g.scale.setScalar(c.scale ?? 1); HH[k] = c.hh; }
  Object.assign(ADDR, def.ADDR ?? {}); const GT = def.GT ?? {}, IL = def.IL ?? {}, SD = def.SD; for (const s of SHOTS) { s.def = SD[s.key]; if (!s.def) throw new Error('no shot ' + s.key); }
  const cam = new THREE.PerspectiveCamera(30, LD.W / LD.H, 0.05, 400); F.cam = cam;
  const rt = new THREE.WebGLRenderTarget(canvas.width, canvas.height, { samples: 4, type: THREE.HalfFloatType });
  const composer = new EffectComposer(renderer, rt); composer.addPass(new RenderPass(scene, cam)); composer.addPass(new UnrealBloomPass(new THREE.Vector2(canvas.width, canvas.height), def.bloom ?? 0.07, 0.6, 1.9)); composer.addPass(new OutputPass());
  const setPL = o => { for (const k of ['S', ...KEYS]) { const a = o[k]; PL[k] = a ? { x: a[0], y: a[1], z: a[2], r: a[3], vis: true, hh: a[4] ?? HH[k] } : { x: 0, y: -80, z: 0, r: 0, vis: false, hh: HH[k] }; } };
  function gesture(t, p) { if (def.noGesture) return; for (let j = 0; j < LINES.length; j++) { const L = LINES[j]; if (L.who !== 'S' || t < L.start || t > L.end) continue; const g = GT[j] ?? (j % 4); if (g < 0) return; const w = sm(clamp01((t - L.start - 0.15) / 0.45) * clamp01((L.end - 0.05 - t) / 0.5)), G = GEST[g]; const lf = def.gestLift ?? 0, up = h => lf ? { ...h, pos: [h.pos[0], h.pos[1] + lf, h.pos[2] - lf * 0.5] } : h; if (G.R) p.R = mix(p.R, up(G.R), w); if (G.L) p.L = mix(p.L, up(G.L), w); return; } }
  function coverage(t, sh) { let j = sh.first; for (let i = sh.first; i < LINES.length && LINES[i].start < sh.end && LINES[i].start - 0.3 <= t; i++) j = i; const L = LINES[j]; const c = (sh.def.cams ?? {})[L.who] ?? def.camFor(L.who, L, sh, t); return push(c, 0.05 * clamp01((t - L.start + 0.3) / (L.end - L.start + 0.6))); }
  function tpos(key, t, who) { if (key === who) key = 'CAM'; if (key === 'CAM') return cam.position; if (typeof key === 'string') { if (def.targets?.[key]) { const q = def.targets[key]; return v3(typeof q === 'function' ? q(t) : q); } const pl = PL[key]; return new THREE.Vector3(pl.x, pl.y + pl.hh, pl.z); } return v3(typeof key === 'function' ? key(t) : key); }
  function gkey(who, t, sh) { t = Math.max(t, sh.start); const ov = sh.def.ov; if (ov) for (let i = ov.length - 1; i >= 0; i--) { const o = ov[i]; if (o[0].includes(who) && t >= o[1] && t < o[2]) return o[3]; }
    let j = -1; for (let i = sh.first; i < LINES.length && LINES[i].start < sh.end; i++) if (t >= LINES[i].start - 0.25 && t <= LINES[i].end + 0.7) j = i; if (j < 0) return (sh.def.focusOf?.[who]) ?? sh.def.focus ?? def.focus ?? 'CAM'; return LINES[j].who !== who ? LINES[j].who : ADDR[j]; }
  function ang(who, t, sh) { const P = tpos(gkey(who, t, sh), t, who), pl = PL[who], dx = P.x - pl.x, dy = P.y - (pl.y + pl.hh), dz = P.z - pl.z, c = Math.cos(pl.r), s = Math.sin(pl.r), lx = c * dx - s * dz, lz = s * dx + c * dz; return [clamp(Math.atan2(lx, lz), -1.35, 1.35), clamp(Math.atan2(-dy, Math.hypot(lx, lz)), -0.6, 0.9)]; }
  function gaze(who, t, sh) { let hy = 0, hp = 0, ny = 0, np = 0; for (let k = 0; k < 6; k++) { const a = ang(who, t - 0.1 - 0.08 * k, sh); hy += a[0] / 6; hp += a[1] / 6; } for (let k = 0; k < 3; k++) { const a = ang(who, t - 0.04 * k, sh); ny += a[0] / 3; np += a[1] / 3; } const HY = clamp(hy * 0.66, -0.95, 0.95), HP = clamp(hp * 0.6, -0.35, 0.5); return { hy: HY, hp: HP, ey: clamp(ny - HY, -0.6, 0.6), ep: -clamp(np - HP, -0.45, 0.45) }; }
  const BLK = {}; { const r = rng(def.seed ?? 404); for (const k of ['S', ...KEYS, 'e', 'f', 'g', 'h']) { const a = []; let t = 0.6 + r() * 2; while (t < DUR) { a.push(t); t += 2.2 + r() * 3.6; } BLK[k] = a; } }
  const blinkOf = (k, t) => { const a = BLK[k]; let lo = 0, hi = a.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (a[m] <= t) lo = m; else hi = m; } return blinkAt(t, [a[lo], a[hi]]); }; F.blinkOf = blinkOf;
  const inv = new THREE.Matrix4(), tgt = V();
  function toBody(sp, pole) { inv.copy(santa.body.matrixWorld).invert(); const P = v3(sp.pos).applyMatrix4(inv), f = v3(sp.f).transformDirection(inv), n = v3(sp.n).transformDirection(inv); return { pos: [P.x, P.y, P.z], f: [f.x, f.y, f.z], n: [n.x, n.y, n.z], curl: sp.curl, pole: sp.pole ?? pole }; }
  const X0 = () => { const X = { hide: '' }; for (const k of KEYS) X[k] = {}; return X; };
  function poseS(t, sh, X) { const p = base(), pl = PL.S; p.pos = [pl.x, pl.y, pl.z]; p.rotY = pl.r; p.belly = 1 + 0.012 * Math.sin(t * 1.8); p.hip = [0, 0.004 * Math.sin(t * 1.8), 0]; def.sBase?.(t, p, sh);
    const g = gaze('S', t, sh); p.head = [g.hy, g.hp, 0]; p.eye = [g.ey, g.ep]; p.blink = blinkOf('S', t); p.mouth = lip('S', t); gesture(t, p); def.sAct?.(t, p, X, sh); sh.def.act?.(t, p, X, sh);
    p.head = [p.head[0], p.head[1] - p.mouth.open * 0.02, p.head[2]]; return p; }
  const DEFH = (k, i) => { const d = CAST[k].rest?.[i] ?? [(i ? 1 : -1) * 0.2, 0.86, 0.16]; return new THREE.Vector3(d[0], d[1], d[2]); };
  function applyPerson(k, t, sh, x) { const P = CAST[k].p, pl = PL[k]; P.g.visible = pl.vis; if (!pl.vis) return; P.g.position.set(pl.x + (x.dx ?? 0), pl.y + (x.dy ?? 0), pl.z + (x.dz ?? 0)); P.g.rotation.set(x.lean ?? 0, pl.r, x.tilt ?? 0);
    const g = gaze(k, t, sh), m = lip(k, t); P.turn(g.hy, g.hp + 0.035 * m.open, x.roll ?? 0); P.look(clamp(g.ey / 0.75, -0.8, 0.8), clamp(g.ep / 0.6, -0.7, 0.7)); P.blink(Math.max(blinkOf(k, t), x.blink ?? 0)); P.talk(m.open * 0.9 + m.round * 0.15); P.brows(x.brows ?? (m.open > 0.04 ? 0.45 : 0.15)); P.sit(x.sit ?? CAST[k].sit ?? 0, x.heel ?? 0);
    for (const i of [0, 1]) { const d = DEFH(k, i), w = x['h' + i]; if (w) d.lerp(P.toLocal(v3(w)), x['w' + i] ?? 1); P.setHand(i, d); } }
  const KEYW = def.KEYW ?? /^$/; let wi = 0;
  function captions(t, top) { const cap = $('cap'); if (wi >= words.length || words[wi].start - 0.02 > t) wi = 0; while (wi < words.length - 1 && words[wi + 1].start - 0.02 <= t) wi++; const w = words[wi], n = words[wi + 1], end = n && n.start - w.end < 0.35 ? n.start : w.end + 0.22;
    if (t < w.start - 0.02 || t >= end) { show(cap, 0); return; } cap.textContent = w.text; cap.className = KEYW.test(cl(w.text)) ? 'key' : ''; show(cap, 1); if (!LD.capStyle(cap, w.text.length, top === 1540)) { cap.style.top = top + 'px'; cap.style.fontSize = (w.text.length > 10 ? 84 : 104) + 'px'; } }
  const endT = LINES[LINES.length - 1].end + (def.endGap ?? 1.3);
  function frame(t) {
    const sh = shotAt(t), d = sh.def; let il = null; for (const k in IL) if (t >= IL[k][0] && t < IL[k][1]) il = IL[k]; const io = il ? clamp01((t - il[0]) / 0.35) * clamp01((il[1] - t) / 0.35) : 0, over = il && il[4];
    for (const id of ['p1', 'p2', 'p3', 'p4']) show($(id), 0);
    if (io < 0.999 || over) {
      setPL(d.place(t)); let c = null, hide = ''; if (d.ins) for (const q of d.ins) if (t >= q[0] && t < q[1]) { c = typeof q[2] === 'function' ? q[2](t) : push(q[2], 0.04 * (t - q[0]) / Math.max(0.5, Math.min(q[1], sh.end) - q[0])); hide = q[3] ?? ''; break; } c ??= coverage(t, sh);
      cam.position.set(c[0], c[1], c[2]); tgt.set(c[3], c[4], c[5]); cam.lookAt(tgt); cam.fov = LD.fovL(c[6]); cam.updateProjectionMatrix(); hide += def.pre?.(t, sh, c, hide) ?? ''; for (const k of hide) if (PL[k]) PL[k].vis = false;
      def.reset?.(); const p1 = poseS(t - 0.26, sh, X0()), p0 = poseS(t - 0.13, sh, X0()); def.reset?.(); const X = X0(), p = poseS(t, sh, X);
      p.sway = [p.sway[0] + (p.head[0] - p0.head[0]) * 1.6 + (p0.head[0] - p1.head[0]) * 0.8, p.sway[1] + (p.head[1] - p0.head[1]) * 1.6]; santa.root.visible = PL.S.vis; santa.apply(p);
      if (X.Rw || X.Lw) { santa.root.updateMatrixWorld(true); if (X.Rw) p.R = mix(p.R, toBody(X.Rw, RREST.pole), X.Rw.w ?? 1); if (X.Lw) p.L = mix(p.L, toBody(X.Lw, LREST.pole), X.Lw.w ?? 1); santa.apply(p); }
      def.props?.(t, X, sh, p); for (const k of KEYS) applyPerson(k, t, sh, X[k]); def.post?.(t, X, sh);
      for (const q of X.pills ?? []) pill(q[0], q[1], q[2], q[3], q[4] * (over ? 1 : 1 - io), q[5]); window.__scene = scene; composer.render();
    }
    const fx = $('fx'); fx.innerHTML = il ? def.illustration(il[2], t, il[3]) : ''; fx.style.opacity = io; if (il && !over) LD.fit(fx, il[2] + il[0], il[0], il[1], tt => def.illustration(il[2], tt, il[3]));
    show($('end'), clamp01((t - endT) / 0.6)); $('fade').style.opacity = Math.max(clamp01(1 - t / 0.4), clamp01((t - DUR + 0.5) / 0.45)); captions(t, il && !over ? 1540 : 1500);
  }
  return document.fonts.ready.then(async () => { for (const f of ['700 80px Fredoka', '600 40px Fredoka']) await document.fonts.load(f);
    window.CUES = { T, lines: LINES, shots: SHOTS.map(s => [s.key, s.start]), il: Object.values(IL).map(w => [w[0], w[1], w[2], w[3]]), dur: DUR, ...(def.cues ?? {}) };
    window.renderFrame = f => frame(f / FPS); window.renderTime = frame; frame(+(q.get('t') || 0)); window.ready = true; });
}
const F = { THREE, FPS, DUR, LINES, words, SHOTS, SHT, LS, LE, Wd, K, sm, mix, pulse, clamp01, clamp, blinkAt, fio, nrm, add, v3, push, renderer, env, canvas, santa, PL, T, RREST, LREST, OPEN, PINCH, UP, REST, PI, lip, rng, V, base, run };
return F; }
