// All illusions are temporary. Original text, links and form values stay in the DOM.
const effects = new Set();
const props = new Set();
let idleSince = performance.now();
let nextFall = 30000;
let deck = [];
let fallen = false;
let nextStory = true;
let trickTimer;
function resetStage() {
  clearTimeout(trickTimer);
  if (scarfLoose && !story && !document.body.classList.contains("eclipse")) {
    scarfLoose = false;
    draw();
  }
  for (const effect of effects) effect.cancel();
  for (const prop of props) prop.remove();
  props.clear();
  effects.clear();
}
function wake(event) {
  if (event && ["scroll","wheel"].includes(event.type) && !fallen) {
    idleSince = performance.now();
    return;
  }
  if (event?.type==="pointerdown" && !fallen && (event.pointerType==="touch" || story)) return;
  stuntUntil = 0;
  fallen = false;
  idleSince = performance.now();
  nextFall = 30000;
  if (props.size || effects.size || trickTimer) {
    resetStage();
    trickTimer = null;
    if (pose === "cast" && !document.body.classList.contains("eclipse")) place(x,y,true);
  }
}
for (const type of ["pointerdown","keydown","scroll","pip-layout","wheel","visibilitychange"]) {
  window.addEventListener(type,wake,{capture:true,passive:true});
}
// Cursor movement restores the text, but incidental movement never interrupts a stunt.
window.addEventListener("pointermove", () => {
  if (fallen) wake();
  else idleSince = performance.now();
},{passive:true});
function animateProp(node,frames,duration,delay=0) {
  const effect = node.animate(frames,{duration,delay,easing:"ease-in-out",fill:"forwards"});
  effects.add(effect);
  return effect;
}
function prop(text,left,top,size=24) {
  const node = document.createElement("span");
  node.setAttribute("aria-hidden","true");
  node.textContent = text;
  Object.assign(node.style,{
    position:"fixed",left:left+"px",top:top+"px",pointerEvents:"none",zIndex:11,
    color:"#ffcf62",font:size+"px/1 Jersey, monospace",textShadow:"2px 2px #26143f"
  });
  document.body.append(node);
  props.add(node);
  return node;
}
function visible(selector) {
  return [...document.querySelectorAll(selector)].filter(node => {
    const rect = node.getBoundingClientRect();
    return rect.top > 10 && rect.bottom < innerHeight-10 && rect.width > 0;
  });
}
function supportInPlace() {
  if (footing?.node) useFooting(makeStep(x+player.offsetWidth/2,y+player.offsetHeight));
}
function tumble() {
  const blocks = visible("h1,h2,h3,p,.eyebrow,.repo-info a,.project-meta,.hero-links a,nav a,button:not(#player),.skill-row span,li,.text-link,.wordmark");
  const seen = new Set();
  for (const block of blocks) {
    if (block.closest("#player,dialog") || [...seen].some(parent => parent.contains(block))) continue;
    const walker = document.createTreeWalker(block,NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    let text;
    while ((text = walker.nextNode()) && props.size < 150) {
      const style = getComputedStyle(text.parentElement);
      for (const match of text.data.matchAll(/\S+/g)) {
        range.setStart(text,match.index);
        range.setEnd(text,match.index+match[0].length);
        const box = range.getBoundingClientRect();
        if (!box.width || props.size >= 150) continue;
        const piece = prop(match[0],box.left,box.top);
        Object.assign(piece.style,{font:style.font,color:style.color,lineHeight:box.height+"px",whiteSpace:"nowrap",textShadow:style.textShadow});
        const drop = innerHeight-box.bottom-Math.random()*42;
        animateProp(piece,[
          {transform:"translateY(0)",easing:"ease-in"},
          {transform:"translateY("+drop+"px)",offset:.72},
          {transform:"translateY("+(drop-18)+"px)",offset:.85},
          {transform:"translateY("+drop+"px) rotate("+(Math.random()*26-13)+"deg)"}
        ],1050,Math.random()*450);
      }
    }
    seen.add(block);
    animateProp(block,[{opacity:0},{opacity:0}],1);
    if (props.size >= 150) break;
  }
  speak("Uh… gravity slipped.");
}
function staircase() {
  setSmall(true);
  const direction = x < innerWidth/2 ? 1 : -1;
  const start = clamp(x,8,innerWidth-55);
  const base = clamp(y,165,innerHeight-68);
  place(start,base,true);
  speak("Stairs? I know a spell.");
  function step(i) {
    const left = start + direction*i*Math.min(34,innerWidth/11);
    const top = base-i*32;
    const stair = prop("",left,top+48);
    stair.className = "pip-step";
    animateProp(stair,[{scale:"0",rotate:"-15deg"},{scale:"1",rotate:"0deg"}],220);
    place(left,top,false,i===4?"sit":"idle",true);
    if (i<4) trickTimer = setTimeout(() => step(i+1),510);
  }
  step(1);
}
function carry(button) {
  const box = button.getBoundingClientRect();
  const dx = box.left > innerWidth/2 ? -58 : 58;
  setSmall(true);
  const start = clamp(box.left+box.width/2-23,4,innerWidth-54);
  const duration = place(start,box.top-46,false,"idle",true);
  trickTimer = setTimeout(() => {
    speak("Borrowing this!");
    animateProp(button,[{translate:"0 0"},{translate:dx+"px -28px",rotate:"4deg",offset:.35},{translate:dx+"px -28px",offset:.7},{translate:"0 0"}],1800);
    place(start+dx,box.top-74);
    trickTimer = setTimeout(() => place(start,box.top-46,false,"sit"),1200);
  },duration);
}
const acrobatics = {
  somersault:["0 0 0","0 -65 180","0 0 360"],
  cartwheel:["0 0 0","35 -22 90","65 0 180","35 -22 90","0 0 0"],
  moonwalk:["0 0 0","-25 -3 6","-50 0 -4","-75 -5 6","0 0 0"],
  handstand:["0 0 0","0 -25 180","0 0 180","0 -22 180","0 0 360"],
  wobble:["0 0 0","0 0 -22","0 0 18","0 0 -12","0 0 0"],
  rocket:["0 0 0","0 5 0","0 -140 0","0 -125 5","0 0 0"],
  nap:["0 0 0","0 0 85","0 0 85","0 0 85","0 0 0"],
  dodge:["0 0 0","-45 0 -30","40 0 25","0 0 0"],
  bounce:["0 0 0","0 -84 0","0 0 0","0 -40 0","0 0 0","0 -14 0","0 0 0"],
  dance:["0 0 0","-15 -14 -14","0 0 0","15 -14 14","0 0 0","0 -28 360","0 0 360"]
};
const spells = {
  fireflies:["✦","#ffdc54","orbit"], bubbles:["○","#6deaff","rise"],
  snow:["❄","#d0faff","fall"], coins:["$","#ffbf40","fountain"],
  hearts:["♥","#ff6482","rise"], meteor:["☄","#ff8855","fall"],
  confetti:["▪","#ff68bd","fountain"], music:["♫","#84f2dc","wave"],
  binary:["01","#8dff85","fall"], leaves:["❧","#9fce48","wave"],
  satellites:["◆","#d3a2ff","orbit"], lightning:["ϟ","#fff583","burst"],
  fireworks:["✳","#ff8bc2","burst"], portal:["◈","#75dbff","spiral"],
  sleep:["Z","#cac6ff","rise"], sparks:["+","#ffb349","spiral"],
  comets:["★","#ffd776","wave"], magic:["✧","#e28eff","burst"],
  rain:["╱","#8de0ff","fall"], dust:["·","#fff3bc","orbit"]
};
function cast(name) {
  const [symbol,color,path] = spells[name];
  const cx = x+player.offsetWidth/2, cy = y+15;
  pose = "cast";
  draw();
  for (let i=0;i<12;i++) {
    const particle = prop(symbol,cx,cy,15+i%4*4);
    particle.style.color = color;
    const frames = [];
    for (let j=0;j<=20;j++) {
      const t = j/20, angle = i*Math.PI/6+t*Math.PI*2;
      const radius = path==="spiral" ? 90*t : 42;
      let dx = radius*Math.cos(angle), dy = radius*Math.sin(angle);
      if (path==="rise") { dx = (i-6)*8+12*Math.sin(angle); dy = -125*t; }
      if (path==="fall") { dx = (i-6)*15-28*t; dy = -155+185*t; }
      if (path==="wave") { dx = (cx>innerWidth/2?-1:1)*145*t; dy = 20*Math.sin(angle)-36*t; }
      if (path==="burst") { dx = Math.cos(i*Math.PI/6)*98*t; dy = Math.sin(i*Math.PI/6)*98*t; }
      if (path==="fountain") { dx = (i-6)*19*t; dy = -360*t*(1-t); }
      frames.push({transform:`translate(${dx}px,${dy}px)`,opacity:Math.min(1,6*t,6*(1-t))});
    }
    animateProp(particle,frames,1550,i*65);
  }
}
function performTrick() {
  if (pose === "hang" || document.getSelection().toString()) return false;
  if (fallen && performance.now()-idleSince < 40000) return false;
  fallen = false;
  if (visible(".orb").length && performance.now() > eclipseReady) {
    eclipse();
    return true;
  }
  resetStage();
  if (performance.now()-idleSince > nextFall) {
    supportInPlace();
    nextFall += 90000;
    fallen = true;
    tumble();
    return true;
  }
  if (nextStory) {
    nextStory = false;
    startStory();
    return true;
  }
  nextStory = Math.random()<.74;
  if (!deck.length) {
    deck = [...Object.keys(acrobatics),...Object.keys(spells),"carry","spotlight","forecast","gust","stairs"];
    for (let i=deck.length-1;i>0;i--) {
      const j = Math.floor(Math.random()*(i+1));
      [deck[i],deck[j]] = [deck[j],deck[i]];
    }

  }
  const trick = deck.pop();
  const button = visible("main button:not(.image-button,.demo-preview),.hero-links a,.contact-nav")[0];
  if (trick==="gust") gust();
  else if (trick==="stairs") staircase();
  else if (trick==="carry" && button) carry(button);
  else if (trick==="spotlight" && button) {
    animateProp(button,[{outline:"0 solid transparent"},{outline:"5px solid #ffad42"},{outline:"0 solid transparent"}],1600);
    visit(button,"Shiny!");
  } else if (trick==="forecast" && visible("#forecast button").length) {
    const days = visible("#forecast button");
    days[Math.floor(Math.random()*days.length)].click();
  } else if (acrobatics[trick]) {
    animateProp(sprite.canvas,acrobatics[trick].map(value => {
      const [dx,dy,rotation] = value.split(" ");
      return {transform:`translate(${dx}px,${dy}px) rotate(${rotation}deg)`};
    }),1550);
  } else cast(spells[trick] ? trick : "fireflies");
  return true;
}

function gust() {
  setSmall(true);
  const sign = x > innerWidth/2 ? -1 : 1;
  const end = sign > 0 ? innerWidth - 66 : 14;
  const distance = end-x;
  const ground = clamp(y,90,innerHeight-60);
  place(x,ground,true);
  scarfLoose = true;
  draw();
  speak("Hey! My speed scarf!");
  const scarf = prop("",x+10,ground+23);
  scarf.innerHTML = '<b></b><b></b><b></b><b></b><b></b>';
  scarf.style.display = "flex";
  for (const [i,fold] of [...scarf.children].entries()) {
    fold.style.cssText = "width:7px;height:8px;background:"+scarfDye[1]+";border-bottom:3px solid "+scarfDye[0];
    animateProp(fold,Array.from({length:24},(_,j)=>({translate:"0 "+Math.sin(j-i)*5+"px"})),2150);
  }
  animateProp(scarf,[
    {transform:"translate(0,0)"},{transform:`translate(${distance*.38}px,-82px) rotate(-14deg)`},
    {transform:`translate(${distance*.81}px,-30px) rotate(22deg)`},
    {transform:`translate(${distance}px,0)`}
  ],2050);
  for (let i=0;i<6;i++) {
    const breeze = prop("────",x,ground+12-i*14);
    breeze.style.color = "#bcf4ff";
    animateProp(breeze,[{opacity:0},{opacity:.85,offset:.25},{translate:distance+"px 0",opacity:0}],920,i*80);
  }
  trickTimer = setTimeout(() => {
    const duration = place(end,ground);
    trickTimer = setTimeout(() => {
      resetStage();
      speak("Got it. Speed restored!");
      hop();
    },Math.max(duration,1300));
  },800);
}
// Only user scrolling starts a ride. Anchor navigation and focus changes must finish normally.
const stopLines = ["Wait! I’m watching this.", "Hang on, I like this bit!", "One second. Nearly got it!"];
const slideLines = ["Express lane!", "Wheee! No stairs!", "Next stop, the bottom!"];
const rail = document.createElement("div");
rail.className = "pip-rail";
rail.setAttribute("aria-hidden","true");
const slider = document.createElement("span");
rail.append(slider);
let ride = null;
let rideCount = 0;
let rescue;
let cooldown = 0;
let previousY = scrollY;
let lastInput = -Infinity;
let lastWheel = -Infinity;

let direction = 0;


function releaseGrip() {
  if (!ride) return;
  clearTimeout(rescue);
  document.documentElement.classList.remove("pip-braking");
  window.removeEventListener("wheel",brakeWheel,true);
  rail.remove();
  player.classList.remove("on-rail");
  hint.hidden = true;
  ride = null;
  pose = "idle";
  grip = 0;
  vx = vy = 0;

  previousY = scrollY;
  cooldown = performance.now()+3400;
  place(x-Math.min(innerWidth*.33,195),innerHeight-58,false,"idle",true);
  schedule();
}

function rideRail(now) {
  const {start,fromX,fromY,top,bottom,right,brake} = ride;
  const elapsed = Math.max(0,now-start);
  const leap = Math.min(1,elapsed/310);
  const reach = 1-(1-leap)**3;
  const descent = clamp((elapsed-(brake ? 1140 : 410))/1120,0,1);
  const slide = descent*descent*(2-descent);
  x = fromX + (right-fromX)*reach;
  y = fromY + (top-fromY)*reach - Math.min(60,fromY,top)*4*leap*(1-leap) + (bottom-top)*slide;
  vy = descent===1 ? 0 : (bottom-top)*(4*descent-3*descent*descent)*.42;
  if (brake && elapsed>1140 && grip===1) {
    document.documentElement.classList.remove("pip-braking");
    window.removeEventListener("wheel",brakeWheel,true);
    ride.brake=false;
    ride.start+=730;
  }
  grip = leap===1 ? (ride.brake ? 1 : 2) : 0;
  slider.style.transform = "translateY("+Math.round(top+slide*(bottom-top)-2)+"px)";
  locate();
}
function startRide(now,selfLaunch=false) {
  if (busy() || gallery.open || performing() || ride) return;
  const brake = !selfLaunch && !matchMedia("(pointer:coarse)").matches && Math.random()<.42;
  const lines = brake ? stopLines : slideLines;
  const message = lines[rideCount%lines.length];
  rideCount++;
  resetStage();
  clearTimeout(timer);
  clearTimeout(arrival);
  clearTimeout(scrollTimer);
  home = false;
  setSmall(true);
  route = null;
  useFooting(null);
  vx = vy = 0;
  pose = "hang";
  grip = 0;
  sprite.canvas.style.scale = "1";
  const root = document.documentElement;
  const bottom = Math.max(12,innerHeight-player.offsetHeight-18);
  const progress = scrollY/Math.max(1,root.scrollHeight-innerHeight);
  const top = selfLaunch ? clamp(y,15,bottom*.3) : brake ? clamp(progress*bottom,58,Math.max(58,bottom*.38)) : Math.min(70,bottom*.14);
  rail.classList.toggle("brake",brake);
  document.body.append(rail);
  player.classList.add("on-rail");
  if (brake) {
    root.classList.add("pip-braking");
    window.addEventListener("wheel",brakeWheel,{passive:false,capture:true});
  }
  const right = rail.getBoundingClientRect().left + rail.offsetWidth/2 - player.offsetWidth;
  ride = {start:now,fromX:clamp(x,0,right),fromY:clamp(y,-48,innerHeight),top,bottom,right,brake};
  rescue = setTimeout(releaseGrip,brake ? 2430 : 1710);
  speak(message);
}
function noteScrollInput() {
  lastInput = performance.now();
}
function brakeWheel(event) {
  if (event.ctrlKey || !event.deltaY) return;
  const now = performance.now();
  const newGesture = now-lastWheel>135 || Math.sign(event.deltaY)!==direction;
  lastWheel = now;
  if (!newGesture) return;
  // The browser had already selected a locked scroller when this gesture began.
  if (event.cancelable) event.preventDefault();
  releaseGrip();
  const unit = event.deltaMode===1 ? 16 : event.deltaMode===2 ? innerHeight : 1;
  window.scrollBy({top:event.deltaY*unit,behavior:"instant"});
}
window.addEventListener("wheel", event => {
  if (event.ctrlKey || !event.deltaY) return;
  noteScrollInput();
  if (!ride) lastWheel = lastInput;
},{passive:true,capture:true});
window.addEventListener("touchstart",noteScrollInput,{passive:true,capture:true});
window.addEventListener("touchmove",noteScrollInput,{passive:true,capture:true});
window.addEventListener("pointerdown", event => {
  if (ride?.brake || event.pointerType!=="touch") releaseGrip();
  if (event.clientX>=document.documentElement.clientWidth) noteScrollInput();
},{capture:true,passive:true});
window.addEventListener("keydown", event => {
  releaseGrip();
  if (["PageDown","PageUp","ArrowDown","ArrowUp"," "].includes(event.key)) noteScrollInput();
  else lastInput = -Infinity;
},true);
for (const type of ["pip-layout","blur","pagehide","visibilitychange"]) {
  window.addEventListener(type,releaseGrip,true);
}
reduced.addEventListener("change",releaseGrip);
document.addEventListener("click", event => {
  if (event.target.closest(controls)) {
    lastInput = -Infinity;
    releaseGrip();
  }
},true);
window.addEventListener("scroll", () => {
  const now = performance.now();
  const delta = scrollY-previousY;
  previousY = scrollY;
  if (!delta || ride || touring || gallery.open || reduced.matches || document.hidden) return;
  if (eclipseController || performing() || performanceEffect) {
    // When the page moves away during a stunt, weave a substitute under his boots.
    supportInPlace();
    return;
  }
  clearTimeout(arrival);
  direction = Math.sign(delta);
  followSurface(delta);
  const behind = delta>0 ? y+player.offsetHeight < -24 : y>innerHeight+24;
  if (!behind) return;
  if (now-lastInput<=950 && now>=cooldown &&
      !document.activeElement.matches("input,textarea,select,iframe")) {
    startRide(now);
  } else {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      if (!busy() && !performing() && !gallery.open && (y+player.offsetHeight<0 || y>innerHeight)) {
        dock();
        schedule();
      }
    },220);
  }
},{passive:true});
const sun = document.querySelector(".orb");
let eclipseReady = 0;
let eclipseController;
function restoreLight() {
  if (!eclipseController) return;
  eclipseController.abort();
  eclipseController = null;
  document.body.classList.remove("eclipse");
  document.querySelectorAll(".eclipse-veil,.eclipse-cloth").forEach(node => node.remove());
  scarfLoose = false;
  hint.hidden = true;
  dock();
  schedule();
}
async function eclipse() {
  if (eclipseController || gallery.open || story) return;
  releaseGrip();
  resetStage();
  clearTimeout(timer);
  clearTimeout(arrival);
  clearTimeout(scrollTimer);
  eclipseReady = performance.now()+75000;
  eclipseController = new AbortController();
  const {signal} = eclipseController;
  document.body.classList.add("eclipse");
  const box = sun.getBoundingClientRect();
  setSmall(true);
  const duration = place(box.left-46,box.top+box.height/2-24,false,"idle",true);
  speak(weather.classList.contains("night") ? "Moon blanket?" : "Too bright? I’ve got this.");
  const pause = ms => new Promise(resolve => setTimeout(resolve,ms));
  await pause(duration+220);
  if (signal.aborted) return;
  sprite.canvas.style.scale = "1";
  pose = "cast";
  scarfLoose = true;
  draw();
  const veil = document.createElement("div");
  const cloth = document.createElement("div");
  veil.className = "eclipse-veil";
  cloth.className = "eclipse-cloth";
  Object.assign(cloth.style,{left:box.left-12+"px",top:box.top-5+"px",width:box.width+20+"px",height:box.height+10+"px"});
  document.body.append(veil,cloth);
  cloth.style.background = "linear-gradient("+scarfDye[1]+" 0 25%,"+scarfDye[0]+" 25% 82%,"+scarfDye[1]+" 82%)";
  const stretch = [{transform:"scale(.04,.09)"},{transform:"scale(1,.12)",offset:.54},{transform:"scale(1,1)"}];
  const dim = [{opacity:0},{opacity:.03,offset:.58},{opacity:.97}];
  const speed = reduced.matches ? 1 : 850;
  cloth.animate(stretch,{duration:speed,fill:"both"});
  veil.animate(dim,{duration:speed,fill:"both"});
  hint.hidden = true;
  await pause(speed+220);
  if (signal.aborted) return;
  speak("Oops!");
  expression = "surprised";
  draw();
  await pause(1050);
  if (signal.aborted) return;
  for (const node of [cloth,veil]) node.getAnimations().forEach(animation => animation.reverse());
  await pause(speed+40);
  if (signal.aborted) return;
  restoreLight();
  speak("All yours, sky.");
}
sun.addEventListener("click",eclipse);
for (const type of ["pointerdown","keydown","scroll","pip-layout","visibilitychange"]) {
  window.addEventListener(type,restoreLight,{capture:true,passive:true});
}

