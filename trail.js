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
let scarfLoose = false;
let grip = 0;
let pose = "idle";
let frame = 0;
let expression = "calm";
function draw() {
  sprite.clearRect(0,0,22,23);
  const running = pose === "run";
  const sitting = pose === "sit";
  const stride = [0,1,0,-1][frame % 4];
  const bounce = sitting ? 3 : pose === "jump" ? -1 : Math.abs(stride) * -1;
  function ink(key,x,y,w=1,h=1) {
    sprite.fillStyle = palette[key];
    sprite.fillRect(x,y,w,h);
  }
  pixels.slice(0,17).forEach((row,y) => [...row].forEach((key,x) => {
    if (key === " ") return;
    const scarf = x < 6 && y > 8;
    if (scarfLoose && (scarf || key === "o" || key === "r")) {
      if (x >= 8 && y >= 10) ink("t",x,y+1+bounce);
      return;
    }
    if (pose === "hang" && y >= 13 && (x < 10 || x > 15)) return;
    const arm = y > 12 && (x < 10 || x > 15);
    const swing = arm ? (x < 10 ? 1 : -1) * stride * (running ? 3 : 2) : 0;
    ink(key,x+swing,y+1+bounce+(scarf ? stride : 0));
  }));
  for (const side of [-1,1]) {
    const step = stride * side;
    const spread = running ? 4 : 2;
    const foot = sitting ? (side < 0 ? 9 : 15) : 10 + side*3 + step*spread;
    const lift = sitting ? 0 : pose === "jump" ? (side < 0 ? 3 : 1) : Math.max(0,step)*(running ? 3 : 2);
    ink("x",foot,17+bounce,5,6-bounce-lift);
    ink("h",foot+1,17+bounce,3,3-bounce-lift);
    ink("r",foot+1,20-lift,3,1);
    ink("w",foot+1,21-lift,4,1);
  }
  if (pose === "hang") {
    for (const left of [true,false]) {
      const armX = left ? 3 : 19;
      const raised = grip === 0 || (left ? grip === 1 : grip === 2);
      const hand = raised ? 0 : 15;
      ink("x",armX-1,hand,4,raised ? 16 : 4);
      ink("t",armX,hand+1,2,raised ? 14 : 2);
      ink("f",armX,hand,2,2);
      ink("s",left ? 4 : 16,14,5,2);
    }
  }
  if (pose === "cast") {
    ink("x",18,11,4,5);
    ink("t",19,12,2,3);
    ink("f",19,10,2,2);
    ink("y",20,8,1,2);
  }
  for (const eye of [12,16]) {
    ink("f",eye-1,7+bounce,3,2);
    if (expression === "blink" || sitting) ink("x",eye-1,8+bounce,3);
    else if (expression === "happy") {
      ink("x",eye,7+bounce);
      ink("x",eye-1,8+bounce);
      ink("x",eye+1,8+bounce);
    } else ink("x",eye,7+bounce,1,2);
  }
  if (pose === "jump" || pose === "hang" || expression === "surprised") ink("x",14,9+bounce,2,2);
  else if (expression === "happy") ink("r",13,10+bounce,3);
}
draw();
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const hint = document.querySelector("#hint");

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

