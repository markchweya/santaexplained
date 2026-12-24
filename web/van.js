// Forest-green minivan seen from the front, with a windscreen that fogs, wipes clear and demists
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { rng, noiseTex } from './santa.js';
import { mat, mesh, skyDome } from './world.js';
const box = (w, h, d, m, p, parent, sh = true) => mesh(new THREE.BoxGeometry(w, h, d), m, p, parent, sh);
const rbox = (w, h, d, r, m, p, parent) => mesh(new RoundedBoxGeometry(w, h, d, 4, r), m, p, parent);
export const GW = 1.9, GH = 0.98, GC = [0, 1.32, 0.62], GT = -0.42, FW = 760, FH = 392;
export const ARC = { cx: 516, cy: 285, R: 95, a0: Math.PI * 1.1, a1: Math.PI * 1.9, w: 185 };
const gM = new THREE.Matrix4().compose(new THREE.Vector3(...GC), new THREE.Quaternion().setFromEuler(new THREE.Euler(GT, 0, 0)), new THREE.Vector3(1, 1, 1));
// canvas pixel on the fog map -> point on the inside face of the windscreen
export const glassPoint = (px, py, inset = 0.03) => new THREE.Vector3((px / FW - 0.5) * GW, (0.5 - py / FH) * GH, -inset).applyMatrix4(gM);
export const arcPx = u => { const a = ARC.a0 + (ARC.a1 - ARC.a0) * u; return [ARC.cx + ARC.R * Math.cos(a), ARC.cy + ARC.R * Math.sin(a)]; };

