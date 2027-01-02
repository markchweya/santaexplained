// Sets and props for "The Refrigerator That Sends Heat Outside": a sunny teaching kitchen with an ivory fridge
// (hinged door, gasket, glass shelves, inner light), an island, and a separate non-operating teaching cutaway.
import { THREE } from './film.js';
import { mat, mesh, box, rbox } from './world.js';
import { loadChunk, toned } from './glsl.js';

const PI = Math.PI;
export const WALLZ = -2.0, FX = 2.5, FW = 0.78, FD = 0.7, FH = 1.86, FRONT = WALLZ + 0.12 + FD;   // fridge centre x, size, and the z of its front face
export const ISL: [number, number, number] = [-0.9, 0.92, 0.1], ISLW = 2.6, ISLD = 0.9;               // island top centre
export const SHELFY = 1.02, DOOR0 = 0.16, DOORH = FH - 0.2;                                         // middle shelf top; door bottom and height
export const HINGE: [number, number] = [FX + FW / 2, FRONT];

export async function buildKitchen(scene: any) {
  const oak = toned(new THREE.MeshStandardMaterial({ color: 0xb58650, roughness: 0.5 }), await loadChunk('oak'), 'vOakP', 'oakTone()'), floorM = toned(new THREE.MeshStandardMaterial({ color: 0xcdb896, roughness: 0.7 }), await loadChunk('limestone'), 'vStoneP', 'stoneTone()');
  const sage = mat(0x9db39a, { roughness: 0.65 }), cream = mat(0xf1e8d4, { roughness: 0.8 }), brass = mat(0xc9a24a, { roughness: 0.25, metalness: 1 }), wall = mat(0xf4ecdc, { roughness: 0.95 });
  box(16, 0.1, 10, floorM, [0, -0.05, 1.5], scene);
  // back wall with a window over the far worktop; the pale-blue van is parked outside
  box(3.4, 3.4, 0.2, wall, [-6.3, 1.7, WALLZ], scene); box(2.4, 1.1, 0.2, wall, [-3.4, 0.55, WALLZ], scene); box(2.4, 0.6, 0.2, wall, [-3.4, 3.1, WALLZ], scene); box(10, 3.4, 0.2, wall, [2.8, 1.7, WALLZ], scene);
  box(2.4, 1.7, 0.03, new THREE.MeshPhysicalMaterial({ color: 0xe6f3f7, roughness: 0.04, transparent: true, opacity: 0.12, depthWrite: false }), [-3.4, 1.95, WALLZ], scene, false); for (const x of [-4.6, -3.4, -2.2]) box(0.06, 1.7, 0.12, cream, [x, 1.95, WALLZ], scene);
  box(30, 12, 0.1, new THREE.MeshBasicMaterial({ color: 0xcfe6fb }), [-3, 2, -14], scene, false); box(30, 0.1, 12, mat(0x9aa08f, { roughness: 1 }), [-3, -0.06, -8], scene);
  { const v = new THREE.Group(); v.position.set(-3.2, 0, -5.6); scene.add(v); const blue = mat(0xbcd7ea, { roughness: 0.5 }), blk = mat(0x17181b, { roughness: 0.6 });
    rbox(3.8, 1.45, 1.8, 0.14, blue, [0, 1.12, 0], v); rbox(1.1, 0.85, 1.74, 0.1, blue, [2.2, 0.82, 0], v); box(0.9, 0.6, 1.6, new THREE.MeshStandardMaterial({ color: 0x9fc4d8, roughness: 0.1, transparent: true, opacity: 0.5 }), [1.55, 1.46, 0], v, false); box(0.45, 0.1, 1.5, mat(0x24262b, { roughness: 0.7 }), [1.8, 1.14, 0], v, false);
    for (const z of [-0.45, 0.45]) rbox(0.4, 0.5, 0.5, 0.05, mat(0x8b8f96, { roughness: 0.9 }), [1.25, 1.28, z], v); for (const x of [-1.2, 1.7]) { const w = mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.22, 24), blk, [x, 0.36, 0.92], v); w.rotation.x = PI / 2; const h = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.24, 20), mat(0xf6f6f2, { roughness: 0.4 }), [x, 0.36, 0.93], v); h.rotation.x = PI / 2; } }
  // sage base cupboards, oak worktop and cream splashback along the back wall, with a brass tap
  for (const [x0, x1] of [[-7.6, -0.2], [0.2, FX - FW / 2 - 0.1]] as [number, number][]) { const w = x1 - x0, cx = (x0 + x1) / 2; rbox(w, 0.86, 0.6, 0.02, sage, [cx, 0.45, WALLZ + 0.42], scene); rbox(w + 0.04, 0.045, 0.66, 0.012, oak, [cx, 0.905, WALLZ + 0.44], scene); box(w, 0.5, 0.02, cream, [cx, 1.18, WALLZ + 0.11], scene, false);
    for (let x = x0 + 0.35; x < x1 - 0.1; x += 0.7) { box(0.66, 0.74, 0.012, mat(0x93a990, { roughness: 0.6 }), [x, 0.45, WALLZ + 0.725], scene, false); mesh(new THREE.SphereGeometry(0.018, 10, 8), brass, [x + 0.26, 0.7, WALLZ + 0.74], scene); } }
  for (const x of [-6.6, -5.4, 0.9]) rbox(1.1, 0.7, 0.34, 0.02, sage, [x, 2.25, WALLZ + 0.28], scene);
  { const t = mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.3, 12), brass, [-1.4, 1.08, WALLZ + 0.25], scene); void t; const n = mesh(new THREE.TorusGeometry(0.09, 0.014, 8, 16, PI), brass, [-1.4, 1.23, WALLZ + 0.34], scene); n.rotation.y = PI / 2; box(0.5, 0.01, 0.36, mat(0xd9dde0, { roughness: 0.25, metalness: 0.8 }), [-1.4, 0.93, WALLZ + 0.44], scene, false); }
  // island with the clear side toward the camera; charcoal woven runner lying flat in front of the fridge
  rbox(ISLW - 0.1, ISL[1] - 0.05, ISLD - 0.1, 0.02, sage, [ISL[0], (ISL[1] - 0.05) / 2, ISL[2]], scene); rbox(ISLW, 0.05, ISLD, 0.014, oak, [ISL[0], ISL[1] - 0.025, ISL[2]], scene);
  rbox(1.6, 0.012, 2.2, 0.005, toned(new THREE.MeshStandardMaterial({ color: 0x3a3c40, roughness: 1 }), await loadChunk('felt'), 'vFeltP', 'feltTone()'), [FX - 0.5, 0, FRONT + 1.2], scene);
  // far prep station (background adults) and the amber pendant
  rbox(1.8, 0.9, 0.7, 0.02, sage, [-5.6, 0.45, 0.2], scene); rbox(1.9, 0.05, 0.8, 0.014, oak, [-5.6, 0.925, 0.2], scene); for (let i = 0; i < 5; i++) mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.014, 24), mat(0xf7f4ec, { roughness: 0.35 }), [-5.95, 0.96 + i * 0.016, 0.2], scene);
  { const st = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 20), oak, [-4.5, 0.62, 0.55], scene); void st; mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 8), mat(0x4a4d52, { roughness: 0.5 }), [-4.5, 0.3, 0.55], scene); }
  mesh(new THREE.CylinderGeometry(0.004, 0.004, 1.0, 6), mat(0x2a2b2e), [ISL[0], 2.9, ISL[2]], scene, false); mesh(new THREE.ConeGeometry(0.2, 0.2, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0xd98a2b, emissive: 0xffb35a, emissiveIntensity: 0.5, roughness: 0.4, side: THREE.DoubleSide }), [ISL[0], 2.35, ISL[2]], scene, false);
  scene.add(new THREE.HemisphereLight(0xfff2dc, 0xb7a98c, 0.95)); const key = new THREE.DirectionalLight(0xeaf2ff, 1.25); key.position.set(-6, 7, 6); key.target.position.set(0.5, 1, 0); key.castShadow = true; const c = key.shadow.camera; c.left = -8; c.right = 6; c.top = 6; c.bottom = -4; key.shadow.mapSize.set(4096, 4096); key.shadow.bias = -0.0005; key.shadow.radius = 7; scene.add(key, key.target);
  const warm = new THREE.PointLight(0xffc27a, 6, 6, 2); warm.position.set(ISL[0], 2.2, ISL[2]); scene.add(warm); const fill = new THREE.DirectionalLight(0xfff0dc, 0.5); fill.position.set(6, 3, 7); scene.add(fill);
}

