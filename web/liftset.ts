// Sets and props for "The Lift That Knows Where to Stop": the museum foyer, the lift (landing doors and cabin),
// the rooftop exhibition room, the enclosed traction-lift demonstrator, the balance and the paper pavilion.
import { THREE } from './film.js';
import { mat, mesh, box, rbox } from './world.js';
import { loadChunk, toned } from './glsl.js';

const PI = Math.PI;
export const RX = 40;                       // the rooftop exhibition sits far along x; cuts join it to the foyer
export const LIFTX = 1.6, ROOFLIFTX = RX - 3.2, WALLZ = -1.7, CABW = 2.7, CABD = 2.1, DOORW = 1.7, DOORH = 2.2;

function digitTex(): { tex: any; set: (s: string) => void } { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const g = c.getContext('2d')!, tex = new THREE.CanvasTexture(c); let cur = '';
  return { tex, set(s: string) { if (s === cur) return; cur = s; g.fillStyle = '#1a1206'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#ffb347'; g.font = 'bold 46px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 64, 34); tex.needsUpdate = true; } }; }

// One lift front: wall with an opening, two centre-opening leaves on their own tracks, a recessed sill, call button, indicator and the cabin behind.
export async function liftUnit(scene: any, ox: number, wallColor: number) {
  const steelM = toned(new THREE.MeshStandardMaterial({ color: 0xc3c6cc, roughness: 0.32, metalness: 0.85 }), await loadChunk('brushed'), 'vBrushP', 'brushTone()'), frameM = mat(0x8d9096, { roughness: 0.35, metalness: 0.9 });
  const front = new THREE.Group(); scene.add(front); const wallM = mat(wallColor, { roughness: 0.9 });
  for (const s of [-1, 1]) box(5.2, 3.6, 0.2, wallM, [ox + s * (DOORW / 2 + 2.6), 1.8, WALLZ], front); box(DOORW, 3.6 - DOORH, 0.2, wallM, [ox, DOORH + (3.6 - DOORH) / 2, WALLZ], front);
  for (const s of [-1, 1]) box(0.1, DOORH + 0.1, 0.26, frameM, [ox + s * (DOORW / 2 + 0.05), DOORH / 2 + 0.05, WALLZ], front); box(DOORW + 0.2, 0.1, 0.26, frameM, [ox, DOORH + 0.05, WALLZ], front);
  box(DOORW, 0.012, 0.3, mat(0x6f7278, { roughness: 0.4, metalness: 0.9 }), [ox, 0.004, WALLZ - 0.02], scene); for (let i = 0; i < 3; i++) box(DOORW, 0.006, 0.012, mat(0x2a2b2e, { roughness: 0.6 }), [ox, 0.011, WALLZ - 0.1 + i * 0.08], scene, false);   // sill with tracks
  const leaves = [-1, 1].map(s => ({ s, land: box(DOORW / 2, DOORH, 0.03, steelM, [0, 0, 0], scene), car: box(DOORW / 2, DOORH, 0.03, steelM, [0, 0, 0], scene) }));
  const ind = digitTex(), indIn = digitTex(); box(0.34, 0.17, 0.02, new THREE.MeshBasicMaterial({ map: ind.tex }), [ox, DOORH + 0.32, WALLZ + 0.11], front, false);
  const callPad = mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.016, 20), new THREE.MeshStandardMaterial({ color: 0xd9c9a0, emissive: 0xffa53a, emissiveIntensity: 0, roughness: 0.4 }), [ox + DOORW / 2 + 0.38, 1.12, WALLZ + 0.115], front); callPad.rotation.x = PI / 2; rbox(0.12, 0.24, 0.02, 0.01, frameM, [ox + DOORW / 2 + 0.38, 1.12, WALLZ + 0.1], front);
  // cabin: ivory panels, rear brass handrail, charcoal rubber floor, amber-lit buttons
  const cab = new THREE.Group(); scene.add(cab); const ivory = mat(0xf2ead8, { roughness: 0.6 }), cz = WALLZ - 0.14 - CABD / 2;
  box(CABW, 0.04, CABD, mat(0x2c2d30, { roughness: 1 }), [ox, -0.02, cz], cab); box(CABW, 0.06, CABD, ivory, [ox, 2.45, cz], cab); box(CABW, 2.5, 0.06, ivory, [ox, 1.22, cz - CABD / 2], cab); for (const s of [-1, 1]) box(0.06, 2.5, CABD, ivory, [ox + s * CABW / 2, 1.22, cz], cab);
  for (let i = 0; i < 3; i++) box(0.012, 2.3, 0.01, mat(0xd8cdb4, { roughness: 0.6 }), [ox - 0.68 + i * 0.68, 1.2, cz - CABD / 2 + 0.04], cab, false);
  const rail = mesh(new THREE.CylinderGeometry(0.022, 0.022, CABW - 0.5, 14), mat(0xc9a24a, { roughness: 0.25, metalness: 1 }), [ox, 0.95, cz - CABD / 2 + 0.1], cab); rail.rotation.z = PI / 2;
  const light = new THREE.PointLight(0xfff1d6, 2.2, 6, 1.6); light.position.set(ox, 2.2, cz); cab.add(light); box(1.2, 0.02, 0.8, new THREE.MeshBasicMaterial({ color: 0xfff6e0 }), [ox, 2.41, cz], cab, false);
  const PANEL: [number, number, number] = [ox + CABW / 2 - 0.045, 1.2, cz + 0.55]; rbox(0.02, 0.62, 0.26, 0.008, frameM, PANEL, cab);
  const btn = ['G', '1', '2', 'R'].map((_, i) => { const b = mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.014, 18), new THREE.MeshStandardMaterial({ color: 0xd9c9a0, emissive: 0xffa53a, emissiveIntensity: 0.15, roughness: 0.4 }), [PANEL[0] - 0.016, PANEL[1] - 0.2 + i * 0.1, PANEL[2]], cab); b.rotation.z = PI / 2; return b; });
  box(0.02, 0.12, 0.2, new THREE.MeshBasicMaterial({ map: indIn.tex }), [PANEL[0] - 0.012, PANEL[1] + 0.38, PANEL[2]], cab, false);
  return { front, cab, cz, PANEL, CALL: [ox + DOORW / 2 + 0.38, 1.12, WALLZ + 0.13] as [number, number, number], ROOFBTN: [PANEL[0] - 0.03, PANEL[1] + 0.1, PANEL[2]] as [number, number, number],
    set(open: number, call: number, floor: string, roofLit: number, showFront = true) { for (const L of leaves) { const x = ox + L.s * (DOORW / 4 + open * (DOORW / 2 - 0.02)); L.land.position.set(x, DOORH / 2, WALLZ - 0.04); L.car.position.set(x, DOORH / 2, WALLZ - 0.13); L.land.visible = L.car.visible = showFront; }
      front.visible = showFront; (callPad.material as any).emissiveIntensity = 2.2 * call; callPad.position.z = WALLZ + 0.115 - 0.004 * call; ind.set(floor); indIn.set(floor); (btn[3].material as any).emissiveIntensity = 0.15 + 2.2 * roofLit; } };
}