function signalGlitch() {
  if (document.hidden || touring || reduced.matches || gallery.open || fallen || eclipseController || performing() ||
      player.classList.contains("outdoors") || document.activeElement.matches("input,textarea,select") ||
      getSelection().toString()) return;
  const targets = visible("main h1,main h2,main h3,.eyebrow,.repo-info a,.intro-line,.skill-row h3");
  if (!targets.length) return;
  const target = targets[Math.floor(Math.random()*targets.length)];
  const split = "drop-shadow(-3px 0 #00e5fa) drop-shadow(3px 0 #ff2868)";
  const frames = [
    {filter:"none",translate:"0 0"},
    {filter:split,translate:"-3px 0"},
    {filter:split,translate:"4px 1px",clipPath:"inset(0 0 18% 0)"},
    {filter:"none",translate:"0 0"},
    {filter:split,translate:"-2px 0",clipPath:"inset(12% 0 0 0)"},
    {filter:"none",translate:"0 0"}
  ];
  target.animate(frames,{duration:370,easing:"steps(6,end)"});
  sprite.canvas.animate(frames,{duration:320,delay:80,easing:"steps(6,end)"});
}
function scheduleGlitch() {
  setTimeout(() => {
    signalGlitch();
    scheduleGlitch();
  },14000+Math.random()*23000);
}
scheduleGlitch();
