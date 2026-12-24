// Winter glasshouse: demo table with a teal solution tray, a small wire frame holding a soap film, and a pointing hand
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { rng } from './santa.js';
import { mat, mesh, woodTex } from './world.js';
export const TY = 0.84, FR = 0.13, FC = [0.86, TY + 0.36, 0.25], TRAY = [0.9, TY, 0.28], SURF = TY + 0.03;
const box = (w, h, d, m, p, parent, sh = true) => mesh(new THREE.BoxGeometry(w, h, d), m, p, parent, sh);
const rbox = (w, h, d, r, m, p, parent) => mesh(new RoundedBoxGeometry(w, h, d, 4, r), m, p, parent);
const clamp = x => Math.max(0, Math.min(1, x));
export function buildGlasshouse() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xcfe3ee);
  scene.add(new THREE.HemisphereLight(0xeef6ff, 0x6f7a58, 1.15)); const sun = new THREE.DirectionalLight(0xfff4e0, 1.9); sun.position.set(-3, 7, 5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -3; sc.right = 4; sc.top = 4; sc.bottom = -2; sc.far = 30; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03; sun.shadow.radius = 5; scene.add(sun);
  const fill = new THREE.PointLight(0xfff0d8, 1.0, 8, 1.4); fill.position.set(1.8, 1.9, 2.6); scene.add(fill);
  const fl = mesh(new THREE.PlaneGeometry(16, 12), mat(0xb9b2a4, { roughness: 0.9 }), [0.5, 0, 0], scene, false); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true;
  const matt = mesh(new THREE.PlaneGeometry(3.2, 2.2), mat(0x3a3c40, { roughness: 1 }), [0.5, 0.004, 0.4], scene, false); matt.rotation.x = -Math.PI / 2; matt.receiveShadow = true;
  // glazing wall with cream ribs, bare trees outside, palms inside
  const cream = mat(0xf1ead8, { roughness: 0.6 }); mesh(new THREE.PlaneGeometry(16, 7), new THREE.MeshBasicMaterial({ color: 0xd4e8f4 }), [0.5, 3.5, -4.2], scene, false);
  mesh(new THREE.PlaneGeometry(16, 1.6), new THREE.MeshBasicMaterial({ color: 0xc3cfae }), [0.5, 0.8, -4.15], scene, false);
  const r = rng(12), bark = new THREE.MeshBasicMaterial({ color: 0x8d8a86 }); for (let i = 0; i < 7; i++) { const x = -5 + i * 1.9 + r(); box(0.08, 3.2, 0.02, bark, [x, 1.9, -4.1], scene, false); for (let k = 0; k < 5; k++) { const b = box(0.03, 1.1, 0.02, bark, [x, 2.3 + k * 0.3, -4.1], scene, false); b.rotation.z = (k % 2 ? 1 : -1) * (0.6 + r() * 0.5); b.translateY(0.5); } }
  for (let i = -4; i <= 5; i++) box(0.08, 7, 0.1, cream, [i * 1.25 + 0.5, 3.5, -3.9], scene); for (const y of [1.1, 2.9, 4.7]) box(16, 0.07, 0.1, cream, [0.5, y, -3.9], scene); box(16, 0.5, 0.2, mat(0xcdbfa6), [0.5, 0.25, -3.85], scene);
  const palm = (x, z, h) => { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.4, 14), mat(0xb5653f), [0, 0.2, 0], g); mesh(new THREE.CylinderGeometry(0.06, 0.09, h, 10), mat(0x7a6248, { roughness: 1 }), [0, 0.4 + h / 2, 0], g);
    for (let k = 0; k < 9; k++) { const f = mesh(new THREE.ConeGeometry(0.16, 1.3, 5), mat(k % 2 ? 0x3f7d4a : 0x4c9156, { roughness: 0.8 }), [0, 0.4 + h, 0], g); f.scale.z = 0.25; f.rotation.set(0, k / 9 * 6.283, 1.05 + (k % 3) * 0.15); f.translateY(0.62); } };
  palm(-1.6, -2.6, 1.7); palm(2.6, -2.9, 2.2); palm(3.4, -1.4, 1.3); palm(-0.4, -3.2, 2.5);
  // low wooden platform / table beside Santa, cupboard and towels behind
  const oak = new THREE.MeshStandardMaterial({ map: woodTex(2), color: 0xc79b66, roughness: 0.65 }), leg = mat(0x8a6a48, { roughness: 0.8 });
  rbox(1.06, 0.06, 1.0, 0.02, oak, [0.9, TY - 0.03, 0.25], scene); for (const lx of [0.43, 1.37]) for (const lz of [-0.18, 0.68]) box(0.06, TY - 0.06, 0.06, leg, [lx, (TY - 0.06) / 2, lz], scene); box(0.94, 0.07, 0.04, leg, [0.9, TY - 0.12, 0.7], scene);
  rbox(1.3, 0.95, 0.5, 0.03, mat(0xe8dfc8, { roughness: 0.7 }), [2.3, 0.475, -2.2], scene); for (let i = 0; i < 3; i++) rbox(0.36, 0.06, 0.26, 0.02, mat([0xf4f0e6, 0xcfe0e6, 0xf4f0e6][i], { roughness: 1 }), [2.1, 0.98 + i * 0.06, -2.2], scene);
  const teal = mat(0x2f9a9a, { roughness: 0.4 }); rbox(0.56, 0.014, 0.4, 0.006, teal, [TRAY[0], TY + 0.007, TRAY[2]], scene); for (const [w, d, px, pz] of [[0.56, 0.014, 0, 0.2], [0.56, 0.014, 0, -0.2], [0.014, 0.4, -0.28, 0], [0.014, 0.4, 0.28, 0]]) box(w, 0.04, d, teal, [TRAY[0] + px, TY + 0.03, TRAY[2] + pz], scene);
  const liq = mesh(new THREE.PlaneGeometry(0.54, 0.38), new THREE.MeshPhysicalMaterial({ color: 0x8fd3d8, roughness: 0.03, transparent: true, opacity: 0.7, clearcoat: 1 }), [TRAY[0], SURF, TRAY[2]], scene, false); liq.rotation.x = -Math.PI / 2;
  const ripple = mesh(new THREE.RingGeometry(0.9, 1, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 }), [0, SURF + 0.001, 0], scene, false); ripple.rotation.x = -Math.PI / 2; ripple.visible = false;
  // ---- film frame: a wire ring on a wooden handle; film as a polar grid so it can dimple or open a hole
  const frame = new THREE.Group(); scene.add(frame); const ring = mesh(new THREE.TorusGeometry(FR, 0.006, 10, 56), new THREE.MeshStandardMaterial({ color: 0xd9dde2, metalness: 0.8, roughness: 0.3 }), null, frame); ring.rotation.y = Math.PI / 2;
  const hd = mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.3, 12), new THREE.MeshStandardMaterial({ map: woodTex(1), color: 0xc79b66, roughness: 0.6 }), [0, 0, -FR - 0.15], frame); hd.rotation.x = Math.PI / 2;
  const fc = document.createElement('canvas'); fc.width = 64; fc.height = 512; { const x = fc.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 512); const cols = ['#ff9ad5', '#9af0c0', '#8fb8ff', '#ffe08a', '#c79aff', '#8ff0ea', '#ff9ad5']; cols.forEach((c, i) => g.addColorStop(i / (cols.length - 1), c)); x.fillStyle = g; x.fillRect(0, 0, 64, 512); }
  const ft = new THREE.CanvasTexture(fc); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.colorSpace = THREE.SRGBColorSpace;
  const RN = 18, SN = 56, pos = new Float32Array((RN + 1) * SN * 3), uv = new Float32Array((RN + 1) * SN * 2), idx = []; for (let i = 0; i < RN; i++) for (let j = 0; j < SN; j++) { const a = i * SN + j, b = i * SN + (j + 1) % SN, c = a + SN, d = b + SN; idx.push(a, c, b, b, c, d); }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); fg.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); fg.setIndex(idx);
  const film = new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ map: ft, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false })); frame.add(film); film.renderOrder = 4;
  const glint = mesh(new THREE.CircleGeometry(0.02, 16), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 }), [0.002, 0.06, 0.04], frame, false); glint.rotation.y = Math.PI / 2; glint.scale.set(0.5, 1.6, 1);
  // film(u): on 0..1 (how much film there is), hole 0..1 (rupture opening from the centre), dimple in metres toward -x, time for the draining colour bands
  function setFilm({ on = 1, hole = 0, dimple = 0, time = 0 }) {
    film.visible = on > 0 && hole < 1; glint.visible = film.visible && hole === 0; film.material.opacity = 0.42 * on; ft.offset.y = time * 0.05;
    for (let i = 0; i <= RN; i++) for (let j = 0; j < SN; j++) { const k = i * SN + j, a = j / SN * 6.283; let rr = i / RN * FR; rr = Math.max(rr, hole * FR); const dx = -dimple * Math.exp(-((rr / 0.034) ** 2));
      pos[k * 3] = dx; pos[k * 3 + 1] = rr * Math.cos(a); pos[k * 3 + 2] = rr * Math.sin(a); uv[k * 2] = 0.5; uv[k * 2 + 1] = 0.5 + rr * Math.cos(a) / FR * 0.35; }
    fg.attributes.position.needsUpdate = true; fg.attributes.uv.needsUpdate = true;
  }
  const drops = Array.from({ length: 7 }, () => mesh(new THREE.SphereGeometry(0.006, 8, 6), new THREE.MeshPhysicalMaterial({ color: 0xcfeef2, roughness: 0.05, transparent: true, opacity: 0.85 }), null, scene, false));
  // ---- pointing hand: fingertip at the origin, finger running back along +x
  const hand = new THREE.Group(); scene.add(hand); const sk = mat(0x9a6842, { roughness: 0.55 }); const fgr = mesh(new THREE.CapsuleGeometry(0.011, 0.075, 8, 14), sk, [0.048, 0, 0], hand); fgr.rotation.z = Math.PI / 2; mesh(new THREE.SphereGeometry(0.008, 10, 8), mat(0xd9b3a0, { roughness: 0.4 }), [0.008, 0.008, 0], hand, false).scale.set(1.2, 0.4, 1);
  const pm = mesh(new THREE.SphereGeometry(0.045, 16, 12), sk, [0.13, -0.012, 0.012], hand); pm.scale.set(1.15, 0.8, 1); for (let i = 0; i < 3; i++) mesh(new THREE.CapsuleGeometry(0.011, 0.03, 6, 10), sk, [0.1, -0.03 - i * 0.004, 0.025 + i * 0.022], hand).rotation.z = Math.PI / 2 - 0.5;
  mesh(new THREE.CapsuleGeometry(0.012, 0.03, 6, 10), sk, [0.11, 0.0, -0.03], hand).rotation.z = Math.PI / 2 - 0.3; const sl = mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.5, 14), mat(0x6a3a6a, { roughness: 0.9 }), [0.42, -0.02, 0.012], hand); sl.rotation.z = Math.PI / 2;
  const wet = mesh(new THREE.CapsuleGeometry(0.0125, 0.03, 8, 14), new THREE.MeshPhysicalMaterial({ color: 0xbfeef2, roughness: 0.02, transparent: true, opacity: 0.5, clearcoat: 1 }), [0.02, 0, 0], hand, false); wet.rotation.z = Math.PI / 2; wet.visible = false;
  const bead = mesh(new THREE.SphereGeometry(0.009, 12, 10), new THREE.MeshPhysicalMaterial({ color: 0xcfeef2, roughness: 0.03, transparent: true, opacity: 0.85, clearcoat: 1 }), null, scene, false); bead.visible = false;
  const menis = mesh(new THREE.TorusGeometry(0.016, 0.004, 8, 24), new THREE.MeshPhysicalMaterial({ color: 0xaee3e6, roughness: 0.03, transparent: true, opacity: 0.8 }), null, scene, false); menis.rotation.x = Math.PI / 2; menis.visible = false;
  return { scene, frame, setFilm, drops, hand, wet, bead, menis, ripple };
}
export const JULES = { skin: 0x9a6842, hair: 0x1a1412, style: 'curls', coat: 0x6a3a6a, top: 0xf2ead8, eye: 0x6a6258, arm: 0.4 };