export async function buildFoyer(scene: any) {
  const stone = toned(new THREE.MeshStandardMaterial({ color: 0xe4d5b5, roughness: 0.7 }), await loadChunk('limestone'), 'vStoneP', 'stoneTone()'), oak = toned(new THREE.MeshStandardMaterial({ color: 0xa8773f, roughness: 0.5 }), await loadChunk('oak'), 'vOakP', 'oakTone()');
  box(22, 0.1, 12, stone, [-2, -0.05, 2], scene); rbox(9.5, 0.014, 1.5, 0.006, toned(new THREE.MeshStandardMaterial({ color: 0x7a1f2b, roughness: 1 }), await loadChunk('felt'), 'vFeltP', 'feltTone()'), [-4.2, 0, 0.9], scene); for (const s of [-1, 1]) box(9.5, 0.016, 0.05, mat(0x4f1019, { roughness: 1 }), [-4.2, 0.001, 0.9 + s * 0.73], scene, false);
  rbox(2.6, 1.08, 0.8, 0.03, oak, [-4.6, 0.54, -0.7], scene); rbox(2.7, 0.05, 0.9, 0.02, mat(0xe9dcc0, { roughness: 0.5 }), [-4.6, 1.1, -0.7], scene); box(0.5, 0.34, 0.03, mat(0x1c1f26, { roughness: 0.3 }), [-4.2, 1.32, -0.75], scene);
  for (let i = 0; i < 3; i++) { const x = -8.6 + i * 2.6; box(1.8, 2.5, 0.06, new THREE.MeshStandardMaterial({ color: 0xdfeefc, emissive: 0xcfe4ff, emissiveIntensity: 0.75, roughness: 0.3 }), [x, 1.7, WALLZ + 0.12], scene, false); box(0.06, 2.5, 0.1, mat(0x5a4a3a, { roughness: 0.6 }), [x, 1.7, WALLZ + 0.16], scene); box(1.8, 0.06, 0.1, mat(0x5a4a3a, { roughness: 0.6 }), [x, 1.7, WALLZ + 0.16], scene); }
  // the parked cream museum van, seen through the entrance glazing: teal seats, black dash, square mirrors
  { const v = new THREE.Group(); v.position.set(-6.0, 0, -4.6); scene.add(v); van(v); }
  scene.add(new THREE.HemisphereLight(0xfff4e2, 0xb9a98a, 0.95)); const key = new THREE.DirectionalLight(0xfff0d8, 1.35); key.position.set(-5, 7, 8); key.target.position.set(0, 1, 0); key.castShadow = true; const c = key.shadow.camera; c.left = -10; c.right = 8; c.top = 6; c.bottom = -4; key.shadow.mapSize.set(4096, 4096); key.shadow.bias = -0.0005; key.shadow.radius = 7; scene.add(key, key.target);
  const fill = new THREE.DirectionalLight(0xdfe9ff, 0.45); fill.position.set(6, 4, 6); scene.add(fill);
}
export function van(v: any, s = 1) { const cream = mat(0xf0e6cf, { roughness: 0.5 }), blk = mat(0x17181b, { roughness: 0.6 }); v.scale.setScalar(s);
  rbox(4.2, 1.5, 1.8, 0.14, cream, [0, 1.15, 0], v); rbox(1.2, 0.9, 1.74, 0.1, cream, [2.45, 0.85, 0], v); box(1.0, 0.62, 1.6, new THREE.MeshStandardMaterial({ color: 0x9fc4d8, roughness: 0.1, transparent: true, opacity: 0.55 }), [1.75, 1.5, 0], v, false); box(0.5, 0.1, 1.5, blk, [2.0, 1.16, 0], v, false);
  for (const z of [-0.45, 0.45]) rbox(0.4, 0.5, 0.5, 0.05, mat(0x2f8f8a, { roughness: 0.8 }), [1.45, 1.3, z], v); for (const z of [-0.98, 0.98]) rbox(0.06, 0.2, 0.16, 0.01, blk, [2.05, 1.5, z], v);
  for (const x of [-1.3, 1.9]) for (const z of [-0.92, 0.92]) { const w = mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.22, 24), blk, [x, 0.36, z], v); w.rotation.x = PI / 2; } }

