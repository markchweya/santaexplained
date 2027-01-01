// "Why Does an Echo Answer Back?" - Short for 2 January 2027.
// Santa calls once down a long stone hall, the call comes back late, and two diagrams show why.
import { initFilm, THREE, type Cam, type Shot, type Spot, type Vec3, type Pose, type Extra, type Hand } from './film.js';
import { buildPerson, NOOR, AMINA } from './people.js';
import { mat, mesh, box, rbox } from './world.js';
import { card, foot, txt, on } from './ill.js';

const F = await initFilm('echo', {});
const { LS, LE, Wd, sm, mix, pulse, clamp01, SHT, T, PI, nrm, fio, OPEN } = F;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xd9d3c6);

// ---------- the hall: 9 m wide, 32 m long, 7 m high, stone from a GLSL chunk
const STONE_GLSL: string = await (await fetch('shaders/limestone.glsl')).text();
function stone(color: number, axis: 0 | 1 | 2, size: [number, number], joint = 0.018) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.96, metalness: 0 });
  m.onBeforeCompile = (sh: any) => {
    sh.uniforms.stoneSize = { value: new THREE.Vector2(size[0], size[1]) }; sh.uniforms.stoneJoint = { value: joint };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vStoneP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvStoneP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\n#define STONE_AXIS ${axis}\n${STONE_GLSL}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= stoneTone();');
  };
  m.customProgramCacheKey = () => 'stone' + axis; return m;
}
const HW = 4.5, ZF = -26, ZN = 6, HH = 7, ZC = (ZF + ZN) / 2, LEN = ZN - ZF, CREAM = 0xe9dfc6;
{ const fl = mesh(new THREE.PlaneGeometry(2 * HW, LEN), stone(0x8d8f95, 1, [1.25, 1.25], 0.012), [0, 0, ZC], scene, false); fl.rotation.x = -PI / 2; fl.receiveShadow = true;
  const wl = mesh(new THREE.PlaneGeometry(LEN, HH), stone(CREAM, 0, [1.3, 0.62]), [-HW, HH / 2, ZC], scene, false); wl.rotation.y = PI / 2; wl.receiveShadow = true;
  const wr = mesh(new THREE.PlaneGeometry(LEN, HH), stone(CREAM, 0, [1.3, 0.62]), [HW, HH / 2, ZC], scene, false); wr.rotation.y = -PI / 2; wr.receiveShadow = true;
  const wf = mesh(new THREE.PlaneGeometry(2 * HW, HH), stone(CREAM, 2, [1.3, 0.62]), [0, HH / 2, ZF], scene, false); wf.receiveShadow = true;
  const wn = mesh(new THREE.PlaneGeometry(2 * HW, HH), stone(CREAM, 2, [1.3, 0.62]), [0, HH / 2, ZN], scene, false); wn.rotation.y = PI; wn.receiveShadow = true;
  const ce = mesh(new THREE.PlaneGeometry(2 * HW, LEN), mat(0xdcd3bd, { roughness: 1 }), [0, HH, ZC], scene, false); ce.rotation.x = PI / 2;
  const trim = mat(0xd6cab0, { roughness: 0.9 }), glass = new THREE.MeshBasicMaterial({ color: 0xe6f0ff }), lead = mat(0x6b6a66, { roughness: 0.6 });
  for (let z = ZF + 2; z <= ZN - 1; z += 4) for (const s of [-1, 1]) {            // pilasters give the walls thickness and the hall its depth
    box(0.32, HH, 0.5, trim, [s * (HW - 0.16), HH / 2, z], scene); box(0.42, 0.3, 0.62, trim, [s * (HW - 0.2), 0.15, z], scene); box(0.42, 0.24, 0.62, trim, [s * (HW - 0.2), HH - 0.5, z], scene); }
  for (let z = ZF + 4; z <= ZN - 2; z += 4) {                                      // high windows on the left wall
    mesh(new THREE.PlaneGeometry(1.5, 2.0), glass, [-HW + 0.02, 5.1, z], scene, false).rotation.y = PI / 2;
    box(0.1, 2.2, 0.1, lead, [-HW + 0.05, 5.1, z - 0.8], scene, false); box(0.1, 2.2, 0.1, lead, [-HW + 0.05, 5.1, z + 0.8], scene, false); box(0.1, 0.1, 1.7, lead, [-HW + 0.05, 6.15, z], scene, false);
    box(0.16, 0.12, 1.9, trim, [-HW + 0.08, 4.02, z], scene, false); box(0.05, 2.0, 0.05, lead, [-HW + 0.04, 5.1, z], scene, false); box(0.05, 0.05, 1.5, lead, [-HW + 0.04, 5.1, z], scene, false); }
  for (const s of [-1, 1]) box(0.06, 0.18, LEN, trim, [s * (HW - 0.03), 0.09, ZC], scene, false);
  const oak = mat(0x7a5230, { roughness: 0.7 }), brass = mat(0xc9a24a, { roughness: 0.35, metalness: 0.9 });
  for (const s of [-1, 1]) { rbox(1.1, 2.9, 0.09, 0.02, oak, [s * 0.56, 1.45, ZN - 0.06], scene); rbox(0.86, 1.0, 0.03, 0.015, mat(0x6b4627, { roughness: 0.75 }), [s * 0.56, 2.1, ZN - 0.12], scene); rbox(0.86, 1.0, 0.03, 0.015, mat(0x6b4627, { roughness: 0.75 }), [s * 0.56, 0.85, ZN - 0.12], scene);
    mesh(new THREE.SphereGeometry(0.045, 14, 10), brass, [s * 0.1, 1.3, ZN - 0.16], scene); }
  box(2.6, 0.22, 0.2, trim, [0, 3.02, ZN - 0.1], scene); for (const s of [-1, 1]) box(0.2, 3.0, 0.2, trim, [s * 1.22, 1.5, ZN - 0.1], scene);
  box(1.7, 0.014, 4.4, mat(0x6e1626, { roughness: 1 }), [0, 0.007, ZN - 2.3], scene); for (const s of [-1, 1]) box(0.06, 0.016, 4.4, mat(0xb08a3c, { roughness: 0.8 }), [s * 0.8, 0.008, ZN - 2.3], scene);
}
scene.add(new THREE.HemisphereLight(0xe2eaff, 0x8c867a, 1.05));
{ const sun = new THREE.DirectionalLight(0xeaf2ff, 2.1); sun.position.set(-8, 10, -6); sun.target.position.set(0, 0, -1); sun.castShadow = true; const c = sun.shadow.camera; c.left = -9; c.right = 9; c.top = 9; c.bottom = -9; c.far = 40;
  sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.radius = 5; scene.add(sun, sun.target);
  const fill = new THREE.DirectionalLight(0xfff0dc, 0.55); fill.position.set(5, 3, 5); scene.add(fill); }

