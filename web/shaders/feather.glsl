// Contour feather surface: fine barb lines running off a central shaft direction, with a soft sheen band. Sampled in world space.
varying vec3 vFthP;
float featherTone() {
  float barbs = sin((vFthP.x * 0.8 + vFthP.z * 0.6 + vFthP.y * 0.35) * 1500.0);
  float broad = sin((vFthP.x - vFthP.z) * 140.0);
  return 0.95 + 0.05 * barbs + 0.04 * broad;
}
