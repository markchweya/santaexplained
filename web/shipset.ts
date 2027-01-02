// Sets and props for "The Ship That Carries a Town": a calm winter harbour with a stone quay, a moored ferry
// (white, teal lower hull, burgundy funnel), a fixed gangway, a secure shore table with a small water tub,
// and the ferry's cabin as a separate interior.
import { THREE } from './film.js';
import { mat, mesh, box, rbox } from './world.js';
import { loadChunk, toned } from './glsl.js';

const PI = Math.PI;
type V3 = [number, number, number];
export const WY = -1.1, QE = -3.0, GX = 6.5, SHIPX = 2, FZ = -8.6, HALF = 3.5, DECKL = 1.8, DECK = WY + DECKL, NEAR = FZ + HALF;   // water level, quay edge, gangway x, ferry centre, half beam, deck height
export const TBL: V3 = [0.75, 0.9, 2.6], TW = 3.0, TD = 0.8;                                     // shore table: top centre, width, depth
export const TUB: V3 = [0.45, 0.9, 2.56], TUBW = 0.46, TUBD = 0.26, TUBH = 0.19, WL0 = 0.115;      // tub base centre, inner size, resting water depth
export const CAB: V3 = [200, DECK, 0], SEAT = 0.46, BENCH = 0.95, TABX = [-3.6, 0, 3.6], TABZ = -2.25, TABY = 0.74;   // cabin origin, bench height, the three tables
export const GW0: V3 = [GX, 0.03, QE + 0.35], GW1: V3 = [GX, DECK, NEAR + 0.15];                    // gangway foot and head
/** height of the walking surface at a point: quay, gangway slope, or the ferry's deck */
export const groundY = (x: number, z: number) => Math.abs(x - GX) > 0.8 || z > GW0[2] ? 0 : z < GW1[2] ? DECK : GW0[1] + (DECK - GW0[1]) * (GW0[2] - z) / (GW0[2] - GW1[2]);

function tractor(parent: any, at: V3, ry: number) {
  const g = new THREE.Group(); g.position.set(at[0], at[1], at[2]); g.rotation.y = ry; parent.add(g);
  const yel = mat(0xf0b91c, { roughness: 0.45 }), blk = mat(0x18191b, { roughness: 0.8 }), sil = mat(0xbfc4c9, { roughness: 0.3, metalness: 0.9 });
  rbox(1.9, 0.5, 1.05, 0.08, yel, [0, 0.62, 0], g); rbox(0.8, 0.42, 0.9, 0.08, yel, [0.5, 1.05, 0], g); rbox(0.5, 0.12, 0.5, 0.04, blk, [-0.45, 0.93, 0], g); rbox(0.1, 0.42, 0.5, 0.03, blk, [-0.72, 1.14, 0], g);
  const col = mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 10), sil, [-0.05, 1.12, 0], g); col.rotation.z = -0.5; const wh = mesh(new THREE.TorusGeometry(0.15, 0.02, 8, 20), blk, [-0.19, 1.36, 0], g); wh.rotation.y = PI / 2; wh.rotation.x = 0.5;
  for (const x of [-0.6, 0.62]) for (const z of [-0.56, 0.56]) { const w = mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.22, 22), blk, [x, 0.34, z], g); w.rotation.x = PI / 2; mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.23, 14), yel, [x, 0.34, z], g).rotation.x = PI / 2; }
  box(0.25, 0.06, 0.3, blk, [-1.05, 0.5, 0], g); return g;
}

