// Explanatory illustrations for "The Disappearing Windscreen"
import { c01, sm, rnd, txt, lead, on, card, foot, overlay, arrow, mol, drop } from './ill.js';
const R = Array.from({ length: 400 }, () => rnd());
const MOLS = Array.from({ length: 26 }, (_, i) => ({ x: R[i], y: R[i + 30], p: R[i + 60] * 6.28, f: 0.5 + R[i + 90], a: R[i + 120] * 6.28 }));
const DR = Array.from({ length: 60 }, (_, i) => ({ x: R[i + 150], y: R[i + 210], r: 5 + R[i + 270] * 9 }));
export function illustration(scene, t, c) {
  if (scene === 'drop') { // close-up of the inside surface: two drops merge and one runs down
    let b = `<rect x="70" y="320" width="940" height="980" rx="30" fill="#5d7388"/><rect x="70" y="320" width="940" height="980" rx="30" fill="#dfe9f2" opacity="0.5"/><path d="M70 320h470q-140 480 0 980h-470z" fill="#5d7388" opacity="0.85"/>`;
    for (const d of DR) b += drop(540 + (d.x - 0.5) * 60 + (d.x > 0.5 ? 40 : 0) + d.x * 380, 350 + d.y * 920, d.r * 0.8, 0.8);
    const m = sm((t - c.tTouch) / 1.2), run = c01((t - c.tRun) / 4.2), ry = 560 + 640 * sm(run) ;
    if (m < 1) { b += drop(520 - 26 * (1 - m), 560, 22); b += drop(520 + 30 * (1 - m), 566, 18); } else { if (run > 0) b += `<path d="M520 560L520 ${ry.toFixed(0)}" stroke="#eaf6ff" stroke-width="12" stroke-linecap="round" opacity="0.55"/>`; b += `<g transform="translate(520 ${ry.toFixed(0)}) scale(1 ${(1 + 0.35 * Math.sin(Math.min(1, run * 3) * 3.14 / 2)).toFixed(2)})">${drop(0, 0, 30)}</g>`; }
    b += `<rect x="70" y="1250" width="940" height="50" fill="#bfe6ff" opacity="${(0.25 + 0.3 * run).toFixed(2)}"/>`;
    b += txt(300, 400, 'wiped clear', 38, 0.9) + txt(790, 400, 'still misted', 38, 0.9, 'middle', '#1a2558');
    return card('On the glass, close up', b, foot(m < 1 ? 'Two drops touch' : run < 0.05 ? 'and become one bigger drop' : 'heavy enough to run down', 1), 'CLOSE-UP ILLUSTRATION'); }
  if (scene === 'side') { // glass seen edge-on
    const o2 = on(t, c.tOut), o3 = on(t, c.tIn), o4 = on(t, c.tDrops, 0.8);
    let b = `<rect x="80" y="330" width="400" height="900" rx="24" fill="#3c5a7a" opacity="${(0.25 + 0.55 * o2).toFixed(2)}"/><rect x="600" y="330" width="400" height="900" rx="24" fill="#8a5a3c" opacity="${(0.2 + 0.5 * o3).toFixed(2)}"/><rect x="500" y="300" width="80" height="960" rx="14" fill="#bfe6ff" opacity="0.9"/><rect x="512" y="300" width="14" height="960" fill="#fff" opacity="0.5"/>`;
    b += txt(280, 420, 'OUTSIDE', 46, o2) + txt(280, 480, 'cool, damp air', 34, o2, 'middle', '#cfe0ff') + txt(800, 420, 'CABIN', 46, o3) + txt(800, 480, 'the three of us', 34, o3, 'middle', '#ffe4c4') + txt(540, 1295, 'glass', 34, 1, 'middle', '#bfe6ff');
    for (let i = 0; i < 16; i++) b += drop(590 + (i % 3) * 5, 560 + i * 40, 9 + (i * 7 % 5), o4 * c01((t - c.tDrops) * 3 - i * 0.12));
    b += lead(600, 880, 760, 1040, on(t, c.tDrops + 1.2)) + txt(770, 1090, 'droplets on the', 36, on(t, c.tDrops + 1.2), 'start') + txt(770, 1136, 'cabin face', 36, on(t, c.tDrops + 1.2), 'start');
    b += txt(280, 900, 'dry on this side', 34, on(t, c.tDrops + 1.6), 'middle', '#cfe0ff');
    return card('Which side is the water on?', b, foot('Reachable with a cloth from inside', on(t, c.tCloth))); }
  if (scene === 'breath') { // overlay on the live picture
    let b = ''; const k = c01((t - c.t0) / 1.2), k2 = on(t, c.tName);
    for (const [fx, fy, n] of [[700, 760, 9], [350, 740, 9], [530, 700, 7]]) for (let i = 0; i < n; i++) { const u = ((t * 0.22 + i / n + fx) % 1), a = MOLS[i].p + i; b += mol(fx + Math.cos(a) * 190 * u, fy + 60 + Math.sin(a) * 60 * u - 190 * u, MOLS[i].a + t, 0.8, k * Math.sin(u * 3.14) * 0.9); }
    return overlay(k2 > 0.5 ? 'DRAWING: water vapour, really invisible' : 'DRAWING: water in our breath', b); }
  if (scene === 'states') {
    const g = on(t, c.tGas), j = sm((t - c.tJoin) / 3.5), s3 = on(t, c.tThree, 0.6); let b = '';
    if (s3 < 0.5) { b += `<rect x="900" y="330" width="60" height="900" rx="12" fill="#bfe6ff" opacity="0.9"/>` + txt(930, 1290, 'glass', 34, 1, 'middle', '#bfe6ff');
      MOLS.forEach((m, i) => { const fx = 120 + m.x * 700 + 30 * Math.sin(t * m.f * 2 + m.p), fy = 380 + m.y * 800 + 30 * Math.cos(t * m.f * 1.7 + m.p), jo = i < 14 ? j : 0, tx = 880, ty = 420 + i * 55; b += mol(fx + (tx - fx) * jo, fy + (ty - fy) * jo, m.a + t * m.f * (1 - jo), 1, g * (1 - 0.8 * sm((jo - 0.8) / 0.2))); });
      for (let i = 0; i < 7; i++) b += drop(888, 460 + i * 110, 26, sm((j - 0.8) / 0.2));
      b += txt(400, 1290, j < 0.1 ? 'water vapour: a gas, far apart' : 'gathering on a surface', 38, g);
      return card('Vapour and droplets', b, foot(j > 0.85 ? 'Liquid droplets: now we can see it' : 'Too small and too spread out to see', g)); }
    const cols = [['Solid', 'ice', 230], ['Liquid', 'water', 540], ['Gas', 'water vapour', 850]];
    cols.forEach(([a, n, x], i) => { const o = on(t, c.tThree + 0.3 + i * 0.9); b += `<rect x="${x - 135}" y="470" width="270" height="620" rx="26" fill="#243273" opacity="${o.toFixed(2)}" stroke="${i ? '#ffd84a' : '#8fa0e8'}" stroke-width="${i ? 6 : 3}"/>` + txt(x, 550, a, 46, o) + txt(x, 1040, n, 34, o, 'middle', '#cfe0ff');
      for (let k = 0; k < 9; k++) { const gx = (k % 3 - 1), gy = Math.floor(k / 3) - 1, sp = [44, 50, 82][i], jit = [2, 10, 26][i]; b += mol(x + gx * sp + jit * Math.sin(t * (2 + k) + k), 780 + gy * sp + jit * Math.cos(t * (1.6 + k * 0.7) + k), i ? t * (i) + k : 0, 0.8, o); } });
    return card('Same water, three states', b, foot("Today's mystery: gas and liquid", on(t, c.tThree + 3.2))); }
  if (scene === 'cond') {
    const o1 = on(t, c.tCool), o2 = on(t, c.tWarm), k = sm((t - c.tMeet) / 6), o4 = on(t, c.tWipe); let b = `<rect x="120" y="330" width="70" height="900" rx="12" fill="#bfe6ff"/>` + txt(155, 1290, 'glass', 34, 1, 'middle', '#bfe6ff');
    b += txt(155, 310, 'cool', 40, o1, 'middle', '#9fd0ff') + `<rect x="200" y="330" width="130" height="900" fill="#9fd0ff" opacity="${(0.16 * o1).toFixed(2)}"/>` + txt(700, 400, 'warmer cabin air', 40, o2, 'middle', '#ffd2a8') + txt(700, 450, 'carrying water vapour', 34, o2, 'middle', '#ffd2a8');
    MOLS.forEach((m, i) => { const near = i < 12, u = near ? k * c01(1.4 - i * 0.03) : 0, sp = 1 - 0.85 * u, fx = 380 + m.x * 560 + 34 * sp * Math.sin(t * m.f * 2.4 + m.p), fy = 520 + m.y * 660 + 34 * sp * Math.cos(t * m.f * 2 + m.p), tx = 212, ty = 420 + i * 66; b += mol(fx + (tx - fx) * sm(u), fy + (ty - fy) * sm(u), m.a + t * m.f * sp, 0.9, o2 * (1 - 0.85 * sm((u - 0.85) / 0.15))); });
    for (let i = 0; i < 12; i++) b += drop(206, 420 + i * 66, 20, sm((k - 0.8) / 0.2) * (o4 > 0.01 && i % 2 ? 1 - Math.sin(c01((t - c.tWipe) / 3) * 3.14) : 1));
    return card('Why it keeps coming back', b, foot(o4 > 0.5 ? 'Wiped away, and new ones form' : k > 0.8 ? 'They condense into droplets' : k > 0.1 ? 'Near the cool glass, molecules slow and gather' : 'Cool glass, moist air', o1)); }
  if (scene === 'arrows') { let b = ''; const k = c01((t - c.t0) / 0.6);
    for (let i = 0; i < 5; i++) { const x = 200 + i * 170, u = (t * 0.5 + i * 0.21) % 1; b += arrow(x, 1010 - 60 * u, x + (i - 2) * 14, 860 - 250 * u, '#ffb45a', k * Math.sin(u * 3.14) * 0.95, 14); }
    return overlay('DRAWING: airflow from the vents', b); }
  return '';
}
