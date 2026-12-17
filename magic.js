// Short, self-contained scenes use the same moving body, scarf palette and footholds as roaming.
const dyes = [
  ["#c62c42","#ff7334"], ["#3164c8","#62eeff"], ["#8a38b9","#ff89ef"],
  ["#15846c","#abff7d"], ["#ce5b19","#ffdf52"]
];
const pick = items => items[Math.floor(Math.random()*items.length)];
const magicLayer = document.createElement("canvas");
magicLayer.id = "pip-magic";
magicLayer.setAttribute("aria-hidden","true");
const art = magicLayer.getContext("2d");
let stories = [];
let lastStory;
let thawTimer;

function chooseStory() {
  if (!stories.length) {
    stories = ["frost","fire","glide","carpet","hatch","garden","slip","cook","arcade","sling","hook","hoops","football","grow","drive","hero"];
    for (let i=stories.length-1;i>0;i--) {
      const j = Math.floor(Math.random()*(i+1));
      [stories[i],stories[j]] = [stories[j],stories[i]];
    }
    if (!lastStory) {
      const first = stories.indexOf(pick(["fire","frost","carpet","glide"]));
      stories.push(stories.splice(first,1)[0]);
    } else if (stories.at(-1)===lastStory) stories.reverse();
  }
  const nearby = visible(".hero-links .button,.filter,#forecast button");
  if (nearby.length && stories.includes("grow") && Math.random()<.44) {
    stories.splice(stories.indexOf("grow"),1);
    return "grow";
  }
  const arcade = document.querySelector("#repositories").getBoundingClientRect();
  if (arcade.top < innerHeight && arcade.bottom > 0 && stories.includes("arcade") && Math.random()<.7) {
    stories.splice(stories.indexOf("arcade"),1);
    return "arcade";
  }
  return stories.pop();
}
function startStory(kind=chooseStory(), mishap=Math.random()<.78) {
  if (busy() || gallery.open) return;
  const plant = kind==="grow" && pick(visible(".hero-links .button,.filter,#forecast button").filter(b => b.getBoundingClientRect().top>110));
  if (kind==="grow" && !plant) kind="garden";
  resetStage();
  clearTimeout(arrival);
  clearTimeout(timer);
  clearTimeout(scrollTimer);
  clearTimeout(silence);
  lastStory = kind;
  route = null;
  vx=vy=0;
  home=false;

  if (plant) {
    setSmall(true);
    const box=plant.getBoundingClientRect();
    place(box.left>innerWidth/2 ? box.left-50 : box.right+4,box.top-40,true);
  }
  const width=player.offsetWidth, height=player.offsetHeight;
  if (kind!=="heist" && (y<80 || y>innerHeight-height-10 || x<8 || x>innerWidth-width-8)) {
    place(clamp(x,10,innerWidth-width-10),clamp(y,95,innerHeight-height-16),true);
  }
  const dir = plant ? (plant.getBoundingClientRect().left<x ? -1:1) : x+width/2<innerWidth/2 ? 1 : -1;
  sprite.canvas.style.scale = dir<0 ? "-1 1" : "1 1";
  const full = kind==="frost" || kind==="fire";
  const flying = kind==="glide" || kind==="carpet";
  const cols = flying ? 70 : 128;
  magicLayer.width = full ? Math.ceil(innerWidth/2) : cols;
  magicLayer.height = full ? Math.ceil(innerHeight/2) : 80;
  magicLayer.style.width = full ? "100%" : width*cols/22+"px";
  magicLayer.style.height = full ? "100%" : width*80/22+"px";
  magicLayer.style.transform = "none";
  document.body.append(magicLayer);
  player.classList.add("casting");
  const dye = pick(dyes.filter(pair => pair[0]!==scarfDye[0]));
  story = {kind,start:performance.now(),left:x,top:y,dir,width,height,mishap,dye,
    lastCue:"",full,plant,animations:[]};
  if (!footing) useFooting(makeStep(x+width/2,y+height));
  pose = "cast";
  hint.hidden = true;
  expression = "calm";
}
function say(id,text,mood="happy") {
  if (story.lastCue===id) return;
  story.lastCue=id;
  speak(text);
  expression=mood;
}
function thaw() {
  clearTimeout(thawTimer);
  document.documentElement.classList.remove("frosted");
}
function endStory() {
  if (!story) return;
  thaw();
  magicLayer.remove();
  player.classList.remove("casting");
  sprite.canvas.style.rotate="";
  sprite.canvas.style.scale = story.dir<0 ? "-1 1" : "1 1";
  sprite.canvas.style.transformOrigin="";
  for (const effect of story.animations) effect.cancel();
  if (story.loot) story.loot.remove();
  if (story.kind==="heist" && !story.loot && stolen) {
    clearTimeout(stolen.timerId);
    stolen = null;
  }
  story = null;
  scarfLoose = false;
  pose = "idle";
  expression = "calm";
  hint.hidden = true;
  vx=vy=0;
  if (!footing) useFooting(makeStep(x+player.offsetWidth/2,y+player.offsetHeight));
  if (x<0 || x>innerWidth-player.offsetWidth || y<0 || y>innerHeight-player.offsetHeight) dock();
  nextTrick = performance.now()+3100+Math.random()*3800;
  cooldown = performance.now()+1100;
  draw();
  schedule(220);
}
function pixel(color,left,top,w=1,h=1) {
  art.fillStyle=color;
  art.fillRect(Math.round(left),Math.round(top),w,h);
}
function burst(cx,cy,t,colors,count=16) {
  if (t<0 || t>1) return;
  for (let i=0;i<count;i++) {
    const a = i*2.4;
    const r = t*(12+i%5*3);
    const size = t>.7 ? 1 : 2;
    pixel(colors[i%colors.length],cx+Math.cos(a)*r,cy+Math.sin(a)*r+12*t*t,size,size);
  }
}
function ribbon(cx,cy,length,depth,t,palette,arch=0) {
  for (let i=0;i<length;i++) {
    const u = i/length;
    const row = cy+Math.sin(i*.33+t*8)*1.2-arch*Math.sin(u*Math.PI);
    const col = cx+i-length/2;
    pixel("#24132f",col,row-1,1,depth+2);
    pixel(palette[0],col,row,1,depth);
    pixel(palette[1],col,row,1,Math.ceil(depth*.36));
    if (i===2 || i===length-3) pixel("#ffe690",col,row,1,depth);
    if ((i===0 || i===length-1) && depth>4) pixel("#ffdc82",col,row+depth,1,3);
  }
}
function flame(cx,cy,t) {
  for (let i=-4;i<=4;i++) {
    const h = Math.round(4+(5-Math.abs(i))*(1.6+Math.sin(13*t+i)*.8));
    pixel("#c12647",cx+i,cy-h,1,h);
    pixel("#ff7435",cx+i,cy-h*.72,1,Math.ceil(h*.72));
    if (Math.abs(i)<3) pixel("#fff09c",cx+i,cy-h*.4,1,Math.ceil(h*.4));
  }
  for (let i=0;i<7;i++) pixel("#ffb743",cx+Math.sin(t*4+i)*4,cy-(i*3+t*15)%19);
}
function frost(t,s) {
  const blues = ["#91f7ff","#65b4ff","#eaffff"];
  if (t<.75) {
    say("aim","Scrollbar, freeze!");
    burst(9,-2,1-t/.75,blues);
  } else if (t<2.05) {
    if (s.lastCue!=="cold") {
      document.documentElement.classList.add("frosted");
      thawTimer = setTimeout(thaw,1250);
      say("cold","Ha! Stopped it.");
    }
    const edge = (s.dir>0 ? innerWidth-x-s.width/2 : x+s.width/2)*22/s.width;
    for (let i=0;i<32;i++) {
      const k = ((t-.75)*2+i/32)%1;
      pixel(blues[i%3],9+(edge-9)*k,-3+Math.sin(k*17+t*7)*2,2,2);
    }
    for (let i=0;i<26;i++) pixel(blues[i%3],edge-i%5-2,(i-13)*5,3+i%4,6);
  } else if (s.mishap && t<4.35) {
    thaw();
    pose="frozen";
    say("oops","M-m-my elbows!","surprised");
    art.globalAlpha=.57;
    pixel("#58bafa",-11,-12,23,25);
    pixel("#b8ffff",-9,-14,19,29);
    art.globalAlpha=1;
    pixel("#f2ffff",-10,-13,20,2);
    pixel("#54a5ef",-11,12,23,2);
    pixel("#98edff",-12,-11,2,24);
    pixel("#baffff",11,-12,2,25);
    for(let i=0;i<8;i++) pixel("#fff",-9+i,-3-i,2);
    if (t>3.4) {
      for(let i=0;i<(t-3.4)*23;i++) pixel("#336db5",5+Math.sin(i*.7)*2,-11+i,1,2);
    }
  } else {
    thaw();
    const start = s.mishap ? 4.35 : 2.05;
    pose="idle";
    say("thaw",s.mishap ? "Nobody saw that." : "Ice to meet you!");
    burst(0,0,t-start,blues,26);
    if (t>start+1.4) endStory();
  }
}
function fire(t,s) {
  if (t<1.1) {
    say("flick","Just a tiny flame…");
    flame(10,-1,t);
  } else if (!s.mishap) {
    say("toast","Perfectly toasted!");
    flame(14,6,t);
    for (let i=0;i<10;i++) pixel("#7d4534",9+i,-2-i*.4);
    pixel("#f8c281",15,-8,6,5);
    pixel("#fff4d1",16,-8,4,3);
    if (t>3.4) endStory();
  } else if (t<2.15) {
    say("smoke","Wait. What’s burning?","surprised");
    flame(10-19*Math.min(1,(t-1.1)*1.6),2,t);
    flame(-6,3,t+.4);
    if (t>1.88) scarfLoose=true;
  } else if (t<4.1) {
    pose="sad";
    scarfLoose=true;
    say("lost","That was my favourite.","sad");
    for(let i=0;i<8;i++) {
      const age = t-2.15-i*.1;
      if (age>0 && age<1) pixel("#99849d",-8+Math.sin(i+age*5)*3,-age*16,2,2);
    }
    pixel("#81e8ff",6,-2+((t-2.15)*10)%12,1,2);
  } else if (t<5.65) {
    say("gift","For me?","surprised");
    pose="cast";
    const progress = (t-4.1)/1.55;
    const height = (s.top+s.height/2)*22/s.width+8;
    ribbon(Math.sin(progress*10)*8,-height*(1-progress**1.5),23,4,t,s.dye);
  } else {
    scarfDye=s.dye;
    scarfLoose=false;
    say("new","It fits! Look at the trim!");
    pose="idle";
    burst(0,0,t-5.65,[s.dye[1],"#fff9b7",s.dye[0]]);
    if (t>7.2) endStory();
  }
}


