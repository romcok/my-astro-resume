/* Folds the line to the words all sentences share, then unfolds the next one. */
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

document.querySelectorAll(".typed").forEach(async (box) => {
  const fold = box.querySelector(".fold"),
    text = fold.firstElementChild,
    lines = JSON.parse(box.dataset.lines);
  const measure = (line) => {
    const before = text.textContent;
    text.textContent = line;
    const { width } = text.getBoundingClientRect();
    text.textContent = before;
    return width;
  };
  const foldTo = (width, duration, easing) =>
    fold.animate(
      [
        { width: fold.getBoundingClientRect().width + "px" },
        { width: width + "px" },
      ],
      { duration, easing, fill: "forwards" },
    ).finished;

  /* with reduced motion the sentences only change, nothing folds */
  if (still) {
    for (let i = 1; lines.length > 1; i = (i + 1) % lines.length) {
      await wait(5000);
      text.textContent = lines[i];
    }
    return;
  }

  await document.fonts.ready;
  text.style.display = "inline-block";
  let shared = 0;
  while (
    shared < lines[0].length &&
    lines.every((line) => line[shared] === lines[0][shared])
  )
    shared++;

  fold.style.width = 0;
  await wait(500);
  for (let i = 0; ; i = (i + 1) % lines.length) {
    text.textContent = lines[i];
    await foldTo(Math.ceil(measure(lines[i])) + 1, 1000, "ease");
    if (lines.length < 2) break;
    await wait(3400);
    await foldTo(
      measure(lines[0].slice(0, shared)),
      550,
      "cubic-bezier(.6,0,.2,1)",
    );
    await wait(250);
  }
});
