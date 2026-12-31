/* The portrait. Its coloured edges open once after load and then lean after the mouse, and now and then the drawing glitches:
   a few bands slip aside for a moment. Nothing runs while the portrait is out of view. */
import { createDock } from "./dock.js";

const W = 726,
  H = 1196,
  PAD = Math.round(W * 0.2);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const random = (a, b) => a + Math.random() * (b - a),
  sign = () => (Math.random() < 0.5 ? -1 : 1);
const sheet = (width, height) =>
  Object.assign(document.createElement("canvas"), { width, height });

const box = document.querySelector(".portrait"),
  side = box.closest(".side"),
  man = box.querySelector(".me .man"),
  cut = new Image();

/* The outline of the portrait filled with one colour. */
const flat = (color, w, h) => {
  const c = sheet(w, h),
    g = c.getContext("2d");
  g.drawImage(cut, 0, 0, w, h);
  g.globalCompositeOperation = "source-in";
  g.fillStyle = color;
  g.fillRect(0, 0, w, h);
  return c;
};

/* The portrait on a canvas. A band is { y, h, dx, split } in pixels of the drawing: that part slips by dx and its cyan and red copies come apart by split. */
let live = null,
  cyan,
  red,
  whole;
const paint = (bands) => {
  if (!live) return;
  const g = live.getContext("2d");
  g.clearRect(0, 0, live.width, H);
  g.drawImage(whole, 0, 0);
  for (const { y, h, dx, split } of bands) {
    g.clearRect(0, y, live.width, h);
    for (const [copy, d] of [
      [cyan, dx - split],
      [red, dx + split],
    ]) {
      g.globalAlpha = 0.45;
      g.drawImage(copy, 0, y, W, h, PAD + d * 1.5, y, W, h);
      g.globalAlpha = 0.9;
      g.drawImage(copy, 0, y, W, h, PAD + d, y, W, h);
    }
    g.globalAlpha = 1;
    g.drawImage(cut, 0, y, W, h, PAD + dx, y, W, h);
  }
};

/* Short bursts at uneven times. A burst is a few jumps and every jump cuts the drawing somewhere else. Over the eyes and mouth it only trembles. */
/* The heading slips in every jump together with the portrait, see title.js. */
const tell = (bands) =>
  document.dispatchEvent(
    new CustomEvent("glitch", {
      detail: Math.max(0, ...bands.map(({ dx }) => Math.abs(dx))),
    }),
  );
let next = 2.4,
  jumps = [],
  kick = 0;
const band = (min, max, size) => {
  const h = Math.round(random(min, max)),
    y = Math.round(random(20, H * 0.85 - h)),
    quiet = y + h > H * 0.12 && y < H * 0.34 ? 0.3 : 1;
  return {
    y,
    h,
    dx: sign() * random(0.35, 1) * size * quiet,
    split: 13 + random(0.2, 1) * size * 0.7 * quiet,
  };
};
const glitch = (t) => {
  if (!jumps.length && t > next) {
    const count = Math.round(random(3, 6));
    let at = t;
    for (let i = 0; i < count; i++) {
      const size = i === 0 || i === count - 1 ? 12 : random(18, 38);
      jumps.push({
        at,
        bands: Array.from({ length: Math.round(random(2, 6)) }, () =>
          band(8, Math.random() < 0.3 ? 120 : 46, size),
        ),
      });
      at += random(0.045, 0.11);
    }
    jumps.push({ at, bands: [] });
  }
  let shown = null;
  while (jumps.length && t >= jumps[0].at) shown = jumps.shift();
  if (!shown) return;
  tell(shown.bands);
  paint(shown.bands);
  if (shown.bands.length > 3 && Math.random() < 0.5) dock.shakeOne();
  kick = shown.bands.length ? random(0.1, 0.35) : 0;
  if (!shown.bands.length)
    next = t + (Math.random() < 0.25 ? random(0.25, 0.5) : random(2.2, 6.5));
};

const dock = createDock(box, side.querySelector(".dock"), {
  calm,
  onCopy() {
    const t = performance.now() / 1000;
    const wild = () => ({
      y: Math.round(random(H * 0.38, H * 0.85)),
      h: Math.round(random(8, 70)),
      dx: sign() * random(8, 34),
      split: random(14, 34),
    });
    jumps = [0, 0.06, 0.12, 0.19, 0.27].map((d, i) => ({
      at: t + d,
      bands: i < 4 ? Array.from({ length: 5 }, wild) : [],
    }));
  },
});

cut.onload = () => {
  cyan = flat("rgb(0,235,255)", W, H);
  red = flat("rgb(255,80,95)", W, H);
  whole = sheet(W + 2 * PAD, H);
  const g = whole.getContext("2d");
  g.drawImage(cyan, PAD - 13, 0);
  g.drawImage(red, PAD + 13, 0);
  g.drawImage(cut, PAD, 0, W, H);
  live = sheet(W + 2 * PAD, H);
  live.className = "live";
  man.append(live);
  paint([]);
  jumps = [];
  next = performance.now() / 1000 + 1.6;
  /* the echo: every coloured copy is drawn once, then only ready pictures move */
  man.querySelectorAll("i").forEach((e) => {
    e.replaceChildren(
      flat(getComputedStyle(e).backgroundColor, (W * 0.6) | 0, (H * 0.6) | 0),
    );
    e.classList.add("drawn");
  });
  dock.wake();
};
cut.src = box.dataset.cut;

if (!calm) {
  const now = { l: 0, r: 0 };
  let raf = 0,
    x = 0.5,
    over = false,
    intro = true,
    seen = true;
  const run = (ms) => {
    const t = ms / 1000,
      open = over || intro,
      base = (open ? 1.1 : 0.5) + kick,
      breath = open ? 0.08 : 0.16;
    const to = {
      l: (base + breath * Math.sin(t * 0.95)) * (1.7 - 1.4 * x),
      r: (base + breath * Math.sin(t * 0.95 - 0.9)) * (0.3 + 1.4 * x),
    };
    for (const s in to) {
      now[s] += (to[s] - now[s]) * 0.075;
      box.style.setProperty("--" + s, now[s].toFixed(3));
    }
    if (live) glitch(t);
    raf = seen ? requestAnimationFrame(run) : 0;
  };
  const go = () => (raf ||= requestAnimationFrame(run));
  box.style.setProperty("--l", 0);
  box.style.setProperty("--r", 0);
  setTimeout(go, 250);
  setTimeout(() => (intro = false), 1900);
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen) return go();
    /* out of view in the middle of a burst: leave both whole */
    jumps = [];
    kick = 0;
    tell([]);
    paint([]);
  }).observe(box);
  addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse") x = Math.min(1, e.clientX / innerWidth);
  });
  document.documentElement.addEventListener("pointerleave", () => (x = 0.5));
  side.addEventListener("pointerenter", () => (over = true));
  side.addEventListener("pointerleave", () => (over = false));
}
