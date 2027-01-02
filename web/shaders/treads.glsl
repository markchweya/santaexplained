// Escalator step treads: straight machined grooves running in the direction of travel.
varying vec3 vTreadP;
float treadTone() {
  float g = fract(vTreadP.z * 55.0);
  return 0.62 + 0.38 * smoothstep(0.25, 0.45, g) * smoothstep(0.95, 0.75, g);
}
