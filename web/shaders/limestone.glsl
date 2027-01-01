// Dressed stone for walls and floors: coursed blocks in running bond, each a slightly different
// tone, with darker joints and soft mottling. Sampled in world space so blocks keep one size
// everywhere. STONE_AXIS picks the plane: 0 = wall facing x, 1 = floor, 2 = wall facing z.
uniform vec2 stoneSize;     // block length and course height, in metres
uniform float stoneJoint;   // joint width, in metres
varying vec3 vStoneP;

float stoneHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float stoneNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(stoneHash(i), stoneHash(i + vec2(1.0, 0.0)), f.x),
             mix(stoneHash(i + vec2(0.0, 1.0)), stoneHash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float stoneTone() {
#if STONE_AXIS == 0
  vec2 uv = vStoneP.zy;
#elif STONE_AXIS == 1
  vec2 uv = vStoneP.xz;
#else
  vec2 uv = vStoneP.xy;
#endif
  vec2 g = uv / stoneSize;
  float course = floor(g.y);
  g.x += 0.5 * mod(course, 2.0);                         // running bond: every other course shifted half a block
  vec2 cell = floor(g), f = fract(g);
  vec2 edge = min(f, 1.0 - f) * stoneSize;               // distance to the nearest joint, in metres
  float joint = smoothstep(0.0, stoneJoint, min(edge.x, edge.y));
  float block = 0.93 + 0.12 * stoneHash(cell);           // each block its own tone
  float mottle = 0.94 + 0.12 * stoneNoise(uv * 3.1) * stoneNoise(uv * 0.7 + 4.0);
  return block * mottle * mix(0.74, 1.0, joint);
}
