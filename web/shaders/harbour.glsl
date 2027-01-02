// Calm harbour water seen at ship scale: long, slow swells with a little wind texture on top.
// Deliberately different numbers from the tub shader: wavelengths here are metres, not millimetres.
uniform float uTime;
uniform vec4 uWake;          // x, z of the stern; z component = heading sign along x; w = strength (0 = moored)
varying vec3 vHarbP;
float harbourTone() {
  vec2 p = vHarbP.xz;
  float swell = sin(p.x * 0.55 + p.y * 0.21 + uTime * 0.5) * 0.6 + sin(p.x * 0.23 - p.y * 0.47 - uTime * 0.36) * 0.4;
  float wind = sin(p.x * 4.1 + uTime * 1.1) * sin(p.y * 3.3 - uTime * 0.8) + 0.5 * sin((p.x - p.y) * 7.3 + uTime * 1.6);
  float tone = 1.0 + 0.07 * swell + 0.025 * wind;
  if (uWake.w > 0.0) {
    // a V-shaped wake astern: two bright arms that widen and lose amplitude with distance from the stern
    float back = (uWake.x - p.x) * uWake.z, side = abs(p.y - uWake.y);
    if (back > 0.0) {
      float arm = smoothstep(0.9, 0.0, abs(side - (1.6 + back * 0.22)) / (0.5 + back * 0.05));
      float wash = smoothstep(1.8 + back * 0.12, 0.0, side) * (0.5 + 0.5 * sin(back * 2.2 - uTime * 3.0));
      tone += uWake.w * exp(-back * 0.045) * (0.38 * arm + 0.16 * wash);
    }
  }
  return tone;
}
