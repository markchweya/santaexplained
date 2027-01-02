// Painted steel hull: faint vertical weathering streaks and a slightly duller, salt-marked band just above the waterline.
uniform float uHullWater;    // world height of the waterline
varying vec3 vHullP;
float hullHash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float hullTone() {
  float streak = hullHash(vec2(floor(vHullP.x * 9.0), 3.0)) * smoothstep(1.6, 0.0, vHullP.y - uHullWater);
  float plate = 0.985 + 0.015 * step(0.96, fract(vHullP.x * 0.42));
  float salt = smoothstep(0.55, 0.05, vHullP.y - uHullWater);
  return plate * (1.0 - 0.05 * streak) * (1.0 - 0.1 * salt);
}
