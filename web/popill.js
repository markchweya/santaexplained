// Explanatory illustrations for "The Popcorn Mystery": the cut kernel, heating, and the pop slowed down (SVG cards)
const c01 = x => Math.min(1, Math.max(0, x)), sm = u => { u = c01(u); return u * u * u * (u * (u * 6 - 15) + 10); }, eo = u => 1 - (1 - c01(u)) ** 3;
const rnd = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const DOTS = Array.from({ length: 70 }, () => { const a = rnd() * 6.283, r = Math.sqrt(rnd()); return { x: Math.cos(a) * r, y: Math.sin(a) * r, f: 5 + rnd() * 9, p: rnd() * 6.283, r: 5 + rnd() * 3 }; });
const FLECK = Array.from({ length: 46 }, () => { const a = rnd() * 6.283, r = Math.sqrt(rnd()); return [Math.cos(a) * r, Math.sin(a) * r, 6 + rnd() * 9, rnd() * 3]; });
const BUB = Array.from({ length: 22 }, (_, i) => { const a = rnd() * 6.283, d = i < 5 ? rnd() * 0.5 : 0.5 + rnd() * 1.05; return { dx: Math.cos(a) * d * 1.1, dy: Math.sin(a) * d * 0.95, r: 0.42 + rnd() * 0.32, dl: i < 5 ? rnd() * 0.15 : rnd() * 0.45 }; });
const DEFS = `<defs><radialGradient id="kout" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="#ffe08a"/><stop offset="0.5" stop-color="#eba21c"/><stop offset="1" stop-color="#b9730f"/></radialGradient><linearGradient id="ibg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c2a63"/><stop offset="1" stop-color="#121a40"/></linearGradient><filter id="soft"><feGaussianBlur stdDeviation="6"/></filter></defs>`;
const F = 'font-family="Fredoka, sans-serif" font-weight="600"';
const txt = (x, y, s, size, o = 1, anchor = 'middle', col = '#fff') => o <= 0.01 ? '' : `<text x="${x}" y="${y}" text-anchor="${anchor}" ${F} font-size="${size}" fill="${col}" opacity="${o.toFixed(2)}">${s}</text>`;
const tear = (cx, cy, s) => `M${cx} ${cy + 1.2 * s}C${cx + 0.95 * s} ${cy + 0.55 * s} ${cx + 0.98 * s} ${cy - 0.95 * s} ${cx} ${cy - 0.98 * s}C${cx - 0.98 * s} ${cy - 0.95 * s} ${cx - 0.95 * s} ${cy + 0.55 * s} ${cx} ${cy + 1.2 * s}Z`;
const lead = (x1, y1, x2, y2, o, col = '#fff') => o <= 0.01 ? '' : `<g opacity="${o.toFixed(2)}"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x1}" cy="${y1}" r="9" fill="${col}"/></g>`;
const mixc = (a, b, u) => '#' + [0, 2, 4].map(i => Math.round(parseInt(a.slice(1 + i, 3 + i), 16) * (1 - u) + parseInt(b.slice(1 + i, 3 + i), 16) * u).toString(16).padStart(2, '0')).join('');
function kern(cx, cy, s, t, o) {
  const { open = 1, water = 0, jit = 0, steam = 0, soft = 0, hullHi = -1, press = 0, crack = 0, burst = 0, set = 0 } = o; let h = '';
  const kx = cx, ky = cy, crk = [cx + 0.6 * s, cy - 0.74 * s], cen = [cx + 0.12 * s, cy - 0.42 * s], fade = 1 - sm((burst - 0.35) / 0.4);
  // hull (it splits and peels back as the kernel bursts) and the starch inside it
  if (fade > 0.01) {
    h += `<g opacity="${fade.toFixed(2)}"><path d="${tear(kx, ky, s)}" fill="#c8871c" stroke="#8f5d12" stroke-width="5"/><path d="${tear(kx, ky + 0.02 * s, s * 0.86)}" fill="${mixc('#f4d57c', '#fff0b4', soft)}"/>`;
    for (const f of FLECK) h += `<ellipse cx="${kx + f[0] * 0.6 * s}" cy="${ky + f[1] * 0.72 * s - 0.05 * s}" rx="${f[2]}" ry="${f[2] * 0.6}" transform="rotate(${f[3] * 57} ${kx + f[0] * 0.6 * s} ${ky + f[1] * 0.72 * s})" fill="#d9b150" opacity="${(0.55 * (1 - soft)).toFixed(2)}"/>`;
    h += `<ellipse cx="${kx}" cy="${ky + 0.68 * s}" rx="${0.2 * s}" ry="${0.27 * s}" fill="#eec25e" opacity="0.8"/>`;
    if (soft > 0.02) for (let i = 0; i < 4; i++) h += `<path d="M${kx - 0.5 * s} ${ky - 0.35 * s + i * 0.26 * s + 6 * Math.sin(t * 2 + i)}q${0.25 * s} ${-0.09 * s} ${0.5 * s} 0t${0.5 * s} 0" fill="none" stroke="#fff8d8" stroke-width="7" stroke-linecap="round" opacity="${(0.45 * soft).toFixed(2)}"/>`;
    h += `</g>`;
  }
  // moisture held in the starch: blue when liquid, pale as it turns to steam, restless as it heats
  if (water > 0.01 && fade > 0.01) for (const d of DOTS) { const a = jit * 11, x = kx + d.x * 0.6 * s * (1 - 0.22 * Math.max(0, d.y)) + a * Math.sin(t * d.f + d.p), y = ky + d.y * 0.72 * s - 0.04 * s + a * Math.cos(t * d.f * 0.9 + d.p * 2); h += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(d.r * (1 + 0.35 * steam)).toFixed(1)}" fill="${mixc('#4fb2ff', '#f4fbff', steam)}" opacity="${(water * fade * (0.9 - 0.2 * steam)).toFixed(2)}"/>`; }
  if (press > 0.01 && fade > 0.01) for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.3, pu = 0.5 + 0.5 * Math.sin(t * 5 + i), r0 = 0.3 * s, r1 = (0.3 + 0.26 * press * (0.7 + 0.3 * pu)) * s, ex = 1.0, ey = 1.12; const x1 = kx + Math.cos(a) * r0 * ex, y1 = ky + Math.sin(a) * r0 * ey, x2 = kx + Math.cos(a) * r1 * ex, y2 = ky + Math.sin(a) * r1 * ey; h += `<g opacity="${(0.85 * press * fade).toFixed(2)}" stroke="#fff" stroke-width="8" stroke-linecap="round" fill="none"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><path d="M${x2} ${y2}l${-Math.cos(a - 0.5) * 20} ${-Math.sin(a - 0.5) * 20}M${x2} ${y2}l${-Math.cos(a + 0.5) * 20} ${-Math.sin(a + 0.5) * 20}"/></g>`; }
  if (hullHi >= 0 && hullHi <= 1) { const len = 6.6 * s; h += `<path d="${tear(kx, ky, s * 0.96)}" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" stroke-dasharray="${0.55 * s} ${len}" stroke-dashoffset="${-hullHi * len * 0.92}" opacity="0.9"/>`; }
  // the uncut front half lifts away to show the inside
  if (open < 0.99) h += `<g transform="translate(${open * 520} ${-open * 60}) rotate(${open * 14} ${kx} ${ky})" opacity="${(1 - open ** 2).toFixed(2)}"><path d="${tear(kx, ky, s)}" fill="url(#kout)" stroke="#8f5d12" stroke-width="5"/><ellipse cx="${kx - 0.3 * s}" cy="${ky - 0.45 * s}" rx="${0.16 * s}" ry="${0.3 * s}" fill="#fff" opacity="0.5" transform="rotate(24 ${kx - 0.3 * s} ${ky - 0.45 * s})"/><ellipse cx="${kx}" cy="${ky + 1.05 * s}" rx="${0.2 * s}" ry="${0.12 * s}" fill="#f7e3b0"/></g>`;
  if (crack > 0.01 && burst < 0.5) h += `<path d="M${crk[0] - 0.26 * s} ${crk[1] - 0.1 * s}l${0.1 * s} ${0.08 * s}l${0.06 * s} ${-0.07 * s}l${0.1 * s} ${0.12 * s}l${0.08 * s} ${-0.04 * s}l${0.1 * s} ${0.2 * s}" fill="none" stroke="#3a2408" stroke-width="${6 + 14 * crack}" stroke-linecap="round" stroke-linejoin="round" opacity="${crack.toFixed(2)}"/>`;
  if (burst > 0.001) {
    const an = [crk[0] + (cen[0] - crk[0]) * sm(burst), crk[1] + (cen[1] - crk[1]) * sm(burst)], bs = BUB.map(b => { const e = eo((burst - b.dl * 0.8) / (1 - b.dl * 0.8)); return [an[0] + b.dx * s * e * 1.05, an[1] + b.dy * s * e * 1.05, b.r * s * e]; }).filter(b => b[2] > 1);
    for (const b of bs) h += `<circle cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" r="${(b[2] + 7).toFixed(1)}" fill="#d9c79c"/>`;
    for (const b of bs) h += `<circle cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" r="${b[2].toFixed(1)}" fill="#fff8ea"/>`;
    for (const b of bs) h += `<circle cx="${(b[0] - b[2] * 0.22).toFixed(1)}" cy="${(b[1] - b[2] * 0.24).toFixed(1)}" r="${(b[2] * 0.5).toFixed(1)}" fill="#fff" opacity="0.85"/>`;
    if (set > 0.01) for (const b of bs) h += `<path d="M${b[0] - b[2] * 0.6} ${b[1] + b[2] * 0.45}q${b[2] * 0.6} ${b[2] * 0.5} ${b[2] * 1.2} 0" fill="none" stroke="#e3d3ac" stroke-width="6" stroke-linecap="round" opacity="${(0.8 * set).toFixed(2)}"/>`;
    // what is left of the hull, turned back on itself at the middle
    const hb = sm((burst - 0.3) / 0.6); for (const [k, sx] of [[0, -1], [1, 1]]) h += `<path d="M0 0q${sx * 0.42 * s} ${-0.1 * s} ${sx * 0.55 * s} ${-0.42 * s}q${-sx * 0.2 * s} ${0.36 * s} ${-sx * 0.55 * s} ${0.42 * s}z" transform="translate(${cen[0] + sx * 0.04 * s} ${cen[1] + (0.42 + 0.5 * hb) * s}) rotate(${sx * (20 + 60 * hb)})" fill="#a86c1a" stroke="#7a4b0e" stroke-width="4" opacity="${hb.toFixed(2)}"/>`;
    const pf = c01(burst * 2.2); if (pf < 1) for (let i = 0; i < 6; i++) { const a = -0.95 + (i - 2.5) * 0.24, d = (0.5 + pf * 2.2 + i * 0.07) * s; h += `<circle cx="${crk[0] + Math.cos(a) * d}" cy="${crk[1] + Math.sin(a) * d}" r="${(0.1 + pf * 0.2) * s}" fill="#fff" opacity="${(0.5 * (1 - pf)).toFixed(2)}" filter="url(#soft)"/>`; }
  }
  return h;
}
const thermo = (x, y, T, o) => o <= 0.01 ? '' : `<g opacity="${o.toFixed(2)}"><rect x="${x - 22}" y="${y - 400}" width="44" height="420" rx="22" fill="#0d1330" stroke="#cfe3ff" stroke-width="5"/><rect x="${x - 11}" y="${y - 380 + 380 * (1 - c01((T - 20) / 180))}" width="22" height="${380 * c01((T - 20) / 180) + 20}" rx="11" fill="${mixc('#ffb35a', '#ff5a3c', c01((T - 20) / 160))}"/><circle cx="${x}" cy="${y + 30}" r="38" fill="${mixc('#ffb35a', '#ff5a3c', c01((T - 20) / 160))}" stroke="#cfe3ff" stroke-width="5"/></g>` + txt(x, y + 130, Math.round(T) + ' \u00b0C', 46, o) + txt(x, y - 430, 'Heat', 36, o, 'middle', '#cfe3ff');
const gauge = (x, y, P, o) => { if (o <= 0.01) return ''; const a = Math.PI * (1 - c01((P - 1) / 9) * 0.9) + 0.16; return `<g opacity="${o.toFixed(2)}"><path d="M${x - 110} ${y}a110 110 0 0 1 220 0" fill="none" stroke="#cfe3ff" stroke-width="14" stroke-linecap="round"/><path d="M${x + 34} ${y - 105}a110 110 0 0 1 76 105" fill="none" stroke="#ff6a4a" stroke-width="14" stroke-linecap="round"/><line x1="${x}" y1="${y}" x2="${x + Math.cos(a) * 88}" y2="${y - Math.sin(a) * 88}" stroke="#fff" stroke-width="10" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="14" fill="#fff"/></g>` + txt(x, y + 62, P.toFixed(P < 9.95 ? 1 : 0).replace('.0', '') + ' \u00d7', 46, o) + txt(x, y - 140, 'Pressure', 36, o, 'middle', '#cfe3ff'); };
const frame = (tag) => DEFS + `<rect width="1080" height="1920" fill="url(#ibg)"/><rect x="40" y="150" width="1000" height="1290" rx="50" fill="none" stroke="#cfe3ff" stroke-width="5" opacity="0.55"/>` + txt(540, 118, tag, 34, 0.85, 'middle', '#cfe3ff');
const frameL = (tag) => DEFS + `<rect width="1920" height="1080" fill="url(#ibg)"/><rect x="40" y="70" width="1840" height="780" rx="50" fill="none" stroke="#cfe3ff" stroke-width="5" opacity="0.55"/>` + txt(960, 50, tag, 30, 0.85, 'middle', '#cfe3ff') + '<g id="ilb" data-box="70,90,1780,740">';
export const illustration = (scene, t, c) => { const h = ill0(scene, t, c); return globalThis.__LAND ? h + '</g>' : h; };
const fio = (t, a, b, d = 0.4) => c01((t - a) / d) * c01((b - t) / d);
function ill0(scene, t, c) {
  const CX = 540, CY = 800, S = 250; let h = (globalThis.__LAND ? frameL : frame)(scene === 'pop' ? 'ILLUSTRATION \u00b7 SLOWED DOWN' : 'ILLUSTRATION');
  if (scene === 'cut') {
    const open = sm((t - c.tCut) / 1.3), hullPass = t >= c.tHull2;
    h += txt(540, 262, hullPass ? 'The hull: a snug jacket' : 'Inside a popcorn kernel', 56);
    h += kern(CX, CY, S, t, { open, water: sm((t - c.tSpread) / 1.6), hullHi: hullPass ? ((t - c.tHull2 - 0.8) / 3.2) % 1.25 : -1 });
    const oh = c01((t - c.tHull) / 0.4), os = c01((t - c.tStarch) / 0.4);
    h += lead(CX - 0.93 * S, CY - 0.3 * S, 190, 470, oh, '#ffe08a') + txt(190, 440, 'Hull', 48, oh, 'middle', '#ffe08a') + lead(CX + 0.15 * S, CY + 0.25 * S, 880, 1190, os * (hullPass ? 0.35 : 1)) + txt(880, 1245, 'Starch', 48, os * (hullPass ? 0.35 : 1));
    const pk = fio(t, c.tPocket, c.tNo + 1.3), x0 = c01((t - c.tNo) / 0.35); if (pk > 0) h += `<g opacity="${pk.toFixed(2)}"><ellipse cx="${CX}" cy="${CY - 40}" rx="92" ry="110" fill="#4fb2ff" opacity="0.35" stroke="#dff1ff" stroke-width="6" stroke-dasharray="16 12"/>` + txt(CX, CY - 15, '?', 110, 1 - x0) + `<path d="M${CX - 80} ${CY - 120}L${CX - 80 + 160 * x0} ${CY - 120 + 160 * x0}M${CX + 80} ${CY - 120}L${CX + 80 - 160 * x0} ${CY - 120 + 160 * x0}" stroke="#ff6a4a" stroke-width="16" stroke-linecap="round" opacity="${x0 > 0 ? 1 : 0}"/></g>`;
    const ow = c01((t - c.tSpread - 0.6) / 0.5) * (hullPass ? 0.35 : 1); h += lead(CX - 0.3 * S, CY - 0.1 * S, 210, 1130, ow, '#8fd0ff') + txt(215, 1185, 'Water, spread', 42, ow, 'middle', '#8fd0ff') + txt(215, 1235, 'through the starch', 42, ow, 'middle', '#8fd0ff');
    const o7 = fio(t, c.tSeventh, c.tHull2 - 0.2); if (o7 > 0) { h += `<g opacity="${o7.toFixed(2)}">`; for (let i = 0; i < 7; i++) h += `<rect x="${235 + i * 88}" y="1300" width="80" height="46" rx="10" fill="${i === 0 ? '#4fb2ff' : '#f4d57c'}" stroke="#0d1330" stroke-width="3"/>`; h += `</g>` + txt(540, 1402, c.right && t >= c.right ? 'Just the right amount' : 'About one seventh is water', 44, o7, 'middle', '#cfe3ff'); }
    if (hullPass) { const oj = c01((t - c.tJacket) / 0.5); for (let i = 0; i < 5; i++) { const a = -2.4 + i * 1.15, ph = ((t * 0.7 + i * 0.23) % 1), r = (0.3 + 0.48 * Math.sin(ph * Math.PI)) * S; h += `<circle cx="${CX + Math.cos(a) * r}" cy="${CY + Math.sin(a) * r * 1.1}" r="11" fill="#8fd0ff" opacity="${(oj * 0.95).toFixed(2)}"/>`; } h += txt(540, 1330, 'Water inside cannot easily get out', 44, oj, 'middle', '#cfe3ff'); }
  } else if (scene === 'heat') {
    const T = 20 + 160 * sm((t - c.tHeat) / (c.t180 - c.tHeat)), pr = sm((t - c.tPress) / (c.t9 - c.tPress)), P = 1 + 8 * pr, soft = sm((t - c.tSoft) / 4);
    h += txt(540, 262, 'Heating the kernel', 56) + kern(CX, CY, S * (1 + 0.025 * pr * (0.6 + 0.4 * Math.sin(t * 6))), t, { water: 1, jit: sm((t - c.tHeat) / 7), steam: sm((t - c.tSteam) / 6), soft, press: sm((t - c.tRoom) / 5) });
    h += thermo(130, 1010, T, c01((t - c.tHeat + 0.6) / 0.5)) + gauge(925, 1010, P, c01((t - c.tPress + 0.5) / 0.5));
    const o1 = fio(t, c.tSteam, c.tSq + 2.2), o2 = fio(t, c.tPress - 0.2, c.tSoft - 0.1), o3 = fio(t, c.tSoft, c.t180 - 0.3), o4 = fio(t, c.t180, c.tIn - 0.3), o5 = c01((t - c.tIn) / 0.4), o6 = c01((t - c.tOut) / 0.4);
    h += txt(540, 1290, 'Steam needs far more room than water', 42, o1, 'middle', '#cfe3ff') + txt(540, 1345, 'but the hull holds it in', 42, o1 * c01((t - c.tHullNo) / 0.4), 'middle', '#ffe08a');
    h += txt(540, 1310, 'The pressure climbs', 46, o2, 'middle', '#cfe3ff') + txt(540, 1310, 'The hot starch softens into a gel', 44, o3, 'middle', '#cfe3ff');
    h += txt(330, 1320, 'about 180 \u00b0C', 54, o4, 'middle', '#ffb35a') + txt(760, 1320, '9 \u00d7 room air', 54, o4 * c01((t - c.t9) / 0.4), 'middle', '#ff8a6a');
    h += txt(540, 1300, 'Soft inside', 54, o5, 'middle', '#fff0b4') + txt(540, 1375, 'Strong outside', 54, o6, 'middle', '#ffe08a');
  } else if (scene === 'pop') {
    const crack = sm((t - c.tCrack) / 0.9), burst = sm((t - c.tFlash) / (c.tBub + 2.0 - c.tFlash)), set = sm((t - c.tCool) / 3.5), T = 180 - 150 * sm((t - c.tCool) / 5);
    h += txt(540, 262, 'The pop, slowed right down', 56) + kern(CX, CY + 60, S * 0.9, t, { water: 1, jit: 1 - burst, steam: 1, soft: 1, press: 1 - crack, crack, burst, set });
    h += thermo(130, 1010, T, 1) + gauge(925, 1010, 9 - 8 * sm((t - c.tCrack) / 1.6), 1);
    const o1 = fio(t, c.tCrack, c.tFlash - 0.2), o2 = fio(t, c.tFlash, c.tPuff + 2.4), o3 = fio(t, c.tPuff + 2.4, c.tCool - 0.2), o4 = fio(t, c.tCool, c.tFoam - 0.1), o5 = c01((t - c.tFoam) / 0.4);
    h += txt(540, 1320, 'The hull cracks: the pressure drops', 44, o1, 'middle', '#cfe3ff') + txt(540, 1320, 'Water flashes into steam', 46, o2, 'middle', '#cfe3ff') + txt(540, 1320, 'The soft starch puffs into foam', 44, o3, 'middle', '#cfe3ff') + txt(540, 1320, 'It cools, and the starch sets', 46, o4, 'middle', '#cfe3ff') + txt(540, 1320, 'Same starch, now a foam', 50, o5, 'middle', '#fff0b4');
  }
  return h;
}
