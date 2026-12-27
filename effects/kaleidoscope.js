// Mirror a slowly rotating, audio-reactive noise field into radial sectors.
export default {
  name: "Kaleidoscope",
  author: "Devesh-Yadav10",
  description: "A rotating kaleidoscope of theme-colored noise that zooms with the bass.",
  type: "shader",
  settings: {
    slices: { type: "range", label: "Slices", min: 6, max: 8, step: 2, default: 6 },
  },
  fragment: `
void main() {
  vec2 p = (uv - 0.5) * vec2(resolution.x / resolution.y, 1.0);
  float radius = length(p);
  float sector = 6.2831853 / slices;
  float angle = radius > 0.00001 ? atan(p.y, p.x) : 0.0;
  angle += time * 0.12;
  // Fold both halves of every wedge onto the same noise coordinates.
  float folded = abs(mod(angle + sector * 0.5, sector) - sector * 0.5);
  vec2 q = radius * vec2(cos(folded), sin(folded));
  q *= 5.0 / (1.0 + bass * 0.18);
  float n = fbm(q + vec2(time * 0.045, -time * 0.035));
  float detail = fbm(q * 2.4 - vec2(time * 0.025, 0.0));
  vec3 col = mix(background, primary, smoothstep(0.18, 0.65, n));
  col = mix(col, secondary, smoothstep(0.42, 0.78, detail) * 0.65);
  float lines = 1.0 - smoothstep(0.025, 0.12, abs(n - 0.5));
  col = mix(col, accent, lines * (0.22 + 0.22 * treble));
  gl_FragColor = vec4(col, 1.0);
}
`,
};
