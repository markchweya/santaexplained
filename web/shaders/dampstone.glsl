// Quay paving after a damp morning: block joints, and darker patches where the stone is still wet.
varying vec3 vStoneP;
float stoneHash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float stoneNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(stoneHash(i), stoneHash(i + vec2(1, 0)), f.x), mix(stoneHash(i + vec2(0, 1)), stoneHash(i + vec2(1, 1)), f.x), f.y); }
float stoneTone() {
  vec2 p = vStoneP.xz;
  vec2 g = fract(p / vec2(1.2, 0.8) + vec2(0.5 * floor(p.y / 0.8), 0.0));
  float joint = smoothstep(0.0, 0.025, g.x) * smoothstep(0.0, 0.035, g.y);
  float block = 0.94 + 0.1 * stoneHash(floor(p / vec2(1.2, 0.8) + vec2(0.5 * floor(p.y / 0.8), 0.0)));
  float damp = smoothstep(0.45, 0.7, stoneNoise(p * 0.45) * 0.7 + stoneNoise(p * 1.7) * 0.3);
  return (0.78 + 0.22 * joint) * block * (1.0 - 0.2 * damp);
}
