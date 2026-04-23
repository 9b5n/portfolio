varying vec2 vUv;
varying float vWave;
uniform float uTime;
uniform float uHover;

void main() {
  vUv = uv;
  vec3 pos = position;
  float wave = sin(pos.x * 3.0 + uTime * 2.0) * 0.05 * uHover;
  wave += sin(pos.y * 4.0 + uTime * 1.5) * 0.03 * uHover;
  pos.z += wave;
  vWave = wave;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
