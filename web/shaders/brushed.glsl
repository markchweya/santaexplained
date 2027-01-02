// Brushed steel: fine vertical streaks with a broad, soft highlight band, so door leaves read as directional metal.
varying vec3 vBrushP;
float brushHash(float x) { return fract(sin(x * 91.7) * 43758.5453); }
float brushTone() {
  float fine = brushHash(floor(vBrushP.x * 900.0)) * 0.10 + brushHash(floor(vBrushP.x * 240.0)) * 0.08;
  float broad = 0.06 * sin(vBrushP.x * 5.0 + vBrushP.y * 0.6);
  return 0.86 + fine + broad;
}