// ---------- cast
const noor = buildPerson({ ...NOOR, headScale: 1.5 }), amina = buildPerson({ ...AMINA, headScale: 1.4 });
const cust = buildPerson({ skin: 0x7a4e2d, hair: 0x1a1412, style: 'curls', top: 0x24345c, coat: 0x24345c, legs: 0x24345c, shoes: 0x1c1c20, arm: 0.42, headScale: 1.35 });
const S0: Spot = [-0.8, 0, 0, PI], NP: Spot = [2.9, 0, 2.6, PI + 0.45], AP: Spot = [3.85, 0, 2.5, PI + 0.5], CP: Spot = [2.5, 0, -12.5, 0.25];
const FAR: Vec3 = [-0.3, 1.8, ZF], TURN = Math.atan2(NP[0] - S0[0], NP[2] - S0[2]), FWD: Vec3 = [Math.sin(TURN), 0, Math.cos(TURN)];
// broom: a stick from the floor head to a point by the custodian's shoulder, bristles that flex, and a little dust
const broom = new THREE.Group(); scene.add(broom);
const stick = mesh(new THREE.CylinderGeometry(0.016, 0.016, 1, 10), mat(0xc9a06a, { roughness: 0.7 }), [0, 0, 0], broom);
const headB = new THREE.Group(); broom.add(headB); box(0.42, 0.05, 0.07, mat(0x8a5a30, { roughness: 0.7 }), [0, 0.075, 0], headB); const bristle = box(0.4, 0.1, 0.05, mat(0xd8b46a, { roughness: 1 }), [0, 0.0, 0], headB);
const DUST = [...Array(9)].map((_, i) => { const d = mesh(new THREE.CylinderGeometry(0.012 + 0.006 * ((i * 7) % 3), 0.014, 0.008, 8), mat(0x6f6a60, { roughness: 1 }), [0, 0.006, 0], scene, false); return { d, x: CP[0] - 0.62 + 0.3 * ((i * 37) % 10) / 10, z: CP[2] + 0.5 + 0.28 * ((i * 53) % 10) / 10 }; });
const lerp3 = (a: Vec3, b: Vec3, u: number): Vec3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];