// Both forms share Pip's current warp and weft. Draw into a tiny pixel grid so
// neighboring yarns touch, even on devices with fractional display scaling.
function weaveCarpet(t) {
  const [dark,light] = scarfDye;
  const gold = "#ffdf77";
  const ink = "#251435";
  const phase = t*5;
  for(let i=-25;i<=25;i++) {
    const u = i/25;
    const wave = Math.round(Math.sin(phase-i*.17)*(1+Math.abs(u)) - Math.pow(u,6)*3);
    const top = 9+wave;
    const edge = Math.abs(i);
    pixel(ink,i,top-1,1,11);
    pixel(dark,i,top,1,8);
    pixel(light,i,top,1,2);
    pixel(gold,i,top+2);
    pixel(gold,i,top+6);
    pixel("#713149",i,top+8);
    if (edge>=23) {
      pixel(edge===24 ? gold : light,i,top,1,8);
    } else {
      const diamond = Math.abs(((i+25)%8)-4);
      if (diamond<=2) {
        pixel(gold,i,top+3+diamond);
        pixel(gold,i,top+5-diamond);
      }
      if (diamond===0) pixel(light,i,top+4);
    }
    if (edge===25) {
      const side = Math.sign(i);
      for (let j=0;j<3;j++) {
        const sway = Math.round(Math.sin(phase+j)*1.3);
        pixel(gold,i+side,top+j*3,1,3);
        pixel(light,i+side*2,top+j*3+1+sway,1,3);
        pixel(gold,i+side*2,top+j*3+4+sway);
      }
    }
  }
}
function weaveGlider(t) {
  const [dark,light] = scarfDye;
  const tilt = Math.sin(t*3)*2;
  const gold = "#ffdf77";
  const ink = "#251435";
  // Tension lines converge on the two raised hands.
  for(const side of [-1,1]) {
    for(const pin of [7,17,26]) {
      for(let i=0;i<=22;i++) {
        const u=i/22;
        const tip=-23+pin*pin*.015+side*tilt;
        pixel(i%5 ? "#fff1bc" : "#ffc556",side*(10+(pin-10)*u),-10+(tip+10)*u);
      }
    }
  }
  for(let i=-28;i<=28;i++) {
    const edge = Math.abs(i);
    const curve = (i/28)**2;
    const top = -30+Math.round(12*curve+tilt*i/28);
    const panel = (i+28)%8;
    const depth = Math.round(6+Math.sin(panel*Math.PI/8)*2-curve*2);
    pixel(ink,i,top-1,1,depth+3);
    pixel(dark,i,top,1,depth);
    pixel(light,i,top,1,panel<4 ? 4 : 2);
    pixel(gold,i,top+depth);
    if (panel===0) pixel("#87354b",i,top+1,1,depth-1);
    if (edge>25) pixel(gold,i,top+2,1,depth-1);
  }
  for(let i=-3;i<=3;i++) {
    const length=3-Math.abs(i);
    pixel(gold,i,-26-length,1,length*2+1);
  }
  pixel("#fffbe8",-1,-27,2,2);
}
function fly(t,s) {
  const carpet = s.kind==="carpet";
  const travelTime = 3.65;
  const progress = clamp((t-.8)/travelTime,0,1);
  if (t<.8) {
    say("launch",carpet ? "Who needs a runway?" : "Wind looks good!");
    burst(0,0,1-t/.8,[scarfDye[1],"#ffe898"]);
    return;
  }
  if (progress<1) {
    if (footing) useFooting(null);
    scarfLoose=true;
    pose=carpet ? "surf" : "glide";
    const margin = Math.min(innerWidth*.25, s.width*.92);
    const dest = s.dir===1 ? innerWidth-s.width-margin : margin;
    const ease = progress*progress*(3-2*progress);
    const endY = innerHeight-s.height-48;
    const altitude = Math.min(innerHeight*.26,Math.max(0,s.top-135));
    x=s.left+(dest-s.left)*ease;
    y=s.top+(endY-s.top)*ease-Math.sin(progress*Math.PI)*altitude;
    y+=Math.sin(progress*4*Math.PI)*14;
    hint.hidden = true;
    return;
  }
  if (!footing) {
    useFooting(makeStep(x+s.width/2,y+s.height));
    body.land(195);
  }
  scarfLoose=false;
  pose="idle";
  say("down",carpet ? "Five stars. Would fly again." : "Stuck the landing!");
  burst(0,9,(t-4.45)*1.6,["#fff1ab",scarfDye[1]]);
  if (t>5.85) endStory();
}
function garden(t,s) {
  if (t<1.4) {
    say("seed","A seed from my pocket.");
    water(t);
    return;
  }
  const height=clamp((t-1.4)*11,0,16);
  const offer=clamp((t-3.5)/1.7,0,1);
  const stem=23-offer*10;
  if (t>3.5) {
    if (!s.path) {
      s.path=innerWidth/2-s.width/2;
      useFooting({left:Math.min(s.left,s.path),right:Math.max(s.left,s.path)+s.width,top:s.top+s.height});
    }
    x=s.left+(s.path-s.left)*offer;
    vx=offer<1 ? s.dir*52 : 0;
    pose=offer<1 ? "walk" : "cast";
    say("offer","This one’s for you.");
    sprite.canvas.style.scale="1 "+(1+offer*.24);
    sprite.canvas.style.transformOrigin="50% 83%";
  }
  const base=10-offer*5;
  for(let i=0;i<height;i++) pixel("#24956d",stem+Math.sin(i*.35+t),base-i,2,2);
  if (height>5) pixel("#83e88b",stem-5,base-6,6,3);
  if (height>11) pixel("#4ec887",stem,base-10,6,3);
  if (height>12) {
    const radius=4+offer*2;
    for(let i=0;i<6;i++) {
      const angle=i*Math.PI/3+Math.sin(t)*.3;
      pixel("#ff7891",stem-2+Math.cos(angle)*radius,base-height-2+Math.sin(angle)*radius,5,5);
    }
    pixel("#ffdc62",stem-2,base-height-2,5,5);
  }
  if (t>5.3) burst(stem,base-height,t-5.3,["#ffcf69","#ff97ae"]);
  if (t>6.7) endStory();
}
function hatch(t,s) {
  const shift = t<1.6 ? Math.sin(t*31) : 0;
  const baby = t>1.6;
  const bounce = baby ? Math.abs(Math.sin((t-1.6)*5))*8 : 0;
  const cy = 5-bounce;
  if (!baby) {
    say("egg","That rock just sneezed.");
    pixel("#241938",11+shift,1,10,10);
    pixel("#ffe7a9",12+shift,2,8,8);
    pixel("#fff4d7",14+shift,0,4,3);
    pixel("#f09567",13+shift,6,2,2);
  } else {
    say("baby","Hey! That’s my hair!");
    burst(15,6,(t-1.6)*1.5,["#fff4d7","#ffcc92"]);
    pixel("#211831",11,cy-3,11,9);
    pixel("#69dfba",12,cy,9,5);
    pixel("#211831",13,cy-5,3,3);
    pixel("#211831",18,cy-6,2,4);
    pixel("#211831",13,cy+1,1,2);
    pixel("#211831",17,cy+1,1,2);
    pixel(scarfDye[1],11,cy+4,12,2);
  }
  if (t>4.8) endStory();
}
function slip(t,s) {
  if (!s.path) {
    s.path = clamp(s.left+s.dir*132,8,innerWidth-s.width-8);
    useFooting({left:Math.min(s.path,s.left)-5,right:Math.max(s.path,s.left)+s.width+5,top:s.top+s.height});
  }
  const progress=clamp(t/1.4,0,1);
  x=s.left+(s.path-s.left)*(1-(1-progress)**2);
  vx=s.dir*(1-progress)*100;
  if (t<1.4) {
    pose="surf";
    say("slip","Who waxed this?!","surprised");
    sprite.canvas.style.rotate=(-s.dir*Math.sin(progress*Math.PI)*38)+"deg";
    for(let i=0;i<5;i++) pixel("#b0eeff",-7-i*2,10-Math.sin(i+t*10)*2,2);
  } else {
    sprite.canvas.style.rotate="";
    pose="sit";
    say("saved","Yep. Totally planned.");
  }
  locate();
  if(t>2.85) endStory();
}
const scenes = {grow,drive,hero,frost,fire,glide:fly,carpet:fly,garden,hatch,slip,heist,arcade:pocket,cook:pocket,sling:pocket,hook:pocket,hoops:pocket,football:pocket};
function animateStory(now) {
  const s=story;
  const t=(now-s.start)/1000;
  const flying = s.kind==="glide" || s.kind==="carpet";
  const scale=s.full ? s.width/44 : 1;
  art.setTransform(1,0,0,1,0,0);
  art.clearRect(0,0,magicLayer.width,magicLayer.height);
  if (s.full) art.translate((x+s.width/2)/2,(y+s.height/2)/2);
  else art.translate(magicLayer.width/2,40);
  art.scale(scale*s.dir,scale);
  scenes[s.kind](t,s);
  if (!story) return;
  if (!s.full) {
    const left=x+s.width/2-magicLayer.width*s.width/44;
    const top=y+s.height/2-40*s.width/22;
    magicLayer.style.transform="translate3d("+left+"px,"+top+"px,0)";
    if (flying && scarfLoose) {
      if (s.kind==="carpet") weaveCarpet(t);
      else weaveGlider(t);
    }
    locate();
  }
}
for (const event of ["pip-layout","pagehide","visibilitychange","blur"]) {
  window.addEventListener(event,endStory,true);
}
reduced.addEventListener("change",endStory);
window.addEventListener("wheel",thaw,{passive:true});
window.addEventListener("pointerdown",thaw,{passive:true});
window.addEventListener("touchstart",thaw,{passive:true});
window.addEventListener("keydown",event => {
  thaw();
  if (event.key==="Escape") endStory();
},true);
document.addEventListener("click",event => {
  if (event.target.closest(controls) && event.target!==stolen?.button) endStory();
},true);


