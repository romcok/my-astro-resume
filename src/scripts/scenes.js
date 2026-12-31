/* Small live drawings of what each project does. The first three are canvases, the others are SVG in components/scenes. */
import logos from "../data/logos.json";
import { land, servers } from "../data/world.json";

const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Keeps a canvas as big as its box and redraws it after every change of size. */
const fit = (c, draw) => {
  const g = c.getContext("2d"),
    o = { w: 0, h: 0 };
  new ResizeObserver(() => {
    const r = c.getBoundingClientRect(),
      d = Math.min(devicePixelRatio || 1, 2);
    if (!r.width) return;
    o.w = r.width;
    o.h = r.height;
    c.width = r.width * d;
    c.height = r.height * d;
    g.setTransform(d, 0, 0, d, 0, 0);
    draw(g, o, 0, true);
  }).observe(c);
  return { g, o };
};
const loops = [];
const pointer = (c) => {
  const p = { on: false, x: 0, y: 0 };
  const card = c.closest(".project");
  card.addEventListener("pointermove", (e) => {
    const r = c.getBoundingClientRect();
    p.x = e.clientX - r.left;
    p.y = e.clientY - r.top;
    p.on = p.y > 0 && p.y < r.height && p.x > 0 && p.x < r.width;
  });
  card.addEventListener("pointerleave", () => (p.on = false));
  return p;
};
const mix = (t) =>
  `rgb(${(59 + 109 * t) | 0},${(130 - 45 * t) | 0},${(246 + t) | 0})`;

/* The network: a visitor appears and the nearest server answers. */
document.querySelectorAll("[data-scene=network]").forEach((c) => {
  const p = pointer(c);
  let calls = [],
    last = 0;
  const seed = [0.31, 0.74, 0.12, 0.55, 0.93, 0.43, 0.66].map((r, i) => ({
    d: land[(r * land.length) | 0],
    t: -1.2 - i * 0.05,
  }));
  const place = (o, [x, y]) => {
    const W = Math.max(o.w / 1.06, Math.min(o.w, o.h / 0.43)),
      H = W * 0.3667;
    return [(o.w - W) / 2 + x * W, (o.h - H) / 2 + H * 0.02 + y * H];
  };
  const near = (o, v) => {
    let b,
      m = 1e9;
    for (const s of servers) {
      const q = place(o, s),
        d = Math.hypot(q[0] - v[0], q[1] - v[1]);
      if (d < m) ((m = d), (b = q));
    }
    return b;
  };
  const link = (g, a, b, k, al) => {
    const n = 26,
      bow = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.22;
    g.lineWidth = 2.5;
    g.lineCap = "round";
    g.globalAlpha = al;
    let q = a;
    for (let i = 1; i <= n * k; i++) {
      const t = i / n,
        r = [
          a[0] + (b[0] - a[0]) * t,
          a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * bow,
        ];
      g.strokeStyle = mix(t);
      g.beginPath();
      g.moveTo(...q);
      g.lineTo(...r);
      g.stroke();
      q = r;
    }
    g.globalAlpha = 1;
  };
  const disc = (g, v, r, f) => {
    g.fillStyle = f;
    g.beginPath();
    g.arc(v[0], v[1], r, 0, 7);
    g.fill();
  };
  let now = 0;
  const draw = (g, o, dt) => {
    now += dt;
    g.clearRect(0, 0, o.w, o.h);
    const u = Math.max(o.w, 420) / 852,
      r = 1.9 * u;
    for (const d of land) disc(g, place(o, d), r, "#c9c9d1");
    const live = new Map();
    if (p.on) {
      const v = [p.x, p.y],
        s = near(o, v);
      live.set(s + "", 1);
      link(g, s, v, 1, 1);
      disc(g, v, 6 * u + 1, "#f97316");
    } else {
      if (dt && now - last > 0.55) {
        last = now;
        calls.push({ d: land[(Math.random() * land.length) | 0], t: now });
      }
      calls = calls.filter((k) => now - k.t < 3);
      for (const k of dt || calls.length
        ? [...(now < 1.8 ? seed : []), ...calls]
        : seed) {
        const a = now - k.t,
          v = place(o, k.d),
          s = near(o, v),
          fade = Math.min(1, Math.max(0, (3 - a) / 0.5)),
          e = 1 - (1 - Math.min(1, Math.max(0, (a - 0.12) / 0.5))) ** 3;
        link(g, s, v, e, fade);
        live.set(s + "", fade);
        g.globalAlpha = fade;
        disc(g, v, 4.5 * u * Math.min(1, a / 0.15) + 0.5, "#f97316");
        const ring = (a - 0.6) / 0.7;
        if (ring > 0 && ring < 1) {
          g.globalAlpha = (1 - ring) * 0.6;
          g.strokeStyle = "#f97316";
          g.lineWidth = 1.5;
          g.beginPath();
          g.arc(v[0], v[1], 5 * u + ring * 13 * u, 0, 7);
          g.stroke();
        }
        g.globalAlpha = 1;
      }
    }
    for (const s of servers) {
      const q = place(o, s),
        l = live.get(q + "") || 0;
      disc(g, q, (4.6 + l * 2) * u + 2.5, "#f4f4f6");
      disc(g, q, (4.6 + l * 2) * u, "#18181b");
      if (l) {
        g.globalAlpha = l;
        disc(g, q, 2.4 * u, "#fff");
        g.globalAlpha = 1;
      }
    }
  };
  const { g, o } = fit(c, draw);
  loops.push({ box: c.closest(".project"), step: (dt) => draw(g, o, dt) });
});

