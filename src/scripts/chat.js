/* A chat that goes on: messages come from below and push the older ones up. The first talk is already in the page. */
const box = document.querySelector(".chat"),
  list = box?.firstElementChild,
  calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
if (box && !calm) {
  const talks = JSON.parse(box.dataset.talks),
    wait = (s) => new Promise((r) => setTimeout(r, s * 1000)),
    ease = "cubic-bezier(.22,1,.36,1)";
  let go,
    seen = true;
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen) go?.();
  }).observe(box);
  const visible = async () => {
    while (!seen || document.hidden)
      await new Promise((r) => {
        go = r;
        addEventListener("visibilitychange", r, { once: true });
      });
  };
  /* everything slides up by the height that was added */
  const change = (edit) => {
    const before = list.offsetHeight;
    edit();
    const by = list.offsetHeight - before;
    if (by)
      list.animate(
        [{ transform: `translateY(${by}px)` }, { transform: "none" }],
        { duration: 450, easing: ease },
      );
  };
  const say = async (text, mine, first) => {
    const li = document.createElement("li");
    li.className = [mine && "mine", first && "first"].filter(Boolean).join(" ");
    li.innerHTML = '<i class="typing"><b></b><b></b><b></b></i>';
    change(() => list.append(li));
    li.animate(
      [
        { opacity: 0, scale: 0.8 },
        { opacity: 1, scale: 1 },
      ],
      { duration: 300, easing: ease },
    );
    await wait(0.6 + text.length * 0.02);
    change(() => (li.textContent = text));
    li.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 250 });
    while (list.children.length > 9) list.firstElementChild.remove();
  };
  (async () => {
    await wait(3.5);
    for (let t = 1; ; t = (t + 1) % talks.length) {
      for (let i = 0; i < talks[t].length; i++) {
        await visible();
        await say(talks[t][i], i % 2, !i);
        await wait(0.9 + talks[t][i].length * 0.03);
      }
      await wait(3);
    }
  })();
}
