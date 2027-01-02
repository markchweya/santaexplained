// Still water in a clear vessel: a touch deeper in tone toward the bottom, with slow soft light bands drifting through it.
uniform float uTime;
varying vec3 vTankP;
float tankTone() {
  float bands = sin(vTankP.x * 55.0 + vTankP.y * 20.0 + uTime * 0.5) * sin(vTankP.z * 40.0 - uTime * 0.35);
  return 0.93 + 0.5 * (vTankP.y - 0.63) + 0.04 * bands;
}
