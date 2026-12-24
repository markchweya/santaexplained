// Explanatory illustrations for "The Cold Bench Mystery"
import { c01, sm, txt, on, card, foot, arrow } from './ill.js';
const WARM = '#ff9d3c', OAKC = '#b98552', ALUC = '#c3cad2';
const block = (x, y, col, name, temp, o) => `<g opacity="${o.toFixed(2)}"><rect x="${x - 190}" y="${y}" width="380" height="330" rx="22" fill="${col}"/><rect x="${x - 190}" y="${y}" width="380" height="330" rx="22" fill="none" stroke="#fff" stroke-opacity="0.35" stroke-width="4"/></g>` + txt(x, y + 400, name, 40, o) + txt(x, y + 456, temp, 44, o, 'middle', '#cfe0ff');
const hand = (x, y, o) => `<g opacity="${o.toFixed(2)}"><rect x="${x - 150}" y="${y - 120}" width="300" height="120" rx="50" fill="#f0b48c"/>${[-110, -55, 0, 55].map((d, i) => `<rect x="${x + d - 8}" y="${y - 30}" width="56" height="${[62, 78, 82, 70][i]}" rx="26" fill="#f0b48c"/>`).join('')}</g>`;
export function illustration(scene, t, c) {
  if (scene === 'heat') {
    const oH = on(t, c.tHand), oB = on(t, c.tBlocks), touch = sm((t - c.tFlow + 0.8) / 0.8), fl = on(t, c.tFlow), oO = on(t, c.tOak), oA = on(t, c.tAlu), oN = on(t, c.tNo); let b = '';
    const hy = 560 + 130 * touch, by = 770;
    b += block(290, by, OAKC, 'oak', '20 °C', oB) + block(790, by, ALUC, 'aluminium', '20 °C', oB);
    // heat that has entered each block: it lingers near the surface in oak and spreads through aluminium
    const gO = c01((t - c.tFlow) / 9), gA = c01((t - c.tFlow) / 4);
    b += `<ellipse cx="290" cy="${by + 6}" rx="${150 * fl}" ry="${(18 + 34 * gO) * fl}" fill="${WARM}" opacity="${(0.75 * fl).toFixed(2)}" filter="url(#soft)"/><rect x="600" y="${by}" width="380" height="${(330 * gA * fl).toFixed(0)}" rx="22" fill="${WARM}" opacity="${(0.16 * fl).toFixed(2)}"/>`;
    for (const [x, n, sp, len] of [[290, 2, 0.35, 46], [790, 5, 1.5, 150]]) for (let i = 0; i < n; i++) { const u = (t * sp + i / n) % 1, ax = x + (i - (n - 1) / 2) * (n > 2 ? 62 : 90); b += arrow(ax, by + 14 + (len * 0.5) * u, ax + (x > 500 ? (i - 2) * 22 * u : 0), by + 14 + len * 0.5 * u + len * 0.6, WARM, fl * Math.sin(u * 3.14), 12); }
    b += hand(290, hy, oH) + hand(790, hy, oH) + txt(540, 400, 'hand: about 33 °C at the skin', 42, oH, 'middle', '#ffd2a8');
    b += txt(290, 1300, 'heat leaves slowly', 38, oO, 'middle', WARM) + txt(790, 1300, 'heat leaves quickly', 38, oA, 'middle', WARM);
    return card('Where does the heat go?', b, foot(oN > 0.5 ? 'Nothing cold flows in. Heat flows out.' : fl > 0.5 ? 'Heat flows from warmer to cooler' : 'Both blocks are cooler than the hand', Math.max(oB, oN))); }
  if (scene === 'ice') {
    const o1 = on(t, c.t0), fl = on(t, c.tFlow), mA = c01((t - c.tFlow) / 9), mO = c01((t - c.tFlow) / 40); let b = ''; const by = 800;
    b += block(290, by, OAKC, 'oak', '20 °C', o1) + block(790, by, ALUC, 'aluminium', '20 °C', o1);
    for (const [x, m] of [[290, mO], [790, mA]]) { const s = 150 * (1 - 0.6 * m); b += `<rect x="${x - 75}" y="${(by - s).toFixed(0)}" width="150" height="${s.toFixed(0)}" rx="18" fill="#dff2ff" opacity="${(0.92 * o1).toFixed(2)}" stroke="#fff" stroke-width="4"/><ellipse cx="${x}" cy="${by}" rx="${(80 + 110 * m).toFixed(0)}" ry="${(6 + 10 * m).toFixed(0)}" fill="#8fc8ee" opacity="${(0.85 * fl * Math.min(1, m * 6)).toFixed(2)}"/>`; }
    b += txt(540, 560, 'ice: 0 °C', 44, o1, 'middle', '#dff2ff');
    for (const [x, n, sp] of [[290, 2, 0.35], [790, 5, 1.5]]) for (let i = 0; i < n; i++) { const u = (t * sp + i / n) % 1, ax = x + (i - (n - 1) / 2) * (n > 2 ? 30 : 60); b += arrow(ax, by + 200 - 120 * u, ax, by + 110 - 120 * u, WARM, fl * Math.sin(u * 3.14), 12); }
    b += txt(290, 1330, 'heat arrives slowly', 38, fl, 'middle', WARM) + txt(790, 1330, 'heat arrives quickly', 38, fl, 'middle', WARM);
    return card('This time the block is the warm one', b, foot('Heat flows from the block into the ice', fl)); }
  return '';
}
