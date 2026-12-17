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
let nextTrick = performance.now() + 4100;
const clamp = (n, min, max) => Math.max(min, Math.min(n, max));
document.body.append(player);

function state() {
  return {vx,vy,pose,expression,scarfLoose,scarfDye,grip,breeze,still:reduced.matches,
    direction: sprite.canvas.style.scale.startsWith("-") ? -1 : 1};
}
let lastPose;
function draw() {
  if (lastPose !== pose) {
    player.style.setProperty("--contact", ["jump","sit","hang","glide","surf"].includes(pose) ? "0" : "1");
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

// Separate the ground approach from a ballistic flight. Exact arrival times also
// let the stairs, weather and scarf scenes coordinate with the same movement.
function place(left, top, instant=false, finish="idle", leap=false, requested=null) {
  const width = player.offsetWidth;
  // Anchor links can leave the previous ledge many screens away. Re-enter
  // through the same edge instead of jumping from an invisible distant point.
  if (!instant) y=clamp(y,-player.offsetHeight-6,innerHeight+6);
  const endX = clamp(left,4,innerWidth-width-4);
  const endY = clamp(top,0,innerHeight-player.offsetHeight-5);
  const surface = chooseLanding(endX,endY,requested);
  const dx = endX-x, dy = endY-y;
  if (Math.abs(dx)>1) sprite.canvas.style.scale = dx<0 ? "-1 1" : "1 1";
  if (instant || reduced.matches || (Math.hypot(dx,dy)<2 && !leap)) {
    route = null;
    x=endX;
    y=endY;
    vx=vy=0;
    useFooting(surface);
    pose=finish;
    locate();
    draw();
    return 0;
  }
  const run = Math.abs(dx)>160;
  const shared = Math.abs(dy)<1 && x>=surface.left && x+width<=surface.right;
  const airborne = leap || !shared;
  if (airborne) useFooting(null);
  else useFooting(surface);
  const speed = (run ? 208 : 116)*clamp(width/60,.9,1.5);
  const gravity = 1280;
  const rise = Math.min(Math.max(0,Math.min(y,endY)-4),clamp(width*.85,26,95));
  const up = Math.sqrt(2*(rise+Math.max(0,-dy))/gravity);
  const down = Math.sqrt(2*(rise+Math.max(0,dy))/gravity);
  const flight = airborne ? up+down : 0;
  const duration = Math.max(flight,clamp(Math.abs(dx)/speed,.48,airborne ? 2.05 : 4.6),
    Math.hypot(dx,dy)/(airborne ? 490 : 300));
  // Take off immediately when leaving a high perch instead of running across open air.
  const airTime = airborne ? duration : 0;
  const gravityScale = airTime ? flight/airTime : 1;
  route = {surface,start:performance.now(),startX:x,startY:y,dx,dy,run,finish,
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
    if (airborne) {
      body.land(vy);
      settleSurface(r.surface,Math.abs(vy));
    }
    useFooting(r.surface);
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
  // Spend frames on movement. Idle breathing only needs twelve samples a second.
  const moving = story || route || pose==="hang" || performing() || breeze;
  if (delta < (moving ? 1000/60-1 : 1000/15-1)) return;
  lastTick = now;
  if (story) animateStory(now);
  else if (pose==="hang") rideRail(now);
  else advance(now);
  const dt = Math.min(.085,delta/1000);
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
  return document.hidden || reduced.matches || touring || story || pose==="hang" ||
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
      performance.now()-lastInput>900 && Math.random()<.31) {
    startRide(now,true);
    return;
  }
  const reading = document.activeElement.matches("input,textarea,select,iframe");
  if (!reading && now>=nextTrick) {
    nextTrick = now + 4900 + Math.random()*4100;
    if (performTrick()) {
      if (!story && !fallen) stuntUntil = performance.now()+3380;
      schedule(3540);
      return;
    }
  }
  if (!fallen) resetStage();
  patrols++;
  const hero = trail.getBoundingClientRect();
  const onTrail = hero.top>=-10 && hero.bottom<=innerHeight+30;
  home = onTrail;
  setSmall(!onTrail || patrols%3===0);
  const width = player.offsetWidth;
  const edges = ledgesInView();
  const choices = edges.filter(edge => edge.node!==lastPerch && !edge.node.matches(":focus"));
  if (onTrail && !player.classList.contains("small")) {
    const ground = hero.bottom - (innerWidth<=800 ? 37 : hero.height*.09);
    const bridge = {left:innerWidth>800 ? innerWidth*.44 : 12,right:innerWidth-15,top:ground};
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
  schedule(route?.finish==="sit" ? 1450 : 320+Math.random()*430);
}
function dock() {
  if (gallery.open || pose==="hang" || document.body.classList.contains("eclipse")) return;
  const rect = trail.getBoundingClientRect();
  home = rect.top>=-10 && rect.bottom<=innerHeight+30;
  setSmall(!home);
  const instant = !lastTick || reduced.matches;
  if (home) {
    const ground = innerWidth<=800 ? 37 : rect.height*.09;
    place(innerWidth*.72-player.offsetWidth/2,rect.bottom-ground-player.offsetHeight,instant);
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
    place(event.clientX-width/2,event.clientY-player.offsetHeight,false,"idle",true);
    schedule(180);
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
