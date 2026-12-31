// 金屏風。金箔を一枚ずつ並べた面を描き、折り目の陰影を付けます。

/** 位置ごとに決まる 0〜1 の乱数。描き直しても同じ模様になる。 */
export function noise(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function draw(canvas) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return;
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = width * scale;
  canvas.height = height * scale;
  const c = canvas.getContext("2d");
  c.scale(scale, scale);

  const leaf = width < 640 ? 62 : 104;
  c.fillStyle = "#d9a440";
  c.fillRect(0, 0, width, height);
  for (let row = 0; row * leaf < height; row += 1) {
    for (let column = 0; column * leaf < width; column += 1) {
      const tone = noise(column, row);
      const x = column * leaf + noise(row, column + 9) * 3;
      const y = row * leaf + noise(column + 5, row) * 3;
      const shine = c.createLinearGradient(x, y, x + leaf, y + leaf * (0.4 + tone));
      shine.addColorStop(0, `hsl(${39 + tone * 5} 72% ${57 + tone * 10}%)`);
      shine.addColorStop(1, `hsl(${36 + tone * 6} 66% ${50 + tone * 12}%)`);
      c.fillStyle = shine;
      c.fillRect(x, y, leaf + 3, leaf + 3);
      // 箔が重なる縁は、少し濃く光る。
      c.fillStyle = "rgb(255 236 170 / 0.4)";
      c.fillRect(x, y, leaf + 3, 1.5);
      c.fillStyle = "rgb(120 66 0 / 0.16)";
      c.fillRect(x, y, 2, leaf + 3);
    }
  }

  // 屏風の折り目。山と谷を交互に並べる。
  const panels = width < 640 ? 2 : 6;
  const panel = width / panels;
  for (let i = 0; i < panels; i += 1) {
    const fold = c.createLinearGradient(i * panel, 0, (i + 1) * panel, 0);
    const [from, to] = i % 2 ? [0.36, 0] : [0, 0.36];
    fold.addColorStop(0, `rgb(92 40 0 / ${from})`);
    fold.addColorStop(1, `rgb(92 40 0 / ${to})`);
    c.fillStyle = fold;
    c.fillRect(i * panel, 0, panel, height);
    c.fillStyle = "rgb(70 24 0 / 0.55)";
    if (i) c.fillRect(i * panel - 1, 0, 2, height);
  }
}

export function startScreens(canvases) {
  const observer = new ResizeObserver((entries) => {
    for (const entry of entries) draw(entry.target);
  });
  for (const canvas of canvases) observer.observe(canvas);
}