// ---------- timing
T.echo = LE(0) + 1.25;                               // the call returns
T.step = SHT['1D'].start + 0.25; T.wave = SHT['1E'].start + 0.35; T.sweep = LE(5) + 0.3; T.ear = Wd(3, 'separate') - 0.15;
const IL: Record<string, [number, number, string, any]> = {};
{ const t0 = Wd(2, 'travelled') - 0.3, t1 = Wd(3, 'later') + 0.45; IL.out = [SHT['1B'].start, T.ear, 'out', { t0, mid: (t0 + t1) / 2, t1 }]; }
IL.room = [Wd(4, 'reflections') - 0.35, LE(4) + 0.55, 'room', { t0: Wd(4, 'reflections'), tStrip: Wd(4, 'producing') - 0.2 }];

// ---------- cameras
const WIDE: Cam = [1.9, 2.9, 5.6, -2.2, 1.4, -10, 46], MED: Cam = [-4.6, 1.55, -4.9, 0.3, 1.25, 0.6, 30], MED2: Cam = [-3.9, 1.55, -4.2, -0.6, 1.42, 0.1, 24];
const EAR: Cam = [-4.9, 1.8, -2.1, -0.8, 1.62, 0.0, 20], DCAM: Cam = [0.7, 1.5, 5.3, -0.45, 1.25, 0.4, 30], CUS: Cam = [0.1, 1.35, -7.6, 2.25, 0.85, -12.2, 24];

