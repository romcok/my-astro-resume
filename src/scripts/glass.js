/* Liquid glass for the dock. The scene behind it is drawn once more into a small canvas and a shader bends it at the edges, so it works in every
   browser with WebGL 2; without it the dock falls back to CSS (class "flat"). Everything the shader draws is one distance field, that is why the
   tooltip can flow out of the drops and the drops can join. Springs run here and the text of the tooltip follows them through --gx, --gy, --go. */
const VERTEX = `#version 300 es
void main(){ gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0, 1); }`;
const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D picture;    // what lies behind the glass
uniform vec2 size;            // of the canvas in CSS pixels
uniform float ratio;          // device pixels per CSS pixel
uniform vec3 drops[4];        // x, y, radius
uniform vec3 gaps;            // how willingly neighbours join
uniform vec4 tip;             // tooltip: centre and half size
uniform vec4 run;             // liquid that follows the mouse: head x, tail x, y, radius
uniform vec3 neck;            // where the tooltip hangs on the drops: x, y, radius
uniform vec2 wave;            // strength, time
uniform vec2 light;
uniform float glow, white;    // light under the mouse, 1 when the icons are white
out vec4 color;

float box(vec2 p, vec2 b){ float r = min(b.x, b.y); vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
float join(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float line(vec2 p, vec2 a, vec2 b){ vec2 q = p - a, s = b - a; return length(q - s * clamp(dot(q, s) / max(dot(s, s), 1e-4), 0., 1.)); }

float shape(vec2 p){
  float d = length(p - drops[0].xy) - drops[0].z;
  for (int i = 1; i < 4; i++) d = join(d, length(p - drops[i].xy) - drops[i].z, gaps[i - 1]);
  d = join(d, line(p, run.xz, run.yz) - run.w, 22.4);
  float t = box(p - tip.xy, tip.zw);
  d = join(d, line(p, neck.xy, tip.xy) - neck.z, 14.);
  d = join(d, t, 13.);
  return d + wave.x * mix(.45, 1., smoothstep(0., 14., t)) * sin(p.x * .085 + wave.y * 1.9) * sin(p.y * .1 - wave.y * 1.4 + p.x * .03);
}

vec3 look(vec2 p, float blur){
  vec3 c = vec3(0);
  for (int i = 0; i < 4; i++) { vec2 j = vec2(i < 2 ? -1. : 1., i % 2 == 0 ? -1. : 1.) * blur; c += textureLod(picture, (p + j) / size, blur).rgb; }
  return c * .25;
}
// a soft look through the middle: the taps are half a dot apart, so the raster turns into an even tone behind the icons
vec3 haze(vec2 p, float r){
  vec3 c = vec3(0);
  for (int i = 0; i < 16; i++) c += textureLod(picture, (p + (vec2(i % 4, i / 4) - 1.5) * r) / size, 1.6).rgb;
  return c / 16.;
}

void main(){
  const vec3 GREY = vec3(.3, .59, .11);
  vec2 p = vec2(gl_FragCoord.x / ratio, size.y - gl_FragCoord.y / ratio);
  float d = shape(p), inside = clamp(.5 - d * ratio, 0., 1.);

  // shadow, and the light that passes through and falls under the glass
  float far_ = max(shape(p - vec2(0, 8)), 0.), shadow = .24 * exp(-far_ * far_ / 150.);
  vec4 under = vec4(0, 0, 0, shadow);
  vec2 e = vec2(.75, 0), n = normalize(vec2(shape(p + e) - shape(p - e), shape(p + e.yx) - shape(p - e.yx)) + 1e-5);
  float s = dot(n, light);
  if (inside < 1.) {
    vec3 q = (shape(p + light * 11.) + vec3(3.4, 4.6, 6.)) / 2.7, k = exp(-q * q) * .8 * smoothstep(.1, .8, -s);
    float t = max(k.r, max(k.g, k.b));
    under = vec4(mix(vec3(t), k, .3), t + shadow * (1. - t)); // never more colour than alpha, Safari draws that as noise
  }
  if (inside <= 0.) { color = under; return; }

  // a rounded edge bends the light by Snell's law, a little differently for every colour
  float x = clamp(-d / 20., 0., 1.), w = 1. - x, w4 = w * w * w * w, angle = atan(w * w * w / pow(max(1. - w4, .02), .75));
  float middle = smoothstep(.2, .72, x), inTip = smoothstep(5., -5., box(p - tip.xy, tip.zw)) * smoothstep(.08, .5, x);
  vec3 bend = tan(angle - asin(sin(angle) / vec3(1.44, 1.5, 1.57))) * (13. * pow(max(1. - w4, 0.), .25) + 19.);
  vec3 c = vec3(look(p - n * bend.r, 0.).r, look(p - n * bend.g, 0.).g, look(p - n * bend.b, 0.).b);
  c = mix(c, haze(p - n * bend.g, 2.6 + inTip * 2.), mix(.88 * middle, 1., inTip));
  c = mix(c, look(p + n * (10. + 22. * w), 2.5) * 1.1 + .05, w4 * .4);

  // the middle gets lighter or darker, so that icons and text can be read
  float tone = dot(look(p - n * bend.g, 3.), GREY);
  c = clamp(mix(vec3(dot(c, GREY)), c, 1.2), 0., 1.);
  if (white < .5) c = mix(c + middle * max(0., .92 - tone) * .94, vec3(1), inTip * mix(.76, .3, tone));
  else c = mix(c - middle * max(0., tone - .28) * .8, vec3(.05), inTip * mix(.2, .6, tone));

  // rim and reflections
  c -= smoothstep(.8, 2.6, -d) * w4 * w4 * .2 * (1. - .7 * abs(s));
  c += smoothstep(1.7, .3, -d) * (.14 + .95 * pow(abs(s), 2.2)) + w4 * pow(max(s, 0.), 2.) * .26 + w * w * w * pow(max(-s, 0.), 3.) * .34;
  vec2 h = p - vec2(run.x, run.z);
  c += glow * exp(-dot(h, h) / 620.) * .14;
  color = mix(under, vec4(clamp(c, 0., 1.), 1), inside);
}`;

const UP = 76,
  DOWN = 46; /* room above and below the dock */
const FADE = 80,
  STEP = 10; /* the dots at the lower end of the portrait, the same as in assets/fade.svg */
const COLORS = [
  [0.22, "#00e5ff"],
  [0.42, "#3b82f6"],
  [0.58, "#d946ef"],
  [0.78, "#ff4d55"],
];
const LIGHT = -2.155; /* direction of the light when the mouse is away */
const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));

const createProgram = (gl) => {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  gl.useProgram(program);
  return program;
};

export const createGlass = (box, dock, items, calm, active) => {
  const side = box.closest(".side"),
    man = box.querySelector(".me .man"),
    view = document.createElement("canvas"),
    back = document.createElement("canvas"),
    pen = back.getContext("2d");
  const gl = view.getContext("webgl2", {
    premultipliedAlpha: true,
    antialias: false,
  });
  if (!gl) {
    dock.classList.add("flat");
    return { wake() {}, splash() {} };
  }
  view.className = "glass";
  side.append(view);
  const program = createProgram(gl),
    u = {};
  for (const name of [
    "size",
    "ratio",
    "drops",
    "gaps",
    "tip",
    "run",
    "neck",
    "wave",
    "light",
    "glow",
    "white",
  ])
    u[name] = gl.getUniformLocation(program, name);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    gl.LINEAR_MIPMAP_LINEAR,
  );
  for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, wrap, gl.CLAMP_TO_EDGE);

  /* the dots behind the portrait with their colours, as one ready picture */
  let dots = null;
  const mask = new Image();
  mask.onload = () => {
    const c = document.createElement("canvas"),
      g = c.getContext("2d"),
      fill = g.createLinearGradient(0, 0, 1000, 0);
    c.width = 1000;
    c.height = Math.round((1000 * mask.height) / mask.width);
    for (const [at, color] of COLORS) fill.addColorStop(at, color);
    g.drawImage(mask, 0, 0, c.width, c.height);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = fill;
    g.fillRect(0, 0, c.width, c.height);
    dots = c;
    wake();
  };
  mask.src = box.dataset.dots;

  /* where everything is, measured again whenever the sidebar changes its size */
  const veil = document.createElement("canvas");
  let m = null,
    ratio = 2;
  const measure = () => {
    const s = side.getBoundingClientRect(),
      rect = (e) => {
        const b = e.getBoundingClientRect();
        return {
          x: b.left - s.left,
          y: b.top - s.top + side.scrollTop,
          w: b.width,
          h: b.height,
        };
      };
    m = {
      width: s.width,
      box: rect(box),
      man: rect(man),
      dock: rect(dock),
      at: items.map((e) => e.offsetLeft + e.offsetWidth / 2),
      background: getComputedStyle(side).backgroundColor,
    };
    m.top = m.dock.y - UP;
    m.height = m.dock.h + UP + DOWN;
    ratio = clamp(devicePixelRatio, 1, 2);
    view.width = back.width = veil.width = Math.round(m.width * ratio);
    view.height = back.height = veil.height = Math.round(m.height * ratio);
    view.style.cssText = `top:${m.top}px;height:${m.height}px`;
    gl.viewport(0, 0, view.width, view.height);
    /* the lower end of the portrait falls apart into dots */
    const g = veil.getContext("2d"),
      from = m.box.y + m.box.h - FADE,
      x0 = m.box.x + (((m.box.w - STEP) / 2) % STEP) - STEP;
    g.setTransform(ratio, 0, 0, ratio, 0, -m.top * ratio);
    g.fillRect(0, m.top, m.width, from - m.top + 0.5);
    g.beginPath();
    for (let i = 0; i < 16; i++)
      for (let x = x0 + (i % 2 ? 0 : STEP / 2); x < m.width + STEP; x += STEP) {
        const r = 5.3 * (1 - i / 16) ** 0.75,
          y = from + (i * STEP) / 2 + STEP / 4;
        g.moveTo(x + r, y);
        g.arc(x, y, r, 0, 7);
      }
    g.fill();
    looked = 0;
    wake();
  };

  /* the same picture as the page shows: dots, echo, portrait and the fade */
  const drawScene = () => {
    const { box: f, man: a } = m,
      g = pen,
      page = () => g.setTransform(ratio, 0, 0, ratio, 0, -m.top * ratio);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, back.width, back.height);
    page();
    for (const e of man.querySelectorAll("i")) {
      const copy = e.firstElementChild,
        left = e.classList.contains("left"),
        n = +e.dataset.n,
        spread =
          parseFloat(box.style.getPropertyValue(left ? "--l" : "--r")) || 1;
      if (copy)
        g.drawImage(
          copy,
          a.x + n * spread * 0.033 * f.w * (left ? -1 : 1),
          a.y + n * spread * 0.009 * f.h,
          a.w,
          a.h,
        );
    }
    const live = man.querySelector(".live");
    if (live) g.drawImage(live, a.x - a.w * 0.2, a.y, a.w * 1.4, a.h);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "destination-in";
    g.drawImage(veil, 0, 0);
    g.globalCompositeOperation = "destination-over";
    page();
    const end = f.y + f.h,
      fade = g.createLinearGradient(0, end - FADE, 0, end - 4),
      rgb = m.background.match(/[\d.]+/g).slice(0, 3);
    fade.addColorStop(0, `rgba(${rgb},0)`);
    fade.addColorStop(1, `rgb(${rgb})`);
    g.fillStyle = fade;
    g.fillRect(0, m.top, m.width, m.height);
    if (dots)
      g.drawImage(
        dots,
        a.x - a.w * 0.452,
        a.y - a.h * 0.274,
        a.w * 1.904,
        a.h * 1.548,
      );
    g.fillStyle = m.background;
    g.fillRect(0, m.top, m.width, m.height);
    g.globalCompositeOperation = "source-over";
  };

  /* clear glass has no colour of its own, so the icons turn white when it lies on something dark */
  const eye = document.createElement("canvas");
  eye.width = 8;
  eye.height = 2;
  const sees = eye.getContext("2d", { willReadFrequently: true });
  let white = 0,
    looked = 0;
  const readTone = () => {
    sees.drawImage(
      back,
      m.dock.x * ratio,
      (m.dock.y - m.top) * ratio,
      m.dock.w * ratio,
      m.dock.h * ratio,
      0,
      0,
      8,
      2,
    );
    const q = sees.getImageData(0, 0, 8, 2).data;
    let tone = 0;
    for (let i = 0; i < q.length; i += 4)
      tone += q[i] * 0.3 + q[i + 1] * 0.59 + q[i + 2] * 0.11;
    white = tone / (16 * 255) < (white ? 0.46 : 0.38) ? 1 : 0;
    dock.style.setProperty("--now", white ? "#fff" : "#18181b");
  };

  let angle = LIGHT,
    aim = LIGHT,
    pointer = null;
  if (!calm)
    addEventListener(
      "pointermove",
      (v) => {
        if (!m) return;
        const b = dock.getBoundingClientRect();
        aim =
          LIGHT +
          0.55 *
            Math.sin(
              Math.atan2(
                v.clientY - b.top - b.height / 2,
                v.clientX - b.left - b.width / 2,
              ) - LIGHT,
            );
      },
      { passive: true },
    );
  dock.addEventListener("pointermove", (v) => {
    if (v.pointerType === "mouse" && m)
      pointer = v.clientX - dock.getBoundingClientRect().left;
  });
  dock.addEventListener("pointerleave", () => (pointer = null));

  /* v value, to goal, s speed, k stiffness, z damping */
  const spring = (v, k, z) => ({ v, to: v, s: 0, k, z });
  const tipX = spring(26, 420, 0.74),
    open = spring(0, 330, 0.68),
    tipWidth = spring(120, 420, 0.8),
    bubble = spring(0, 500, 1),
    head = spring(26, 300, 0.8),
    tail = spring(26, 85, 0.85);
  const grow = items.map(() => spring(0, 260, 0.42)),
    dx = items.map((_, j) => spring(0, 95 + 12 * j, 0.5)),
    dy = items.map(() => spring(0, 170, 0.3));
  const springs = [
    tipX,
    open,
    tipWidth,
    bubble,
    head,
    tail,
    ...grow,
    ...dx,
    ...dy,
  ];
  const move = (q, dt) => {
    if (calm) {
      q.v = q.to;
      q.s = 0;
      return;
    }
    for (let i = 0; i < 4; i++) {
      q.s += (((q.to - q.v) * q.k - q.s * 2 * q.z * Math.sqrt(q.k)) * dt) / 4;
      q.v += (q.s * dt) / 4;
    }
  };

  let seen = true,
    raf = 0,
    last = 0,
    clock = 0,
    born = 0,
    strength = 3,
    before = null;
  const frame = (ms) => {
    raf = 0;
    if (!m) return;
    const dt = Math.min(0.033, (ms - last) / 1000 || 0.016),
      on = active(),
      i = items.indexOf(on);
    last = ms;
    if (on) {
      const fresh = open.v < 0.05 && open.to === 0;
      tipX.to = m.at[i];
      tipWidth.to = parseFloat(dock.style.getPropertyValue("--tw")) || 100;
      if (fresh) {
        tipX.v = m.at[i];
        tipX.s = 0;
        tipWidth.v = tipWidth.to;
      }
    }
    open.to = bubble.to = on ? 1 : 0;

    /* a run of liquid follows the mouse (head) and drags a tail; drops lean towards it, the one below it takes liquid from the others */
    clock += calm ? 0 : dt;
    born += dt;
    strength += (0.55 - strength) * Math.min(1, dt * 1.6);
    const at = on ? (pointer ?? m.at[i]) : 0;
    if (on !== before) {
      if (on) strength = Math.min(3, strength + 1.1);
      if (on && !before)
        for (const q of [head, tail]) {
          q.v = at;
          q.s = 0;
        }
      if (on && before) dy[i].s -= 60;
      before = on;
    }
    if (on) head.to = tail.to = at;
    items.forEach((_, j) => {
      const d = at - m.at[j];
      dx[j].to = !on
        ? 0
        : j === i
          ? d * 0.16
          : Math.sign(d) * 6 * Math.exp(-Math.max(0, Math.abs(d) - 40) / 50);
      grow[j].to = !on ? 0 : j === i ? 1 : -0.28;
    });
    springs.forEach((q) => move(q, dt));
    drawScene();
    angle += (aim - angle) * Math.min(1, dt * 5);
    if (!looked || ms - looked > 2500) {
      looked = ms;
      readTone();
    }

    const sway = (j, size, speed) =>
      calm ? 0 : size * Math.sin(clock * speed + j * 2.1);
    const ox = items.map((_, j) => dx[j].v + sway(j, 1.9, 0.9 + j * 0.13)),
      oy = items.map((_, j) => dy[j].v + sway(j + 1, 1.5, 1.15 - j * 0.11));
    items.forEach((e, j) => {
      e.style.setProperty("--ox", ox[j].toFixed(2));
      e.style.setProperty("--oy", oy[j].toFixed(2));
      e.style.setProperty("--s", grow[j].v.toFixed(3));
    });
    dock.style.setProperty(
      "--in",
      calm ? 1 : clamp((born - 0.22) / 0.35).toFixed(3),
    );

    const X = m.dock.x,
      middle = m.dock.h / 2,
      Y = UP + middle,
      o = Math.max(0, open.v),
      o1 = Math.min(1, o);
    const half = Math.min(9 + (tipWidth.v / 2 - 6) * o1, m.width / 2 - 8),
      gx = clamp(X + tipX.v, 8 + half, m.width - 8 - half) - X,
      gy = middle - (38 + middle) * o;
    dock.style.setProperty("--gx", gx.toFixed(2));
    dock.style.setProperty("--gy", gy.toFixed(2));
    dock.style.setProperty("--go", clamp((o - 0.55) / 0.35).toFixed(3));

    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, back);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.uniform2f(u.size, m.width, m.height);
    gl.uniform1f(u.ratio, ratio);
    gl.uniform3fv(
      u.drops,
      m.at.flatMap((x, j) => [
        X + x + ox[j],
        Y + oy[j],
        21.5 * (1 + 0.27 * grow[j].v) + sway(j + 2, 0.5, 1.3),
      ]),
    );
    /* every thread between two drops lives in its own rhythm: it forms, thins out and lets go */
    gl.uniform3fv(
      u.gaps,
      [0, 1, 2].map((j) =>
        calm
          ? [32, 23, 32][j]
          : 27.5 + 6 * Math.sin(clock * (0.62 + j * 0.11) + j * 2.4),
      ),
    );
    gl.uniform4f(u.tip, X + gx, UP + gy, half, 9 + 9 * o);
    gl.uniform4f(
      u.run,
      X + head.v,
      X + tail.v,
      Y,
      -22 + (39 - Math.min(9, Math.abs(head.v - tail.v) * 0.08)) * bubble.v,
    );
    gl.uniform3f(
      u.neck,
      X + head.v + (on ? (m.at[i] + ox[i] - head.v) * 0.7 : 0),
      Y,
      o < 0.03 ? -20 : 12 - 7 * o1,
    );
    gl.uniform2f(u.wave, strength, clock);
    gl.uniform2f(u.light, Math.cos(angle), Math.sin(angle));
    gl.uniform1f(u.glow, clamp(bubble.v));
    gl.uniform1f(u.white, white);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (seen && !calm) raf = requestAnimationFrame(frame);
  };
  const wake = () => (raf ||= requestAnimationFrame(frame));

  /* the drops start together in the middle and part */
  measure();
  if (!calm) dx.forEach((q, j) => (q.v = m.dock.w / 2 - m.at[j]));
  else strength = 0.55;
  const watch = new ResizeObserver(measure);
  watch.observe(side);
  watch.observe(box);
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen) wake();
  }).observe(view);
  document.fonts?.ready.then(measure);
  return {
    wake,
    splash() {
      open.s += 9;
      grow[0].s += 14;
      if (!calm) {
        strength = 4.5;
        dx.forEach((q, j) => (q.s += [-120, 150, 110, 80][j]));
        dy.forEach((q, j) => (q.s += [-90, 110, -80, 60][j]));
      }
      wake();
    },
  };
};
