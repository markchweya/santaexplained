// Water surface in the small demonstration tub: tiny capillary-scale rings from one release point, damped quickly,
// reflecting once off the near wall. No swell: at this size surface tension flattens everything within a second or two.
uniform vec3 uTubRing;       // x, z of the disturbance; y = age in seconds (negative = none)
uniform float uTubAmp;
varying vec3 vTubP;
float tubTone() {
  if (uTubRing.y < 0.0) return 1.0;
  vec2 p = vTubP.xz; float age = uTubRing.y, fade = exp(-age * 2.4) * uTubAmp;
  float r = length(p - uTubRing.xz), rad = 0.006 + 0.11 * age;
  float ring = sin((r - rad) * 520.0) * smoothstep(0.03, 0.0, abs(r - rad));
  return 1.0 + 0.5 * fade * ring;
}
