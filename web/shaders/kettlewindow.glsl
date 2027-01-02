// The kettle's clear water window: a blue-tinted column with small bubbles streaming upward, more of them as uHeat rises.
uniform float uTime;
uniform float uHeat;
varying vec3 vWinP;
float winHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec3 winTone() {
  vec2 g = vec2(vWinP.x * 260.0, vWinP.y * 90.0 - uTime * (1.2 + 2.0 * uHeat));
  vec2 c = floor(g), f = fract(g) - 0.5;
  float on = step(1.0 - 0.5 * uHeat, winHash(c)), dot_ = smoothstep(0.32, 0.12, length(f + 0.25 * vec2(sin(uTime * 3.0 + c.y), 0.0)));
  return vec3(0.62, 0.8, 0.95) + vec3(0.5) * on * dot_ * uHeat;
}
