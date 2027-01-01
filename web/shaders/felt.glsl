// Wool felt: matted fibres lying in every direction, with a little pilling. Sampled in world space.
varying vec3 vFeltP;
float feltHash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 45758.5453); }
float feltNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(feltHash(i), feltHash(i + vec2(1.0, 0.0)), f.x),
             mix(feltHash(i + vec2(0.0, 1.0)), feltHash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float feltTone() {
  vec2 uv = vFeltP.xz * 900.0;                                   // fibre scale: about a millimetre
  float fibres = 0.0;
  for (int k = 0; k < 3; k++) {                                   // three fibre directions, each stretched along its own axis
    float a = 1.05 * float(k) + 0.4;
    mat2 r = mat2(cos(a), -sin(a), sin(a), cos(a));
    fibres += feltNoise(r * uv * vec2(0.18, 1.0) + 7.0 * float(k));
  }
  float pills = feltNoise(vFeltP.xz * 140.0);
  return 0.86 + 0.09 * fibres / 3.0 * 2.0 + 0.05 * pills;
}
