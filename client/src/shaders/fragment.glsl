varying vec2 vUv;
varying float vWave;
uniform sampler2D uTexture;
uniform float uHover;

void main() {
  vec2 uv = vUv;
  uv.y += vWave * 0.15;
  vec4 tex = texture2D(uTexture, uv);
  float r = texture2D(uTexture, uv + vec2(0.01 * uHover, 0.0)).r;
  float g = tex.g;
  float b = texture2D(uTexture, uv - vec2(0.01 * uHover, 0.0)).b;
  gl_FragColor = vec4(r, g, b, tex.a);
}
