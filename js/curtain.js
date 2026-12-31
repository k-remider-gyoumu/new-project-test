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

float random(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

// 青海波。手前（下の段）の円から順に調べ、最初に当たった円の輪を描く。
float waves(vec2 p) {
  float first = ceil((p.y - 0.5) / 0.25);
  for (int i = 0; i < 4; i++) {
    float row = first + float(i);
    float shift = mod(row, 2.0) * 0.5;
    vec2 center = vec2(floor(p.x - shift + 0.5) + shift, row * 0.25);
    float d = distance(p, center);
    if (d < 0.5) {
      float ring = abs(fract(d / 0.125 + 0.35) - 0.5);
      return smoothstep(0.17, 0.30, ring) * step(0.07, d);
    }
  }
  return 0.0;
}

// 紙吹雪。幕が開くと、奥の舞台に舞う。
vec4 confetti(vec2 uv, float aspect) {
  vec4 result = vec4(0.0);
  for (int i = 0; i < 3; i++) {
    float layer = float(i);
    vec2 p = uv * vec2(aspect, 1.0) * (5.0 + layer * 2.5);
    p.y += time * (0.55 + layer * 0.12);
    vec2 cell = floor(p);
    float seed = random(cell + layer * 17.0);
    if (seed > 0.42) continue;
    float turn = time * (0.8 + seed * 3.0) + seed * 40.0;
    vec2 q = fract(p) - 0.5 - vec2(0.22 * sin(turn * 0.6), 0.2 * (random(cell + 3.0) - 0.5));
    q = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * q;
    q.x /= 0.3 + 0.7 * abs(cos(turn * 1.3));
    float flake = 1.0 - smoothstep(0.055, 0.068, max(abs(q.x), abs(q.y)));
    vec3 tint = seed < 0.16 ? vec3(0.72, 0.03, 0.10) : vec3(1.0, 0.97, 0.88);
    result = mix(result, vec4(tint, 1.0), flake);
  }
  return result;
}

vec3 metal(float shade, float spot) {
  vec3 gold = mix(vec3(0.30, 0.12, 0.02), vec3(1.0, 0.76, 0.34), shade);
  return gold * (0.7 + 0.5 * spot) + vec3(0.5, 0.42, 0.25) * pow(shade, 6.0) * spot;
}

void main() {
  vec2 uv = gl_FragCoord.xy / size;
  float aspect = size.x / size.y;
  vec2 d = (uv - pointer) * vec2(aspect, 1.0);
  float spot = exp(-dot(d, d) * 2.6);

  // 上の飾り幕。たるんだ布を横に並べ、縁に金のふさを付ける。
  float count = max(3.0, floor(aspect * 3.0 + 0.5));
  float u = fract(uv.x * count);
  float sag = 4.0 * u * (1.0 - u);
  // 縦長の画面では、2 段になるメニューが収まるように深くする。
  float edge = (aspect < 1.0 ? 0.135 : 0.085) + (aspect < 1.0 ? 0.055 : 0.085) * sag + 0.003 * sin(time * 0.8 + uv.x * 9.0);
  float down = 1.0 - uv.y;
  float v = down / edge;

  // 中央からの距離で左右対称に扱う。幕の端は、開くと裾がなびく。
  float side = uv.x < 0.5 ? 0.0 : 1.0;
  float fromWall = side < 0.5 ? uv.x : 1.0 - uv.x;
  float drape = open * (1.0 - open) * 0.32 * (1.0 - uv.y) * (1.0 - uv.y);
  float width = 0.5 * (1.0 - open) + drape + 0.002;
  float cover = open > 0.995 ? 0.0 : clamp((width - fromWall) * size.x, 0.0, 1.0);

  // 奥の舞台。紙吹雪と、幕が落とす影だけを重ねる。
  // 中央の紹介文には、紙吹雪がかからないようにする。
  vec2 text = abs(uv - 0.5) / vec2(aspect < 1.0 ? 0.5 : 0.36, 0.17);
  float clear = smoothstep(0.85, 1.15, max(text.x, text.y));
  vec4 stage = confetti(uv, aspect) * smoothstep(0.1, 0.6, open) * clear;
  float shadow = 0.6 * exp(-max(fromWall - width, 0.0) * aspect * 14.0) * (1.0 - open);
  shadow = max(shadow, 0.55 * exp(-max(down - edge, 0.0) * 16.0));
  vec4 result = vec4(stage.rgb * (1.0 - shadow), max(stage.a, shadow));

  if (cover > 0.0) {
    float folds = clamp(aspect * 26.0, 17.0, 52.0);
    float across = fromWall / width;
    float x = across * folds + side * 40.0;
    float h = cloth(x, uv.y);
    float slope = cloth(x + 0.05, uv.y) - cloth(x - 0.05, uv.y);
    slope *= 10.0 * (side < 0.5 ? 1.0 : -1.0);

    // ベルベットは、斜めを向いた面ほど明るく光る。
    vec3 n = normalize(vec3(-slope * 0.8, 0.12, 1.0));
    float light = max(dot(n, normalize(vec3(-0.45, 0.35, 0.8))), 0.0);
    float sheen = pow(1.0 - n.z, 1.6);
    float depth = smoothstep(-1.0, 0.7, h);

    vec3 color = mix(vec3(0.10, 0.0, 0.025), vec3(0.50, 0.018, 0.075), depth * light);
    color += vec3(0.62, 0.05, 0.10) * sheen * depth * (0.25 + 0.75 * spot);
    color += vec3(0.20, 0.02, 0.03) * spot * depth;

    // 裾から立ち上がる金糸の刺繍。上の縁は波打たせ、布になじませる。
    vec2 cell = vec2(across * aspect * 0.5, uv.y + 0.008 * h) * (aspect < 1.0 ? 8.0 : 9.5);
    float top = 0.33 + 0.05 * sin(across * 7.0 + side) + 0.025 * sin(across * 17.0);
    float thread = waves(cell) * (1.0 - smoothstep(top - 0.13, top, uv.y));
    color = mix(color, metal(depth * light, spot), thread * 0.92);
    color *= 1.0 - 0.6 * exp(-max(down - edge, 0.0) * 13.0);

    // 裾の金のふさ。
    float hem = 0.075 + 0.006 * h;
    if (uv.y < hem) {
      float strand = 0.6 + 0.4 * sin(x * 16.0);
      float band = smoothstep(hem - 0.014, hem - 0.010, uv.y);
      color = metal(depth * light, spot) * mix(strand, 1.0, band);
    }
    result = mix(result, vec4(color, 1.0), cover);
  }

  if (v < 1.0) {
    float arc = sin(v * 19.0 + sag * 3.0) * 0.5 + 0.5;
    float shade = arc * (0.35 + 0.65 * sag) * (0.45 + 0.55 * v);
    vec3 color = mix(vec3(0.09, 0.0, 0.02), vec3(0.62, 0.03, 0.09), shade);
    color += vec3(0.35, 0.03, 0.06) * spot * shade;
    float rim = (edge - down) * size.y;
    float fringe = size.y * 0.026;
    if (rim < fringe) {
      float strand = 0.62 + 0.38 * sin(gl_FragCoord.x * 6.2832 / (size.y * 0.007));
      float band = smoothstep(fringe * 0.68, fringe * 0.76, rim);
      color = metal(0.45 + 0.4 * sag, spot) * mix(strand, 1.0, band);
    }
    result = mix(result, vec4(color, 1.0), clamp(rim, 0.0, 1.0));
  }

  // 開演のように、照明がゆっくり上がる。
  result.rgb *= mix(0.25, 1.0, smoothstep(0.0, 1.8, time));
  gl_FragColor = result;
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
  const canvas = hero.querySelector(".curtain");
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
  let start = null;
  function draw(now) {
    start ??= now;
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
    hero.style.setProperty("--shine", `${(light.x * 100).toFixed(1)}%`);

    gl.uniform2f(uniforms.size, width, height);
    gl.uniform1f(uniforms.time, (now - start) / 1000);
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
