// Kitchen foil: small crinkle facets that catch the light differently. The tone is fixed to the object, so a facet
// keeps its brightness as the tray rocks (flex stays local; nothing crawls).
varying vec3 vFoilP;
float foilHash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float foilTone() {
  vec3 c = floor(vFoilP * 260.0);
  float a = foilHash(c), b = foilHash(floor(vFoilP * 95.0));
  return 0.82 + 0.26 * a * a + 0.1 * b;
}