// ---------- Santa's hands, in his own frame
const CUP: Hand = { pos: [0.27, 0.5, 0.4], f: nrm([-0.25, 0.85, 0.45]), n: nrm([-0.95, 0, 0.3]), curl: [0.2, 0.18, 0.18, 0.22, 0.26], pole: [0.85, -0.6, -0.2] };
const WAVE = (t: number): Hand => ({ pos: [-0.52 + 0.05 * Math.sin(t * 9), 0.6, 0.3], f: nrm([-0.12 + 0.25 * Math.sin(t * 9), 0.95, 0.15]), n: [0, 0, 1], curl: OPEN, pole: [-0.85, -0.6, -0.2] });
const stay = (): Record<string, Spot> => ({ S: S0, N: NP, A: AP, C: CP });
const stepU = (t: number) => clamp01((t - T.step) / 1.15);          // one step: right boot, then the body, then the left boot
const SD: Record<string, Shot> = {
  '1A': { place: stay, focus: 'CAM', ins: [[0, LS(0) - 0.75, WIDE], [LS(0) - 0.75, SHT['1B'].start, MED]],
    ov: [['S', 0, LE(0) + 0.25, FAR], ['S', T.echo + 0.08, LS(1) - 0.35, FAR], ['N', T.echo + 0.42, LS(1) + 0.2, FAR], ['A', T.echo + 0.6, LS(1) - 0.1, FAR]],
    act(t: number, p: Pose, X: Extra) { const w = sm(clamp01((t - LS(0) + 0.55) / 0.4) * clamp01((LE(0) + 0.5 - t) / 0.45)); p.L = mix(p.L, CUP, w);
      p.belly *= 1 + 0.035 * pulse(t, LS(0) - 0.95, 0.9); p.lean = [-0.05 * w, 0, 0]; const wait = fio(t, LE(0) + 0.35, T.echo, 0.25); p.browL += 0.5 * wait; p.browR += 0.25 * wait;
      const heard = fio(t, T.echo + 0.1, LS(1) - 0.1, 0.3); p.wide = 0.5 * heard; p.browL += 0.6 * heard; p.browR += 0.6 * heard; p.smile += 0.2 * clamp01((t - LS(1)) / 0.6);
      X.pills = [['p1', '<i>&ldquo;Hello?&rdquo;</i><small>the echo</small>', 770, 600, fio(t, T.echo, T.echo + 1.25, 0.18), '']]; } },
  '1B': { place: stay, focus: 'CAM', ins: [[SHT['1B'].start, SHT['1C'].start, MED]] },
  '1C': { place: stay, focus: 'FAR', ins: [[SHT['1C'].start, SHT['1D'].start, EAR]],
    act(t: number, p: Pose) { const a = clamp01((t - T.ear) / 0.5); p.wide = 0.35 * a; p.browL += 0.45 * a; p.browR += 0.45 * a; } },
  '1D': { place: (t: number) => { const b = 0.36 * sm(clamp01((stepU(t) - 0.22) / 0.6)); return { S: [S0[0] + FWD[0] * b, 0, S0[2] + FWD[2] * b, TURN], N: NP, A: AP, C: CP }; }, focus: 'N',
    ins: [[SHT['1D'].start, SHT['1E'].start, DCAM]],
    act(t: number, p: Pose) { const u = stepU(t), b = 0.36 * sm(clamp01((u - 0.22) / 0.6)), r = 0.36 * sm(clamp01(u / 0.45)), l = 0.36 * sm(clamp01((u - 0.58) / 0.42));
      p.bootR = [0, 0.075 * Math.sin(PI * clamp01(u / 0.45)), r - b, 0.3 * Math.sin(PI * clamp01(u / 0.45)) * (u < 0.22 ? 1 : -0.4)];
      p.bootL = [0, 0.065 * Math.sin(PI * clamp01((u - 0.58) / 0.42)), l - b, 0.25 * Math.sin(PI * clamp01((u - 0.58) / 0.42))]; p.hip = [0.03 * Math.sin(PI * u), p.hip[1] - 0.012 * Math.sin(PI * u), 0]; } },
  '1E': { place: stay, focus: 'CAM', ins: [[SHT['1E'].start, T.sweep, MED], [T.sweep, LS(6) - 0.25, CUS], [LS(6) - 0.25, 999, MED2]],
    ov: [['S', SHT['1E'].start, LS(5) - 0.35, FAR], ['NA', SHT['1E'].start + 0.5, LS(5) - 0.2, FAR]],
    act(t: number, p: Pose) { const w = sm(clamp01((t - T.wave) / 0.35) * clamp01((T.wave + 1.5 - t) / 0.45)); p.R = mix(p.R, WAVE(t - T.wave), w); p.smile += 0.3 * clamp01((t - LS(6) + 0.4) / 0.5) + 0.15 * w; } },
};
function props(t: number, X: Extra) {
  const s = sm(clamp01((t - T.sweep - 0.25) / 0.85)), H: Vec3 = [CP[0] - 0.45, 0.05, CP[2] + 0.95 - 0.42 * s], Tp: Vec3 = [CP[0] - 0.1, 1.3, CP[2] + 0.16];
  const a = new THREE.Vector3(...H), b = new THREE.Vector3(...Tp), d = b.clone().sub(a); stick.position.copy(a).addScaledVector(d, 0.5); stick.scale.set(1, d.length(), 1); stick.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  headB.position.set(H[0], 0.02, H[2]); bristle.position.y = 0.01; bristle.rotation.x = 0.55 * Math.sin(PI * s);
  for (const q of DUST) q.d.position.set(q.x, 0.006, Math.min(q.z, H[2] - 0.045));
  X.C = { h0: lerp3(H, Tp, 0.56), h1: lerp3(H, Tp, 0.86), lean: 0.1 + 0.06 * Math.sin(PI * s) };
}
// ---------- the two diagrams (SVG bodies styled and animated from echo.css)
const go = (name: string, t: number, t0: number, dur: number, extra = '') => `style="animation-name:${name};animation-duration:${dur.toFixed(3)}s;animation-delay:${(-(t - t0)).toFixed(3)}s;${extra}"`;
function illustration(sceneName: string, t: number, c: any): string {
  if (sceneName === 'out') {
    const back = t >= c.mid, half = c.mid - c.t0, arcs = (dir: number, cls: string) => [0, 24, 48].map(k => `<path class="${cls}" d="M${250 + dir * k} 640 Q ${250 + dir * (k + 38)} 710 ${250 + dir * k} 780"/>`).join('');
    let b = txt(540, 470, 'looking down on the hall', 30, 0.8, 'middle', '#b9c6ff') + `<rect class="hall" x="150" y="560" width="780" height="300" rx="12"/><line class="wall" x1="930" y1="566" x2="930" y2="854"/>`;
    b += txt(930, 530, 'far wall', 34, 1, 'end') + `<circle cx="215" cy="710" r="27" fill="#c8202f" stroke="#fff" stroke-width="5"/><circle cx="215" cy="684" r="9" fill="#fff"/>` + txt(215, 912, 'Santa', 34);
    if (t >= c.t0 && !back) b += `<g class="go" ${go('echo-out', t, c.t0, half)}>${arcs(1, 'pulse')}</g>`;
    if (back && t <= c.t1) b += `<g class="go" ${go('echo-back', t, c.mid, half)}>${arcs(-1, 'pulse back')}</g>`;
    b += txt(540, 985, back ? 'part of the sound reflects and comes back' : 'the sound travels out', 34, on(t, c.t0, 0.4), 'middle', back ? '#ffb35a' : '#ffd84a');
    b += `<rect class="track" x="150" y="1060" width="780" height="44" rx="22"/><rect class="fill go" x="154" y="1064" width="772" height="36" rx="18" ${go('echo-bar', t, c.t0, c.t1 - c.t0)}/>`;
    b += txt(150, 1150, 'voice leaves', 28, 1, 'start') + txt(930, 1150, 'echo arrives', 28, on(t, c.t1 - 0.2, 0.4), 'end') + txt(540, 1150, 'time passing', 28, 0.7, 'middle', '#b9c6ff');
    b += txt(540, 1260, 'Drawn pulses stand for sound.', 30, 0.9, 'middle', '#b9c6ff') + txt(540, 1300, 'Real sound is invisible.', 30, 0.9, 'middle', '#b9c6ff');
    return card('There and back', b, foot(t > c.t1 ? 'Farther to travel, so it arrives later' : '', on(t, c.t1, 0.4)));
  }
  // a small room: the direct sound and its reflections (drawn from mirror-image sources) arrive on top of each other
  const ring = (cx: number, cy: number, cls: string, k: number) => `<circle class="ring ${cls} go" cx="${cx}" cy="${cy}" r="520" ${go('echo-ring', t, c.t0 + k * 0.8, 2.4, 'animation-iteration-count:infinite;')}/>`;
  let b = `<defs><clipPath id="rc"><rect x="300" y="420" width="480" height="480" rx="10"/></clipPath></defs><rect class="hall" x="300" y="420" width="480" height="480" rx="10"/><g clip-path="url(#rc)">`;
  for (let k = 0; k < 3; k++) { b += ring(540, 660, '', k); for (const [dx, dy] of [[480, 0], [-480, 0], [0, 480], [0, -480]]) b += ring(540 + dx, 660 + dy, 'image', k); }
  b += `</g><circle cx="540" cy="660" r="24" fill="#c8202f" stroke="#fff" stroke-width="5"/><circle cx="540" cy="637" r="8" fill="#fff"/>` + txt(540, 390, 'a small room, from above', 30, 0.8, 'middle', '#b9c6ff');
  const o = on(t, c.tStrip, 0.5); b += `<g opacity="${o.toFixed(2)}">` + txt(150, 1040, 'long hall', 30, 1, 'start') + `<rect class="blip" x="420" y="1012" width="110" height="36" rx="18"/><rect class="blip late" x="760" y="1012" width="110" height="36" rx="18"/>`;
  b += txt(150, 1140, 'small room', 30, 1, 'start') + [0, 1, 2, 3, 4, 5].map(i => `<rect class="blip${i ? ' late' : ''}" x="${420 + i * 34}" y="1112" width="110" height="36" rx="18" opacity="${(1 - i * 0.15).toFixed(2)}"/>`).join('');
  b += txt(645, 1225, 'what reaches the ear, over time', 28, 0.8, 'middle', '#b9c6ff') + '</g>';
  return card('A smaller room', b, foot('Returns overlap: reverberation', o));
}
await F.run({ scene, cast: { N: { p: noor, scale: 0.78, hh: 1.26, rest: [[-0.12, 0.8, 0.14], [0.12, 0.8, 0.14]] }, A: { p: amina, hh: 1.62 }, C: { p: cust, hh: 1.6 } }, hhS: 1.5, SD, IL, illustration, props,
  camFor: (): Cam => MED, focus: 'CAM', targets: { FAR }, ADDR: { 0: 'FAR' }, GT: { 0: -1, 6: -1 }, seed: 12, bloom: 0.06, envI: 0.45,
  KEYW: /^(hello|echo|sound|reflected|later|delay|repeat|reverberation|overlap|wall)$/, cues: {} });
