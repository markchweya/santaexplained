// Oak table top: long grain running along x, with slow colour bands and fine pores. Sampled in world space.
varying vec3 vOakP;
float oakHash(vec2 p) { return fract(sin(dot(p, vec2(91.7, 173.3))) * 43758.5453); }
float oakNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(oakHash(i), oakHash(i + vec2(1.0, 0.0)), f.x),
             mix(oakHash(i + vec2(0.0, 1.0)), oakHash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float oakTone() {
  vec2 p = vOakP.xz;
  float wander = oakNoise(p * vec2(1.5, 6.0)) * 0.12;             // the grain lines drift a little across the board
  float bands = sin((p.y + wander) * 95.0 + 3.0 * oakNoise(p * vec2(0.8, 14.0)));
  float pores = oakNoise(p * vec2(40.0, 900.0));
  float plank = step(0.5, fract(p.y * 3.2)) * 0.03;               // boards about 30 cm wide
  return 0.9 + 0.055 * bands + 0.05 * (pores - 0.5) + plank;
}