/* The applications: small and asleep until somebody comes close. */
document.querySelectorAll("[data-scene=sleep]").forEach((c) => {
  const p = pointer(c),
    size = [];
  let t = 0,
    hx,
    hy;
  const draw = (g, o, dt, first) => {
    t += dt;
    g.clearRect(0, 0, o.w, o.h);
    const nx = 11,
      st = o.w / nx,
      ny = Math.ceil(o.h / st) | 1,
      oy = (o.h - ny * st) / 2;
    const ax = o.w * (0.5 + 0.34 * Math.sin(t * 0.9 + 0.6)),
      ay = o.h * (0.5 + 0.27 * Math.sin(t * 1.43 + 0.4)),
      x = p.on ? p.x : ax,
      y = p.on ? p.y : ay;
    if (first || hx === undefined) {
      hx = x;
      hy = y;
    } else {
      hx += (x - hx) * Math.min(1, dt * 9);
      hy += (y - hy) * Math.min(1, dt * 9);
    }
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const cx = (i + 0.5) * st,
          cy = oy + (j + 0.5) * st,
          d = Math.hypot(cx - hx, cy - hy) / st,
          k = j * nx + i,
          goal = Math.max(0, 1 - d / 2.7) ** 1.1;
        const s =
          first || size[k] === undefined
            ? goal
            : size[k] +
              (goal - size[k]) * Math.min(1, dt * (goal > size[k] ? 14 : 3.2));
        size[k] = s;
        const w = st * (0.13 + 0.72 * Math.min(1, s * 1.25)),
          r = w * (0.5 - 0.26 * Math.min(1, s * 2));
        g.fillStyle =
          s < 0.02
            ? "#c9c9d1"
            : mix(Math.min(1, Math.max(0, (i / nx) * 1.15 - 0.05)));
        g.globalAlpha = s < 0.02 ? 1 : 0.35 + 0.65 * Math.min(1, s * 2.2);
        g.beginPath();
        g.roundRect(cx - w / 2, cy - w / 2, w, w, r);
        g.fill();
        g.globalAlpha = 1;
      }
    g.fillStyle = "#f97316";
    g.strokeStyle = "#fff";
    g.lineWidth = 3;
    g.beginPath();
    g.arc(hx, hy, 8, 0, 7);
    g.fill();
    g.stroke();
  };
  const { g, o } = fit(c, draw);
  loops.push({ box: c.closest(".project"), step: (dt) => draw(g, o, dt) });
});