let line = 0;
let timer;
let silence;
let drag;
let moved = false;
let home = true;
let motion;
let arrival;
let x = 0;
let y = 0;
const clamp = (n, min, max) => Math.max(min, Math.min(n, max));
document.body.append(player);
function positionBubble() {
  hint.style.left = clamp(x + player.offsetWidth / 2, hint.offsetWidth / 2 + 6, innerWidth - hint.offsetWidth / 2 - 6) - x + "px";
  hint.classList.toggle("below", y < hint.offsetHeight + 22);
}
function place(left, top, instant = false, finish = "idle", leap = false) {
  cancelAnimationFrame(motion);
  const startX = x, startY = y;
  const endX = clamp(left,4,innerWidth-player.offsetWidth-4);
  const endY = clamp(top,5,innerHeight-player.offsetHeight-6);
  const distance = Math.hypot(endX-x,endY-y);
  if (endX !== x) sprite.canvas.style.scale = endX < x ? "-1 1" : "1 1";
  const run = distance > 180;
  const duration = instant || reduced.matches ? 0 : clamp(distance * (run ? 1.6 : 3.6),380,1250);
  const start = performance.now();
  const arc = Math.min(85,startY-4,endY-4);
  function advance(now) {
    const t = duration ? clamp((now-start)/duration,0,1) : 1;
    const jumping = leap && t > .48 && t < 1;
    const progress = leap ? Math.max(0,(t-.48)/.52) : t;
    x = startX + (endX-startX)*t;
    y = startY + (endY-startY)*progress - (jumping ? 4*arc*progress*(1-progress) : 0);
    pose = t === 1 ? finish : jumping ? "jump" : run ? "run" : "walk";
    frame = t === 1 ? 0 : Math.floor((now-start)/(run ? 70 : 115));
    player.style.transform = `translate3d(${x}px,${y}px,0)`;
    draw();
    if (t < 1) motion = requestAnimationFrame(advance);
    else positionBubble();
  }
  advance(start);
  return duration;
}
function speak(message) {
  clearTimeout(silence);
  hint.textContent = message;
  hint.hidden = false;
  positionBubble();
  expression = "happy";
  draw();
  silence = setTimeout(() => { hint.hidden = true; expression = "calm"; draw(); }, 3400);
}
function hop() {
  if (reduced.matches) return;
  pose = "jump";
  draw();
  sprite.canvas.animate([
    {transform:"translateY(0)",easing:"ease-out"},
    {transform:"translateY(-55%)",easing:"ease-in"},
    {transform:"translateY(0)"}
  ], {duration:420}).onfinish = () => { if (pose === "jump") { pose = "idle"; draw(); } };
}
function visit(node, message) {
  clearTimeout(scrollTimer);
  const box = node.getBoundingClientRect();
  if (box.bottom < 0 || box.top > innerHeight) return;
  home = false;
  player.classList.add("small");
  clearTimeout(arrival);
  const seat = node.matches("button:not(.image-button):not(.demo-preview),.button,.hero-links a");
  const landing = node.closest(".creative-project,.repo-row,.zentor-project,.lab-card");
  const target = seat || node.matches("input") ? node : landing || node;
  const rect = target.getBoundingClientRect();
  const perch = rect.top >= 55;
  const left = rect.left + Math.min(rect.width/2, 78) - 23;
  const top = perch ? rect.top - (seat ? 41 : 48) : Math.min(innerHeight-54,rect.bottom+5);
  const duration = place(left,top,false,seat && perch ? "sit" : "idle",perch);
  hint.hidden = true;
  if (message) arrival = setTimeout(() => speak(message),duration);
}
function schedule() {
  clearTimeout(timer);
  if (document.hidden || drag || gallery.open) return;
  timer = setTimeout(() => {
    if (!document.activeElement.matches("input,textarea,select,iframe") && !player.matches(":focus-visible,:hover")) {
      if (!reduced.matches && performTrick()) {
        schedule();
        return;
      }
      const objects = [...document.querySelectorAll("main .button,.weather,#forecast button,.creative-project,.repo-row,.filter,.hero-links a,.weather-search button,.zentor-project")].filter(node => {
        const rect = node.getBoundingClientRect();
        return rect.width && rect.top > 100 && rect.top < innerHeight - 65;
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
        visit(target, target.dataset.pip || (match ? match[1] : "Found a perch!"));
      } else place(Math.random() * innerWidth, innerHeight - 70);
    }
    schedule();
  }, 5800);
}
function dock() {
  if (drag || gallery.open || pose === "hang" || document.body.classList.contains("eclipse")) return;
  const rect = trail.getBoundingClientRect();
  home = rect.top >= -8 && rect.bottom < innerHeight + 65;
  player.classList.toggle("small", !home);
  if (home) {
    const ground = innerWidth <= 800 ? 37 : rect.height * .09;
    place(innerWidth * .72 - player.offsetWidth / 2, rect.bottom - ground - player.offsetHeight, true);
  } else place(innerWidth - 62, innerHeight - 66, true);
}
setInterval(() => {
  if (document.hidden || reduced.matches || pose !== "idle" || !hint.hidden) return;
  expression = "blink";
  draw();
  setTimeout(() => { expression = "calm"; draw(); },150);
}, 3900);
player.addEventListener("pointerdown", event => {
  if (!event.isPrimary || event.button !== 0) return;
  clearTimeout(arrival);
  place(x,y,true);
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
  if (node.closest(".repo-row")) message = node.closest(".repo-row").dataset.pip;
  if (node.matches("[href*='github.com']")) message ||= "Pack a spare branch.";
  if (node.matches("[href^='mailto']")) message = "Postcard time!";
  if (node.matches("[href^='#']")) message = "Race you there!";
  if (node.closest("#attendance-form") && node.matches("button")) message = "Roll call! Check the plan.";
  message = node.dataset.pip || message;
  if (node.closest("#locations")) message = "I’ll pack for the trip!";
  if (node.closest(".weather-search")) message = "Checking the clouds!";
  if (gallery.open) {
    gallery.append(player);
    visit(document.querySelector("#gallery-title"),message);
  } else visit(node,message || "Hop to it!");
  schedule();
}
document.addEventListener("click", event => {
  const node = event.target.closest(controls);
  if (node === player || node?.matches(".orb")) return;
  if (node && !reduced.matches && !node.matches("input")) {
    node.animate([{scale:"1"},{scale:".93",offset:.35},{scale:"1.035",offset:.75},{scale:"1"}],{duration:235});
  }
  if (node?.id === "gallery-close") return;
  if (node && !node.matches("input")) react(node);
  else if (!node && !gallery.open && !getSelection().toString()) {
    place(event.clientX-player.offsetWidth/2,event.clientY-player.offsetHeight);
    hop();
    schedule();
  }
});
document.addEventListener("focusin", event => {
  if (event.target.matches("input,textarea,select")) react(event.target);
});
document.addEventListener("change", event => {
  if (!event.target.matches("input")) return;
  if (event.target.type === "color") speak(document.querySelector("#contrast-result strong").textContent + "!");
  else if (event.target.id === "repo-search") speak(document.querySelectorAll(".repo-row").length + " finds!");
  else speak("Got it. Next number?");
});
gallery.addEventListener("close", () => {
  clearTimeout(arrival);
  document.body.append(player);
  dock();
  schedule();
});
let scrollTimer;
window.addEventListener("scroll", () => {
  clearTimeout(scrollTimer);
  clearTimeout(arrival);
  clearTimeout(timer);
  if (pose === "hang") return;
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
schedule();
speak("I’m Pip! Tap or drag me.");
