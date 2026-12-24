// Explanatory illustrations for "Santa Versus the Hill"
import { c01, sm, txt, on, card, foot, arrow } from './ill.js';
const ring = (x, y, r, teeth, col, a = 0) => { let d = ''; for (let i = 0; i < teeth; i++) { const t = a + i / teeth * 6.283; d += `<line x1="${(x + Math.cos(t) * r).toFixed(1)}" y1="${(y + Math.sin(t) * r).toFixed(1)}" x2="${(x + Math.cos(t) * (r + 9)).toFixed(1)}" y2="${(y + Math.sin(t) * (r + 9)).toFixed(1)}" stroke="${col}" stroke-width="5"/>`; } return `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${col}" stroke-width="8"/>${d}<circle cx="${x}" cy="${y}" r="8" fill="${col}"/>`; };
const sweep = (x, y, r, frac, col) => { const n = Math.max(0.001, frac), full = Math.floor(n), part = n - full, a = -Math.PI / 2 + part * 6.283, big = part > 0.5 ? 1 : 0; return (full ? `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${col}" stroke-width="14" opacity="0.55"/>` : '') + `<path d="M${x} ${y - r}A${r} ${r} 0 ${big} 1 ${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r).toFixed(1)}" fill="none" stroke="${col}" stroke-width="14" stroke-linecap="round"/><circle cx="${(x + Math.cos(a) * r).toFixed(1)}" cy="${(y + Math.sin(a) * r).toFixed(1)}" r="16" fill="#ffd21f"/>`; };
function drive(y, rs, label, turns, u, o, note) { // one drivetrain row: front ring, chain, sprocket and the wheel's rotation for one pedal turn
  const fx = 760, rx = 330, rf = 82, a = u * 6.283, wa = a * turns;
  return `<g opacity="${o.toFixed(2)}"><circle cx="${rx}" cy="${y}" r="170" fill="none" stroke="#5a678f" stroke-width="16"/>${sweep(rx, y, 170, u * turns, '#ff9d3c')}<line x1="${fx}" y1="${y - rf}" x2="${rx}" y2="${y - rs}" stroke="#0c1024" stroke-width="9"/><line x1="${fx}" y1="${y + rf}" x2="${rx}" y2="${y + rs}" stroke="#0c1024" stroke-width="9"/>${ring(fx, y, rf, 32, '#cfd6ea', a)}${ring(rx, y, rs, Math.round(rs / 2.9), '#cfd6ea', wa)}${sweep(fx, y, rf + 30, u, '#7fd0ff')}</g>` + txt(540, y - 200, label, 42, o) + txt(540, y + 228, note, 36, o * on(u, 0.9, 0.1), 'middle', '#ffd84a'); }
export function illustration(scene, t, c) {
  if (scene === 'sketch') { // Noor's pencil drawing, built up stroke by stroke
    const dash = (len, u) => `stroke-dasharray="${len}" stroke-dashoffset="${(len * (1 - c01(u))).toFixed(0)}"`, P = 'fill="none" stroke="#2a3556" stroke-width="9" stroke-linecap="round"';
    const u1 = (t - c.tBig) / 1.8, u2 = (t - c.tSmall) / 1.2, u3 = (t - c.tLines) / 1.4, u4 = (t - c.tLines - 1.5) / 1.4;
    let b = `<rect x="110" y="330" width="860" height="960" rx="18" fill="#fbf7ea"/>` + Array.from({ length: 14 }, (_, i) => `<line x1="130" y1="${400 + i * 62}" x2="950" y2="${400 + i * 62}" stroke="#cfdcea" stroke-width="3"/>`).join('');
    b += `<circle cx="700" cy="800" r="150" ${P} ${dash(950, u1)}/><circle cx="330" cy="800" r="62" ${P} ${dash(400, u2)}/><line x1="700" y1="650" x2="330" y2="738" ${P} ${dash(390, u3)}/><line x1="700" y1="950" x2="330" y2="862" ${P} ${dash(390, u4)}/>`;
    b += txt(700, 1040, 'front ring', 40, on(t, c.tBig + 1.6), 'middle', '#2a3556') + txt(330, 1040, 'sprocket', 40, on(t, c.tSmall + 1.0), 'middle', '#2a3556') + txt(520, 640, 'chain', 40, on(t, c.tLines + 2.6), 'middle', '#2a3556');
    return card("Noor's notebook", b, foot('The whole drivetrain, in one sketch', on(t, c.tEnd)), 'DRAWING'); }
  if (scene === 'ratio') {
    const oA = on(t, c.tSmall), oB = on(t, c.tLarge), uA = sm((t - c.tSmall - 0.8) / 5), uB = sm((t - c.tLarge - 0.8) / 5), oE = on(t, c.tEnergy);
    let b = txt(540, 318, 'front ring: 32 teeth (on the right of each pair)', 32, on(t, c.t0), 'middle', '#cfd6ea');
    b += drive(575, 37, 'small sprocket: fastest gear', 2.5, uA, oA, 'wheel: 2.5 turns   a long way, a hard push');
    b += drive(1070, 64, 'large sprocket: climbing gear', 1.46, uB, oB, 'wheel: about 1.5 turns   a short way, a gentle push');
    return card('One turn of the pedals', b, foot(oE > 0.5 ? 'Same work to reach the top, spread over more turns' : 'blue: pedals   orange: wheel', Math.max(oA, oE))); }
  return '';
}