/* A workflow. Something comes in, three AI agents take it at once, and it is done. */
document.querySelectorAll("[data-scene=flow]").forEach((c) => {
  const RUNS = [
    [
      "mail",
      "New email",
      ["Reads it", "Checks stock", "Writes back"],
      "Reply sent",
    ],
    [
      "bill",
      "New invoice",
      ["Reads it", "Finds the order", "Fills it in"],
      "Booked",
    ],
    [
      "user",
      "New lead",
      ["Looks them up", "Finds a time", "Writes to them"],
      "Meeting set",
    ],
  ];
  const ICON = {
      mail: "M3 5.500h18v13H3zM3.500 6.500l8.500 6.500 8.500-6.500",
      bill: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9.500 8h5M9.500 12h5",
      user: "M12 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8M4.500 20.500c.8-4 3.800-5.500 7.500-5.500s6.700 1.500 7.500 5.500",
    },
    icon = Object.fromEntries(
      Object.entries(ICON).map(([k, d]) => [k, new Path2D(d)]),
    );
  const logo = Object.values(logos).map((d) => new Path2D(d)),
    YS = [50, 125, 200],
    STOP = [2.7, 3.7, 3.2],
    END = 7;
  let t = 5.6,
    run = 0;
  const ease = (x) => {
    x = Math.min(1, Math.max(0, x));
    return x * x * (3 - 2 * x);
  };
  /* line with round corners from x0,y0 to x1,y1, turning at mx */
  const wire = (g, x0, y0, x1, y1, mx) => {
    g.beginPath();
    g.moveTo(x0, y0);
    if (y0 === y1) g.lineTo(x1, y1);
    else {
      g.arcTo(mx, y0, mx, y1, 11);
      g.arcTo(mx, y1, x1, y1, 11);
      g.lineTo(x1, y1);
    }
  };
  const draw = (g, o, dt) => {
    t += dt;
    if (t > END) {
      t = 0;
      run = (run + 1) % RUNS.length;
    }
    const [kind, start, jobs, done] = RUNS[run],
      out = ease((END - t) / 0.4);
    /* in a wide panel the steps stay whole and the lines between them get longer by e */
    const k = Math.min(o.w / 440, o.h / 226),
      e = Math.max(0, (o.w / k - 440) / 2 - 12);
    g.clearRect(0, 0, o.w, o.h);
    g.save();
    g.translate((o.w - 440 * k) / 2, (o.h - 250 * k) / 2);
    g.scale(k, k);
    g.lineCap = g.lineJoin = "round";
    g.textBaseline = "middle";
    const grad = (x0, y0, x1, y1) => {
      const q = g.createLinearGradient(x0, y0, x1, y1);
      q.addColorStop(0, "#3b82f6");
      q.addColorStop(1, "#a855f7");
      return q;
    };
    const card = (x, y, w, h) => {
      g.fillStyle = "#fff";
      g.beginPath();
      g.roundRect(x, y, w, h, 14);
      g.fill();
      g.strokeStyle = "#dedee4";
      g.lineWidth = 1.5;
      g.stroke();
    };
    const text = (s, x, y, color, weight = 500, align = "left") => {
      g.font = `${weight} 13.500px "Inter Variable",sans-serif`;
      g.fillStyle = color;
      g.textAlign = align;
      g.fillText(s, x, y);
    };
    const flow = (args, len, p, color) => {
      g.lineWidth = 2;
      g.strokeStyle = "#d4d4db";
      wire(g, ...args);
      g.stroke();
      if (p <= 0) return;
      g.save();
      g.globalAlpha = out;
      g.strokeStyle = color;
      g.lineWidth = 3;
      g.setLineDash([len * p, 999]);
      wire(g, ...args);
      g.stroke();
      g.restore();
    };
    const all = [0, 1, 2].every((i) => t > STOP[i] + 0.5),
      pop = ease((t - 4.2) / 0.3);
    YS.forEach((y, i) => {
      const len = 28 + e + Math.abs(y - 125);
      flow(
        [132 - e, 125, 160, y, 146 - e / 2],
        len,
        ease((t - 0.7) / 0.6),
        "#f97316",
      );
      flow(
        [318, y, 346 + e, 125, 332 + e / 2],
        len,
        ease((t - STOP[i]) / 0.5),
        grad(318, 0, 346 + e, 0),
      );
    });
    /* what starts it */
    const born = ease(t / 0.35);
    g.save();
    g.translate(-e, 0);
    card(8, 101, 124, 48);
    g.save();
    g.globalAlpha = Math.min(born, out);
    g.translate(0, (1 - born) * 9);
    g.save();
    g.translate(17, 114.5);
    g.scale(0.875, 0.875);
    g.strokeStyle = "#f97316";
    g.lineWidth = 2.1;
    g.stroke(icon[kind]);
    g.restore();
    text(start, 43, 125.5, "#18181b", 600);
    g.restore();
    g.restore();
    /* agents */
    YS.forEach((y, i) => {
      card(160, y - 24, 158, 48);
      const go = ease((t - 1.3) / 0.2),
        fin = ease((t - STOP[i]) / 0.25) * out,
        cx = 185,
        on = t > 1.3 && t < STOP[i];
      g.fillStyle = "#f1f1f4";
      g.beginPath();
      g.arc(cx, y, 16, 0, 7);
      g.fill();
      if (fin > 0) {
        g.globalAlpha = fin;
        g.fillStyle = grad(cx - 14, y - 14, cx + 14, y + 14);
        g.beginPath();
        g.arc(cx, y, 16, 0, 7);
        g.fill();
        g.globalAlpha = 1;
      }
      if (on) {
        const a = t * 6 + i * 2;
        g.strokeStyle = grad(cx - 18, y - 18, cx + 18, y + 18);
        g.lineWidth = 3;
        g.beginPath();
        g.arc(cx, y, 18, a, a + 2.4 + Math.sin(t * 4 + i));
        g.stroke();
      }
      const s = 0.76;
      for (const [color, al] of [
        ["#18181b", 1 - fin],
        ["#fff", fin],
      ]) {
        g.save();
        g.globalAlpha = al;
        g.translate(cx - 12 * s, y - 12 * s);
        g.scale(s, s);
        g.fillStyle = color;
        g.fill(logo[i], "evenodd");
        g.restore();
      }
      g.save();
      g.globalAlpha = 0.38 + 0.62 * Math.min(go, out);
      text(jobs[i], 210, y + 0.5, "#18181b");
      g.restore();
    });
    /* done */
    g.translate(e, 0);
    card(346, 86, 86, 78);
    g.globalAlpha = 1;
    g.fillStyle = "#e4e4e9";
    g.beginPath();
    g.arc(389, 112, 13, 0, 7);
    g.fill();
    const tick = () => {
      g.strokeStyle = "#fff";
      g.lineWidth = 2.75;
      g.beginPath();
      g.moveTo(383, 112.5);
      g.lineTo(387.5, 117);
      g.lineTo(395.5, 107.5);
      g.stroke();
    };
    tick();
    g.globalAlpha = 0.38 * (all ? 1 - pop * out : 1);
    text(done, 389, 146, "#18181b", 600, "center");
    g.globalAlpha = 1;
    if (all) {
      g.globalAlpha = pop * out;
      g.fillStyle = "#16a34a";
      g.beginPath();
      g.arc(389, 112, 13 * (1 + 0.25 * Math.sin(Math.PI * pop)), 0, 7);
      g.fill();
      tick();
      text(done, 389, 146, "#18181b", 600, "center");
    }
    g.restore();
  };
  const { g, o } = fit(c, draw);
  loops.push({ box: c.closest(".project"), step: (dt) => draw(g, o, dt) });
  document.fonts?.ready.then(() => o.w && draw(g, o, 0));
});