// The intact refrigerator (P3): cabinet shell with liner, three glass shelves, door on a real hinge with a rubber gasket, inner light.
export async function buildFridge(scene: any) {
  const enamel = toned(new THREE.MeshStandardMaterial({ color: 0xf3ecd8, roughness: 0.42 }), await loadChunk('enamel'), 'vEnamelP', 'enamelTone()'), liner = mat(0xf7f8f6, { roughness: 0.5 }), rubber = mat(0x4b4c4f, { roughness: 1 });
  const g = new THREE.Group(); scene.add(g); const zc = FRONT - FD / 2, t = 0.045;
  box(FW, t, FD, enamel, [FX, FH - t / 2, zc], g); box(FW, 0.16, FD, enamel, [FX, 0.08, zc], g); for (const s of [-1, 1]) box(t, FH, FD, enamel, [FX + s * (FW / 2 - t / 2), FH / 2, zc], g); box(FW, FH, t, enamel, [FX, FH / 2, FRONT - FD + t / 2], g);
  box(FW - 2 * t, 0.012, FD - t, liner, [FX, 0.167, zc + t / 2], g, false); box(FW - 2 * t, FH - 0.2, 0.01, liner, [FX, FH / 2 + 0.06, FRONT - FD + t + 0.006], g, false); for (const s of [-1, 1]) box(0.01, FH - 0.2, FD - t, liner, [FX + s * (FW / 2 - t - 0.006), FH / 2 + 0.06, zc + t / 2], g, false);
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xdff1f2, roughness: 0.06, transparent: true, opacity: 0.32, depthWrite: false });
  for (const y of [0.6, SHELFY, 1.42]) { box(FW - 2 * t - 0.03, 0.012, FD - t - 0.1, glass, [FX, y - 0.006, zc], g, false); box(FW - 2 * t - 0.03, 0.014, 0.012, mat(0xcfd6d8, { roughness: 0.3 }), [FX, y - 0.006, FRONT - 0.075], g, false); }
  rbox(0.5, 0.2, 0.34, 0.02, new THREE.MeshPhysicalMaterial({ color: 0xe8f2ee, roughness: 0.15, transparent: true, opacity: 0.45, depthWrite: false }), [FX, 0.29, zc + 0.05], g);
  const lamp = mesh(new THREE.BoxGeometry(0.16, 0.02, 0.06), new THREE.MeshStandardMaterial({ color: 0xfff6dc, emissive: 0xfff0c8, emissiveIntensity: 0 }), [FX, FH - t - 0.012, zc + 0.12], g, false), light = new THREE.PointLight(0xfff2d6, 0, 2.2, 2); light.position.set(FX, FH - 0.2, zc + 0.15); scene.add(light);
  // door: pivots about the hinge line on its right edge; gasket strip sits in a recess on the inside face
  const door = new THREE.Group(); door.position.set(HINGE[0], 0, HINGE[1]); scene.add(door); const dt = 0.06;
  rbox(FW, DOORH, dt, 0.02, enamel, [-FW / 2, DOOR0 + DOORH / 2, dt / 2 + 0.012], door); box(FW - 0.1, DOORH - 0.1, 0.008, liner, [-FW / 2, DOOR0 + DOORH / 2, 0.01], door, false);
  const gask: any[] = []; for (const s of [-1, 1]) { gask.push(box(0.02, DOORH - 0.06, 0.014, rubber, [-FW / 2 + s * (FW / 2 - 0.04), DOOR0 + DOORH / 2, 0.006], door, false)); gask.push(box(FW - 0.08, 0.02, 0.014, rubber, [-FW / 2, DOOR0 + DOORH / 2 + s * (DOORH / 2 - 0.04), 0.006], door, false)); }
  for (const y of [0.55, 1.0, 1.4]) rbox(FW - 0.16, 0.07, 0.09, 0.01, liner, [-FW / 2, y, -0.045], door);
  const HL: [number, number, number] = [-FW + 0.07, 1.12, dt + 0.05]; rbox(0.03, 0.42, 0.03, 0.012, mat(0xc9a24a, { roughness: 0.3, metalness: 1 }), HL, door); for (const s of [-1, 1]) box(0.024, 0.024, 0.04, mat(0xc9a24a, { roughness: 0.3, metalness: 1 }), [HL[0], HL[1] + s * 0.18, dt + 0.025], door);
  for (const y of [DOOR0 + 0.06, DOOR0 + DOORH - 0.06]) mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.06, 10), mat(0x8d9096, { metalness: 0.9, roughness: 0.4 }), [HINGE[0] + 0.012, y, HINGE[1] + 0.02], scene);
  const W = new THREE.Vector3();
  return { door, SHELF: [FX - 0.08, SHELFY, FRONT - 0.3] as [number, number, number], APPLE: [FX + 0.2, SHELFY, FRONT - 0.32] as [number, number, number],
    handle(): [number, number, number] { door.updateMatrixWorld(); W.set(HL[0], HL[1], HL[2] + 0.03).applyMatrix4(door.matrixWorld); return [W.x, W.y, W.z]; },
    set(open: number) { const a = open * 1.5; door.rotation.y = -a; const lit = open > 0.02 ? 1 : 0; (lamp.material as any).emissiveIntensity = 2.2 * lit; light.intensity = 2.4 * lit; const sq = Math.min(1, open * 40); for (const q of gask) q.scale.z = 0.55 + 0.45 * sq; } };
}

