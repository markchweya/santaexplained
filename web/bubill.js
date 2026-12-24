// Explanatory illustrations for "The Bubble That Wouldn't Last"
import { c01, sm, txt, on, card, foot, lead, drop } from './ill.js';
const PAL = ['#ff9ad5', '#9af0c0', '#8fb8ff', '#ffe08a', '#c79aff', '#8ff0ea'];
const soap = (x, y, up, o = 1) => `<g opacity="${o.toFixed(2)}"><line x1="${x}" y1="${y}" x2="${x}" y2="${y + (up ? -46 : 46)}" stroke="#ffd84a" stroke-width="6" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="13" fill="#ff8fb0"/></g>`;
export function illustration(scene, t, c) {
  if (scene === 'film') { // a thin layer of water with soap gathered at both surfaces
    const oW = on(t, c.tWater), oS = on(t, c.tSoap), oStr = on(t, c.tStretch), oThin = on(t, c.tThin);
    let b = `<rect x="120" y="640" width="840" height="230" rx="20" fill="#3f8fd8" opacity="${(0.85 * oW).toFixed(2)}"/>` + txt(540, 772, 'water', 54, oW);
    for (let i = 0; i < 12; i++) { const x = 160 + i * 69, o = oS * c01((t - c.tSoap) * 3 - i * 0.15); b += soap(x, 640, true, o) + soap(x, 870, false, o); }
    b += lead(850, 600, 900, 480, oS, '#ffd84a') + txt(880, 450, 'soap', 46, oS, 'middle', '#ffd84a') + lead(850, 912, 900, 1030, oS, '#ffd84a') + txt(880, 1085, 'soap', 46, oS, 'middle', '#ffd84a');
    b += txt(540, 1200, 'Soap lets water stretch into a sheet', 42, oStr) + txt(540, 1262, 'A real film is thousands of times thinner than a hair', 36, oThin, 'middle', '#b9c6ff');
    return card('Inside a soap film', b, foot('greatly enlarged   not to scale', oW)); }
  if (scene === 'burst') { // a hole opens; its rim rolls up the liquid and breaks into droplets
    const u = c01((t - c.tHole) / (c.tDrops - c.tHole + 1.6)), R = 330, cx = 540, cy = 800, hole = sm(u) * R * 1.02, oF = 1 - c01((u - 0.92) / 0.08), oD = on(t, c.tDrops), oL = on(t, c.tStill);
    let b = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#8fb8ff" fill-opacity="${(0.22 * oF).toFixed(2)}" stroke="#cfe2ff" stroke-width="7" stroke-opacity="${oF.toFixed(2)}"/>`;
    for (let i = 0; i < 5; i++) b += `<path d="M${cx - R * 0.8} ${cy - 180 + i * 90}Q${cx} ${cy - 230 + i * 90} ${cx + R * 0.8} ${cy - 180 + i * 90}" fill="none" stroke="${PAL[i]}" stroke-width="9" opacity="${(0.5 * oF).toFixed(2)}"/>`;
    if (t > c.tHole) { const hx = cx + 90, hy = cy - 120; b += `<clipPath id="bc"><circle cx="${cx}" cy="${cy}" r="${R - 3}"/></clipPath><g clip-path="url(#bc)"><circle cx="${hx}" cy="${hy}" r="${(hole * 1.5).toFixed(1)}" fill="#1a2558"/><circle cx="${hx}" cy="${hy}" r="${(hole * 1.5).toFixed(1)}" fill="none" stroke="#fff" stroke-width="${(8 + 16 * u).toFixed(1)}" opacity="${oF.toFixed(2)}"/></g>`;
      b += lead(hx + hole * 1.06, hy - hole * 1.06, 850, 420, on(t, c.tRim) * oF, '#ffd84a') + txt(850, 390, 'rolled-up rim', 40, on(t, c.tRim) * oF, 'middle', '#ffd84a'); }
    for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283 + 0.3, tt = Math.max(0, t - c.tDrops - (i % 5) * 0.08), r0 = R * (0.75 + 0.25 * ((i * 7) % 5) / 5); b += drop(cx + Math.cos(a) * (r0 + tt * 22), cy + Math.sin(a) * (r0 + tt * 22) + tt * tt * 26, 9 + (i % 3) * 3, oD * c01(2.4 - tt * 0.5)); }
    b += txt(540, 1262, 'Same liquid, new shape', 44, oL);
    return card('The instant a bubble bursts', b, foot('no smoke   no bang', oD), 'SLOW MOTION   ILLUSTRATION'); }
  if (scene === 'drain') { // one minute in a few seconds: bands sink, the top thins, the film breaks there
    const u = c01((t - c.t0) / (c.tBreak - c.t0)), R = 300, cx = 540, cy = 760, broke = t > c.tBreak, oE = on(t, c.tEvap), sec = Math.round(u * 60);
    let b = `<defs><clipPath id="dc"><circle cx="${cx}" cy="${cy}" r="${R - 5}"/></clipPath></defs><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#d9dde2" stroke-width="12"/>`;
    if (!broke) { b += `<g clip-path="url(#dc)">`; for (let i = 0; i < 9; i++) { const y = cy - R + (i / 9 + u * 0.75) * 2 * R * (0.55 + 0.45 * (1 - u)) + u * R * 0.5; b += `<rect x="${cx - R}" y="${y.toFixed(1)}" width="${2 * R}" height="${(2 * R / 9 * (1 - 0.4 * u)).toFixed(1)}" fill="${PAL[i % 6]}" opacity="0.6"/>`; }
      b += `<rect x="${cx - R}" y="${cy - R}" width="${2 * R}" height="${(u * R * 0.95).toFixed(1)}" fill="#10183a" opacity="0.85"/></g>` + txt(cx, cy - R + 60, 'very thin', 34, c01(u * 3 - 1.2), 'middle', '#b9c6ff'); }
    else { const tt = t - c.tBreak; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; b += drop(cx + Math.cos(a) * R * 0.92, cy + Math.sin(a) * R * 0.92 + tt * tt * 160, 10, c01(1.6 - tt)); } b += txt(cx, cy, 'breaks at the thin top', 42, on(t, c.tBreak + 0.2)); }
    b += `<line x1="900" y1="${cy - 200}" x2="900" y2="${cy + 200}" stroke="#7fd0ff" stroke-width="10" stroke-linecap="round" marker-end="url(#ah)"/>` + txt(900, cy + 270, 'draining', 36, 1, 'middle', '#7fd0ff');
    for (let i = 0; i < 4; i++) { const yy = ((t * 60 + i * 50) % 200); b += `<path d="M${200 + i * 20} ${cy - 330 - yy}q14 -18 0 -36q-14 -18 0 -36" fill="none" stroke="#ffd84a" stroke-width="6" opacity="${(oE * (1 - yy / 200)).toFixed(2)}"/>`; }
    b += txt(230, cy - 250, 'evaporating', 36, oE, 'middle', '#ffd84a') + txt(540, 1262, `0:${String(broke ? 60 : sec).padStart(2, '0')}`, 64, 1, 'middle', '#fff');
    return card('A still film, watched for a minute', b, foot('thinnest at the top', on(t, c.tThin)), 'TIME-LAPSE   ILLUSTRATION'); }
  return '';
}
