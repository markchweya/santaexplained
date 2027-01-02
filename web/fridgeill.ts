// Teaching-screen drawings for "The Refrigerator That Sends Heat Outside" (SVG, styled and animated from fridge.css).
import { card, foot, txt, on } from './ill.js';

const anim = (name: string, t: number, dur: number, extra = '') => `style="animation:${name} ${dur}s linear infinite;animation-delay:${(-(t % dur)).toFixed(3)}s;animation-play-state:paused;${extra}"`;
const PTS: [number, number][] = [[540, 1100], [820, 1100], [820, 520], [260, 520], [260, 1100], [540, 1100]], LEN = 2280;
export const along = (u: number): [number, number] => { let d = (((u % 1) + 1) % 1) * LEN; for (let i = 0; i < 5; i++) { const a = PTS[i], b = PTS[i + 1], L = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]); if (d <= L) return [a[0] + (b[0] - a[0]) * d / L, a[1] + (b[1] - a[1]) * d / L]; d -= L; } return PTS[0]; };
const arrow = (x0: number, y0: number, x1: number, y1: number, cls: string, o: number, t: number, flow = true) => { const a = Math.atan2(y1 - y0, x1 - x0), h = 22, p = (k: number) => `${(x1 - h * Math.cos(a + k)).toFixed(0)} ${(y1 - h * Math.sin(a + k)).toFixed(0)}`;
  return `<g opacity="${o.toFixed(2)}"><path class="${cls}" ${cls === 'heat' ? '' : (flow ? anim('fr-creep', t, 0.9) : '')} d="M${x0} ${y0} L${x1} ${y1}"/><path class="${cls}" style="stroke-dasharray:none" d="M${p(0.5)} L${x1} ${y1} L${p(-0.5)}"/></g>`; };

