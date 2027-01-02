// Teaching-screen drawings for "The Ship That Carries a Town" (SVG, styled and animated from ship.css).
// Every drawing is a simplified slice through the foil tray sitting in the tub; none of it is to scale.
import { card, foot, txt, on } from './ill.js';

const anim = (name: string, t: number, dur: number) => `style="animation:${name} ${dur}s linear infinite;animation-delay:${(-(t % dur)).toFixed(3)}s;animation-play-state:paused;animation-fill-mode:both"`;
const WLY = 860, X0 = 190, X1 = 890;                                       // waterline height and the tub's inner walls on the card
const cl = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { v = cl(v); return v * v * (3 - 2 * v); };
const sea = (t: number) => `<rect class="sea" x="${X0}" y="${WLY}" width="${X1 - X0}" height="300"/><path class="seatop" ${anim('sh-lap', t, 2.4)} d="M${X0} ${WLY} H${X1}"/>` +
  `<path d="M${X0} 560 V1160 H${X1} V560" fill="none" stroke="#9fb4d8" stroke-width="6" opacity="0.7"/>`;
/** the tray in section: cx = centre, draft = depth below the waterline, heel in degrees, w = width, h = wall height */
function tray(cx: number, draft: number, heel: number, opts: { disp?: number; air?: boolean; loads?: number[] } = {}, w = 360, h = 150) {
  const y = WLY + draft, L = cx - w / 2, R = cx + w / 2, T = y - h; let b = '';
  if (opts.disp && heel === 0) b += `<rect class="disp" x="${L}" y="${WLY}" width="${w}" height="${draft}" opacity="${(0.38 * opts.disp).toFixed(2)}"/><path class="dispedge" opacity="${opts.disp.toFixed(2)}" d="M${L} ${WLY} V${y} H${R} V${WLY}"/>`;
  let g = opts.air ? `<rect class="air" x="${L}" y="${T}" width="${w}" height="${h}"/>` : '';
  g += `<path class="foil" d="M${L - 14} ${T} L${L} ${y} H${R} L${R + 14} ${T}"/>`;
  for (const lx of opts.loads ?? []) g += `<rect class="load" x="${cx + lx - 22}" y="${y - 24}" width="44" height="18" rx="5"/>`;
  return b + `<g transform="rotate(${heel.toFixed(2)} ${cx} ${WLY})">${g}</g>`;
}
const arrow = (x: number, y0: number, y1: number, cls: string, o: number) => { const d = y1 > y0 ? 1 : -1; return o <= 0.01 ? '' : `<g opacity="${o.toFixed(2)}"><path class="${cls}" d="M${x} ${y0} V${y1}"/><path class="${cls}" d="M${x - 24} ${y1 - d * 28} L${x} ${y1} L${x + 24} ${y1 - d * 28}"/></g>`; };

