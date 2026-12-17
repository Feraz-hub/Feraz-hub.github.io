const trail = document.querySelector(".trail");
const player = document.querySelector("#player");
const sprite = player.querySelector("canvas").getContext("2d");
const palette = {
  x: "#170f2c", h: "#433050", b: "#945037", f: "#ec9656",
  y: "#ffda69", r: "#d53937", o: "#ff7340", t: "#289896",
  s: "#6de3bc", w: "#fff5c0"
};
const pixels = [
  "         xxxx xxx",
  "       xxhhhhxhhxx",
  "      xhhhhxxxxhhxx",
  "     xhhxxxxxxxxxxx",
  "     xxxxxxxxxxxxxxx",
  "     xxxxxbffffxfxx",
  "     xxxbfffxfffxfx",
  "     xxfbbffxfffxfx",
  "      xbbbfffffffxx",
  "  xxx  xxbbfffffxx",
  " xoooxxxrooooooox",
  "xrrrooorrrrrrrrxx",
  "xxx xrrxsttttyttx",
  "    xxxsstxttytttx",
  "      xtttxttytttx",
  "      xffbxttytxfx",
  "      xbbxhhhhhhxx",
  "       xxxhhxxhhx",
  "       xhhxx xhhx",
  "      xrrrx  xrrrx",
  "      xwwwx  xwwwx",
  "      xxxxx  xxxxx"
];
pixels.forEach((row, y) => [...row].forEach((key, x) => {
  if (key === " ") return;
  sprite.fillStyle = palette[key];
  sprite.fillRect(x, y + 1, 1, 1);
}));

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let position = 72;
let jumps = 0;
function moveTo(percent) {
  const margin = 5900 / trail.clientWidth;
  const start = trail.clientWidth > 800 ? 54 : margin;
  const next = Math.max(start, Math.min(100 - margin, percent));
  sprite.canvas.style.scale = next < position ? "-1 1" : "1 1";
  position = next;
  player.style.left = position + "%";
}
function jump() {
  if (sprite.canvas.getAnimations().length) return;
  jumps++;
  document.querySelector("#hint").textContent = ["Tap to jump!", "Hey there!", "Nice jump!", "Let's explore!"][jumps % 4];
  if (!reduced.matches) sprite.canvas.animate(
    [{transform:"translateY(0)", easing:"ease-out"}, {transform:"translateY(-66%)", easing:"ease-in"}, {transform:"translateY(0)"}],
    {duration:540}
  );
}
player.addEventListener("click", jump);
trail.addEventListener("click", event => {
  if (event.target === trail) moveTo(event.clientX / trail.clientWidth * 100);
});
document.addEventListener("keydown", event => {
  if (event.altKey || event.ctrlKey || event.metaKey || document.querySelector("dialog[open]")) return;
  if (trail.getBoundingClientRect().bottom < 80 || event.target.closest("a,button,input,select,textarea") && event.target !== player) return;
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    moveTo(position + (event.key === "ArrowLeft" ? -5 : 5));
  } else if (event.key === "ArrowUp" || event.code === "Space") {
    event.preventDefault();
    jump();
  }
});
window.addEventListener("resize", () => moveTo(position));

// Scroll-driven CSS keeps the miniature traveler off the main thread.
if (CSS.supports("animation-timeline: scroll()")) {
  const traveler = document.createElement("canvas");
  traveler.width = sprite.canvas.width;
  traveler.height = sprite.canvas.height;
  traveler.getContext("2d").drawImage(sprite.canvas, 0, 0);
  traveler.className = "traveler";
  traveler.setAttribute("aria-hidden", "true");
  document.body.append(traveler);
}