export async function buildHarbour(scene: any) {
  const quay = new THREE.Group(); scene.add(quay);
  const stone = toned(new THREE.MeshStandardMaterial({ color: 0xa9a59c, roughness: 0.62 }), await loadChunk('dampstone'), 'vStoneP', 'stoneTone()');
  const black = mat(0x1a1b1d, { roughness: 0.55, metalness: 0.4 }), steel = mat(0x9aa0a6, { roughness: 0.35, metalness: 0.9 }), cream = mat(0xf0e6cf, { roughness: 0.85 });
  box(70, 3.2, 20, stone, [0, -1.6, QE + 10], quay);
  // waist-high rail along the edge with a gap at the gangway; fixed black bollards; tyre fenders on the quay face
  for (let x = -24; x <= 24; x += 1.5) if (Math.abs(x - GX) > 1.0) mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.02, 10), steel, [x, 0.51, QE + 0.3], quay);
  for (const [a, b] of [[-24, GX - 1.25], [GX + 1.25, 24]]) for (const y of [1.02, 0.56]) { const r = mesh(new THREE.CylinderGeometry(0.028, 0.028, b - a, 10), steel, [(a + b) / 2, y, QE + 0.3], quay); r.rotation.z = PI / 2; }
  const BOLL = [-9, 13.5, -18, 21]; for (const x of BOLL) { mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.42, 16), black, [x, 0.21, QE + 0.9], quay); mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.1, 16), black, [x, 0.46, QE + 0.9], quay); }
  for (const x of [-12, -4, 1, 11, 17]) { const f = mesh(new THREE.TorusGeometry(0.3, 0.13, 10, 20), mat(0x151515, { roughness: 0.95 }), [x, -0.55, QE - 0.14], quay); void f; }
  // cream terminal with a teal-grey roof, doors on the harbour side; a parked yellow dock tractor
  rbox(9, 4.4, 8, 0.1, cream, [-15.5, 2.2, 4.5], quay); rbox(9.6, 0.3, 8.6, 0.08, mat(0x6f8c8c, { roughness: 0.6 }), [-15.5, 4.55, 4.5], quay); box(0.12, 2.2, 1.8, mat(0x2b3f46, { roughness: 0.25 }), [-10.98, 1.1, 3.6], quay, false);
  for (const z of [1.4, 6.0, 7.6]) box(0.1, 1.1, 1.2, mat(0x9fc1cc, { roughness: 0.15 }), [-10.98, 2.5, z], quay, false); rbox(1.6, 0.1, 2.6, 0.03, mat(0x6f8c8c, { roughness: 0.6 }), [-10.3, 2.4, 3.6], quay);
  for (const x of [-19, -16, -13]) box(1.4, 1.1, 0.1, mat(0x9fc1cc, { roughness: 0.15 }), [x, 2.5, 0.48], quay, false);
  tractor(quay, [-6.2, 0, 1.4], 0.35);
  // the shore table (oak on steel legs) with a grey demonstration mat
  const oak = toned(new THREE.MeshStandardMaterial({ color: 0xb58650, roughness: 0.5 }), await loadChunk('oak'), 'vOakP', 'oakTone()');
  rbox(TW, 0.05, TD, 0.014, oak, [TBL[0], TBL[1] - 0.025, TBL[2]], quay); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.05, TBL[1] - 0.05, 0.05, black, [TBL[0] + sx * (TW / 2 - 0.1), (TBL[1] - 0.05) / 2, TBL[2] + sz * (TD / 2 - 0.08)], quay);
  rbox(1.3, 0.006, 0.62, 0.002, toned(new THREE.MeshStandardMaterial({ color: 0x5d6168, roughness: 1 }), await loadChunk('felt'), 'vFeltP', 'feltTone()'), [0.62, TBL[1] + 0.003, TBL[2] - 0.03], quay);
  // water: one big plane for the harbour, far headland for distance haze
  const U = { uTime: { value: 0 }, uWake: { value: new THREE.Vector4(0, 0, 1, 0) } };
  const sea = mesh(new THREE.PlaneGeometry(700, 500), toned(new THREE.MeshStandardMaterial({ color: 0x4f7f8c, roughness: 0.16, metalness: 0.3 }), await loadChunk('harbour'), 'vHarbP', 'harbourTone()', U), [0, WY, -120], scene, false); sea.rotation.x = -PI / 2; sea.receiveShadow = true;
  for (const [x, w, h] of [[-90, 120, 9], [40, 150, 13], [150, 90, 7]]) rbox(w, h, 14, 3, mat(0x7f95a0, { roughness: 1 }), [x, WY + h / 2 - 1.5, -230], scene);

  // ---------- the ferry: local origin on the waterline amidships, bow toward +x
  const ship = new THREE.Group(); ship.position.set(SHIPX, WY, FZ); scene.add(ship);
  const HU = { uHullWater: { value: WY } }, hp = await loadChunk('hullpaint'), paint = (c: number) => toned(new THREE.MeshStandardMaterial({ color: c, roughness: 0.42 }), hp, 'vHullP', 'hullTone()', HU);
  const white = paint(0xf4f3ee), teal = paint(0x1f7a80), plan = (k: number) => { const s = new THREE.Shape(); s.moveTo(-17, -2.8 * k); s.lineTo(-15.4, -HALF * k); s.lineTo(7, -HALF * k); s.quadraticCurveTo(14, -3.1 * k, 18.2, 0); s.quadraticCurveTo(14, 3.1 * k, 7, HALF * k); s.lineTo(-15.4, HALF * k); s.lineTo(-17, 2.8 * k); s.closePath(); return s; };
  const slab = (k: number, y0: number, y1: number, m: any) => { const g = new THREE.ExtrudeGeometry(plan(k), { depth: y1 - y0, bevelEnabled: false, curveSegments: 18 }); g.rotateX(-PI / 2); const o = mesh(g, m, [0, y0, 0], ship); o.receiveShadow = true; return o; };
  slab(0.97, -1.5, 0.62, teal); slab(1, 0.62, DECKL, white); slab(1.005, 0.56, 0.66, mat(0x14363a, { roughness: 0.5 })); slab(0.985, DECKL, DECKL + 0.04, mat(0x8f9aa0, { roughness: 0.85 }));
  const glass = mat(0x24444c, { roughness: 0.12, metalness: 0.4 }), trim = mat(0xd9d8d2, { roughness: 0.5 }), burg = mat(0x7a1f2e, { roughness: 0.45 });
  const D1: [number, number, number, number] = [-1, 24, 2.3, 5.8], D2: [number, number, number, number] = [-1.5, 19, 2.1, 5.0], y1 = DECKL + 0.04, y2 = y1 + D1[2], y3 = y2 + D2[2];
  rbox(D1[1], D1[2], D1[3], 0.12, white, [D1[0], y1 + D1[2] / 2, 0], ship); rbox(D2[1], D2[2], D2[3], 0.12, white, [D2[0], y2 + D2[2] / 2, 0], ship); rbox(D1[1] + 0.5, 0.08, D1[3] + 0.5, 0.03, trim, [D1[0], y2, 0], ship); rbox(D2[1] + 0.5, 0.08, D2[3] + 0.5, 0.03, trim, [D2[0], y3, 0], ship);
  const DOORX = GX - SHIPX;   // the boarding door sits exactly where the gangway meets the deck
  for (const s of [-1, 1]) { for (let i = 0; i < 12; i++) { const x = D1[0] - D1[1] / 2 + 1.4 + i * 1.9; if (s > 0 && Math.abs(x - DOORX) < 1.1) continue; rbox(1.25, 0.95, 0.06, 0.03, glass, [x, y1 + 1.35, s * (D1[3] / 2 + 0.005)], ship); }
    for (let i = 0; i < 9; i++) rbox(1.3, 0.9, 0.06, 0.03, glass, [D2[0] - D2[1] / 2 + 1.5 + i * 2.0, y2 + 1.2, s * (D2[3] / 2 + 0.005)], ship); }
  rbox(1.15, 1.95, 0.08, 0.03, mat(0x16282c, { roughness: 0.3 }), [DOORX, y1 + 1.0, D1[3] / 2 + 0.005], ship);
  rbox(4, 1.6, 5.6, 0.14, white, [5.2, y3 + 0.8, 0], ship); rbox(0.08, 0.7, 5.2, 0.02, glass, [7.21, y3 + 0.95, 0], ship); for (const s of [-1, 1]) rbox(3.2, 0.7, 0.06, 0.02, glass, [5.4, y3 + 0.95, s * 2.81], ship);
  const fun = mesh(new THREE.CylinderGeometry(0.85, 1.0, 2.7, 24), burg, [-5.5, y3 + 1.35, 0], ship); fun.scale.z = 0.8; const cap = mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.36, 24), mat(0x1b1b1d, { roughness: 0.6 }), [-5.5, y3 + 2.78, 0], ship); cap.scale.z = 0.8;
  // rails round the open decks, lifebuoy stations, mast
  const rail = (x0: number, x1: number, y: number, z: number) => { for (const h of [0.95, 0.5]) { const r = mesh(new THREE.CylinderGeometry(0.022, 0.022, x1 - x0, 8), trim, [(x0 + x1) / 2, y + h, z], ship); r.rotation.z = PI / 2; } for (let x = x0; x <= x1 + 0.01; x += 1.6) mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.95, 8), trim, [x, y + 0.475, z], ship); };
  for (const s of [-1, 1]) { if (s > 0) { rail(-15, DOORX - 0.8, y1, s * 3.3); rail(DOORX + 0.8, 9.4, y1, s * 3.3); } else rail(-15, 9.4, y1, s * 3.3); rail(-13, 11, y2 + 0.04, s * 3.05); rail(-11, 8, y3 + 0.04, s * 2.65); }
  for (const [x, y, z] of [[-11.2, y1 + 1.0, 2.96], [9.6, y1 + 1.0, 2.96], [-9.5, y2 + 0.9, 2.56], [3.4, y2 + 0.9, 2.56]]) { mesh(new THREE.TorusGeometry(0.28, 0.075, 10, 22), mat(0xe8581c, { roughness: 0.6 }), [x, y, z], ship); for (let k = 0; k < 4; k++) { const b = mesh(new THREE.TorusGeometry(0.28, 0.078, 8, 5, 0.32), mat(0xf6f3ea, { roughness: 0.6 }), [x, y, z], ship); b.rotation.z = k * PI / 2 + 0.6; } }
  mesh(new THREE.CylinderGeometry(0.05, 0.07, 2.4, 10), trim, [5.2, y3 + 2.8, 0], ship);
  // mooring lines and the gangway belong to the berth: both are hidden once the ferry has sailed
  const berth = new THREE.Group(); scene.add(berth); const rope = mat(0xcbb98a, { roughness: 1 });
  const line = (a: V3, b: V3) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(), m = mesh(new THREE.CylinderGeometry(0.028, 0.028, L, 8), rope, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.05, (a[2] + b[2]) / 2], berth); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); };
  line([BOLL[0], 0.42, QE + 0.9], [BOLL[0] - 3, DECK + 0.1, NEAR - 0.1]); line([BOLL[1], 0.42, QE + 0.9], [BOLL[1] + 2.5, DECK + 0.1, NEAR - 0.9]);
  { const dz = GW0[2] - GW1[2], dy = GW1[1] - GW0[1], L = Math.hypot(dz, dy), a = Math.atan2(dy, dz), g = new THREE.Group(); g.position.set(GX, (GW0[1] + GW1[1]) / 2, (GW0[2] + GW1[2]) / 2); g.rotation.x = a; berth.add(g);
    rbox(1.3, 0.07, L + 0.3, 0.02, mat(0x3b4046, { roughness: 0.95 }), [0, -0.04, 0], g); for (let z = -L / 2 + 0.15; z < L / 2; z += 0.3) box(1.16, 0.016, 0.05, mat(0x6a7077, { roughness: 0.9 }), [0, 0.003, z], g, false);
    for (const s of [-1, 1]) { for (const h of [0.98, 0.5]) { const r = mesh(new THREE.CylinderGeometry(0.024, 0.024, L + 0.2, 8), steel, [s * 0.62, h, 0], g); r.rotation.x = PI / 2; } for (const z of [-L / 2, 0, L / 2]) mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.98, 8), steel, [s * 0.62, 0.49, z], g); } }
  scene.fog = new THREE.Fog(0xcdd9e2, 70, 330);
  scene.add(new THREE.HemisphereLight(0xe6effa, 0x8f8a7c, 1.0)); const sun = new THREE.DirectionalLight(0xfff1d8, 1.5); sun.position.set(-9, 12, 10); sun.target.position.set(1, 0, -1); sun.castShadow = true;
  const c = sun.shadow.camera; c.left = -16; c.right = 16; c.top = 14; c.bottom = -12; c.near = 1; c.far = 50; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; scene.add(sun, sun.target); const fill = new THREE.DirectionalLight(0xdfe9f5, 0.45); fill.position.set(8, 4, 9); scene.add(fill);
  return { quay, ship, berth, U,
    /** moored: a slow, very small surge at the lines. sailing: the ferry and its wake are placed by the caller. */
    moored(t: number) { ship.position.set(SHIPX + 0.012 * Math.sin(t * 0.5), WY + 0.008 * Math.sin(t * 0.7 + 1), FZ); ship.rotation.set(0.0022 * Math.sin(t * 0.6), 0, 0); berth.visible = true; quay.visible = true; U.uWake.value.w = 0; },
    sailing(t: number, x: number, z: number) { ship.position.set(x, WY + 0.01 * Math.sin(t * 0.8), z); ship.rotation.set(0.003 * Math.sin(t * 0.7), 0, 0.002 * Math.sin(t * 0.5)); berth.visible = false; U.uWake.value.set(x - 16.5, z, 1, 1); } };
}