// the closed loop: hl = highlighted part (1 compressor, 2 condenser, 3 expansion device, 4 evaporator, 0 none, 5 all lit)
function loop(t: number, hl: number, u: number | null, labels: number) {
  const lit = (i: number) => hl === 5 || hl === 0 || hl === i, seg = (d: string, cls: string, a: number, b: number) => `<path class="pipe ${cls} ${lit(a) || lit(b) ? '' : 'dim'}" d="${d}"/>`;
  let b = `<rect class="cab" x="170" y="600" width="250" height="420" rx="18" opacity="0.8"/>` + txt(295, 1062, 'inside the cabinet', 22, 0.8, 'middle', '#b9c6ff');
  b += seg('M612 1100 H820 V1010', 'hotv', 1, 2) + seg('M820 610 V520 H590', 'liq', 2, 3) + seg('M490 520 H260 V610', 'cold', 3, 4) + seg('M260 1010 V1100 H468', 'coolv', 4, 1);
  // condenser: a zig-zag coil outside; evaporator: a coil inside the cabinet
  let zc = 'M820 1010', ze = 'M260 610'; for (let i = 0; i < 8; i++) { zc += ` l${i % 2 ? -46 : 46} -25 l${i % 2 ? 46 : -46} -25`; ze += ` l${i % 2 ? 46 : -46} 25 l${i % 2 ? -46 : 46} 25`; }
  b += `<path class="pipe hotv ${lit(2) ? '' : 'dim'}" style="stroke-width:11" d="${zc}"/><path class="pipe cold ${lit(4) ? '' : 'dim'}" style="stroke-width:11" d="${ze}"/>`;
  b += `<path class="flowdash" ${anim('fr-flow', t, 0.8)} d="M612 1100 H820 V520 H260 V1100 H468"/>`;
  b += `<ellipse class="part ${hl === 1 ? 'hl' : ''}" cx="540" cy="1100" rx="74" ry="50"/><rect class="part ${hl === 3 ? 'hl' : ''}" x="490" y="490" width="100" height="60" rx="12"/>`;
  b += txt(540, 1108, 'M', 34, 0.9, 'middle', '#ffe36b');
  const L: [number, number, string, string, string][] = [[540, 1196, 'compressor', 'middle', '1'], [900, 800, 'condenser', 'start', '2'], [540, 456, 'expansion device', 'middle', '3'], [140, 800, 'evaporator', 'end', '4']];
  L.forEach((q, i) => { const o = labels > i ? 1 : 0; if (o) b += txt(q[0], q[1], q[2], 30, hl === i + 1 || hl === 5 || hl === 0 ? 1 : 0.45, q[3], hl === i + 1 ? '#ffd84a' : '#ffffff'); });
  if (u !== null) { const p = along(u + 0.03); b += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="19" fill="#fff" stroke="#1a2558" stroke-width="5"/>`; }
  return b;
}

export function illustration(name: string, t: number, c: any): string {
  const a = t - c.t0, o = (d: number) => on(t, c.t0 + d);
  if (name === 'loop') { const n = c.named ? 4 : Math.floor(Math.max(0, a - 0.4) / 0) || 4; void n; const u = Math.max(0, a - 1.0) / 9;
    return card('The sealed loop', loop(t, 0, u, 4) + txt(540, 380, 'teaching model; the layout varies between fridges', 26, 0.85, 'middle', '#b9c6ff') + txt(540, 1290, 'one direction, and back to the start', 28, o(6), 'middle', '#ffd84a'), foot('Refrigerant travels round sealed tubing', o(2))); }
  if (name === 'code') { const k: [string, string][] = [['#ff7a4d', 'hotter vapour, higher pressure'], ['#ffc44d', 'warm liquid, higher pressure'], ['#4aa8ff', 'cold mixture, lower pressure'], ['#a9d8ff', 'cool vapour, lower pressure']]; let b = '';
    k.forEach((q, i) => { const oo = o(0.5 + i * 1.2); b += `<g opacity="${oo.toFixed(2)}"><rect x="200" y="${520 + i * 170}" width="150" height="34" rx="17" fill="${q[0]}"/></g>` + txt(390, 548 + i * 170, q[1], 32, oo, 'start'); });
    return card('What the colours mean', b + txt(540, 400, 'a code for conditions, not the real colour of the fluid', 26, 0.9, 'middle', '#b9c6ff') + txt(540, 1240, 'no pipe is full of blue snow', 28, o(6), 'middle', '#ffd84a'), foot('Teaching colours only', o(1))); }
  if (name === 'comp') { const o2 = on(t, c.cond), u = 0.0 + Math.min(0.3, Math.max(0, a - 1) / 24); let b = loop(t, t < c.cond ? 1 : 2, u, 4);
    b += arrow(540, 1330, 540, 1180, 'work', o(1.2), t) + txt(540, 1372, 'electricity drives the motor', 26, o(1.2), 'middle', '#ffe36b') + txt(700, 1060, 'hotter, higher pressure', 24, o(4), 'middle', '#ffb59a');
    for (let i = 0; i < 4; i++) b += arrow(880, 650 + i * 100, 990, 620 + i * 100, 'heat', o2 * (0.6 + 0.4 * Math.sin(t * 2 + i) ** 2), t);
    b += txt(905, 1040, 'heat out,', 26, o2, 'start', '#ffb59a') + txt(905, 1074, 'into the room', 26, o2, 'start', '#ffb59a') + txt(700, 560, 'becoming liquid', 24, on(t, c.cond + 5), 'middle', '#ffe0a0');
    return card(t < c.cond ? 'Compress' : 'Release heat', b, foot(t < c.cond ? 'Squeezed vapour leaves hotter' : 'Warmer than the room, so heat flows out', o(3))); }
  if (name === 'work') { const o2 = on(t, c.add); let b = `<rect class="cab" x="170" y="560" width="300" height="520" rx="18"/>` + txt(320, 520, 'inside', 30, 1) + txt(800, 520, 'the room', 30, 1);
    b += arrow(360, 760, 760, 760, 'heat', o(0.8), t) + txt(560, 730, 'heat removed from inside', 26, o(0.8), 'middle', '#ffb59a') + arrow(560, 1230, 760, 940, 'work', o2, t) + txt(560, 1275, 'electrical energy to run the system', 26, o2, 'middle', '#ffe36b');
    b += `<g opacity="${on(t, c.add + 2.5).toFixed(2)}"><rect x="770" y="700" width="170" height="300" rx="20" fill="#ff9a6b" fill-opacity="0.25" stroke="#ffb59a" stroke-width="4"/></g>` + txt(855, 840, 'both', 30, on(t, c.add + 2.5)) + txt(855, 878, 'arrive here', 26, on(t, c.add + 2.5));
    return card('Two arrows into the room', b + txt(540, 400, 'no measured amounts; arrows are not to scale', 26, 0.85, 'middle', '#b9c6ff'), foot('Heat from inside, plus the work supplied', on(t, c.add + 3))); }
  if (name === 'evap') { const o2 = on(t, c.ev), o3 = on(t, c.air), u = 0.42 + Math.min(0.42, Math.max(0, a - 1) / 40); let b = loop(t, t < c.ev ? 3 : 4, u, 4);
    b += txt(540, 610, 'pressure drops', 26, o(2), 'middle', '#a9d8ff') + txt(380, 480, 'very cold mixture', 24, o(6), 'middle', '#9fd0ff');
    b += `<g opacity="${o2.toFixed(2)}"><rect x="300" y="880" width="90" height="60" rx="10" fill="#3f77c9" stroke="#f3ead2" stroke-width="5"/></g>` + txt(345, 975, 'food', 22, o2);
    for (let i = 0; i < 3; i++) b += arrow(360 - 0, 870 - i * 80, 300, 840 - i * 80, 'heat', o2 * (0.6 + 0.4 * Math.sin(t * 2 + i) ** 2), t);
    b += `<g opacity="${o3.toFixed(2)}"><path class="air" ${anim('fr-creep', t, 0.9)} d="M395 900 Q410 700 340 640"/><path class="air" ${anim('fr-creep', t, 0.9)} d="M200 660 Q190 860 280 990"/></g>` + txt(620, 860, 'dashed: air in the cabinet', 24, o3, 'start', '#d6e6ff') + txt(620, 896, 'solid: fluid in the loop', 24, o3, 'start', '#ffffff');
    return card(t < c.ev ? 'Expand' : 'Absorb heat', b, foot(t < c.ev ? 'A different condition, not new energy' : 'Heat flows from the food into the refrigerant', o(3))); }
  if (name === 'wall') { const o2 = o(5); let b = `<rect class="shell" x="690" y="470" width="40" height="700"/><rect class="foam" x="450" y="470" width="240" height="700"/><rect class="liner" x="420" y="470" width="30" height="700"/>`;
    b += txt(855, 500, 'the room', 30, 1) + txt(260, 500, 'inside', 30, 1) + txt(710, 1215, 'outer shell', 24, o(1)) + txt(570, 1215, 'insulation', 24, o(2.2), 'middle', '#f2c879') + txt(420, 1215, 'liner', 24, o(3.4));
    for (let i = 0; i < 3; i++) b += `<g opacity="${o2.toFixed(2)}"><path class="heat" style="stroke-width:6;stroke-dasharray:10 18;animation:fr-creep 3.2s linear infinite reverse;animation-delay:${(-(t % 3.2)).toFixed(3)}s;animation-play-state:paused" d="M860 ${640 + i * 170} H330"/></g>`;
    b += txt(540, 1290, 'heat still creeps in, slowly', 28, o2, 'middle', '#ffb59a');
    return card('A slice of the wall', b + txt(540, 400, 'insulation slows the leak; it does not cool', 26, 0.85, 'middle', '#b9c6ff'), foot('Walls and seal limit the heat coming in', o2)); }
  if (name === 'ctrl' || name === 'lapse') { const lap = name === 'lapse', X0 = 200, X1 = 900, Y = (v: number) => 860 - v * 170, prog = lap ? Math.min(1, Math.max(0, a - 0.8) / c.dur) : Math.min(1, Math.max(0, a - 1.5) / 9);
    let pth = ''; const N = 140; for (let i = 0; i <= N * prog; i++) { const x = i / N, v = 0.75 * Math.sin(x * 15.5) * (0.85 + 0.15 * Math.sin(x * 4.1)); pth += (i ? ' L' : 'M') + (X0 + (X1 - X0) * x).toFixed(1) + ' ' + Y(v).toFixed(1); }
    let b = `<rect class="band" x="${X0}" y="${Y(0.8)}" width="${X1 - X0}" height="${Y(-0.8) - Y(0.8)}" rx="8"/><line x1="${X0}" y1="1060" x2="${X1}" y2="1060" stroke="#8fa0e8" stroke-width="4"/><path class="trace" d="${pth}"/>`;
    b += txt(X0 - 14, Y(0.8) + 8, 'warmer', 22, 0.9, 'end', '#ffb59a') + txt(X0 - 14, Y(-0.8) + 8, 'cooler', 22, 0.9, 'end', '#9fd0ff') + txt(540, Y(0) + 300, 'time', 24, 0.9, 'middle', '#b9c6ff') + txt(540, Y(1.25), 'the range it is set to keep', 26, o(1), 'middle', '#9ff0c0');
    if (lap) { const hh = 13 + Math.floor(prog * 4), mm = Math.floor((prog * 240) % 60); b += `<rect x="690" y="430" width="230" height="84" rx="16" fill="#0f1738" stroke="#cfd9ff" stroke-width="4"/>` + txt(805, 488, `${hh}:${String(mm - mm % 5).padStart(2, '0')}`, 44, 1, 'middle', '#ffe36b') + txt(330, 488, 'time passing, speeded up', 26, 0.95, 'middle', '#ffffff'); }
    else b += txt(540, 1180, 'too warm: the system works harder', 28, o(4), 'middle', '#ffb59a') + txt(540, 1228, 'cool enough: it eases off', 28, o(7), 'middle', '#9fd0ff');
    return card(lap ? 'An ordinary afternoon' : 'Measure, compare, adjust', b + txt(540, 385, lap ? 'illustrative trace, no measured values' : 'simplified; fridges manage this in different ways', 24, 0.85, 'middle', '#b9c6ff'), foot(lap ? 'Doors shut, nothing moved' : 'Keeping conditions inside a range', o(2))); }
  // recap: the whole loop once, each part lighting as Noor names it
  const k = t < c.at[0] ? 0 : t < c.at[1] ? 4 : t < c.at[2] ? 1 : t < c.at[3] ? 2 : 3, u = 0.55 + Math.max(0, a - 0.5) / c.dur;
  return card('Once more, all the way round', loop(t, k, u, 4) + txt(540, 380, 'teaching model, simplified', 26, 0.85, 'middle', '#b9c6ff'), foot('Collect heat inside, release it outside, repeat', on(t, c.at[3])));
}
