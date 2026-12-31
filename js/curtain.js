// 最初の画面の幕。WebGL で布を描き、スクロール量に応じて左右に開きます。
// WebGL が使えない環境や「視差効果を減らす」設定では、CSS の静止した幕のままです。

const vertexSource = `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }`;

const fragmentSource = `
precision highp float;
uniform vec2 size;
uniform float time;
uniform float open;
uniform vec2 pointer;

// ひだの高さ。周期の違う波を重ねて、ひだの幅を不ぞろいにする。
float cloth(float x, float y) {
  float sway = 0.22 * sin(time * 0.7 + x * 0.55 + y * 2.0) * (1.15 - y);
  float p = x + 0.55 * sin(x * 0.37 + 1.3) + 0.12 * sin(y * 3.0 + x) + sway;
  return 0.72 * sin(p) + 0.28 * sin(p * 2.3 + 0.8);
}

void main() {
  vec2 uv = gl_FragCoord.xy / size;
  float aspect = size.x / size.y;

  // 中央からの距離で左右対称に扱う。幕の端は、開くと裾がなびく。
  float side = uv.x < 0.5 ? 0.0 : 1.0;
  float fromWall = side < 0.5 ? uv.x : 1.0 - uv.x;
  float drape = open * (1.0 - open) * 0.32 * (1.0 - uv.y) * (1.0 - uv.y);
  float width = 0.5 * (1.0 - open) + drape + 0.002;
  float cover = clamp((width - fromWall) * size.x, 0.0, 1.0);
  if (cover <= 0.0 || open > 0.995) { gl_FragColor = vec4(0.0); return; }

  float folds = clamp(aspect * 26.0, 17.0, 52.0);
  float x = fromWall / width * folds + side * 40.0;
  float h = cloth(x, uv.y);
  float slope = cloth(x + 0.05, uv.y) - cloth(x - 0.05, uv.y);
  slope *= 10.0 * (side < 0.5 ? 1.0 : -1.0);

  // ベルベットは、斜めを向いた面ほど明るく光る。
  vec3 n = normalize(vec3(-slope * 0.8, 0.12, 1.0));
  float light = max(dot(n, normalize(vec3(-0.45, 0.35, 0.8))), 0.0);
  float sheen = pow(1.0 - n.z, 1.6);
  vec2 d = (uv - pointer) * vec2(aspect, 1.0);
  float spot = exp(-dot(d, d) * 2.6);
  float depth = smoothstep(-1.0, 0.7, h);

  vec3 color = mix(vec3(0.10, 0.0, 0.025), vec3(0.50, 0.018, 0.075), depth * light);
  color += vec3(0.62, 0.05, 0.10) * sheen * depth * (0.25 + 0.75 * spot);
  color += vec3(0.20, 0.02, 0.03) * spot * depth;
  color *= 0.62 + 0.38 * smoothstep(1.05, 0.55, uv.y);

  // 裾の金のふさ。
  float hem = 0.075 + 0.006 * h;
  if (uv.y < hem) {
    float thread = 0.6 + 0.4 * sin(x * 16.0);
    float band = smoothstep(hem - 0.014, hem - 0.010, uv.y);
    vec3 gold = mix(vec3(0.34, 0.15, 0.03), vec3(0.98, 0.72, 0.32), depth * light);
    color = gold * mix(thread, 1.0, band) * (0.65 + 0.5 * spot);
  }
  gl_FragColor = vec4(color * cover, cover);
}`;

/** スクロール位置から幕の開き具合（0 = 閉、1 = 全開）を求める。 */
export function openAmount(scrolled, distance) {
  if (distance <= 0) return 0;
  const t = Math.min(Math.max(scrolled / distance, 0), 1);
  return t * t * (3 - 2 * t);
}

function createProgram(gl) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertexSource],
    [gl.FRAGMENT_SHADER, fragmentSource],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

export function startCurtain(hero) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const canvas = hero.querySelector("canvas");
  const gl = canvas.getContext("webgl", { antialias: false });
  const program = gl && createProgram(gl);
  if (!program) return;

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "position");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const uniform = (name) => gl.getUniformLocation(program, name);
  const uniforms = {
    size: uniform("size"),
    time: uniform("time"),
    open: uniform("open"),
    pointer: uniform("pointer"),
  };

  hero.classList.add("is-live");

  const target = { x: 0.5, y: 0.62 };
  const light = { ...target };
  hero.addEventListener("pointermove", (event) => {
    const box = canvas.getBoundingClientRect();
    target.x = (event.clientX - box.left) / box.width;
    target.y = 1 - (event.clientY - box.top) / box.height;
  });

  let frame = 0;
  function draw(now) {
    const scale = Math.min(devicePixelRatio, 1.5);
    const width = Math.round(canvas.clientWidth * scale);
    const height = Math.round(canvas.clientHeight * scale);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    const box = hero.getBoundingClientRect();
    const open = openAmount(-box.top, (box.height - canvas.clientHeight) * 0.8);
    hero.style.setProperty("--open", open.toFixed(3));
    light.x += (target.x - light.x) * 0.06;
    light.y += (target.y - light.y) * 0.06;

    gl.uniform2f(uniforms.size, width, height);
    gl.uniform1f(uniforms.time, now / 1000);
    gl.uniform1f(uniforms.open, open);
    gl.uniform2f(uniforms.pointer, light.x, light.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    frame = requestAnimationFrame(draw);
  }

  // 画面の外に出ている間は描画を止める。
  new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (entry.isIntersecting) frame = requestAnimationFrame(draw);
  }).observe(hero);

  // 描画環境が失われたら、CSS の幕に戻す。
  canvas.addEventListener("webglcontextlost", () => {
    hero.classList.remove("is-live");
  });
}
