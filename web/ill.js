// Shared helpers for the films' explanatory illustration cards (SVG, 1080 x 1920)
export const c01 = x => Math.min(1, Math.max(0, x)), sm = u => { u = c01(u); return u * u * u * (u * (u * 6 - 15) + 10); };
export const rnd = (seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647)(7);
const FONT = 'font-family="Fredoka, sans-serif" font-weight="600"';
export const txt = (x, y, s, size, o = 1, anchor = 'middle', col = '#fff') => o <= 0.01 ? '' : `<text x="${x}" y="${y}" text-anchor="${anchor}" ${FONT} font-size="${size}" fill="${col}" opacity="${(+o).toFixed(2)}">${s}</text>`;
export const lead = (x1, y1, x2, y2, o, col = '#fff') => o <= 0.01 ? '' : `<g opacity="${(+o).toFixed(2)}"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x1}" cy="${y1}" r="9" fill="${col}"/></g>`;
export const on = (t, t0, d = 0.5) => sm((t - t0) / d);
const DEFS = `<defs><linearGradient id="ibg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c2a63"/><stop offset="1" stop-color="#121a40"/></linearGradient><filter id="soft"><feGaussianBlur stdDeviation="6"/></filter><marker id="ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>`;
// a full-screen card: header, title, body, and a caption line near the bottom of the card
const LN = () => globalThis.__LAND;
const wrapT = (x, y, s, size, o, col, max) => { const ws = String(s).split(/\s+/).filter(Boolean), ls = ['']; for (const w of ws) { if (ls[ls.length - 1] && (ls[ls.length - 1] + ' ' + w).length > max) ls.push(w); else ls[ls.length - 1] += (ls[ls.length - 1] ? ' ' : '') + w; } return ls.map((l, i) => txt(x, y + i * size * 1.2, l, size, o, 'middle', col)).join(''); };
export const card = (title, body, foot = '', head = 'ILLUSTRATION') => LN()
  ? `${DEFS}<rect width="1920" height="1080" fill="url(#ibg)"/>${txt(350, 200, head, 28, 0.8, 'middle', '#b9c6ff')}<rect x="690" y="36" width="1194" height="1008" rx="40" fill="#1a2558" stroke="#8fa0e8" stroke-opacity="0.6" stroke-width="4"/>${wrapT(350, 300, title, 52, 1, '#fff', 18)}<g id="ilb" data-box="720,66,1134,948">${body}</g>${foot}`
  : `${DEFS}<rect width="1080" height="1920" fill="url(#ibg)"/>${txt(540, 112, head, 30, 0.8, 'middle', '#b9c6ff')}<rect x="40" y="150" width="1000" height="1290" rx="40" fill="#1a2558" stroke="#8fa0e8" stroke-opacity="0.6" stroke-width="4"/>${txt(540, 262, title, 56)}${body}${foot}`;
export const foot = (s, o = 1, col = '#ffd84a') => LN() ? wrapT(350, 580, s, 36, o, col, 24) : txt(540, 1380, s, 40, o, 'middle', col);
// an overlay drawn on top of the live picture: a bordered label so it reads as a drawing
export const overlay = (label, body) => LN()
  ? `${DEFS}<g transform="translate(${(960 - 540 * LN().s).toFixed(1)} ${(540 - 960 * LN().s).toFixed(1)}) scale(${LN().s.toFixed(4)})">${body}</g><rect x="590" y="40" width="740" height="84" rx="42" fill="#1a2558" fill-opacity="0.88" stroke="#ffd84a" stroke-width="4"/>${txt(960, 96, label, 38, 1, 'middle', '#ffd84a')}`
  : `${DEFS}${body}<rect x="170" y="170" width="740" height="84" rx="42" fill="#1a2558" fill-opacity="0.88" stroke="#ffd84a" stroke-width="4"/>${txt(540, 226, label, 38, 1, 'middle', '#ffd84a')}`;
export const arrow = (x1, y1, x2, y2, col, o = 1, w = 10) => o <= 0.01 ? '' : `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" marker-end="url(#ah)" opacity="${(+o).toFixed(2)}"/>`;
// water molecule: one big and two small dots
export const mol = (x, y, a = 0, s = 1, o = 1, col = '#7fd0ff') => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(a * 57.3).toFixed(0)}) scale(${s})" opacity="${(+o).toFixed(2)}"><circle r="13" fill="${col}"/><circle cx="-11" cy="-10" r="7" fill="#fff"/><circle cx="11" cy="-10" r="7" fill="#fff"/></g>`;
export const drop = (x, y, r, o = 1) => `<g opacity="${(+o).toFixed(2)}"><ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${r.toFixed(1)}" ry="${(r * 1.08).toFixed(1)}" fill="#bfe6ff" fill-opacity="0.85" stroke="#fff" stroke-opacity="0.7" stroke-width="2"/><ellipse cx="${(x - r * 0.3).toFixed(1)}" cy="${(y - r * 0.35).toFixed(1)}" rx="${(r * 0.22).toFixed(1)}" ry="${(r * 0.15).toFixed(1)}" fill="#fff"/></g>`;