export function buildVan() {
  const scene = new THREE.Scene(); scene.add(skyDome(0x8ea3b8, 0xb9c7d4, 0xd9dfe4, 200)); scene.fog = new THREE.Fog(0xc9d3dc, 25, 90);
  scene.add(new THREE.HemisphereLight(0xdfe8f2, 0x6a6258, 1.15)); const sun = new THREE.DirectionalLight(0xf1f4ff, 1.5); sun.position.set(-4, 9, 8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -5; sc.right = 5; sc.top = 5; sc.bottom = -3; sc.far = 40; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03; sun.shadow.radius = 5; scene.add(sun);
  const cabin = new THREE.PointLight(0xffe9cf, 1.5, 4, 1.5); cabin.position.set(0, 1.72, 0.25); scene.add(cabin); const face = new THREE.PointLight(0xfff3e6, 1.3, 9, 1.4); face.position.set(0.6, 1.9, 4.2); scene.add(face);
  // damp forecourt, lodge and bare trees
  const gr = mesh(new THREE.PlaneGeometry(80, 60), new THREE.MeshStandardMaterial({ color: 0x4c5056, roughness: 0.38, metalness: 0.1, bumpMap: noiseTex(8, 256, 1.2, 3), bumpScale: 0.6 }), [0, 0, -10], scene, false); gr.rotation.x = -Math.PI / 2;
  const lodge = new THREE.Group(); lodge.position.set(-1.5, 0, -15); scene.add(lodge); box(13, 4.2, 4, mat(0x8a5c3c, { roughness: 0.9 }), [0, 2.1, 0], lodge); const rf = box(14, 0.3, 4.2, mat(0x4a3c38), [0, 4.9, 1.2], lodge); rf.rotation.x = 0.55; box(14, 1.6, 3, mat(0x7a4f34), [0, 4.6, -0.8], lodge);
  for (let i = 0; i < 5; i++) mesh(new THREE.PlaneGeometry(1.1, 1.4), new THREE.MeshBasicMaterial({ color: 0xffd58a }), [-5 + i * 2.5, 2.3, 2.02], lodge, false);
  const r = rng(6), bark = mat(0x4a3d34, { roughness: 1 });
  for (let i = 0; i < 9; i++) { const tx = -14 + i * 3.6 + r() * 1.5, tz = -9 - r() * 3; const t = new THREE.Group(); t.position.set(tx, 0, tz); scene.add(t); mesh(new THREE.CylinderGeometry(0.1, 0.18, 4.6, 8), bark, [0, 2.3, 0], t);
    for (let k = 0; k < 7; k++) { const b = mesh(new THREE.CylinderGeometry(0.025, 0.06, 1.6 + r(), 6), bark, [0, 3.2 + k * 0.35, 0], t); b.rotation.set((r() - 0.5) * 1.6, r() * 6, 0.7 + r() * 0.5); b.translateY(0.7); } }
  // ---- the van
  const van = new THREE.Group(); scene.add(van); const G = new THREE.MeshPhysicalMaterial({ color: 0x245a3f, roughness: 0.32, clearcoat: 0.9 }), CR = new THREE.MeshPhysicalMaterial({ color: 0xf1e9d2, roughness: 0.4, clearcoat: 0.6 }), dk = mat(0x15171a, { roughness: 0.6 }), chrome = new THREE.MeshStandardMaterial({ color: 0xcfd4d9, roughness: 0.2, metalness: 0.9 });
  rbox(2.04, 0.5, 1.15, 0.2, G, [0, 0.66, 1.22], van); rbox(2.06, 0.42, 1.0, 0.12, G, [0, 0.42, 1.32], van);
  rbox(1.2, 0.2, 0.05, 0.03, dk, [0, 0.56, 1.81], van); for (let i = 0; i < 5; i++) box(1.1, 0.012, 0.02, chrome, [0, 0.5 + i * 0.03, 1.84], van, false);
  rbox(2.12, 0.12, 0.2, 0.05, chrome, [0, 0.27, 1.78], van);
  for (const sx of [-1, 1]) { const h = mesh(new THREE.SphereGeometry(0.15, 20, 14), new THREE.MeshStandardMaterial({ color: 0xfff6d8, emissive: 0x665530, roughness: 0.15 }), [sx * 0.76, 0.62, 1.74], van); h.scale.set(1, 1, 0.45); mesh(new THREE.TorusGeometry(0.155, 0.02, 8, 24), chrome, [sx * 0.76, 0.62, 1.78], van);
    const w = mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.26, 28), mat(0x17171a, { roughness: 0.9 }), [sx * 0.93, 0.34, 1.2], van); w.rotation.z = Math.PI / 2; const hb = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.27, 18), chrome, [sx * 0.94, 0.34, 1.2], van); hb.rotation.z = Math.PI / 2;
    rbox(0.2, 0.16, 0.1, 0.04, dk, [sx * 1.14, 1.22, 0.72], van); box(0.14, 0.03, 0.03, dk, [sx * 1.02, 1.2, 0.72], van);
    const pil = box(0.1, GH + 0.12, 0.07, G, [sx * (GW / 2 + 0.035), GC[1], GC[2]], van); pil.rotation.x = GT;
    box(0.06, 1.0, 2.5, G, [sx * 0.99, 0.72, -0.5], van); box(0.06, 0.1, 2.5, G, [sx * 0.99, 1.78, -0.6], van); }
  rbox(2.06, 0.16, 2.5, 0.07, CR, [0, 1.87, -0.72], van); const hd = box(GW + 0.2, 0.1, 0.12, CR, [0, 1.8, 0.42], van); hd.rotation.x = GT; const sill = box(GW + 0.2, 0.07, 0.1, G, [0, 0.87, 0.84], van);
  box(2.0, 1.6, 0.08, mat(0x1c1d21), [0, 1.05, -1.3], van); box(2.0, 0.08, 2.4, mat(0x1c1d21), [0, 0.28, -0.4], van, false);
  // interior: dashboard, wheel, seats
  rbox(GW - 0.02, 0.22, 0.44, 0.08, mat(0x5f6a45, { roughness: 0.8 }), [0, 0.97, 0.44], van); const wh = mesh(new THREE.TorusGeometry(0.17, 0.022, 10, 28), dk, [-0.5, 1.13, 0.3], van); wh.rotation.x = -0.45; mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 8), dk, [-0.5, 1.1, 0.36], van).rotation.x = 1.1;
  const seatM = mat(0x33363c, { roughness: 1 }), teal = mat(0x2f8a8a, { roughness: 1 });
  for (const sx of [-0.5, 0.36]) { rbox(0.7, 1.0, 0.16, 0.07, seatM, [sx, 1.08, -0.36], van); rbox(0.34, 0.24, 0.12, 0.05, seatM, [sx, 1.72, -0.36], van); rbox(0.2, 0.12, 0.02, 0.01, teal, [sx, 1.72, -0.29], van); }
  rbox(1.7, 0.9, 0.16, 0.07, seatM, [0, 1.0, -1.05], van);
  for (const sx of [-0.45, 0.45]) { const wp = box(0.75, 0.02, 0.03, dk, [sx + 0.1, 0.9, 0.845], van, false); wp.rotation.z = 0.06; }
  // windscreen: fog layer (inside face) and a faint glass sheen
  const cv = document.createElement('canvas'); cv.width = FW; cv.height = FH; const ctx = cv.getContext('2d'); const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const haze = document.createElement('canvas'); haze.width = FW; haze.height = FH; { const h = haze.getContext('2d'); h.fillStyle = '#e6edf2'; h.fillRect(0, 0, FW, FH); const q = rng(2); for (let i = 0; i < 26000; i++) { const v = q(); h.fillStyle = v < 0.5 ? `rgba(255,255,255,${0.25 + q() * 0.4})` : `rgba(150,170,185,${0.12 + q() * 0.2})`; const s = 0.6 + q() * 1.5; h.beginPath(); h.arc(q() * FW, q() * FH, s, 0, 7); h.fill(); } }
  const fog = mesh(new THREE.PlaneGeometry(GW, GH), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }), null, van, false); fog.applyMatrix4(gM); fog.translateZ(-0.006); fog.renderOrder = 5;
  
  const arcPath = u => { ctx.beginPath(); ctx.arc(ARC.cx, ARC.cy, ARC.R, ARC.a0, ARC.a0 + (ARC.a1 - ARC.a0) * Math.max(0.001, u)); };
  // base: fog density; wipe: how far the cloth has travelled; patch: how clear the wiped patch still is; demist: 0..1 clearing from the vents upward
  function setFog({ base = 0.8, wipe = 0, patch = 1, demist = 0 }) {
    ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, FW, FH); ctx.globalAlpha = base; ctx.drawImage(haze, 0, 0); ctx.globalAlpha = 1;
    if (wipe > 0) { ctx.globalCompositeOperation = 'destination-out'; ctx.lineCap = 'round'; ctx.lineWidth = ARC.w; ctx.strokeStyle = `rgba(0,0,0,${patch})`; arcPath(wipe); ctx.stroke();
      ctx.globalCompositeOperation = 'source-over'; ctx.lineWidth = 5; ctx.strokeStyle = `rgba(245,250,255,${0.5 * patch * base})`; ctx.beginPath(); ctx.arc(ARC.cx, ARC.cy, ARC.R + ARC.w / 2, ARC.a0, ARC.a0 + (ARC.a1 - ARC.a0) * wipe); ctx.stroke(); }
    if (demist > 0) { ctx.globalCompositeOperation = 'destination-out'; const y = FH + 140 - demist * (FH + 300); const g = ctx.createLinearGradient(0, y - 140, 0, y + 20); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); ctx.fillStyle = g; ctx.fillRect(0, y - 140, FW, FH + 400); }
    tex.needsUpdate = true;
  }
  const cloth = rbox(0.2, 0.15, 0.035, 0.015, mat(0xf4efe2, { roughness: 1 }), null, scene); cloth.rotation.x = GT; cloth.visible = false;
  // ---- dashboard control panel for the insert shot (built far below the forecourt)
  const P = new THREE.Group(); P.position.set(0, -20, 0); scene.add(P); const pl = new THREE.PointLight(0xfff0dc, 3, 6, 1.5); pl.position.set(-0.6, 0.9, 1.4); P.add(pl); P.add(new THREE.HemisphereLight(0xdfe8f2, 0x5a5448, 0.6).translateY(1));
  box(3, 2.4, 0.2, new THREE.MeshStandardMaterial({ color: 0x5f6a45, roughness: 0.85, bumpMap: noiseTex(5, 256, 3, 3), bumpScale: 0.5 }), [0, 0, -0.1], P); rbox(1.5, 0.62, 0.06, 0.03, mat(0x1b1d21, { roughness: 0.5 }), [0, 0, 0.02], P);
  const icon = kind => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#2b2e34'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#f2f4f6'; x.lineWidth = 12; x.lineCap = 'round';
    if (kind === 1) { x.beginPath(); x.moveTo(52, 170); x.quadraticCurveTo(128, 60, 204, 170); x.quadraticCurveTo(128, 140, 52, 170); x.stroke(); for (const dx of [-38, 0, 38]) { x.beginPath(); x.moveTo(128 + dx, 205); x.bezierCurveTo(108 + dx, 175, 148 + dx, 150, 128 + dx, 112); x.stroke(); } }
    else if (kind === 0) { x.beginPath(); x.arc(128, 128, 50, 0, 7); x.stroke(); for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(128 + Math.cos(i * 1.57) * 30, 128 + Math.sin(i * 1.57) * 30, 30, i * 1.57, i * 1.57 + 2.2); x.stroke(); } } else { x.beginPath(); x.moveTo(128, 60); x.lineTo(128, 196); x.moveTo(69, 94); x.lineTo(187, 162); x.moveTo(187, 94); x.lineTo(69, 162); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const btns = [0, 1, 2].map(i => { const b = new THREE.Group(); b.position.set((i - 1) * 0.44, 0, 0.05); P.add(b); const m = mesh(new THREE.CylinderGeometry(0.16, 0.17, 0.07, 36), [mat(0x2b2e34, { roughness: 0.5 }), new THREE.MeshStandardMaterial({ map: icon(i), roughness: 0.5 }), mat(0x2b2e34)], null, b); m.rotation.x = Math.PI / 2; m.rotation.y = Math.PI / 2;
    mesh(new THREE.TorusGeometry(0.185, 0.012, 8, 36), chrome, [0, 0, -0.02], b, false); return b; });
  const led = mesh(new THREE.SphereGeometry(0.022, 10, 8), new THREE.MeshStandardMaterial({ color: 0x3a2a12, emissive: 0xffa020, emissiveIntensity: 0 }), [0, 0.235, 0.05], P, false);
  const fin = new THREE.Group(); P.add(fin); const sk = mat(0x6b4226, { roughness: 0.55 }); mesh(new THREE.CapsuleGeometry(0.045, 0.2, 8, 14), sk, [0, 0, 0.16], fin).rotation.x = Math.PI / 2; mesh(new THREE.SphereGeometry(0.03, 10, 8), mat(0xc49a84, { roughness: 0.4 }), [0, 0.03, 0.045], fin, false).scale.set(1, 0.4, 1.1);
  const palm = mesh(new THREE.SphereGeometry(0.11, 16, 12), sk, [0.05, -0.07, 0.4], fin); palm.scale.set(1, 0.9, 0.8); for (let i = 0; i < 3; i++) mesh(new THREE.CapsuleGeometry(0.036, 0.07, 6, 10), sk, [0.07 + i * 0.06, -0.04 - i * 0.03, 0.31], fin).rotation.x = 0.6;
  const sl = mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.7, 16), mat(0x9cb59a, { roughness: 0.9 }), [0.14, -0.2, 0.8], fin); sl.rotation.set(1.3, 0, -0.2);
  // press: 0..1 finger travel to contact, then the button goes in
  function setPress(u, lit) { const c = Math.min(1, u * 1.25), dep = Math.max(0, u - 0.8) / 0.2; fin.position.set(0.08 * (1 - c), 0.05 * (1 - c), 0.085 + 0.55 * (1 - c) - 0.028 * dep); fin.rotation.set(0.3, 1.0, 0); btns[1].position.z = 0.05 - 0.028 * dep; led.material.emissiveIntensity = lit ? 3 : 0; }
  return { scene, van, setFog, cloth, setPress, P };
}