export function illustration(name: string, t: number, c: any): string {
  const o = (d: number) => on(t, c.t0 + d);
  if (name === 'disp') {   // 3B: the space the tray takes up below the waterline
    const s = on(t, c.shade), a = on(t, c.air);
    return card('A slice through the tray', sea(t) + tray(540, 70, 0, { disp: s, air: a > 0.01 }) + txt(540, 440, 'simplified slice, not to scale', 26, 0.85, 'middle', '#b9c6ff')
      + txt(540, 790, 'air inside', 32, a, 'middle', '#ffffff') + txt(540, 1000, 'space taken up below the waterline', 30, s, 'middle', '#ffd84a') + txt(300, 1110, 'water outside', 28, o(1.2), 'middle', '#d6ecff')
      + txt(540, 1290, 'The water that was here has been pushed aside', 28, a, 'middle', '#ffd84a'), foot('The shading is a graphic, not a colour in the water', o(1.5)));
  }
  if (name === 'bal') {    // 4A: weight down, buoyancy up; the tray settles until they match
    const u = sm((t - c.sink) / 4.2), draft = 10 + 62 * u, up = 60 + 170 * u, w = on(t, c.t0 + 0.8), b = on(t, c.push), done = on(t, c.stop);
    return card('Two forces on one tray', sea(t) + tray(540, draft, 0, { disp: b }) + arrow(470, 590, 820, 'down', w) + arrow(610, WLY + draft + 20 + up, WLY + draft + 20, 'up', b)
      + txt(330, 640, 'weight', 34, w, 'middle', '#ff8f6b') + txt(330, 680, 'tray and everything in it', 24, w, 'middle', '#ffc2ad')
      + txt(770, 1060, 'buoyancy', 34, b, 'middle', '#7fd0ff') + txt(770, 1100, 'matches the weight of', 24, b, 'middle', '#c8e9ff') + txt(770, 1130, 'the water moved aside', 24, b, 'middle', '#c8e9ff')
      + txt(540, 440, 'simplified slice, not to scale', 26, 0.85, 'middle', '#b9c6ff') + txt(540, 1290, 'Equal arrows: it stops sinking and stays there', 28, done, 'middle', '#ffd84a'), foot('Deeper means more water moved aside, and more push', on(t, c.push + 1.5)));
  }
  if (name === 'load') {   // 4C: what counts as weight, and why a hollow hull helps
    const items = ['shell', 'engines', 'fuel', 'people', 'bags']; let b = sea(t) + tray(540, 64, 0, { air: true, loads: [-110, -55, 0, 55, 110].slice(0, Math.round(5 * cl((t - c.t0 - 0.6) / 3.5))) });
    items.forEach((s, i) => { const a = on(t, c.t0 + 0.6 + i * 0.7), x = 215 + i * 163; if (a > 0.01) b += `<g opacity="${a.toFixed(2)}"><rect class="chip" x="${x - 72}" y="520" width="144" height="60" rx="18"/></g>` + txt(x, 562, s, 30, a, 'middle', '#ffffff'); });
    const h = on(t, c.hollow);
    return card('What the water has to balance', b + txt(540, 440, 'simplified slice, not to scale', 26, 0.85, 'middle', '#b9c6ff') + txt(540, 640, 'everything aboard counts as weight', 28, o(0.6), 'middle', '#ff8f6b')
      + txt(540, 770, 'mostly air: a lot of room, not a lot of metal', 28, h, 'middle', '#ffffff') + txt(540, 1290, 'A hollow hull takes up space without being solid steel', 28, h, 'middle', '#ffd84a'), foot('Ship and load together must weigh no more than the water it can move aside', on(t, c.hollow + 2)));
  }
  if (name === 'free') {   // 6B: freeboard on a heeled tray; floating and stable are separate questions
    const heel = 11 * sm((t - c.t0 - 0.5) / 1.6) * (1 - sm((t - c.back) / 1.8)), f = on(t, c.t0 + 2.4) * (1 - on(t, c.back)), q = on(t, c.two);
    const lo = 150 - 70 - 34 * heel / 11 * 3.1, hi = 150 - 70 + 34 * heel / 11 * 3.1, br = (x: number, hgt: number, lab: string, side: number) => hgt < 4 ? '' : `<path class="brace" d="M${x} ${WLY - 4} V${WLY - hgt} M${x - 12} ${WLY - 4} H${x + 12} M${x - 12} ${WLY - hgt} H${x + 12}"/>` + txt(x + side * 24, WLY - hgt / 2 + 8, lab, 24, 1, side > 0 ? 'start' : 'end', '#9af0b8');
    return card('Freeboard', sea(t) + tray(540, 70, heel, { loads: heel > 0.3 ? [60, 90, 120, 150].map(x => x - 40 * (1 - heel / 11)) : [-40, -10, 20, 50] }) + `<g opacity="${f.toFixed(2)}">${br(760, Math.max(0, lo), 'hardly any left', 1)}${br(320, hi, 'plenty', -1)}</g>`
      + txt(540, 440, 'simplified slice, not to scale', 26, 0.85, 'middle', '#b9c6ff') + txt(540, 560, 'freeboard: dry side above the water', 30, o(1.8), 'middle', '#9af0b8')
      + txt(540, 1240, 'Buoyancy: does it float?', 28, q, 'middle', '#7fd0ff') + txt(540, 1290, 'Stability: does it stay upright while it does?', 28, q, 'middle', '#ffd84a'), foot('Related questions, not the same promise', on(t, c.two + 1)));
  }
  return '';
}
