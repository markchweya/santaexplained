// Calm pond surface: slow crossing ripples, plus one small ring that spreads and fades where a drop lands.
uniform float uTime;
uniform vec3 uRing;         // x, z of the landing point; y is the ring's age in seconds (negative = none)
varying vec3 vPondP;
float pondTone() {
  vec2 p = vPondP.xz;
  float w = sin(p.x * 7.0 + uTime * 0.6) * sin(p.y * 5.0 - uTime * 0.45) + 0.5 * sin((p.x + p.y) * 13.0 + uTime * 0.9);
  float tone = 1.0 + 0.045 * w;
  if (uRing.y >= 0.0) {
    float r = length(p - uRing.xz), rad = 0.012 + 0.09 * uRing.y, fade = exp(-uRing.y * 2.6);
    tone += 0.9 * fade * (smoothstep(0.012, 0.0, abs(r - rad)) - 0.5 * smoothstep(0.02, 0.0, abs(r - rad * 0.6)));
  }
  return tone;
}