// Rooftop exhibition room: padded table, demonstrator case, balance table, display plinth, big window to the garden.
export async function buildRoof(scene: any) {
  const floorM = toned(new THREE.MeshStandardMaterial({ color: 0xb98a58, roughness: 0.55 }), await loadChunk('oak'), 'vOakP', 'oakTone()'), white = mat(0xf3efe6, { roughness: 0.9 });
  box(24, 0.1, 12, floorM, [RX + 3, -0.05, 2], scene); box(9.4, 3.6, 0.2, white, [RX + 2.9, 1.8, WALLZ], scene); box(6, 1.0, 0.2, white, [RX + 10.6, 0.5, WALLZ], scene); box(6, 0.5, 0.2, white, [RX + 10.6, 3.35, WALLZ], scene); box(4, 3.6, 0.2, white, [RX + 15.6, 1.8, WALLZ], scene);
  box(6, 2.1, 0.03, new THREE.MeshPhysicalMaterial({ color: 0xe6f3f7, roughness: 0.04, transparent: true, opacity: 0.14, depthWrite: false }), [RX + 10.6, 2.05, WALLZ], scene, false); for (const x of [RX + 7.6, RX + 10.6, RX + 13.6]) box(0.07, 2.1, 0.12, mat(0x4a4d52, { roughness: 0.5 }), [x, 2.05, WALLZ], scene);
  // outside the window: sky, rooftop garden beds, and the van far below
  box(30, 14, 0.1, new THREE.MeshBasicMaterial({ color: 0xcfe6fb }), [RX + 10, 2, -16], scene, false); box(9, 0.1, 3.4, mat(0x8f8a80, { roughness: 1 }), [RX + 10.6, 0.9, WALLZ - 1.9], scene);
  for (let i = 0; i < 4; i++) { rbox(1.5, 0.3, 0.8, 0.04, mat(0x6b5138, { roughness: 0.9 }), [RX + 8.2 + i * 1.6, 1.1, WALLZ - 1.4 - (i % 2) * 0.9], scene); for (let k = 0; k < 6; k++) mesh(new THREE.SphereGeometry(0.16 + 0.05 * ((k * 7 + i) % 3), 10, 8), mat([0x3f7d4a, 0x5a9a58, 0x2f6b46][(k + i) % 3], { roughness: 0.9 }), [RX + 7.7 + i * 1.6 + k * 0.2, 1.36 + 0.05 * (k % 2), WALLZ - 1.4 - (i % 2) * 0.9], scene); }
  box(20, 0.1, 10, mat(0x9b9a96, { roughness: 1 }), [RX + 10.6, -6, -9], scene, false); { const v = new THREE.Group(); v.position.set(RX + 10.2, -5.95, -7.2); v.rotation.y = 0.5; scene.add(v); van(v, 0.9); }
  // padded table by the lift
  const PAD: [number, number, number] = [RX - 0.6, 0.9, 0.5]; rbox(1.2, 0.06, 0.7, 0.02, mat(0x6e4826, { roughness: 0.6 }), [PAD[0], 0.84, PAD[2]], scene); rbox(1.0, 0.03, 0.56, 0.012, mat(0x5b6f8f, { roughness: 1 }), [PAD[0], 0.885, PAD[2]], scene); for (const sx of [-0.5, 0.5]) for (const sz of [-0.28, 0.28]) box(0.05, 0.82, 0.05, mat(0x6e4826, { roughness: 0.6 }), [PAD[0] + sx, 0.41, PAD[2] + sz], scene);
  const PLINTH: [number, number, number] = [RX + 8.4, 1.0, 0.5]; rbox(0.8, 1.0, 0.7, 0.02, white, [PLINTH[0], 0.5, PLINTH[2]], scene);
  const BALT: [number, number, number] = [RX + 5.0, 0.92, 0.55]; rbox(1.1, 0.05, 0.6, 0.02, mat(0x6e4826, { roughness: 0.6 }), [BALT[0], 0.895, BALT[2]], scene); box(0.9, 0.87, 0.45, mat(0x5a3b20, { roughness: 0.7 }), [BALT[0], 0.435, BALT[2]], scene);
  scene.add(new THREE.AmbientLight(0xffffff, 0.001)); const key = new THREE.DirectionalLight(0xf2f6ff, 1.25); key.position.set(RX + 8, 8, 9); key.target.position.set(RX + 4, 1, 0); key.castShadow = true; const c = key.shadow.camera; c.left = -10; c.right = 10; c.top = 6; c.bottom = -4; key.shadow.mapSize.set(4096, 4096); key.shadow.bias = -0.0005; key.shadow.radius = 7; scene.add(key, key.target);
  return { PAD, PLINTH, BALT };
}

