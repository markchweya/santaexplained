// Simple stylised human characters (Amina, Noor, ...) with two-bone arms, a turning head and eyes that look and blink
import * as THREE from 'three';
import { mat, mesh } from './world.js';
const Y = new THREE.Vector3(0, 1, 0), tA = new THREE.Vector3(), tB = new THREE.Vector3(), tC = new THREE.Vector3();
function seg(m, a, b) { tA.subVectors(b, a); const l = tA.length(); m.position.copy(a).addScaledVector(tA, 0.5); m.quaternion.setFromUnitVectors(Y, tA.normalize()); m.scale.set(1, l, 1); }
export function buildPerson(o) {
  const g = new THREE.Group(); const skin = mat(o.skin, { roughness: 0.55 }), top = mat(o.top, { roughness: 0.85 }), coat = mat(o.coat ?? o.top, { roughness: 0.85 }), hair = mat(o.hair ?? 0x1c1512, { roughness: 0.9 }), slv = o.sleeve ? mat(o.sleeve, { roughness: 0.85 }) : coat;
  const torso = mesh(new THREE.CapsuleGeometry(0.19, 0.3, 8, 18), coat, [0, 1.05, 0], g); torso.scale.set(1.05, 1, 0.8);
  if (o.coat) { const v = mesh(new THREE.CapsuleGeometry(0.1, 0.24, 6, 12), top, [0, 1.12, 0.1], g, false); v.scale.set(0.9, 1, 0.5); }
  mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.12, 14), skin, [0, 1.36, 0], g);
  const head = new THREE.Group(); head.position.set(0, 1.4, 0); g.add(head);
  const sk = mesh(new THREE.SphereGeometry(0.16, 28, 20), skin, [0, 0.13, 0], head); sk.scale.set(0.94, 1.08, 0.96);
  const hc = mesh(new THREE.SphereGeometry(0.168, 24, 16, 0, 6.283, 0, 1.75), hair, [0, 0.15, -0.012], head); hc.scale.set(0.97, 1.08, 1.0); hc.rotation.x = -0.32;
  if (o.style === 'bun') { mesh(new THREE.SphereGeometry(0.085, 16, 12), hair, [0, 0.2, -0.17], head); for (let i = -3; i <= 3; i++) { const b = mesh(new THREE.CapsuleGeometry(0.012, 0.2, 4, 8), hair, [i * 0.04, 0.24, -0.04], head, false); b.rotation.x = -1.1; } }
  if (o.style === 'bob') { for (const sx of [-1, 1]) mesh(new THREE.CapsuleGeometry(0.055, 0.15, 6, 12), hair, [sx * 0.15, -0.01, -0.03], head); const b = mesh(new THREE.SphereGeometry(0.17, 18, 14), hair, [0, 0.0, -0.09], head); b.scale.set(1.02, 1.05, 0.75); }
  if (o.style === 'puffs') for (const sx of [-1, 1]) mesh(new THREE.SphereGeometry(0.085, 16, 12), hair, [sx * 0.15, 0.05, -0.08], head);
  if (o.style === 'curls') for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; mesh(new THREE.SphereGeometry(0.05, 10, 8), hair, [Math.cos(a) * 0.12, 0.27 + 0.02 * Math.sin(i * 2.1), Math.sin(a) * 0.12 - 0.02], head, false); }
  const eyes = [-1, 1].map(sx => { const e = new THREE.Group(); e.position.set(sx * 0.058, 0.14, 0.132); head.add(e); const w = mesh(new THREE.SphereGeometry(0.036, 16, 12), mat(0xffffff, { roughness: 0.25 }), null, e, false); w.scale.set(1, 1.15, 0.55);
    const iris = mesh(new THREE.SphereGeometry(0.021, 14, 10), mat(o.eye ?? 0x2a1a12, { roughness: 0.2 }), [0, 0, 0.012], e, false); iris.scale.z = 0.5; mesh(new THREE.SphereGeometry(0.006, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), [0.007, 0.008, 0.012], iris, false);
    const brow = mesh(new THREE.CapsuleGeometry(0.008, 0.05, 4, 8), hair, [sx * 0.058, 0.205, 0.14], head, false); brow.rotation.z = Math.PI / 2 + sx * 0.12; return { e, iris, brow }; });
  mesh(new THREE.SphereGeometry(0.024, 12, 10), mat(new THREE.Color(o.skin).multiplyScalar(0.92).getHex(), { roughness: 0.5 }), [0, 0.09, 0.155], head, false).scale.set(1.15, 0.9, 0.9);
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.045, 0.045, 0.142), new THREE.Vector3(0, 0.018, 0.158), new THREE.Vector3(0.045, 0.045, 0.142));
  mesh(new THREE.TubeGeometry(curve, 12, 0.007, 6), mat(0x7a2a2a, { roughness: 0.5 }), null, head, false);
  for (const sx of [-1, 1]) mesh(new THREE.SphereGeometry(0.03, 10, 8), skin, [sx * 0.155, 0.12, 0], head, false).scale.set(0.5, 1, 0.8);
  const L1 = o.arm ?? 0.27, L2 = o.arm ?? 0.26;
  const arms = [-1, 1].map(sx => { const sh = new THREE.Vector3(sx * 0.21, 1.3, 0); mesh(new THREE.SphereGeometry(0.07, 12, 10), slv, [sh.x, sh.y, sh.z], g);
    const up = mesh(new THREE.CylinderGeometry(0.055, 0.05, 1, 12), slv, null, g), lo = mesh(new THREE.CylinderGeometry(0.05, 0.042, 1, 12), slv, null, g), el = mesh(new THREE.SphereGeometry(0.05, 10, 8), slv, null, g), hand = mesh(new THREE.SphereGeometry(0.052, 14, 10), skin, null, g); hand.scale.set(1, 1.1, 0.8);
    return { sh, up, lo, el, hand, sx }; });
  // put a hand at a point given in the character's own frame; pole says which way the elbow bends
  function setHand(i, p, pole = [arms[i].sx * 0.6, -1, -0.4]) { const A = arms[i]; tB.copy(p).sub(A.sh); let d = tB.length(); const max = (L1 + L2) * 0.995; if (d > max) { tB.multiplyScalar(max / d); d = max; } const dir = tB.clone().normalize();
    const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a)); tC.set(...pole); tC.addScaledVector(dir, -tC.dot(dir)).normalize();
    const elb = A.sh.clone().addScaledVector(dir, a).addScaledVector(tC, h), hp = A.sh.clone().add(tB); seg(A.up, A.sh, elb); seg(A.lo, elb, hp); A.el.position.copy(elb); A.hand.position.copy(hp); return hp; }
  // legs (two segments each) and shoes; sit(u) folds them for a seat
  const lm = mat(o.legs ?? 0x3a3d4a, { roughness: 0.85 }), sm_ = mat(o.shoes ?? 0x2a2a2e, { roughness: 0.6 });
  const legs = [-1, 1].map(sx => ({ sx, th: mesh(new THREE.CylinderGeometry(0.075, 0.065, 1, 12), lm, null, g), shn: mesh(new THREE.CylinderGeometry(0.062, 0.052, 1, 12), lm, null, g), kn: mesh(new THREE.SphereGeometry(0.064, 10, 8), lm, null, g), shoe: mesh(new THREE.BoxGeometry(0.1, 0.07, 0.22), sm_, null, g) }));
  function sit(u, heel = 0) { for (const L of legs) { const x = L.sx * 0.09, H = tA.set(x, 0.76, 0).clone(), Kn = new THREE.Vector3(x, 0.42 + 0.34 * u, 0.02 + 0.36 * u), F = new THREE.Vector3(x, 0.07 + 0.31 * u + 0.05 * heel, 0.4 * u); seg(L.th, H, Kn); seg(L.shn, Kn, F); L.kn.position.copy(Kn); L.shoe.position.set(x, F.y - 0.03 + 0.02 * heel, F.z + 0.05); L.shoe.rotation.x = 0.5 * heel; } }
  sit(0);
  if (o.headScale) head.scale.setScalar(o.headScale);
  if (o.moustache) { const mm = mesh(new THREE.CapsuleGeometry(0.012, 0.06, 4, 8), hair, [0, 0.062, 0.158], head, false); mm.rotation.z = Math.PI / 2; }
  const mouth = mesh(new THREE.SphereGeometry(1, 14, 10), mat(0x3a1414, { roughness: 0.6 }), [0, 0.03, 0.15], head, false); mouth.scale.set(0.028, 0.002, 0.008);
  const api = { g, head, arms, setHand, sit, legs, talk(op) { mouth.scale.set(0.03 - 0.006 * op, 0.002 + 0.024 * op, 0.008); mouth.position.y = 0.03 - 0.012 * op; },
    look(yaw, pitch) { for (const e of eyes) e.iris.position.set(yaw * 0.014, pitch * 0.014, 0.012); }, blink(b) { for (const e of eyes) e.e.scale.y = 1 - 0.9 * b; },
    brows(u) { eyes.forEach(e => e.brow.position.y = 0.205 + 0.014 * u); }, turn(yaw, pitch = 0, roll = 0) { head.rotation.set(pitch, yaw, roll); },
    toLocal(v) { g.updateMatrixWorld(true); return g.worldToLocal(v.clone()); } };
  for (const i of [0, 1]) setHand(i, new THREE.Vector3(arms[i].sx * 0.2, 0.86, 0.16)); return api;
}
export const AMINA = { skin: 0x6b4226, hair: 0x15100e, style: 'bun', top: 0x9cb59a, coat: 0x1f2f4f, arm: 0.42, legs: 0x3b3f46, shoes: 0xb98a5a };
export const NOOR = { skin: 0x9c6a43, hair: 0x1a1210, style: 'puffs', top: 0xd9a520, eye: 0x1c120c, legs: 0x2f3a6e, shoes: 0xf2f2f2, headScale: 1.16, arm: 0.3 };
export const MILO = { skin: 0xc69c6d, hair: 0x231a14, style: 'curls', top: 0xf3ead8, coat: 0x7a1f2b, sleeve: 0xf3ead8, eye: 0x6b5a2e, legs: 0x3a3a40, shoes: 0x151517, moustache: true, arm: 0.36 };
