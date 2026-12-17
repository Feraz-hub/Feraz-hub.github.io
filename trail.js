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
let scarfDye = ["#c62c42","#ff7334"];
let story = null;
let touring = false;
let layoutWidth = innerWidth;
let stuntUntil = 0;
function performing() {
  return story || performance.now() < stuntUntil;
}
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
  const suspended=footing && !footing.node && !player.classList.contains("outdoors") && !scarfLoose && !["jump","cling","glide","hang","drive"].includes(pose);
  return {vx,vy,pose,expression,look:lookDirection(),suspended,scarfLoose,scarfDye,grip,breeze,still:reduced.matches,
    direction: sprite.canvas.style.scale.startsWith("-") ? -1 : 1};
}
let lastPose;
function draw() {
  if (lastPose !== pose) {
    player.style.setProperty("--contact", ["jump","sit","hang","cling","glide","surf"].includes(pose) ? "0" : "1");
    lastPose = pose;
  }
  body.paint(state());
}
let bubbleWidth = 0, bubbleHeight = 0;
function positionBubble() {
  if (hint.hidden) return;
  const center = x + (story?.width || player.offsetWidth)/2;
  hint.style.left = clamp(center,bubbleWidth/2+6,innerWidth-bubbleWidth/2-6)-x+"px";
  hint.classList.toggle("below", y < bubbleHeight + 22);
}
function setSmall(small) {
  if (small === player.classList.contains("small")) return;
  const width = player.offsetWidth;
  const height = player.offsetHeight;
  player.classList.toggle("small",small);
  if (!reduced.matches && width) {
    // Scale the drawing around the soles, never the fixed-position translation.
    sprite.canvas.animate([{transform:"scale("+width/player.offsetWidth+")"},{transform:"scale(1)"}],
      {duration:480,easing:"ease-in-out"});
  }
  x = clamp(x+(width-player.offsetWidth)/2,4,innerWidth-player.offsetWidth-4);
  y += height-player.offsetHeight;
  locate();
}
function locate() {
  player.style.transform = `translate3d(${x}px,${y}px,0)`;
  positionBubble();
}

