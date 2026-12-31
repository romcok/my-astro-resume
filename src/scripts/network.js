/* The moving network from the landing page (same dots, lines and speed), behind the panels. It fades out behind texts so that they stay easy to read. */
const canvas = document.querySelector(".network"),
  c = canvas.getContext("2d"),
  calm = matchMedia("(prefers-reduced-motion: reduce)").matches,
  texts = document.querySelectorAll("footer"),
  REACH = 150,
  GRAB = 140,
  LEVELS = 6;
let w,
  h,
  ratio,
  dots = [],
  mouse = null,
  raf = 0,
  last = 0;

const dot = () => ({
  x: Math.random() * w,
  y: Math.random() * h,
  u: Math.random() - 0.5,
  v: Math.random() - 0.5,
  r: 0.4 + Math.random() * 1.6,
  a: 0.1 + Math.random() * 0.4,
});
const size = () => {
  if (innerWidth === w && innerHeight === h) return;
  w = innerWidth;
  h = innerHeight;
  ratio = Math.min(2, devicePixelRatio);
  canvas.width = w * ratio;
  canvas.height = h * ratio;
  const n = Math.round((w * h) / 7000);
  dots = dots.slice(0, n).filter((d) => d.x < w && d.y < h);
  while (dots.length < n) dots.push(dot());
  if (calm) draw();
};
const draw = () => {
  c.setTransform(ratio, 0, 0, ratio, 0, 0);
  c.clearRect(0, 0, w, h);
  const lines = Array.from({ length: LEVELS }, () => new Path2D());
  for (let i = 0; i < dots.length; i++)
    for (let j = i + 1; j < dots.length; j++) {
      const p = dots[i],
        q = dots[j],
        x = p.x - q.x;
      if (x > REACH || x < -REACH) continue;
      const d = Math.hypot(x, p.y - q.y);
      if (d >= REACH) continue;
      const path = lines[Math.floor((1 - d / REACH) * LEVELS * 0.999)];
      path.moveTo(p.x, p.y);
      path.lineTo(q.x, q.y);
    }
  c.lineWidth = 1;
  lines.forEach((path, i) => {
    c.strokeStyle = `rgb(150 150 160 / ${(0.5 * (i + 0.5)) / LEVELS})`;
    c.stroke(path);
  });
  for (const p of dots) {
    c.fillStyle = `rgb(0 0 0 / ${p.a})`;
    c.beginPath();
    c.arc(p.x, p.y, p.r, 0, 7);
    c.fill();
    const d = mouse ? Math.hypot(p.x - mouse.x, p.y - mouse.y) : GRAB;
    if (d < GRAB) {
      c.strokeStyle = `rgb(150 150 160 / ${1 - d / GRAB})`;
      c.beginPath();
      c.moveTo(p.x, p.y);
      c.lineTo(mouse.x, mouse.y);
      c.stroke();
    }
  }
  c.save();
  c.globalCompositeOperation = "destination-out";
  for (const e of texts) {
    const b = e.getBoundingClientRect();
    if (b.bottom < -40 || b.top > h + 40) continue;
    /* from a faint wide edge to nothing left under the text */
    for (let i = 7; i >= 0; i--) {
      const o = 2 + i * 4;
      c.fillStyle = `rgb(0 0 0 / ${i ? 0.3 : 1})`;
      c.beginPath();
      c.roundRect(b.x - o, b.y - o, b.width + 2 * o, b.height + 2 * o, 6 + o);
      c.fill();
    }
  }
  c.restore();
};
const frame = (ms) => {
  const k = Math.min(3, (ms - last) / 16.7);
  last = ms;
  for (const p of dots) {
    p.x += p.u * k;
    p.y += p.v * k;
    if (p.x < -3) p.x = w + 3;
    else if (p.x > w + 3) p.x = -3;
    if (p.y < -3) p.y = h + 3;
    else if (p.y > h + 3) p.y = -3;
  }
  draw();
  raf = requestAnimationFrame(frame);
};
size();
addEventListener("resize", size);
if (calm) addEventListener("scroll", draw, { passive: true });
else {
  addEventListener(
    "pointermove",
    (e) =>
      (mouse =
        e.pointerType === "mouse" ? { x: e.clientX, y: e.clientY } : null),
    { passive: true },
  );
  document.documentElement.addEventListener(
    "pointerleave",
    () => (mouse = null),
  );
  raf = requestAnimationFrame(frame);
}