// Small props: lunch box (P1), contact thermometer (P2), apples (P5), gasket sample, notebook.
export function buildProps(scene: any) {
  const lunch = new THREE.Group(); scene.add(lunch); rbox(0.24, 0.085, 0.17, 0.02, mat(0x3f77c9, { roughness: 0.45 }), [0, 0.0425, 0], lunch);
  const lid = new THREE.Group(); lid.position.set(0, 0.085, 0); lunch.add(lid); rbox(0.25, 0.024, 0.18, 0.01, mat(0xf3ead2, { roughness: 0.5 }), [0, 0.012, 0], lid);
  const thermo = new THREE.Group(); scene.add(thermo); rbox(0.06, 0.02, 0.1, 0.008, mat(0xf4f4f0, { roughness: 0.4 }), [0, 0.01, 0], thermo); const tc = document.createElement('canvas'); tc.width = 128; tc.height = 64; const tg = tc.getContext('2d')!, ttex = new THREE.CanvasTexture(tc);
  { const d = mesh(new THREE.PlaneGeometry(0.045, 0.026), new THREE.MeshBasicMaterial({ map: ttex }), [0, 0.0205, -0.02], thermo, false); d.rotation.x = -PI / 2; const p = mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.07, 8), mat(0xb9bcc2, { metalness: 0.9, roughness: 0.3 }), [0, 0.008, 0.08], thermo); p.rotation.x = PI / 2; }
  let cur = -1; const setBar = (u: number) => { const k = Math.round(u * 40); if (k === cur) return; cur = k; tg.fillStyle = '#dfe8dc'; tg.fillRect(0, 0, 128, 64); tg.fillStyle = '#26323a'; tg.fillRect(10, 24, 108, 16); tg.fillStyle = u > 0.5 ? '#e0823a' : '#4aa3d8'; tg.fillRect(12, 26, 104 * u, 12); ttex.needsUpdate = true; };
  const apple = (c: number) => { const a = new THREE.Group(); scene.add(a); const b = mesh(new THREE.SphereGeometry(0.038, 18, 14), mat(c, { roughness: 0.35 }), [0, 0.036, 0], a); b.scale.y = 0.92; mesh(new THREE.CylinderGeometry(0.002, 0.003, 0.02, 6), mat(0x5a3d22), [0, 0.076, 0], a); return a; };
  const apples = [apple(0xc8372d), apple(0x9cba3c), apple(0xd05a32)];
  const seal = new THREE.Group(); scene.add(seal); const sealM = mesh(new THREE.BoxGeometry(0.2, 0.03, 0.035), mat(0x4b4c4f, { roughness: 1 }), [0, 0.015, 0], seal); box(0.22, 0.006, 0.06, mat(0xf3ecd8, { roughness: 0.5 }), [0, -0.003, 0], seal, false);
  return { lunch, lid, thermo, setBar, apples, seal, squash(u: number) { sealM.scale.y = 1 - 0.5 * u; sealM.position.y = 0.015 * (1 - 0.5 * u); } };
}

