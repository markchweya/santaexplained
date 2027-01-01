// Passes height through the water, and what the fragment shader needs for the glancing-edge highlight.
varying float vH;
varying vec3 vN, vV, vP;
void main() {
  vH = position.y + 0.5;                                   // the water cylinder is one unit tall, centred on its origin
  vP = position;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vN = normalize(mat3(modelMatrix) * normal);
  vV = cameraPosition - w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
