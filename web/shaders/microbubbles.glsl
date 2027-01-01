// A glass of water made milky by microbubbles, clearing from the bottom upward.
// vH is the height through the water, 0 at the base and 1 at the surface; uFront is how far up it has cleared.
uniform float uFront, uCloud, uTime;
varying float vH;
varying vec3 vN, vV, vP;
float mbHash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float mbNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mbHash(i), mbHash(i + vec2(1.0, 0.0)), f.x),
             mix(mbHash(i + vec2(0.0, 1.0)), mbHash(i + vec2(1.0, 1.0)), f.x), f.y);
}
void main() {
  float ang = atan(vP.z, vP.x);
  float wisps = mbNoise(vec2(ang * 3.0, vH * 9.0 - uTime * 0.35));          // the boundary is soft and uneven, and drifts upward
  float cloud = uCloud * smoothstep(uFront - 0.06, uFront + 0.10, vH + 0.05 * (wisps - 0.5));
  float grain = mbNoise(vec2(ang * 60.0, vH * 160.0 - uTime * 2.2));        // fine scattering texture carried upward
  float fres = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.0);
  vec3 clear = vec3(0.80, 0.91, 0.96), milky = vec3(0.84, 0.89, 0.93) * (0.93 + 0.09 * grain);
  vec3 col = mix(clear, milky, cloud) + 0.18 * fres;
  float alpha = mix(0.16 + 0.35 * fres, 0.86, cloud);
  gl_FragColor = vec4(col, alpha);
}