let stolen = null;
let nextTheft = 0;
function returnButton(runAction=false) {
  if (!stolen) return;
  const {button,cache,label,original,timerId} = stolen;
  stolen = null;
  clearTimeout(timerId);
  cache.remove();
  button.classList.remove("pip-missing");
  button.textContent=original;
  if (label===null) button.removeAttribute("aria-label");
  else button.setAttribute("aria-label",label);
  if (story?.kind==="heist") endStory();
  if (runAction && button.isConnected) {
    button.scrollIntoView({block:"center",behavior:"instant"});
    button.focus({preventScroll:true});
    button.click();
  }
}
function stealButton(button) {
  if (stolen || busy() || gallery.open || performing()) return;
  const box=button.getBoundingClientRect();
  const original=button.textContent;
  const label=button.getAttribute("aria-label");
  const above=!!button.closest("#forecast");
  const hidingPlace=document.querySelector(above ? ".repo-heading" : ".lab-grid");
  const clue=above ? "↑ Arcade" : "↓ Playground";
  const cache=document.createElement("button");
  cache.className="pip-cache";
  cache.textContent="Found it! "+original.split("\n")[0];
  cache.style.setProperty("--light",scarfDye[1]);
  cache.style.setProperty("--dark",scarfDye[0]);
  cache.addEventListener("click",event => {
    event.stopPropagation();
    returnButton(true);
  });
  stolen={button,cache,original,label,timerId:setTimeout(returnButton,45000)};
  nextTheft=performance.now()+80000;
  startStory("heist");
  story.button=button;
  story.box=box;
  story.original=original;
  story.clue=clue;
  story.cache=cache;
  story.hidingPlace=hidingPlace;
  story.above=above;
}
function heist(t,s) {
  const {box,button,above,clue}=s;
  const targetX=clamp(box.left+box.width/2-s.width/2,0,innerWidth-s.width);
  const targetY=clamp(box.top-s.height,10,innerHeight-s.height);
  if (t<.95) {
    useFooting(null);
    const k=t/.95;
    pose="jump";
    x=s.left+(targetX-s.left)*k;
    y=s.top+(targetY-s.top)*k-Math.sin(k*Math.PI)*Math.min(s.top,targetY,62);
    say("yoink","Mine for a second!");
  } else {
    if (!s.loot) {
      button.textContent=clue;
      button.classList.add("pip-missing");
      button.setAttribute("aria-label","Find "+s.original+" in the "+(above?"arcade":"playground")+". Escape to restore.");
      const loot=document.createElement("span");
      loot.className="pip-loot";
      loot.textContent=s.original;
      loot.setAttribute("aria-hidden","true");
      loot.style.width=box.width+"px";
      loot.style.height=box.height+"px";
      document.body.append(loot);
      s.loot=loot;
      hint.hidden=true;
      s.hidingPlace.before(s.cache);
      useFooting({left:0,right:innerWidth,top:targetY+s.height});
    }
    const k=clamp((t-.95)/1.65,0,1);
    pose="run";
    sprite.canvas.style.scale=s.dir===1?"1":"-1 1";
    x=targetX+((s.dir===1?innerWidth+s.width:-s.width)-targetX)*k*k;
    y=targetY;
    vx=s.dir*75;
    s.loot.style.left=x+(s.width-box.width)/2+"px";
    s.loot.style.top=Math.max(0,y-box.height+3+Math.sin(17*t)*2)+"px";
    if (t>2.7) {
      endStory();
      dock();
      speak(above?"I hid it by the arcade!":"Try the Playground!");
    }
  }
  locate();
}
document.addEventListener("click",event => {
  const button = event.target.closest(".filter,#forecast button");
  if (!button) return;
  if (button===stolen?.button) {
    event.stopImmediatePropagation();
    if (stolen.cache.isConnected) stolen.cache.scrollIntoView({block:"center"});
    return;
  }
  if (!event.isTrusted || !event.detail || button.matches(".active") || stolen ||
      performance.now()<nextTheft || busy() || performing() || gallery.open || Math.random()>.16) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  stealButton(button);
},true);
window.addEventListener("keydown",event => {
  if (event.key==="Escape") returnButton();
});


