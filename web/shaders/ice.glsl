// Ice: mostly clear, with frosted patches, a few cloudy veils inside and fine surface roughness. Sampled in world space.
varying vec3 vIceP;
float iceHash(vec3 p) { return fract(sin(dot(p, vec3(17.1, 113.5, 71.7))) * 43758.5453); }
float iceNoise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = mix(mix(iceHash(i), iceHash(i + vec3(1, 0, 0)), f.x), mix(iceHash(i + vec3(0, 1, 0)), iceHash(i + vec3(1, 1, 0)), f.x), f.y);
  float b = mix(mix(iceHash(i + vec3(0, 0, 1)), iceHash(i + vec3(1, 0, 1)), f.x), mix(iceHash(i + vec3(0, 1, 1)), iceHash(i + vec3(1, 1, 1)), f.x), f.y);
  return mix(a, b, f.z);
}
float iceTone() {
  float veils = iceNoise(vIceP * vec3(60.0, 25.0, 60.0));          // cloudy sheets, stretched upward the way trapped air freezes in
  float frost = smoothstep(0.55, 0.8, iceNoise(vIceP * 140.0));   // rough white patches on the surface
  float pits  = iceNoise(vIceP * 700.0);
  return 0.9 + 0.12 * veils + 0.16 * frost + 0.04 * (pits - 0.5);
}