// The enclosed demonstrator: car left, counterweight right, grooved drive sheave and motor at the top, guide rails, all behind clear acrylic.
export function buildDemo(scene: any, at: [number, number, number]) {
  const g = new THREE.Group(); g.position.set(at[0], at[1], at[2]); scene.add(g); const steel = mat(0xb9bcc2, { roughness: 0.3, metalness: 0.9 }), dark = mat(0x2b2d33, { roughness: 0.5 });
  rbox(1.5, 0.75, 0.7, 0.02, mat(0x24357a, { roughness: 0.6 }), [0, 0.375, 0], g); const H0 = 0.78, H = 1.45, SR = 0.16, CX = -SR, WX = SR;
  box(1.3, 0.03, 0.5, dark, [0, H0, 0], g); box(1.3, 0.03, 0.5, dark, [0, H0 + H, 0], g); for (const x of [-0.64, 0.64]) for (const z of [-0.24, 0.24]) box(0.02, H, 0.02, dark, [x, H0 + H / 2, z], g);
  for (const q of [[-0.36, 0.14], [0.36, 0.1]]) for (const s of [-1, 1]) box(0.012, H - 0.26, 0.012, steel, [q[0] * 1 + (q[0] < 0 ? CX + 0.36 : WX - 0.36) + s * q[1], H0 + (H - 0.26) / 2, -0.05], g);   // guide rails either side of car and weight
  const sheave = new THREE.Group(); sheave.position.set(0, H0 + H - 0.2, 0); g.add(sheave); const wheel = mesh(new THREE.CylinderGeometry(SR, SR, 0.07, 40), mat(0xd18a3a, { roughness: 0.35, metalness: 0.8 }), [0, 0, 0], sheave); wheel.rotation.x = PI / 2;
  for (let i = 0; i < 3; i++) { const gr = mesh(new THREE.TorusGeometry(SR, 0.006, 6, 40), dark, [0, 0, -0.02 + i * 0.02], sheave); void gr; } for (let i = 0; i < 5; i++) { const sp = box(0.02, SR * 1.7, 0.074, dark, [0, 0, 0], sheave); sp.rotation.z = i * PI / 5; }
  rbox(0.3, 0.2, 0.22, 0.02, mat(0x3d8f6a, { roughness: 0.5 }), [0.34, H0 + H - 0.2, -0.12], g); box(0.2, 0.05, 0.05, steel, [0.14, H0 + H - 0.2, -0.1], g);
  const car = new THREE.Group(); g.add(car); rbox(0.26, 0.3, 0.2, 0.01, mat(0xf2ead8, { roughness: 0.6 }), [0, 0, 0], car); const dl = [-1, 1].map(s => box(0.065, 0.2, 0.006, steel, [s * 0.033, -0.04, 0.102], car));
  const cw = rbox(0.12, 0.42, 0.14, 0.01, mat(0x50545c, { roughness: 0.5, metalness: 0.6 }), [0, 0, 0], g);
  const ropes = [0, 1].map(() => [-1, 0, 1].map(k => ({ k, m: mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 1, 6), dark, [0, 0, 0], g) })));
  for (let f = 0; f < 3; f++) box(0.1, 0.006, 0.02, mat(0xffd84a, { roughness: 0.5 }), [CX - 0.24, H0 + 0.2 + f * 0.42, 0.06], g, false);                                   // fixed floor marks
  const lamp = mesh(new THREE.SphereGeometry(0.02, 12, 8), new THREE.MeshStandardMaterial({ color: 0x333333, emissive: 0x39d07a, emissiveIntensity: 0 }), [-0.5, H0 + H - 0.1, 0.2], g, false);
  box(1.32, H + 0.02, 0.52, new THREE.MeshPhysicalMaterial({ color: 0xeaf6fa, roughness: 0.03, transparent: true, opacity: 0.1, clearcoat: 1, depthWrite: false }), [0, H0 + H / 2, 0], g, false);
  const TOPY = H0 + H - 0.2, FLOORY = (f: number) => H0 + 0.2 + f * 0.42 + 0.15;
  return { g, FLOORY, SHEAVE: [at[0], at[1] + TOPY, at[2]] as [number, number, number],
    carW: (): [number, number, number] => [at[0] + CX, at[1] + car.position.y, at[2]], cwW: (): [number, number, number] => [at[0] + WX, at[1] + cw.position.y, at[2]],
    set(carY: number, doorOpen: number, secured: number) { const cwY = H0 + 0.25 + 0.21 + (FLOORY(2) - carY); car.position.set(CX, carY, 0); cw.position.set(WX, cwY, 0); sheave.rotation.z = (carY - FLOORY(0)) / SR; dl.forEach((d, i) => d.position.x = (i ? 1 : -1) * (0.033 + 0.06 * doorOpen));
      ropes.forEach((set, side) => set.forEach(r => { const top = TOPY, bot = side ? cwY + 0.21 : carY + 0.15, x = side ? WX : CX; r.m.position.set(x, (top + bot) / 2, r.k * 0.02); r.m.scale.set(1, Math.max(0.01, top - bot), 1); })); (lamp.material as any).emissiveIntensity = 2.5 * secured; } };
}

