// Landscape (16:9) mode for the long films: add ?land=1 to a film page. The 3D shots keep their cameras with a tighter
// vertical field of view, labels anchored to the picture are remapped, and illustration cards are laid out side by side.
const q = new URLSearchParams(location.search);
export const LAND = q.get('land') === '1', KV = +(q.get('k') || 0.8), W = LAND ? 1920 : 1080, H = LAND ? 1080 : 1920;
export const S2 = 0.5625 / KV;   // where a portrait-frame pixel offset from the centre lands in the landscape frame
globalThis.__LAND = LAND ? { k: KV, s: S2 } : null;
export const fovL = f => LAND ? 2 * Math.atan(Math.tan(f * Math.PI / 360) * KV) * 180 / Math.PI : f;
export const px = (x, y) => LAND ? [960 + (x - 540) * S2, 540 + (y - 960) * S2] : [x, y];
export function setup() { if (!LAND) return; const st = document.createElement('style');
  st.textContent = '#stage,canvas{width:1920px!important;height:1080px!important}#cap{-webkit-text-stroke:13px #1a1030!important}#end{top:250px!important}'; document.head.appendChild(st);
  const fx = document.getElementById('fx'); fx.setAttribute('viewBox', '0 0 1920 1080'); fx.setAttribute('width', 1920); fx.setAttribute('height', 1080); }
export function pillStyle(el, x, y) { const [a, b] = px(x, y); el.style.left = a + 'px'; el.style.top = b + 'px'; if (LAND) el.style.transform = 'translate(-50%,-50%) scale(0.85)'; }
export function capStyle(cap, len, isCard) { if (!LAND) return false; cap.style.top = (isCard ? 840 : 862) + 'px'; cap.style.right = isCard ? '1230px' : '0'; cap.style.fontSize = (isCard ? (len > 10 ? 58 : 76) : (len > 10 ? 72 : 90)) + 'px'; return true; }
// fit the card's body group into its box, using one fixed bounding box per card (sampled over the card's whole time on screen)
const BB = {}; let meas = null;
export function fit(fx, key, t0, t1, gen) { if (!LAND) return; const g = fx.querySelector('#ilb'); if (!g) return;
  if (!BB[key]) { if (!meas) { meas = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); meas.setAttribute('width', 1920); meas.setAttribute('height', 1080); meas.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden'; document.getElementById('ui').appendChild(meas); }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i <= 24; i++) { meas.innerHTML = gen(t0 + (t1 - t0) * i / 24); const m = meas.querySelector('#ilb'); if (!m) continue; const b = m.getBBox(); if (b.width < 1) continue; x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height); }
    meas.innerHTML = ''; BB[key] = [x0 - 12, y0 - 12, x1 - x0 + 24, y1 - y0 + 24]; }
  const [bx, by, bw, bh] = BB[key], [X, Y, Wd, Hd] = g.dataset.box.split(',').map(Number), s = Math.min(Wd / bw, Hd / bh, 1.3);
  g.setAttribute('transform', `translate(${(X + Wd / 2 - s * (bx + bw / 2)).toFixed(1)} ${(Y + Hd / 2 - s * (by + bh / 2)).toFixed(1)}) scale(${s.toFixed(4)})`); }
