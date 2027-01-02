// Painted appliance enamel: a satin coat with a very faint orange-peel ripple, so a flat ivory cabinet
// does not read as a blank card. Multiplies the diffuse colour by a value close to 1.
varying vec3 vEnamelP;
float enamelHash(vec3 p) { return fract(sin(dot(p, vec3(41.3, 289.1, 113.7))) * 43758.5453); }
float enamelTone() {
  vec3 q = vEnamelP * 90.0; vec3 i = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f);
  float a = mix(mix(enamelHash(i), enamelHash(i + vec3(1, 0, 0)), f.x), mix(enamelHash(i + vec3(0, 1, 0)), enamelHash(i + vec3(1, 1, 0)), f.x), f.y);
  float b = mix(mix(enamelHash(i + vec3(0, 0, 1)), enamelHash(i + vec3(1, 0, 1)), f.x), mix(enamelHash(i + vec3(0, 1, 1)), enamelHash(i + vec3(1, 1, 1)), f.x), f.y);
  float shade = 0.5 + 0.5 * smoothstep(0.0, 2.4, vEnamelP.y);      // slightly deeper toward the floor
  return (0.972 + 0.04 * mix(a, b, f.z)) * (0.94 + 0.06 * shade);
}