// A simple beam balance with two pans and two wooden blocks of different size.
export function buildBalance(scene: any, at: [number, number, number]) {
  const g = new THREE.Group(); g.position.set(at[0], at[1], at[2]); scene.add(g); const brass = mat(0xc9a24a, { roughness: 0.3, metalness: 1 }), wood = mat(0x9a6b3c, { roughness: 0.6 });
  mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.03, 24), brass, [0, 0.015, 0], g); mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 12), brass, [0, 0.2, 0], g);
  const beam = new THREE.Group(); beam.position.set(0, 0.38, 0); g.add(beam); box(0.62, 0.014, 0.02, brass, [0, 0, 0], beam); const pans = [-1, 1].map(s => { const p = new THREE.Group(); g.add(p); mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.012, 24), brass, [0, -0.2, 0], p); for (const k of [-1, 1]) box(0.003, 0.2, 0.003, brass, [k * 0.07, -0.1, 0], p); return { s, p }; });
  const blocks = [rbox(0.09, 0.09, 0.09, 0.008, wood, [0, 0, 0], scene), rbox(0.065, 0.065, 0.065, 0.006, mat(0xc79a5e, { roughness: 0.6 }), [0, 0, 0], scene)];
  return { panW(i: number): [number, number, number] { const p = pans[i].p.position; return [at[0] + p.x, at[1] + p.y - 0.194, at[2] + p.z]; }, blocks,
    set(tilt: number) { beam.rotation.z = tilt; pans.forEach(q => q.p.position.set(q.s * 0.3 * Math.cos(tilt), 0.38 + q.s * 0.3 * Math.sin(tilt), 0)); } };
}