// The separate, switched-off teaching cutaway (P4): a board behind an acrylic cover with four labelled parts,
// one closed tube loop, and a marker bead that travels round it.
export function buildCutaway(scene: any, at: [number, number, number]) {
  const g = new THREE.Group(); g.position.set(at[0], at[1], at[2]); scene.add(g); const W = 0.9, H = 0.62;
  rbox(W + 0.06, 0.03, 0.26, 0.01, mat(0x4a4d52, { roughness: 0.5 }), [0, 0.015, 0], g); box(W, H, 0.02, mat(0xf3efe6, { roughness: 0.8 }), [0, 0.03 + H / 2, -0.06], g);
  box(W + 0.02, H + 0.02, 0.006, new THREE.MeshPhysicalMaterial({ color: 0xeaf6fa, roughness: 0.03, transparent: true, opacity: 0.13, depthWrite: false }), [0, 0.03 + H / 2, 0.07], g, false);
  const P: [number, number][] = [[-0.32, 0.12], [0.32, 0.12], [0.32, 0.5], [-0.32, 0.5]], tubeM = mat(0xb87333, { roughness: 0.35, metalness: 0.8 });
  for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]); const t = mesh(new THREE.CylinderGeometry(0.009, 0.009, L, 10), tubeM, [(a[0] + b[0]) / 2, 0.03 + (a[1] + b[1]) / 2, -0.02], g); t.rotation.z = a[1] === b[1] ? PI / 2 : 0; }
  // compressor (bottom), condenser coil (right), expansion device (top), evaporator plate (left); colours are a teaching code
  const comp = mesh(new THREE.SphereGeometry(0.075, 20, 14), mat(0x2f3338, { roughness: 0.45 }), [0, 0.15, -0.015], g); comp.scale.set(1.25, 0.85, 0.7);
  for (let i = 0; i < 5; i++) { const c = mesh(new THREE.TorusGeometry(0.035, 0.008, 8, 16), mat(0xd9694a, { roughness: 0.4 }), [0.32, 0.2 + i * 0.055, -0.02], g); c.rotation.y = PI / 2; }
  rbox(0.07, 0.045, 0.04, 0.008, mat(0xe0b64a, { roughness: 0.4, metalness: 0.5 }), [0, 0.53, -0.02], g); rbox(0.13, 0.3, 0.02, 0.006, mat(0x7fb6e0, { roughness: 0.4 }), [-0.32, 0.34, -0.03], g);
  const bead = mesh(new THREE.SphereGeometry(0.019, 14, 10), new THREE.MeshStandardMaterial({ color: 0xffd84a, emissive: 0xffb400, emissiveIntensity: 0.9 }), [0, 0, 0], g, false);
  const per = 2 * (0.64 + 0.38), WV = new THREE.Vector3();
  const local = (u: number): [number, number] => { let d = (((u % 1) + 1) % 1) * per; for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= L) return [a[0] + (b[0] - a[0]) * d / L, a[1] + (b[1] - a[1]) * d / L]; d -= L; } return P[0]; };
  return { g, W, H, set(u: number) { const p = local(u + 0.157); bead.position.set(p[0], 0.03 + p[1], 0.0); }, beadW(): [number, number, number] { g.updateMatrixWorld(); WV.copy(bead.position).applyMatrix4(g.matrixWorld); return [WV.x, WV.y, WV.z]; }, part(i: number): [number, number, number] { const q = [[0, 0.15], [0.32, 0.32], [0, 0.53], [-0.32, 0.34]][i]; return [at[0] + q[0], at[1] + q[1], at[2] + 0.1]; } };
}