// ---------- the ferry's cabin: teal woven benches with grey armrests, pale oak tables at the windows, charcoal aisle runner
export async function buildCabin(scene: any) {
  const g = new THREE.Group(); g.position.set(CAB[0], CAB[1], CAB[2]); scene.add(g);
  const felt = await loadChunk('felt'), tealW = toned(new THREE.MeshStandardMaterial({ color: 0x2b8a8c, roughness: 0.95 }), felt, 'vFeltP', 'feltTone()'), run = toned(new THREE.MeshStandardMaterial({ color: 0x3a3c40, roughness: 1 }), felt, 'vFeltP', 'feltTone()');
  const oak = toned(new THREE.MeshStandardMaterial({ color: 0xd9bd8c, roughness: 0.45 }), await loadChunk('oak'), 'vOakP', 'oakTone()'), wall = mat(0xf1efe8, { roughness: 0.85 }), grey = mat(0x8c9096, { roughness: 0.6 });
  box(14, 0.1, 7, mat(0xb9b3a6, { roughness: 0.8 }), [0, -0.05, 0], g); rbox(14, 0.012, 1.3, 0.004, run, [0, 0.006, 0.3], g); box(14, 0.1, 7, wall, [0, 2.55, 0], g, false);
  // window wall at z = -3: sill, lintel and pillars leave six fixed panes
  box(14, 0.95, 0.14, wall, [0, 0.475, -3], g); box(14, 0.55, 0.14, wall, [0, 2.25, -3], g); for (let i = 0; i <= 6; i++) box(0.3, 1.05, 0.14, wall, [-6 + i * 2, 1.47, -3], g);
  box(12, 1.05, 0.02, new THREE.MeshPhysicalMaterial({ color: 0xe8f4f6, roughness: 0.03, transparent: true, opacity: 0.1, depthWrite: false }), [0, 1.47, -3], g, false);
  box(0.14, 2.6, 7, wall, [-7, 1.3, 0], g); box(0.14, 2.6, 7, wall, [7, 1.3, 0], g);
  for (const x of TABX) { rbox(0.78, 0.045, 1.25, 0.014, oak, [x, TABY - 0.022, TABZ], g); mesh(new THREE.CylinderGeometry(0.04, 0.05, TABY - 0.05, 12), grey, [x, (TABY - 0.05) / 2, TABZ + 0.1], g);
    for (const s of [-1, 1]) { const bx = x + s * BENCH; rbox(0.5, 0.12, 1.3, 0.04, tealW, [bx, SEAT - 0.06, TABZ], g); rbox(0.44, SEAT - 0.12, 1.24, 0.02, grey, [bx, (SEAT - 0.12) / 2, TABZ], g); rbox(0.12, 0.62, 1.3, 0.04, tealW, [bx + s * 0.25, SEAT + 0.3, TABZ], g); rbox(0.5, 0.05, 0.07, 0.02, grey, [bx, SEAT + 0.2, TABZ + 0.68], g); } }
  for (const x of [-5, 0, 5]) { const l = new THREE.PointLight(0xfff0d8, 7, 9, 2); l.position.set(x, 2.3, 0.2); g.add(l); rbox(0.9, 0.04, 0.3, 0.015, new THREE.MeshStandardMaterial({ color: 0xfff6e0, emissive: 0xfff0d0, emissiveIntensity: 0.9 }), [x, 2.47, 0.2], g); }
  // what the windows look out on: water, and a strip of shore (quay, tractor, terminal) that slides astern once under way
  box(500, 200, 0.1, new THREE.MeshBasicMaterial({ color: 0xcfe0ec, fog: false }), [0, 40, -290], g, false);
  const shore = new THREE.Group(); g.add(shore); const sy = -DECK;   // quay top relative to the cabin floor
  box(80, 3, 30, mat(0xa9a59c, { roughness: 0.7 }), [0, sy - 1.5, -3 - 2.0 - 15], shore); tractor(shore, [1.2, sy, -9.6], 0.35); rbox(9, 4.4, 8, 0.1, mat(0xf0e6cf, { roughness: 0.85 }), [-14, sy + 2.2, -13], shore);
  for (let x = -30; x <= 30; x += 1.5) mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.02, 8), mat(0x9aa0a6, { roughness: 0.35, metalness: 0.9 }), [x, sy + 0.51, -5.3], shore); for (const x of [-9, 4]) mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.46, 14), mat(0x1a1b1d, { roughness: 0.55 }), [x, sy + 0.23, -5.9], shore);
  g.visible = false;
  return { g, shore, sy, /** u = 0 alongside; grows as the ferry leaves: the shore slides astern and away */ away(u: number) { shore.position.set(-9 * u, 0, -5 * u * u); } };
}