// P1: the paper pavilion on its rigid blue carrying tray. Four towers of different heights and one loose flag.
export function buildPavilion(scene: any) {
  const g = new THREE.Group(); scene.add(g); const paper = mat(0xfbf8f0, { roughness: 0.95 }), fold = mat(0xe9e2d2, { roughness: 0.95 });
  rbox(0.5, 0.022, 0.36, 0.008, mat(0x2d5fae, { roughness: 0.5 }), [0, 0.011, 0], g); rbox(0.3, 0.09, 0.2, 0.004, paper, [0, 0.067, 0], g); const roof = mesh(new THREE.ConeGeometry(0.2, 0.08, 4), fold, [0, 0.152, 0], g); roof.rotation.y = PI / 4; roof.scale.z = 0.7;
  const towers = [[-0.17, 0.2, -0.1], [0.17, 0.26, -0.1], [-0.17, 0.17, 0.1], [0.17, 0.32, 0.1]].map(q => { const t = new THREE.Group(); t.position.set(q[0], 0.022, q[2]); g.add(t); box(0.05, q[1], 0.05, paper, [0, q[1] / 2, 0], t); const c = mesh(new THREE.ConeGeometry(0.042, 0.07, 4), fold, [0, q[1] + 0.035, 0], t); c.rotation.y = PI / 4; return { t, h: q[1] }; });
  const flagG = new THREE.Group(); flagG.position.set(0.17, 0.022 + 0.32 + 0.07, 0.1); g.add(flagG); box(0.003, 0.07, 0.003, fold, [0, 0.035, 0], flagG); const flag = box(0.05, 0.03, 0.002, mat(0xd9483b, { roughness: 0.9, side: THREE.DoubleSide }), [0.027, 0.055, 0], flagG);
  return { g, TALL: 0.42, set(pos: [number, number, number], rotY: number, wobble: number, flagBend: number) { g.position.set(pos[0], pos[1], pos[2]); g.rotation.y = rotY; towers.forEach((q, i) => { q.t.rotation.z = wobble * (q.h / 0.32) * (i % 2 ? 1 : -0.8); q.t.rotation.x = wobble * 0.5 * (q.h / 0.32); }); flagG.rotation.y = flagBend; flag.rotation.y = flagBend * 0.8; } };
}
