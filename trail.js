const trail = document.querySelector(".trail");
const player = document.querySelector("#player");
const sprite = player.querySelector("canvas").getContext("2d");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const hint = document.querySelector("#hint");

const gallery = document.querySelector("#gallery");
const controls = "a,button,input,select,textarea,summary";
const lines = [
  "Pip here. I guard the pixels.",
  "My scarf adds +2 speed.",
  "Bet I can reach that ledge.",
  "The floor is mostly code.",
  "One more hop for science!",
  "All this hair slows me down.",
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

const body = createPipBody(sprite);
let pose = "idle";
let expression = "calm";
let scarfLoose = false;
let grip = 0;
let x = 0, y = 0;
let vx = 0, vy = 0;
let home = true;
let breeze = 0;
let timer, arrival, silence, scrollTimer;
let route = null;
let line = 0;
let nextTrick = performance.now() + 6800;
const clamp = (n, min, max) => Math.max(min, Math.min(n, max));
document.body.append(player);

function state() {
  return {vx,vy,pose,expression,scarfLoose,grip,breeze,still:reduced.matches,
    direction: sprite.canvas.style.scale.startsWith("-") ? -1 : 1};
}
let lastPose;
function draw() {
  if (lastPose !== pose) {
    player.style.setProperty("--contact", ["jump","sit","hang"].includes(pose) ? "0" : "1");
    lastPose = pose;
  }
  body.paint(state());
}
let bubbleWidth = 0, bubbleHeight = 0;
function positionBubble() {
  if (hint.hidden) return;
  const center = x + player.offsetWidth/2;
  hint.style.left = clamp(center,bubbleWidth/2+6,innerWidth-bubbleWidth/2-6)-x+"px";
  hint.classList.toggle("below", y < bubbleHeight + 22);
}
function setSmall(small) {
  if (small === player.classList.contains("small")) return;
  const width = player.offsetWidth;
  const height = player.offsetHeight;
  player.classList.toggle("small",small);
  x = clamp(x+(width-player.offsetWidth)/2,4,innerWidth-player.offsetWidth-4);
  y = clamp(y+height-player.offsetHeight,0,innerHeight-player.offsetHeight-5);
  locate();
}
function locate() {
  player.style.transform = `translate3d(${x}px,${y}px,0)`;
  positionBubble();
}

// Separate the ground approach from a ballistic flight. Exact arrival times also
// let the stairs, weather and scarf scenes coordinate with the same movement.
function place(left, top, instant=false, finish="idle", leap=false) {
  const width = player.offsetWidth;
  const endX = clamp(left,4,innerWidth-width-4);
  const endY = clamp(top,0,innerHeight-player.offsetHeight-5);
  const dx = endX-x, dy = endY-y;
  if (Math.abs(dx)>1) sprite.canvas.style.scale = dx<0 ? "-1 1" : "1 1";
  if (instant || reduced.matches || (Math.hypot(dx,dy)<2 && !leap)) {
    route = null;
    x=endX;
    y=endY;
    vx=vy=0;
    pose=finish;
    locate();
    draw();
    return 0;
  }
  const run = Math.abs(dx)>160;
  const airborne = leap || Math.abs(dy)>5;
  const speed = (run ? 248 : 133)*clamp(width/60,.9,1.5);
  const gravity = 1790;
  const rise = Math.min(Math.max(0,Math.min(y,endY)-4),clamp(width*.85,26,95));
  const up = Math.sqrt(2*(rise+Math.max(0,-dy))/gravity);
  const down = Math.sqrt(2*(rise+Math.max(0,dy))/gravity);
  const flight = airborne ? up+down : 0;
  const duration = Math.max(flight,clamp(Math.abs(dx)/speed,.32,3.5));
  // Take off immediately when leaving a high perch instead of running across open air.
  const airTime = dy>10 ? duration : flight;
  const gravityScale = airTime ? flight/airTime : 1;
  route = {start:performance.now(),startX:x,startY:y,dx,dy,run,finish,
    duration,gravity: gravity*gravityScale**2,up: up/Math.max(gravityScale,.001),flight:airTime,scale:22/width};
  return Math.ceil(duration*1000);
}
function advance(now) {
  if (!route) return;
  const r = route;
  const elapsed = clamp((now-r.start)/1000,0,r.duration);
  const t = elapsed/r.duration;
  const flightTime = elapsed-(r.duration-r.flight);
  const airborne = r.flight>0 && flightTime>=0;
  // Smooth acceleration and braking keep the feet planted at both ends.
  x = r.startX + r.dx*t*t*(3-2*t);
  vx = r.dx*6*t*(1-t)*r.scale/r.duration;
  if (airborne) {
    y = r.startY + r.gravity*flightTime*(flightTime/2-r.up);
    vy = r.gravity*(flightTime-r.up)*r.scale;
    pose = "jump";
  } else {
    vy = 0;
    pose = r.run ? "run" : "walk";
  }
  if (t>=1) {
    if (airborne) body.land(vy);
    pose=r.finish;
    x=r.startX+r.dx;
    y=r.startY+r.dy;
    route=null;
    vx=vy=0;
  }
  locate();
}
let lastTick = 0;
let animation;
function tick(now) {
  animation = requestAnimationFrame(tick);
  const delta = now-lastTick;
  if (delta < 1000/45) return;
  lastTick = now;
  if (pose==="hang") rideRail(now);
  else advance(now);
  const dt = Math.min(.067,delta/1000);
  const steps = Math.ceil(dt*60);
  const current = state();
  for (let i=0;i<steps;i++) body.step(dt/steps,current);
  draw();
}
function resume() {
  cancelAnimationFrame(animation);
  clearTimeout(timer);
  if (document.hidden) return;
  if (reduced.matches) {
    dock();
    return;
  }
  lastTick = performance.now();
  animation = requestAnimationFrame(tick);
  schedule();
}
function speak(message) {
  clearTimeout(silence);
  hint.textContent = message;
  hint.hidden = false;
  bubbleWidth = hint.offsetWidth;
  bubbleHeight = hint.offsetHeight;
  positionBubble();
  expression = "happy";
  draw();
  silence = setTimeout(() => {
    hint.hidden = true;
    expression = "calm";
    draw();
  },2800);
}
function hop() {
  if (!reduced.matches && !route) place(x,y,false,"idle",true);
}
function visit(node, message) {
  clearTimeout(scrollTimer);
  const box = node.getBoundingClientRect();
  if (box.bottom < 0 || box.top > innerHeight) return;
  home = false;
  setSmall(true);
  clearTimeout(arrival);
  const seat = node.matches("button:not(.image-button):not(.demo-preview),.button,.hero-links a");
  const landing = node.closest(".creative-project,.repo-row,.zentor-project,.lab-card");
  const target = seat || node.matches("input") ? node : landing || node;
  const rect = target.getBoundingClientRect();
  const perch = rect.top >= 55;
  const left = rect.left + Math.min(rect.width/2, 78) - 23;
  const top = gallery.open ? Math.max(0,gallery.getBoundingClientRect().top-player.offsetHeight) :
    perch ? rect.top - (seat ? 41 : 48) : Math.min(innerHeight-54,rect.bottom+5);
  const duration = place(left,top,false,seat && perch ? "sit" : "idle",perch);
  hint.hidden = true;
  if (message) arrival = setTimeout(() => speak(message),duration);
}
let lastPerch;
let patrols = 0;
function busy() {
  return document.hidden || reduced.matches || pose==="hang" ||
    player.classList.contains("outdoors") || document.body.classList.contains("eclipse");
}
function schedule(delay=290) {
  clearTimeout(timer);
  if (busy()) return;
  const remaining = route ? route.start+route.duration*1000-performance.now() : 0;
  timer = setTimeout(explore,Math.max(0,remaining)+delay);
}
function explore() {
  if (busy()) return;
  if (route) return schedule();
  if (gallery.open) {
    const box = gallery.getBoundingClientRect();
    const left = box.left+12;
    const right = box.right-player.offsetWidth-12;
    const end = x<(left+right)/2 ? right : left;
    place(end,Math.max(0,box.top-player.offsetHeight),false,"idle",false);
    schedule(180);
    return;
  }
  const now = performance.now();
  const reading = document.activeElement.matches("input,textarea,select,iframe");
  if (!reading && now>=nextTrick) {
    nextTrick = now + 5900 + Math.random()*2700;
    if (performTrick()) {
      schedule(2760);
      return;
    }
  }
  if (!fallen) resetStage();
  patrols++;
  const hero = trail.getBoundingClientRect();
  const onTrail = hero.top>=-10 && hero.bottom<=innerHeight+30;
  if (onTrail && (patrols%4!==0 || reading)) {
    setSmall(false);
    home = true;
    const ground = hero.bottom - (innerWidth<=800 ? 37 : hero.height*.09);
    const width = player.offsetWidth;
    const left = innerWidth>800 ? innerWidth*.42 : 8;
    const right = innerWidth-width-8;
    const distance = (right-left)*(.24+Math.random()*.63);
    const direction = x>(left+right)/2 ? -1 : 1;
    place(clamp(x+direction*distance,left,right),ground-player.offsetHeight,false,"idle",Math.random()<.32);
  } else {
    const ledges = reading ? [] : [...document.querySelectorAll(
      "main .button,.weather,#forecast button,.creative-project,.repo-row,.filter,.hero-links a,.weather-search button,.zentor-project,.skill-row,.lab-card,.contact-nav"
    )].filter(node => {
      const box = node.getBoundingClientRect();
      return node!==lastPerch && box.width && box.top>75 && box.top<innerHeight-25;
    });
    if (ledges.length && (patrols%3!==0 || onTrail)) {
      const target = ledges[Math.floor(Math.random()*ledges.length)];
      lastPerch = target;
      const message = patrols%4===0 ? target.dataset.pip || lines[line++ % lines.length] : "";
      visit(target,message);
    } else {
      home = false;
      setSmall(true);
      const end = x>innerWidth/2 ? .06+Math.random()*.35 : .57+Math.random()*.33;
      place(end*(innerWidth-46),innerHeight-58,false,"idle",Math.random()<.23);
    }
  }
  schedule(route?.finish==="sit" ? 950 : 90+Math.random()*210);
}
function dock() {
  if (gallery.open || pose==="hang" || document.body.classList.contains("eclipse")) return;
  const rect = trail.getBoundingClientRect();
  home = rect.top>=-10 && rect.bottom<=innerHeight+30;
  setSmall(!home);
  if (home) {
    const ground = innerWidth<=800 ? 37 : rect.height*.09;
    place(innerWidth*.72-player.offsetWidth/2,rect.bottom-ground-player.offsetHeight,true);
  } else place(clamp(x,5,innerWidth-52),innerHeight-58,true);
}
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
    if (player.parentElement !== gallery) gallery.append(player);
    visit(document.querySelector("#gallery-title"),message);
  } else visit(node,message || "Hop to it!");
  schedule();
}
document.addEventListener("click", event => {
  const node = event.target.closest(controls);
  if (node?.matches(".orb")) return;
  if (node && !reduced.matches && !node.matches("input")) {
    node.animate([{scale:"1"},{scale:".93",offset:.35},{scale:"1.035",offset:.75},{scale:"1"}],{duration:235});
  }
  if (node?.id === "gallery-close" || pose==="hang") return;
  if (node && !node.matches("input")) react(node);
  else if (!node && !gallery.open && !getSelection().toString() && !reduced.matches) {
    if (pose==="hang" || document.body.classList.contains("eclipse")) return;
    clearTimeout(arrival);
    // A click catches Pip’s attention. His next destination is still his own.
    const width = player.offsetWidth;
    const nearPip = Math.hypot(event.clientX-x-width/2,event.clientY-y-width/2)<width*.75;
    if (nearPip) speak(lines[line++ % lines.length]);
    place(event.clientX-width/2,event.clientY-player.offsetHeight,false,"idle",true);
    schedule(180);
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
window.addEventListener("scroll", () => {
  clearTimeout(scrollTimer);
  clearTimeout(arrival);
  if (pose==="hang" || gallery.open || reduced.matches) return;
  if (home && scrollY>80) {
    hint.hidden = true;
    home = false;
    setSmall(true);
    place(x,innerHeight-58,false,"idle",true);
    schedule();
  }
  scrollTimer = setTimeout(() => {
    if (!route && !player.classList.contains("outdoors")) schedule(60);
  },140);
},{passive:true});
window.addEventListener("resize", () => {
  dock();
  schedule();
});
document.addEventListener("visibilitychange",resume);
reduced.addEventListener("change",resume);
dock();
resume();