// ---------- the demonstration: tub, equal-mass foil ball and tray, washers, scale, steel sample, towels, closed tray
export async function buildDemo(scene: any) {
  const g = new THREE.Group(); scene.add(g); const Y = TBL[1];
  const gl = new THREE.MeshPhysicalMaterial({ color: 0xeaf6f8, roughness: 0.2, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 0.25 });
  const tub = new THREE.Group(); tub.position.set(TUB[0], Y, TUB[2]); g.add(tub); const th = 0.006;
  box(TUBW + 2 * th, th, TUBD + 2 * th, gl, [0, th / 2, 0], tub, false); for (const s of [-1, 1]) { box(TUBW + 2 * th, TUBH, th, gl, [0, TUBH / 2 + th, s * (TUBD / 2 + th / 2)], tub, false); box(th, TUBH, TUBD, gl, [s * (TUBW / 2 + th / 2), TUBH / 2 + th, 0], tub, false); }
  for (const s of [-1, 1]) { box(TUBW + 2 * th + 0.004, 0.006, 0.004, mat(0xd9e6ea, { roughness: 0.2 }), [0, TUBH + th, s * (TUBD / 2 + th)], tub, false); }
  const RU = { uTubRing: { value: new THREE.Vector3(0, -1, 0) }, uTubAmp: { value: 1 } };
  const body = box(TUBW, 1, TUBD, new THREE.MeshStandardMaterial({ color: 0x1f7fae, roughness: 0.35, transparent: true, opacity: 0.62, depthWrite: false, envMapIntensity: 0.15 }), [0, th + WL0 / 2, 0], tub, false);
  const top = mesh(new THREE.PlaneGeometry(TUBW, TUBD), toned(new THREE.MeshStandardMaterial({ color: 0x3f9fc8, roughness: 0.3, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 0.2 }), await loadChunk('tubripple'), 'vTubP', 'tubTone()', RU), [0, th + WL0, 0], tub, false); top.rotation.x = -PI / 2;
  const lip = box(TUBW, 0.0016, 0.0016, new THREE.MeshBasicMaterial({ color: 0xe9f7fb, transparent: true, opacity: 0.85 }), [0, th + WL0, TUBD / 2 - 0.001], tub, false);
  // the level mark: a strip of dark tape on the outside of the near wall, fixed at the resting level
  box(0.09, 0.0022, 0.001, mat(0x14161a, { roughness: 0.6 }), [-TUBW / 2 + 0.075, th + WL0, TUBD / 2 + th + 0.0008], tub, false);
  const foilM = () => toned(new THREE.MeshStandardMaterial({ color: 0x7d858d, roughness: 0.5, metalness: 0.55, flatShading: true, envMapIntensity: 0.45 }), FOIL, 'vFoilP', 'foilTone()'), FOIL = await loadChunk('foil');
  const ball = mesh(new THREE.IcosahedronGeometry(0.021, 1), foilM(), [0, 0, 0], g);
  // open foil tray: base and four low walls, with washers riding inside as children
  const HW = 0.17, HD = 0.105, HH = 0.034, hull = new THREE.Group(); g.add(hull); const fm = foilM(), ft = 0.0016;
  box(HW, ft, HD, fm, [0, ft / 2, 0], hull); for (const s of [-1, 1]) { const a = box(HW + 0.006, HH, ft, fm, [0, HH / 2, s * (HD / 2 + 0.002)], hull); a.rotation.x = -s * 0.12; const b = box(ft, HH, HD + 0.004, fm, [s * (HW / 2 + 0.002), HH / 2, 0], hull); b.rotation.z = s * 0.12; }
  const wm = mat(0x8e949a, { roughness: 0.3, metalness: 1 }), washers: any[] = []; for (let i = 0; i < 4; i++) { const w = mesh(new THREE.TorusGeometry(0.0085, 0.0034, 8, 18), wm, [0, 0, 0], g); w.rotation.x = PI / 2; w.scale.z = 0.5; washers.push(w); }
  const dish = mesh(new THREE.CylinderGeometry(0.045, 0.036, 0.012, 20), mat(0xf4f1ea, { roughness: 0.4 }), [TUB[0] + 0.4, Y + 0.006, TUB[2] + 0.1], g);
  const tweez = new THREE.Group(); g.add(tweez); for (const s of [-1, 1]) { const a = box(0.004, 0.11, 0.008, mat(0xc4c8cc, { roughness: 0.25, metalness: 1 }), [s * 0.004, 0.055, 0], tweez); a.rotation.z = -s * 0.05; }
  // balance scale: platform on a small body, and a dial whose needle swings and settles
  const SC: V3 = [-0.12, Y, 2.46], sc = new THREE.Group(); sc.position.set(SC[0], SC[1], SC[2]); g.add(sc);
  rbox(0.16, 0.05, 0.13, 0.012, mat(0xe9e4d8, { roughness: 0.5 }), [0, 0.025, 0], sc); const pan = mesh(new THREE.CylinderGeometry(0.062, 0.058, 0.008, 24), mat(0xb9bec4, { roughness: 0.3, metalness: 0.9 }), [0, 0.066, 0], sc); mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.02, 8), mat(0x6a6e74), [0, 0.054, 0], sc);
  const dial = mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.006, 24), mat(0xfbf8f0, { roughness: 0.6 }), [0, 0.03, 0.068], sc); dial.rotation.x = PI / 2 - 0.5; const nd = new THREE.Group(); nd.position.set(0, 0.03, 0.0725); nd.rotation.x = -0.5; sc.add(nd); box(0.003, 0.034, 0.002, mat(0xc2281c), [0, 0.017, 0], nd, false);
  for (let i = -3; i <= 3; i++) { const tk = box(0.0015, 0.006, 0.001, mat(0x222428), [0, 0, 0], nd.parent, false); tk.position.set(0.032 * Math.sin(i * 0.4), 0.03 + 0.032 * Math.cos(i * 0.4) * Math.cos(0.5), 0.0722 - 0.032 * Math.cos(i * 0.4) * Math.sin(0.5) + 0.0005); tk.rotation.set(-0.5, 0, -i * 0.4); }
  const steel = rbox(0.1, 0.045, 0.07, 0.004, mat(0x7d848b, { roughness: 0.38, metalness: 1 }), [0, -5, 0], g);
  for (const [x, z, r] of [[0.02, 2.8, 0.1], [1.95, 2.8, -0.2]]) { const t = rbox(0.27, 0.02, 0.2, 0.008, mat(0xf2ead8, { roughness: 1 }), [x, Y + 0.012, z], g); t.rotation.y = r; }
  const tray = new THREE.Group(); g.add(tray); rbox(0.36, 0.02, 0.25, 0.008, mat(0x7a5a3a, { roughness: 0.5 }), [0, 0.01, 0], tray); rbox(0.32, 0.06, 0.21, 0.02, mat(0xc9ced2, { roughness: 0.3, metalness: 0.9 }), [0, 0.05, 0], tray); mesh(new THREE.SphereGeometry(0.014, 12, 10), mat(0x2a2b2e), [0, 0.086, 0], tray);
  return { g, tub, ball, hull, washers, dish, tweez, steel, tray, pan, SC, HW, HD, HH, RU,
    level(dy: number) { const h = WL0 + dy; body.scale.y = h; body.position.y = th + h / 2; top.position.y = th + h; lip.position.y = th + h; return Y + th + h; },
    needle(a: number) { nd.rotation.z = -a; },
    ring(x: number, z: number, age: number, amp = 1) { RU.uTubRing.value.set(x, age, z); RU.uTubAmp.value = amp; } };
}
