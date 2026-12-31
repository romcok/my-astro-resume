/* The dock: a tooltip that travels from icon to icon and breaks up a little whenever it says something new. */
import { createGlass } from "./glass.js";

const random = (a, b) => a + Math.random() * (b - a);
const copyText = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const a = document.createElement("textarea");
    a.value = text;
    document.body.append(a);
    a.select();
    document.execCommand("copy");
    a.remove();
  }
};

export const createDock = (box, dock, { calm, onCopy }) => {
  const items = [...dock.querySelectorAll(".item")],
    word = dock.querySelector(".tip span"),
    status = dock.querySelector("[role=status]");
  let on = null,
    away = 0,
    busy = 0;
  const middle = (e) => e.offsetLeft + e.offsetWidth / 2;

  const timers = new WeakMap();
  const shake = (e, times, size) => {
    clearInterval(timers.get(e));
    const step = () => {
      const go = times-- > 0 && !calm;
      if (!go) clearInterval(timers.get(e));
      e.classList.toggle("hot", go || e === on);
      e.classList.toggle("cut", go);
      e.style.setProperty("--d", go ? random(-1, 1) * size : 0);
      e.style.setProperty("--p", go ? random(0.4, 1) * size * 0.6 : 1.25);
      e.style.setProperty("--c", random(25, 75) + "%");
    };
    timers.set(e, setInterval(step, 50));
    step();
  };
  const say = (text, times = 4, size = 7) => {
    word.textContent = word.dataset.text = text;
    dock.style.setProperty("--tw", word.offsetWidth + 26);
    shake(word, times, size);
  };

  const show = (e) => {
    clearTimeout(away);
    if (on === e) return;
    const old = on;
    on = e;
    if (old) shake(old, 0, 0);
    dock.style.setProperty("--at", middle(e));
    say(e.dataset.says);
    shake(e, 4, 4);
    dock.classList.add("open");
    glass.wake();
  };
  const hide = (delay = 110) => {
    clearTimeout(away);
    away = setTimeout(() => {
      const old = on;
      on = null;
      dock.classList.remove("open");
      if (old) shake(old, 0, 0);
      glass.wake();
    }, delay);
  };
  for (const e of items) {
    e.addEventListener(
      "pointerenter",
      (v) => v.pointerType === "mouse" && show(e),
    );
    e.addEventListener(
      "pointerleave",
      (v) => v.pointerType === "mouse" && !busy && hide(),
    );
    e.addEventListener("focus", () => e.matches(":focus-visible") && show(e));
    e.addEventListener("blur", () => hide());
  }
  const glass = createGlass(box, dock, items, calm, () => on);

  const email = dock.querySelector("[data-copy]");
  email.addEventListener("click", async () => {
    await copyText(email.dataset.says);
    status.textContent = "Email copied";
    setTimeout(() => (status.textContent = ""), 1800);
    glass.splash();
    clearTimeout(busy);
    show(email);
    clearTimeout(away);
    const hit = (text) => {
      say(text, 8, 13);
      items.forEach((e) => shake(e, 4, 5));
      if (!calm) onCopy();
    };
    hit("Email copied");
    busy = setTimeout(() => {
      busy = 0;
      const held = on?.matches(
        matchMedia("(hover:hover)").matches
          ? ":hover,:focus-visible"
          : ":focus-visible",
      );
      if (!held) hide(0);
      else if (on === email) hit(email.dataset.says);
    }, 1700);
  });

  return {
    wake: () => glass.wake(),
    shakeOne: () => shake(items[(Math.random() * items.length) | 0], 2, 5),
  };
};
