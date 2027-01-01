// Drawing paper: long pale fibres lying in loose directions, with a fine tooth. Sampled in world space.
varying vec3 vPaperP;
float paperHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float paperNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(paperHash(i), paperHash(i + vec2(1.0, 0.0)), f.x),
             mix(paperHash(i + vec2(0.0, 1.0)), paperHash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float paperTone() {
  vec2 uv = vPaperP.xz * 1400.0;
  float fibres = 0.0;
  for (int k = 0; k < 4; k++) {                                   // four fibre directions, each stretched along its length
    float a = 0.8 * float(k) + 0.2;
    mat2 r = mat2(cos(a), -sin(a), sin(a), cos(a));
    fibres += paperNoise(r * uv * vec2(0.07, 1.0) + 11.0 * float(k));
  }
  float tooth = paperNoise(uv * 2.5);
  return 0.93 + 0.05 * fibres / 4.0 * 2.0 + 0.025 * tooth;
}
