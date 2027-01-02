// Cut banana flesh: enzymatic browning as a tone over the pale cross-section. uBrown runs 0 (just cut) to 1 (left exposed).
// The colour develops unevenly (mottled, a little ahead around the seed core) and never touches the peel ring.
uniform float uBrown;
uniform vec3 uC;            // centre of the slice in world space (the slice lies flat)
varying vec3 vBanP;
float banHash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float banNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(banHash(i), banHash(i + vec2(1, 0)), f.x), mix(banHash(i + vec2(0, 1)), banHash(i + vec2(1, 1)), f.x), f.y);
}
vec3 bananaTone() {
  vec2 d = (vBanP.xz - uC.xz) / 0.019;
  float r = length(d);
  float mottle = 0.6 * banNoise(d * 5.0) + 0.4 * banNoise(d * 17.0);
  float k = uBrown * (0.8 + 0.5 * mottle) + 0.2 * uBrown * (1.0 - smoothstep(0.0, 0.35, r));
  k = clamp(k, 0.0, 1.0) * (1.0 - smoothstep(0.84, 0.9, r));
  return mix(vec3(1.0), vec3(0.5, 0.33, 0.19), k);
}