// The scarf unfolds a little playing surface and supplies the props for each scene.
function pocket(t,s) {
  if (s.span===undefined) {
    const space = s.dir===1 ? innerWidth-s.left-s.width/2 : s.left+s.width/2;
    s.span = Math.min(52,Math.floor(space*22/s.width)-8);
    const far = s.left+s.width/2+s.dir*(s.span+5)*s.width/22;
    useFooting({left:Math.min(s.left,far),right:Math.max(s.left+s.width,far),top:s.top+s.height});
  }
  if (t<.7) {
    pose="cast";
    ribbon(7,0,6+16*t,3,t,scarfDye);
    burst(9,-1,t/.7,[scarfDye[1],"#ffefac"],9);
    return;
  }
  if (t>5.1) {
    burst(10,0,(t-5.1)*1.7,["#ffc069",scarfDye[1]]);
    if (t>5.75) endStory();
    return;
  }
  const unroll = Math.min(1,(t-.7)*3,(5.1-t)*3);
  art.translate(8,1);
  art.scale(unroll,unroll);
  art.translate(-8,-1);
  const age=t-.7;
  if (s.kind==="cook") cook(age);
  else if (s.kind==="arcade") playGame(age,s);
  else if (s.kind==="hook" || s.kind==="sling") aim(age,s);
  else ballGame(age,s);
}
function ballGame(t,s) {
  const hoop = s.kind==="hoops";
  const far = s.span-5;
  const edge = "#22142f", gold = "#ffcf59";
  const shoot = clamp((t-1.35)/1.25,0,1);
  const finish = clamp((t-2.6)/1.15,0,1);
  pose = t<1.35 ? "idle" : hoop ? "cast" : "kick";
  if (t<1.35) say("ready",hoop?"One shot. No pressure.":"Top corner. Watch!");
  else hint.hidden=true;
  if (hoop) {
    pixel(edge,far+4,-15,2,27);
    pixel("#fff6d3",far+4,-18,2,12);
    for(let i=0;i<6;i++) {
      pixel("#fff6d3",far-4+i*.4,-9+i);
      pixel("#fff6d3",far+4-i*.4,-9+i);
      if (i%2) pixel("#ffe3bd",far-2,-9+i,5);
    }
    pixel("#ff5e36",far-5,-10,11,2);
  } else {
    for(let i=0;i<5;i++) pixel("#ffe9bc",far-1,i*3-3,8,1);
    for(let i=0;i<4;i++) pixel("#fff6d3",far-2+i*2,-4,1,16);
    pixel(edge,far-3,-5,10,2);
    pixel(edge,far+5,-5,2,17);
  }
  const origin = hoop ? -3 : 8;
  let bx = 9+(far-9)*shoot;
  let by = origin+((hoop?-11:2)-origin)*shoot-4*shoot*(1-shoot)*(hoop?17:6);
  if (t<1.35 && hoop) by = 8-11*Math.abs(Math.cos(t*7));
  if (finish>0) {
    const bounce = Math.abs(Math.sin(finish*Math.PI*2))*(1-finish)*8;
    by = (hoop?-11:2)+(hoop?19:6)*Math.min(1,finish*2)-bounce;
    bx -= finish*8;
    say("score",hoop?"Nothing but net!":"GOOOAL!");
    burst(far,hoop?-10:2,finish,[gold,"#ff7292","#a7f4ff"],12);
    pose="cast";
  }
  pixel(edge,bx-3,by-2,7,5);
  pixel(edge,bx-2,by-3,5,7);
  pixel(hoop?"#fe8033":"#fffcdf",bx-2,by-2,5,5);
  pixel(edge,bx+Math.sin(t*9),by,2,2);
  if (hoop) pixel("#793236",bx-2,by-1,5);
}
function cook(t) {
  pose="cast";
  say(t<2.9?"chef":"serve",t<2.9?"One pancake. Extra pixels.":"Breakfast is served!");
  pixel("#341b39",12,8,15,4);
  pixel("#f9aa48",14,9,11,1);
  art.save();
  art.translate(19,8);
  art.scale(.68,.48);
  flame(0,0,t);
  art.restore();
  const flip=clamp((t-1.25)/1.4,0,1);
  const h=4*flip*(1-flip);
  pixel("#241838",7,-1,9,2);
  pixel("#201932",12,0,15,3);
  pixel("#7f8caa",14,2,11,1);
  art.save();
  art.translate(19,-2-h*16);
  art.rotate(Math.PI*2*flip);
  pixel("#ad542d",-5,-1,11,2);
  pixel("#ffcb65",-5,-2,11,1);
  pixel("#fff1a4",-2,-3,3,1);
  art.restore();
  for (let i=0;i<3;i++) pixel("#fff1ca",16+i*3+Math.sin(t*8+i),-4-(t*6+i*4)%11);
}
function playGame(t,s) {
  pose="sit";
  say(t<3?"start":"win",t<3?"One quick round…":"Beat my high score!");
  const dark="#201634", mint="#95ffdb";
  pixel(dark,10,-11,22,21);
  pixel(scarfDye[0],11,-10,20,19);
  pixel(dark,12,-9,18,13);
  pixel("#23626c",13,-8,16,11);
  pixel(mint,13,1,16);
  const obstacle=28-(t*8)%16;
  const height=Math.max(0,1-Math.abs(obstacle-17)/4);
  pixel("#ffcc6b",obstacle,-1,2,2);
  pixel(mint,16,-2-height*5,3,3);
  pixel("#fff9cf",17,-2-height*5);
  pixel(dark,14,6,5);
  pixel(dark,16,5,1,3);
  pixel(t%1<.5?"#fff":"#ffcd45",25,5,2,2);
  pixel("#fa7052",28,6,2,2);
  if(t>3) burst(21,-6,t-3,[mint,"#ffdc62"]);
}
function aim(t,s) {
  const hook=s.kind==="hook";
  pose="cast";
  const progress=clamp((t-.6)/.8,0,1);
  const pull=clamp((t-1.6)/1.6,0,1);
  const far=s.span-2;
  const cx=far-(far-11)*(hook?pull:0);
  const cy=-5+Math.sin(t*3)*2;
  say(t<2?"target":"hit",hook ? (t<2?"Come here, little star!":"Pocket sunshine!") : (t<2?"Scarf slingshot!":"Bullseye!"));
  if (hook) {
    pixel("#ffdd59",cx-4,cy-1,9,3);
    pixel("#ffdd59",cx-1,cy-4,3,9);
    pixel("#fff9cd",cx-1,cy-1,3,3);
    for(let i=0;i<=(cx-8)*progress;i++) {
      pixel(scarfDye[1],8+i,-2+(cy+2)*i/(cx-8)+Math.sin(i*.23+t*6),1,2);
    }
    if (pull===1) burst(11,cy,t-3.2,["#ffdb62","#ffffb8"]);
  } else {
    if (progress<1) {
      pixel("#eb4566",cx-4,cy-4,9,9);
      pixel("#fff3ca",cx-2,cy-2,5,5);
      pixel("#cf3359",cx,cy);
      pixel("#affdff",7+progress*(cx-7),-2+progress*(cy+2),3,2);
    } else burst(cx,cy,(t-1.4)*.55,["#ff5c8b","#ffdc64","#45efea"],20);
    pixel("#87502e",10,-5,2,9);
    pixel(scarfDye[1],9,-5,4,2);
  }
}

