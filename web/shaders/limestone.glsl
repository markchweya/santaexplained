// Warm limestone floor: large slabs with thin joints and a soft mottled surface.
varying vec3 vStoneP;
float stoneHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float stoneNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(stoneHash(i), stoneHash(i + vec2(1.0, 0.0)), f.x), mix(stoneHash(i + vec2(0.0, 1.0)), stoneHash(i + vec2(1.0, 1.0)), f.x), f.y); }
float stoneTone() {
  vec2 p = vStoneP.xz, slab = p / vec2(1.2, 0.8), f = fract(slab);
  float joint = smoothstep(0.0, 0.012, f.x) * smoothstep(0.0, 0.018, f.y);
  float tint = 0.95 + 0.07 * stoneHash(floor(slab));
  return (0.9 + 0.1 * stoneNoise(p * 9.0)) * tint * (0.8 + 0.2 * joint);
}