let pressure=0, economy=false;
let lastTick = 0;
let animation, physicsDebt=0;
function tick(now) {
  // Some mobile WebViews update the media query before the change event.
  if (reduced.matches) {
    endWeatherShow();
    endStory();
    stopTour();
    releaseGrip();
    restoreLight();
    resetStage();
    resume();
    return;
  }
  animation = requestAnimationFrame(tick);
  const delta = now-lastTick;
  // Spend frames on movement, use a lower cadence for quiet breathing.
  const moving = story || route || pose==="hang" || performing() || breeze || touring;
  if (moving && delta>48 && delta<240) pressure=Math.min(45,pressure+3);
  else if (delta<40) pressure=Math.max(0,pressure-.2);
  if (pressure>27) economy=true;
  if (pressure<4) economy=false;
  if (delta < (moving ? 1000/(economy?30:60)-1 : 1000/15-1)) return;
  lastTick = now;
  if (story) animateStory(now);
  else if (pose==="hang") rideRail(now);
  else advance(now);
  // Fixed simulation steps keep cloth and feet consistent at 30, 60 or 120 Hz.
  physicsDebt+=Math.min(.1,delta/1000);
  const current=state();
  while(physicsDebt>=1/90) {
    body.step(1/90,current);
    physicsDebt-=1/90;
  }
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
  },clamp(1250+message.length*61,3050,6200));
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
  const surface = ledgesInView().find(edge => edge.node===(gallery.open ? gallery : target));
  const duration = surface ? goToLedge(surface,seat ? "sit" : "idle") :
    place(box.left+Math.min(76,box.width/2)-23,box.top>=54 ? box.top-48 : box.bottom+5,false,"idle",true);
  hint.hidden = true;
  if (message) arrival = setTimeout(() => speak(message),duration);
}
let lastPerch;
let patrols = 0;
function busy() {
  return document.hidden || reduced.matches || document.querySelector("#atlas[open]") || touring || story || pose==="hang" ||
    player.classList.contains("outdoors") || document.body.classList.contains("eclipse");
}
function schedule(delay=1050) {
  clearTimeout(timer);
  if (busy()) return;
  const remaining = route ? route.start+route.duration*1000-performance.now() : 0;
  timer = setTimeout(explore,Math.max(0,remaining)+delay);
}
function explore() {
  if (busy()) return;
  if (route) return schedule();
  if (performance.now()-lastInput<290) return schedule(350);
  if (y+player.offsetHeight<0 || y>innerHeight) {
    if (performance.now()<lastInput+300) return schedule(330);
    dock();
    return schedule();
  }
  if (gallery.open) {
    const edge = ledgesInView()[0];
    if (edge) goToLedge(edge);
    else place(x<innerWidth/2 ? innerWidth-75 : 20,5);
    schedule(180);
    return;
  }
  const now = performance.now();
  if (y<innerHeight*.24 && now>cooldown && !performing() && !fallen &&
      performance.now()-lastInput>900 && Math.random()<.13) {
    startRide(now,true);
    return;
  }
  const reading = document.activeElement.matches("input,textarea,select,iframe");
  if (!reading && now>=nextTrick) {
    nextTrick = now + 11200 + Math.random()*6500;
    if (performTrick()) {
      if (!story && !fallen) stuntUntil = performance.now()+3380;
      schedule(5050);
      return;
    }
  }
  if (!fallen) resetStage();
  patrols++;
  const hero = trail.getBoundingClientRect();
  const onTrail = hero.top>=-10 && hero.bottom<=innerHeight+30;
  home = onTrail;
  setSmall(!onTrail || (patrols>2 && patrols%7!==0));
  const width = player.offsetWidth;
  const edges = ledgesInView();
  const choices = edges.filter(edge => edge.node!==lastPerch && !edge.node.matches(":focus"));
  if (onTrail && !player.classList.contains("small")) {
    const ground = hero.bottom - (innerWidth<=800 ? 37 : hero.height*.09);
    const bridge = {node:trail,left:innerWidth>800 ? innerWidth*.44 : 12,right:innerWidth-15,top:ground};
    goToLedge(bridge);
  } else if (choices.length && !reading && !fallen) {
    const edge = choices[Math.floor(Math.random()*choices.length)];
    lastPerch = edge.node;
    const seat = edge.node.matches("button,.button") && Math.random()<.55;
    const duration = goToLedge(edge,seat ? "sit" : "idle");
    if (patrols%5===0) {
      arrival = setTimeout(() => speak(edge.node.dataset.pip || lines[line++%lines.length]),duration);
    }
  } else {
    const left = x>innerWidth/2 ? 12 : innerWidth-width-12;
    place(left,innerHeight-player.offsetHeight-14);
  }
  schedule(route?.finish==="sit" ? 3500+Math.random()*2000 : 1600+Math.random()*1900);
}
function dock() {
  if (gallery.open || pose==="hang" || document.body.classList.contains("eclipse")) return;
  const rect = trail.getBoundingClientRect();
  home = rect.top>=-10 && rect.bottom<=innerHeight+30;
  setSmall(!home);
  const instant = !lastTick || reduced.matches;
  if (home) {
    const ground = innerWidth<=800 ? 37 : rect.height*.09;
    place(innerWidth*.72-player.offsetWidth/2,rect.bottom-ground-player.offsetHeight,instant,"idle",false,{node:trail,left:0,right:innerWidth,top:rect.bottom-ground});
  } else place(clamp(x,5,innerWidth-52),innerHeight-58,instant);
}
function react(node) {
  if (node.matches(".filter:not(.pip-missing)") && !busy() && !gallery.open && Math.random()<.48) {
    startAntic(node,pick(buttonGames.filter(name => name!==lastGame)));
    return;
  }
  let message = chatter[node.id];
  if (node.matches("[data-filter]")) message = "Tracking " + node.textContent.trim() + "!";
  if (node.matches("[data-gallery]")) message = node.dataset.gallery === "crash" ? "Duck! Flying bricks!" : "Dibs on the gold!";
  if (node.closest(".zentor-project")) message = "Present, sir!";
  if (node.closest(".repo-row")) message = node.closest(".repo-row").dataset.pip;
  if (node.matches("[href*='github.com']")) message ||= "Pack a spare branch.";
  if (node.matches("[href^='mailto']")) message = "Postcard time!";
  if (node.matches("[href^='#']")) message = "Race you there!";
  if (node.closest("#attendance-form") && node.matches("button")) {
    const plan=document.querySelector("#attendance-result strong")?.textContent||"";
    message=plan.startsWith("You can miss ") && !plan.includes("miss 0 ") ? "A free day! Pack a picnic." : "Every class counts.";
    if(message.startsWith("A free"))mind.queue("supper","I brought the picnic.");
  }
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
  if (node?.matches(".orb,#map-open,.thread") || event.target.closest("#atlas") || document.querySelector("#atlas[open]")) return;
  if (node && !reduced.matches && !node.matches("input")) {
    node.animate([{scale:"1"},{scale:".93",offset:.35},{scale:"1.035",offset:.75},{scale:"1"}],{duration:295});
  }
  if (node?.id === "gallery-close" || pose==="hang" || performing()) return;
  if (node && !node.matches("input")) react(node);
  else if (!node && !gallery.open && !getSelection().toString() && !reduced.matches) {
    if (pose==="hang" || document.body.classList.contains("eclipse")) return;
    clearTimeout(arrival);
    // A click catches Pip’s attention. His next destination is still his own.
    const width = player.offsetWidth;
    const nearPip = Math.hypot(event.clientX-x-width/2,event.clientY-y-width/2)<width*.75;
    if (nearPip) speak(lines[line++ % lines.length]);
    lookAt(event.clientX,event.clientY);
  }
});
document.addEventListener("focusin", event => {
  if (event.target.matches("input,textarea,select")) {
    if (story) endStory();
    react(event.target);
  }
});
document.addEventListener("change", event => {
  if (!event.target.matches("input")) return;
  if (event.target.type === "color") {
    scarfDye=[document.querySelector("#text-color").value,document.querySelector("#bg-color").value];
    speak("New threads! "+document.querySelector("#contrast-result strong").textContent);
  }
  else if (event.target.id === "repo-search") speak(document.querySelectorAll(".repo-row").length + " finds!");
  else speak("Got it. Next number?");
});
gallery.addEventListener("close", () => {
  clearTimeout(arrival);
  document.body.append(player);
  dock();
  schedule();
});
window.addEventListener("resize", () => {
  // Mobile browser chrome changes height throughout a swipe. Only reflow on width changes.
  if (layoutWidth===innerWidth && matchMedia("(pointer:coarse)").matches) return;
  layoutWidth=innerWidth;
  window.dispatchEvent(new Event("pip-layout"));
  dock();
  schedule();
});
document.addEventListener("visibilitychange",resume);
reduced.addEventListener("change",resume);