function water(t) {
  const tin="#215271";
  pixel(tin,7,-4,8,7);
  pixel("#67e3da",8,-3,6,5);
  pixel(tin,6,-6,4,2);
  pixel("#b0fffa",9,-2,4);
  for(let i=0;i<6;i++) pixel(tin,14+i,-i,2,2);
  pixel("#74b4db",18,-6,3,3);
  for(let i=0;i<6;i++) {
    const k=(t*1.6+i/6)%1;
    pixel("#6feaff",20+5*k,-3+16*k*k,1,2);
  }
}
function grow(t,s) {
  if (t<1.65) {
    say("water","Just a drop.");
    water(t);
    return;
  }
  if (!s.animations.length) {
    const siblings=[...s.plant.parentElement.children];
    for (const node of siblings) {
      const offset=Math.sign(siblings.indexOf(node)-siblings.indexOf(s.plant));
      const bulge=node===s.plant ? {scale:"1.24 1.35",rotate:"-3deg"} : {translate:offset*16+"px 6px"};
      s.animations.push(node.animate([{},bulge,{...bulge,offset:.72},{}],{duration:2600,easing:"ease-in-out"}));
    }
    say("big","Oh. That’s a lot of button.","surprised");
  }
  burst(18,7,t-1.65,["#ffd56b","#80f0ac"]);
  if(t>4.3) endStory();
}
function drive(t,s) {
  const ink="#15112a";
  if (t<.85) {
    say("build","Four wheels, one scarf.");
    burst(0,4,1-t/.85,[scarfDye[1],"#ffe99b"]);
    return;
  }
  if (!s.road) {
    s.road=true;
    useFooting({left:0,right:innerWidth,top:s.top+s.height});
  }
  const progress=clamp((t-.85)/4,0,1);
  const margin=Math.min(innerWidth*.17,s.width*.53);
  const end=s.dir>0 ? innerWidth-s.width-margin : margin;
  x=s.left+(end-s.left)*progress*progress*(3-2*progress);
  pose="drive";
  hint.hidden=true;
  const build=Math.min(1,(t-.85)*3,(5.6-t)*3);
  if (build<=0) { endStory(); return; }
  art.save();
  art.translate(0,10);
  art.scale(build,build);
  art.translate(0,-10);
  pixel(ink,-18,0,36,10);
  pixel("#34273e",-15,-1,9,3);
  pixel("#ffd983",13,0,3,1);
  pixel(ink,-15,-3,9,4);
  pixel(ink,8,-4,2,5);
  pixel("#a5f6ff",8,-3,1,4);
  pixel(scarfDye[0],-17,1,34,7);
  pixel(scarfDye[1],-17,1,34,2);
  pixel("#ffe999",14,2,3,2);
  pixel("#eee3b6",-4,3,8,4);
  pixel(ink,-1,3,3);
  pixel(ink,1,4);
  pixel(ink,0,5);
  pixel(ink,-1,6);
  pixel("#ff7767",-17,3,2,2);
  for (const wheel of [-11,10]) {
    pixel(ink,wheel-4,6,9,6);
    pixel(ink,wheel-3,5,7,8);
    pixel("#a2b4cf",wheel-2,7,5,4);
    pixel(ink,wheel+Math.cos(t*16),8+Math.sin(t*16),2,2);
  }
  for (let i=0;i<4;i++) {
    const puff=(t*2+i/4)%1;
    pixel("#ffeac7",-20-puff*9,7-puff*3,2,2);
  }
  art.restore();
}
function hero(t,s) {
  if (t<1) {
    say("cape","Scarf? Cape. Watch.");
    burst(0,0,t,["#ffcc5a","#ff7498"]);
    return;
  }
  const k=clamp((t-1)/4.4,0,1);
  if (footing) useFooting(null);
  hint.hidden=true;
  pose="glide";
  scarfLoose=true;
  const edge=s.dir>0 ? innerWidth-s.width-96 : 96;
  x=s.left+(edge-s.left)*k;
  y=s.top-Math.sin(k*Math.PI)*Math.min(175,s.top-34);
  for(let i=0;i<17;i++) {
    const wave=Math.sin(i*.45+t*9)*i*.12;
    pixel(scarfDye[0],-4-i,1+wave,1,2+i*.4);
    pixel(scarfDye[1],-4-i,1+wave,1,2);
  }
  const target=31;
  if (t<3.1) {
    pixel("#382750",target-4,-8,9,8);
    pixel("#9f84c7",target-3,-7,6,5);
    pixel("#69598e",target,-6,2,2);
  }
  if (t>2.55 && t<3.2) {
    for(const eye of [1,5]) {
      for(let i=eye;i<target;i++) {
        const beamY = -4+(eye===1 ? -1 : 1)*(i-eye)/9;
        pixel("#ff3a4b",i,beamY,1,2);
        pixel("#fff8ae",i,beamY);
      }
    }
  }
  if(t>3.1) burst(target,-4,t-3.1,["#ffca54","#f699ff","#fff5b1"],24);
  if (k===1) {body.land(160);endStory();}
}
