// Community workshop: bench beside Santa with the oak / aluminium ice comparison, tongs, probes, melt water and dry touch samples
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { rng, noiseTex } from './santa.js';
import { mat, mesh, woodTex } from './world.js';
export const TY = 0.84, OAK = [0.74, TY, 0.2], ALU = [1.1, TY, 0.2], BH = 0.11, BW = 0.27, ICE = 0.085;
export const SW = [0.52, TY, 0.36], SM = [0.75, TY, 0.36], SH = 0.07;      // dry touch samples: wood, metal
const box = (w, h, d, m, p, parent, sh = true) => mesh(new THREE.BoxGeometry(w, h, d), m, p, parent, sh);
const rbox = (w, h, d, r, m, p, parent) => mesh(new RoundedBoxGeometry(w, h, d, 4, r), m, p, parent);
export function buildWorkshop() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xe9dfcc);
  scene.add(new THREE.HemisphereLight(0xfff4e2, 0x7a6a58, 1.0)); const sun = new THREE.DirectionalLight(0xfff0d8, 2.0); sun.position.set(-3.5, 6, 5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -3; sc.right = 4; sc.top = 4; sc.bottom = -2; sc.far = 30; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03; sun.shadow.radius = 5; scene.add(sun);
  const fill = new THREE.PointLight(0xffe2b8, 1.2, 8, 1.4); fill.position.set(1.6, 2.0, 2.6); scene.add(fill);
  // room: cream brick wall, tall windows, green cabinets, floor with a charcoal runner
  const bc = document.createElement('canvas'); bc.width = 512; bc.height = 256; { const x = bc.getContext('2d'); x.fillStyle = '#d9cdb6'; x.fillRect(0, 0, 512, 256); const r = rng(4); for (let j = 0; j < 8; j++) for (let i = -1; i < 8; i++) { const v = 232 + r() * 16 | 0; x.fillStyle = `rgb(${v},${v - 8},${v - 30})`; x.fillRect(i * 64 + (j % 2) * 32 + 2, j * 32 + 2, 60, 28); } }
  const bt = new THREE.CanvasTexture(bc); bt.wrapS = bt.wrapT = THREE.RepeatWrapping; bt.repeat.set(5, 4); bt.colorSpace = THREE.SRGBColorSpace;
  mesh(new THREE.PlaneGeometry(14, 6), new THREE.MeshStandardMaterial({ map: bt, roughness: 0.95 }), [0.5, 3, -2.6], scene, false).receiveShadow = true;
  const fl = mesh(new THREE.PlaneGeometry(14, 10), new THREE.MeshStandardMaterial({ map: woodTex(2), color: 0xb59670, roughness: 0.8 }), [0.5, 0, 1], scene, false); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true;
  const run = mesh(new THREE.PlaneGeometry(1.5, 7), mat(0x3a3c40, { roughness: 1 }), [0, 0.004, 1], scene, false); run.rotation.x = -Math.PI / 2; run.receiveShadow = true;
  for (const wx of [-1.5, 2.4]) { box(1.3, 2.5, 0.1, mat(0xf3efe6), [wx, 2.25, -2.56], scene); mesh(new THREE.PlaneGeometry(1.14, 2.34), new THREE.MeshBasicMaterial({ color: 0xcfe4f2 }), [wx, 2.25, -2.5], scene, false); box(0.05, 2.34, 0.03, mat(0xf3efe6), [wx, 2.25, -2.49], scene, false); box(1.14, 0.05, 0.03, mat(0xf3efe6), [wx, 2.4, -2.49], scene, false); }
  const cab = mat(0x7d9379, { roughness: 0.7 }); rbox(1.7, 1.0, 0.5, 0.03, cab, [0.45, 0.5, -2.3], scene); rbox(1.76, 0.05, 0.56, 0.02, mat(0xb8906a), [0.45, 1.02, -2.3], scene); for (const dx of [-0.42, 0.42]) { rbox(0.78, 0.84, 0.03, 0.02, mat(0x8aa086), [0.45 + dx, 0.5, -2.04], scene); mesh(new THREE.SphereGeometry(0.025, 10, 8), mat(0xd9b25a, { metalness: 0.6, roughness: 0.3 }), [0.45 + dx * 0.2, 0.55, -2.01], scene); }
  const peg = box(1.5, 0.9, 0.04, mat(0xc9ad84), [0.45, 1.75, -2.56], scene); for (let i = 0; i < 4; i++) { const tl = box(0.05, 0.4 + (i % 2) * 0.12, 0.03, mat([0x8a8f96, 0xb5552f, 0x8a8f96, 0x4f6f9a][i]), [-0.1 + i * 0.36, 1.75, -2.52], scene); tl.rotation.z = (i - 1.5) * 0.08; }
  // bench: oak top on a steel frame
  const oak = new THREE.MeshStandardMaterial({ map: woodTex(2), color: 0xc79b66, roughness: 0.65 }), steel = new THREE.MeshStandardMaterial({ color: 0x70767d, roughness: 0.35, metalness: 0.85 });
  rbox(1.06, 0.06, 1.0, 0.02, oak, [0.9, TY - 0.03, 0.25], scene); for (const lx of [0.43, 1.37]) for (const lz of [-0.18, 0.68]) box(0.05, TY - 0.06, 0.05, steel, [lx, (TY - 0.06) / 2, lz], scene); box(0.94, 0.05, 0.04, steel, [0.9, TY - 0.11, 0.7], scene); box(0.94, 0.05, 0.04, steel, [0.9, 0.2, 0.68], scene);
  // ---- experiment: tray, two blocks, probes, ice, water
  const X = new THREE.Group(); scene.add(X);
  rbox(0.78, 0.016, 0.46, 0.008, mat(0x2f3a44, { roughness: 0.4, metalness: 0.3 }), [0.92, TY + 0.008, 0.2], X); for (const [w, d, px, pz] of [[0.78, 0.014, 0.92, 0.43], [0.78, 0.014, 0.92, -0.03], [0.014, 0.46, 0.53, 0.2], [0.014, 0.46, 1.31, 0.2]]) box(w, 0.03, d, mat(0x2f3a44, { roughness: 0.4, metalness: 0.3 }), [px, TY + 0.025, pz], X);
  const yB = TY + 0.016 + BH / 2, yTop = TY + 0.016 + BH;
  rbox(BW, BH, BW, 0.012, new THREE.MeshStandardMaterial({ map: woodTex(2), color: 0xc08a52, roughness: 0.75 }), [OAK[0], yB, OAK[2]], X);
  rbox(BW, BH, BW, 0.012, new THREE.MeshStandardMaterial({ color: 0xc9ced4, roughness: 0.28, metalness: 0.9, bumpMap: noiseTex(3, 256, 40, 1), bumpScale: 0.15 }), [ALU[0], yB, ALU[2]], X);
  for (const B of [OAK, ALU]) { const px = B[0] + BW / 2 - 0.05; rbox(0.07, 0.035, 0.05, 0.008, mat(0xf0c23a, { roughness: 0.5 }), [px, TY + 0.034, B[2] + 0.19], X); mesh(new THREE.PlaneGeometry(0.05, 0.022), new THREE.MeshBasicMaterial({ color: 0x1c2a22 }), [px, TY + 0.0525, B[2] + 0.19], X, false).rotation.x = -Math.PI / 2;
    const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(px, TY + 0.04, B[2] + 0.165), new THREE.Vector3(px, yTop + 0.07, B[2] + 0.15), new THREE.Vector3(px - 0.02, yTop + 0.004, B[2] + 0.1)); mesh(new THREE.TubeGeometry(c, 14, 0.004, 6), mat(0x222428), null, X); mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.006, 12), steel, [px - 0.02, yTop + 0.003, B[2] + 0.1], X); }
  const iceM = () => new THREE.MeshPhysicalMaterial({ color: 0xdff2ff, roughness: 0.12, transparent: true, opacity: 0.78, clearcoat: 1, emissive: 0x9fc4dc, emissiveIntensity: 0.18 });
  const ice = [OAK, ALU].map(B => { const g = new THREE.Group(); X.add(g); rbox(ICE, ICE, ICE, 0.014, iceM(), null, g); mesh(new THREE.SphereGeometry(ICE * 0.28, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 }), null, g, false); return g; });
  const wM = new THREE.MeshPhysicalMaterial({ color: 0x9fc8e6, roughness: 0.04, transparent: true, opacity: 0.55, clearcoat: 1 });
  const pud = [OAK, ALU].map(B => { const m = mesh(new THREE.CircleGeometry(1, 40), wM, [B[0], yTop + 0.0015, B[2]], X, false); m.rotation.x = -Math.PI / 2; return m; });
  const tongue = mesh(new THREE.PlaneGeometry(1, 1), wM, null, X, false); tongue.rotation.x = -Math.PI / 2;      // water following the surface to the front edge
  const fall = mesh(new THREE.PlaneGeometry(1, 1), wM, null, X, false);                                            // film running down the block face
  const pool = mesh(new THREE.CircleGeometry(1, 40), wM, [ALU[0], TY + 0.018, 0.39], X, false); pool.rotation.x = -Math.PI / 2;
  // melt: u = 0..1 through the time-lapse
  function setMelt(u) {
    const sA = 1 - 0.8 * u, sO = 1 - 0.13 * u; ice[1].scale.set(1 - 0.45 * u, sA, 1 - 0.45 * u); ice[0].scale.set(1, sO, 1);
    pud[1].scale.set(0.045 + 0.085 * Math.min(1, u * 1.6), 0.045 + 0.075 * Math.min(1, u * 1.6), 1); pud[1].visible = u > 0.01; pud[0].scale.set(0.03 * Math.max(0, u - 0.25) + 0.046, 0.03 * Math.max(0, u - 0.25) + 0.046, 1); pud[0].visible = u > 0.3;
    const r = clamp((u - 0.3) / 0.25), len = 0.03 + (BW / 2 - 0.03) * r; tongue.visible = u > 0.3; tongue.scale.set(0.05 + 0.02 * r, len, 1); tongue.position.set(ALU[0] + 0.012, yTop + 0.0016, ALU[2] + len / 2 + 0.02);
    const f = clamp((u - 0.55) / 0.12); fall.visible = f > 0; fall.scale.set(0.045, BH * f, 1); fall.position.set(ALU[0] + 0.012, yTop - BH * f / 2, ALU[2] + BW / 2 + 0.0015);
    const p = clamp((u - 0.66) / 0.34); pool.visible = p > 0; pool.scale.set(0.02 + 0.15 * p, 0.012 + 0.028 * p, 1);
    return { yA: yTop + ICE * sA / 2, yO: yTop + ICE * sO / 2 };
  }
  // ---- tongs (one per hand): two sprung arms that grip a cube at the tips
  const tongs = [0, 1].map(() => { const g = new THREE.Group(); X.add(g); const arms = [-1, 1].map(s => { const a = new THREE.Group(); g.add(a); box(0.012, 0.2, 0.02, steel, [0, -0.1, 0], a); box(0.02, 0.02, 0.024, steel, [-s * 0.004, -0.2, 0], a); return a; }); mesh(new THREE.SphereGeometry(0.016, 10, 8), steel, null, g);
    g.userData.open = o => { const a = Math.atan((ICE / 2 + 0.006) / 0.2) + o * 0.16; arms[0].rotation.z = -a; arms[1].rotation.z = a; }; g.userData.open(0); return g; });
  // ---- dry touch samples for the separate hand shot
  const Smp = new THREE.Group(); scene.add(Smp); rbox(0.18, SH, 0.2, 0.01, new THREE.MeshStandardMaterial({ map: woodTex(2), color: 0xc08a52, roughness: 0.75 }), [SW[0], TY + SH / 2, SW[2]], Smp); rbox(0.18, SH, 0.2, 0.01, new THREE.MeshStandardMaterial({ color: 0xc9ced4, roughness: 0.28, metalness: 0.9 }), [SM[0], TY + SH / 2, SM[2]], Smp);
  return { scene, X, Smp, ice, tongs, setMelt, yTop };
}
const clamp = x => Math.max(0, Math.min(1, x));
export const IMANI = { skin: 0x4a2e1c, hair: 0x120d0b, style: 'curls', coat: 0x2450a8, top: 0xc9962e, eye: 0x7a4a1c, arm: 0.36 };
