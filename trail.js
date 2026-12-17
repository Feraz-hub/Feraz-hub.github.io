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
const hint = document.querySelector("#hint");
const toggle = document.querySelector("#roam");
const gallery = document.querySelector("#gallery");
const controls = "a,button,input,select,textarea,summary";
const lines = [
  "Pip here. I guard the pixels.",
  "My scarf adds +2 speed.",
  "Drag me somewhere high!",
  "The floor is mostly code.",
  "One more hop for science!",
  "I’m 22 pixels wide. Mostly hair.",
  "Tiny boots, big plans."
];
const chatter = {
  "repo-search": "I’ll sniff out the repos.",
  attended: "Count the days you showed up.",
  held: "Even the 8 a.m. ones.",
  remaining: "How many roll calls left?",
  required: "The number to beat!",
  "text-color": "Scarf red gets my vote.",
  "bg-color": "Give those letters some room.",
  "copy-discord": "Tell them Pip sent you.",
  "gallery-close": "Back to the trail!"
};
let roaming = !reduced.matches;
let line = 0;
let timer;
let silence;
let drag;
let moved = false;
let home = true;
let x = 0;
let y = 0;
const clamp = (n, min, max) => Math.max(min, Math.min(n, max));
document.body.append(player);
function place(left, top, instant = false) {
  const size = player.offsetWidth;
  const next = clamp(left, 4, innerWidth - size - 4);
  sprite.canvas.style.scale = next < x ? "-1 1" : "1 1";
  x = next;
  y = clamp(top, 5, innerHeight - player.offsetHeight - 6);
  player.style.transitionDuration = instant || reduced.matches ? "0s" : "360ms";
  player.style.transform = `translate3d(${x}px,${y}px,0)`;
  hint.style.left = clamp(x + size / 2, hint.offsetWidth / 2 + 6, innerWidth - hint.offsetWidth / 2 - 6) - x + "px";
  hint.classList.toggle("below", y < hint.offsetHeight + 22);
}
function speak(message) {
  clearTimeout(silence);
  hint.textContent = message;
  hint.hidden = false;
  place(x,y);
  silence = setTimeout(() => hint.hidden = true, 3100);
}
function hop() {
  if (reduced.matches) return;
  sprite.canvas.animate([
    {transform:"translateY(0)",easing:"ease-out"},
    {transform:"translateY(-55%)",easing:"ease-in"},
    {transform:"translateY(0)"}
  ], {duration:420});
}
function visit(node, message) {
  clearTimeout(scrollTimer);
  const box = node.getBoundingClientRect();
  if (box.bottom < 0 || box.top > innerHeight) return;
  home = false;
  player.classList.add("small");
  const right = box.right + 58 < innerWidth;
  const left = box.left > 58;
  const top = box.top > 120 ? box.top - 50 : box.bottom + 8;
  place(right ? box.right + 6 : left ? box.left - 54 : box.right - 52,
    right || left ? box.top + box.height / 2 - 24 : top);
  if (message) speak(message);
  hop();
}
function schedule() {
  clearTimeout(timer);
  if (!roaming || reduced.matches || document.hidden || drag || gallery.open) return;
  timer = setTimeout(() => {
    if (!document.activeElement.matches("input,textarea,select") && !player.matches(":focus-visible,:hover")) {
      const objects = [...document.querySelectorAll("main h2,main h3,.image-button,.repo-row a,.skill-row,.hero-links a,.lab-result strong")].filter(node => {
        const rect = node.getBoundingClientRect();
        return rect.width && rect.top > 100 && rect.bottom < innerHeight - 65;
      });
      if (objects.length) {
        const target = objects[Math.floor(Math.random() * objects.length)];
        const quips = [
          [".image-button", "Can I climb inside?"],
          [".repo-row", "I smell fresh commits."],
          [".skill-row", "Blender gave me these boots."],
          [".lab-result", "I did the math on my fingers."],
          [".zentor-project", "Present, sir!"],
          [".hero-links", "Last one down buys lunch!"]
        ];
        const match = quips.find(([selector]) => target.closest(selector));
        visit(target, match ? match[1] : "Found a perch!");
      } else place(Math.random() * innerWidth, innerHeight - 70);
    }
    schedule();
  }, 8500);
}
function dock() {
  if (drag || gallery.open) return;
  const rect = trail.getBoundingClientRect();
  home = rect.top >= -8 && rect.bottom < innerHeight + 65;
  player.classList.toggle("small", !home);
  if (home) {
    const ground = innerWidth <= 800 ? 37 : rect.height * .09;
    place(innerWidth * .72 - player.offsetWidth / 2, rect.bottom - ground - player.offsetHeight, true);
  } else place(innerWidth - 62, innerHeight - 66, true);
}
function setRoaming(enabled) {
  roaming = enabled;
  toggle.textContent = roaming ? "Roam on" : "Roam off";
  toggle.setAttribute("aria-pressed", String(roaming));
  schedule();
}
toggle.addEventListener("click", () => {
  setRoaming(!roaming);
  dock();
  speak(roaming ? "Boots on!" : "I’ll wait here.");
});
reduced.addEventListener("change", () => setRoaming(!reduced.matches));
player.addEventListener("pointerdown", event => {
  if (!event.isPrimary || event.button !== 0) return;
  drag = {dx:event.clientX-x, dy:event.clientY-y, startX:event.clientX, startY:event.clientY};
  moved = false;
  clearTimeout(scrollTimer);
  player.setPointerCapture(event.pointerId);
  schedule();
});
player.addEventListener("pointermove", event => {
  if (!drag || !event.isPrimary) return;
  if (Math.hypot(event.clientX-drag.startX,event.clientY-drag.startY) > 5) moved = true;
  if (!moved) return;
  hint.hidden = true;
  place(event.clientX-drag.dx,event.clientY-drag.dy,true);
});
player.addEventListener("lostpointercapture", () => {
  drag = null;
  schedule();
});
player.addEventListener("click", event => {
  if (moved && event.detail) return;
  speak(lines[line++ % lines.length]);
  hop();
  schedule();
});
player.addEventListener("keydown", event => {
  const direction = {ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[event.key];
  if (!direction) return;
  event.preventDefault();
  place(x + direction[0]*32, y + direction[1]*32,true);
  schedule();
});
function react(node) {
  let message = chatter[node.id];
  if (node.matches("[data-filter]")) message = "Tracking " + node.textContent.trim() + "!";
  if (node.matches("[data-gallery]")) message = node.dataset.gallery === "crash" ? "Duck! Flying bricks!" : "Dibs on the gold!";
  if (node.closest(".zentor-project")) message = "Present, sir!";
  if (node.closest(".repo-row")) message = "Into the source we go!";
  if (node.matches("[href*='github.com']")) message ||= "Pack a spare branch.";
  if (node.matches("[href^='mailto']")) message = "Postcard time!";
  if (node.matches("[href^='#']")) message = "Race you there!";
  if (node.closest("form") && node.matches("button")) message = "Roll call! Check the plan.";
  if (gallery.open) {
    gallery.append(player);
    visit(document.querySelector("#gallery-title"),message);
  } else visit(node,message || "Hop to it!");
  schedule();
}
document.addEventListener("click", event => {
  const node = event.target.closest(controls);
  if (node === player || node === toggle) return;
  if (node && !reduced.matches && !node.matches("input")) {
    node.animate([{scale:"1"},{scale:".93",offset:.35},{scale:"1.035",offset:.75},{scale:"1"}],{duration:235});
  }
  if (!roaming || node?.id === "gallery-close") return;
  if (node && !node.matches("input")) react(node);
  else if (!node && !gallery.open && !getSelection().toString()) {
    place(event.clientX-player.offsetWidth/2,event.clientY-player.offsetHeight);
    hop();
    schedule();
  }
});
document.addEventListener("focusin", event => {
  if (roaming && event.target.matches("input,textarea,select")) react(event.target);
});
document.addEventListener("change", event => {
  if (!roaming || !event.target.matches("input")) return;
  if (event.target.type === "color") speak(document.querySelector("#contrast-result strong").textContent + "!");
  else if (event.target.id === "repo-search") speak(document.querySelectorAll(".repo-row").length + " finds!");
  else speak("Got it. Next number?");
});
gallery.addEventListener("close", () => {
  document.body.append(player);
  dock();
  schedule();
});
let scrollTimer;
window.addEventListener("scroll", () => {
  clearTimeout(scrollTimer);
  clearTimeout(timer);
  if (home && scrollY > 80) {
    hint.hidden = true;
    dock();
  }
  scrollTimer = setTimeout(() => {
    if (!document.activeElement.matches("input,textarea,select") && hint.hidden) dock();
    schedule();
  },180);
},{passive:true});
window.addEventListener("resize",dock);
document.addEventListener("visibilitychange",schedule);
dock();
setRoaming(roaming);
speak("I’m Pip! Tap or drag me.");