/* Only the row you look at moves, or the project under the pointer. Nothing starts before the introduction had its moment: the first scroll wakes the drawings, or a few seconds. */
const items = [...document.querySelectorAll(".project")];
let over = null,
  awake = false;
const wake = () => {
  awake = true;
  look();
};
const look = () => {
  let best = 1e9,
    top = 0;
  for (const el of items) {
    const r = el.querySelector(".scene").getBoundingClientRect();
    if (!r.height || r.bottom < 40 || r.top > innerHeight - 60) continue;
    const d = Math.abs(r.top + r.height / 2 - innerHeight * 0.52);
    if (d < best - 4) ((best = d), (top = r.top));
  }
  for (const el of items) {
    const r = el.querySelector(".scene").getBoundingClientRect();
    el.classList.toggle(
      "on",
      !still &&
        best < 1e9 &&
        r.height > 0 &&
        (awake || over) &&
        (over ? el === over : Math.abs(r.top - top) < 4),
    );
  }
};
items.forEach((el) => {
  el.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") {
      over = el;
      look();
    }
  });
  el.addEventListener("pointerleave", () => {
    over = null;
    look();
  });
});
setTimeout(wake, 9000);
addEventListener("scroll", wake, { passive: true, once: true });
addEventListener("scroll", look, { passive: true });
addEventListener("resize", look);
look();
let was = 0;
const tick = (n) => {
  const dt = Math.min(0.05, (n - was) / 1000);
  was = n;
  for (const l of loops) if (l.box.classList.contains("on")) l.step(dt);
  requestAnimationFrame(tick);
};
if (!still) requestAnimationFrame(tick);
