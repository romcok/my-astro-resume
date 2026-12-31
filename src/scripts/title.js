/* The heading slips together with the portrait: three slices of it move aside and its colours come apart for a moment. */
const title = document.querySelector(".title"),
  slices = [...title.querySelectorAll("i")],
  random = (a, b) => a + Math.random() * (b - a);
/* size is how far the portrait has just slipped, 0 puts the heading back */
const slip = (size) => {
  title.classList.toggle("slip", size > 0);
  if (!size) return;
  const far = Math.min(12, 4 + size / 3);
  const a = random(12, 45),
    b = random(55, 88);
  title.style.setProperty("--split", random(2, 5).toFixed(1) + "px");
  [
    [0, a],
    [a, b],
    [b, 100],
  ].forEach(([from, to], i) => {
    slices[i].style.clipPath = `inset(${from}% 0 ${100 - to}% 0)`;
    slices[i].style.translate =
      (Math.random() < 0.35 ? 0 : random(-far, far)).toFixed(1) + "px 0";
  });
};
document.addEventListener("glitch", (e) => slip(e.detail));
