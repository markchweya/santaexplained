// The moving handrail: dark rubber with faint lighter marks that travel along it, so its motion reads on screen.
uniform float uShift;   // distance the belt has travelled, in metres
varying vec3 vRailP;
float railTone() {
  float u = fract((vRailP.x - uShift) / 0.8);
  float mark = smoothstep(0.05, 0.0, abs(u - 0.5));
  return 1.0 + 1.8 * mark;
}
