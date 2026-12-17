// A moving page is a moving landing zone. Coast until scrolling settles, then
// sample actual word and border geometry once, rather than measuring every frame.
let previousLanding;
let lastLandingX = 0;
function catchWind(delta) {
  if (story?.kind!=="catchWind") {
    if (busy() || gallery.open || fallen) return;
    setSmall(true);
    startStory("catchWind");
    if (story?.kind!=="catchWind") return;
    useFooting(null);
    x = clamp(x,48,innerWidth-94);
    y = delta>0 ? -player.offsetHeight : innerHeight;
    pose = "glide";
    scarfLoose = true;
    hint.hidden = true;
    locate();
  }
  const s = story;
  if (!s.since || s.landing) {
    s.drift=(Math.random()-.5)*42;
    s.fromX=x;
    s.fromY=y;
    s.opened=performance.now();
  }
  s.landing=null;
  s.since=performance.now();
  s.cruise=clamp(innerHeight*.22,80,175);
}
function pickLanding(s) {
  const edges=ledgesInView().filter(edge =>
    edge.top>innerHeight*.35 && edge.top<innerHeight-16 &&
    !edge.node.matches(":focus,.pip-missing") && !edge.node.closest("form:focus-within")
  );
  const fresh = edges.filter(edge => edge.node!==previousLanding);
  const surface = pick(fresh.length ? fresh : edges) ||
    scarfSupport(innerWidth*(.22+Math.random()*.56),innerHeight*(.58+Math.random()*.3),94);
  const room=surface.right-surface.left-s.width;
  const slot=lastLandingX<innerWidth/2 ? .52+Math.random()*.48 : Math.random()*.48;
  const target=clamp(surface.left+room*slot,0,innerWidth-s.width);
  previousLanding=surface.node;
  lastLandingX=target;
  s.landing={surface,target,top:surface.top-s.height,x,y,start:performance.now(),
    duration:1450+Math.random()*650,bank:pick([-1,1])*(22+Math.random()*44)};
}
function glideToPage(t,s) {
  const now=performance.now();
  if (!s.landing) {
    const p=clamp((now-s.opened)/770,0,1);
    const coast=1-(1-p)**3;
    x=clamp(s.fromX+s.drift*coast,40,innerWidth-s.width-40);
    y=s.fromY+(s.cruise-s.fromY)*coast;
    if (p===1 && now-s.since>290) pickLanding(s);
    return;
  }
  const land=s.landing;
  const p=clamp((now-land.start)/land.duration,0,1);
  const ease=p*p*(3-2*p);
  const bend=Math.sin(p*Math.PI);
  x=clamp(land.x+(land.target-land.x)*ease+land.bank*bend,0,innerWidth-s.width);
  y=land.y+(land.top-land.y)*p**1.5+Math.sin(p*Math.PI*2)*8;
  sprite.canvas.style.rotate=land.bank*bend*.17+"deg";
  vy=1.5*Math.sqrt(p)*(land.top-land.y)*1000/land.duration*(22/s.width);
  if (p<1) return;
  const surface=land.surface;
  if (surface.node && !ledgesInView().some(edge => edge.node===surface.node &&
      Math.abs(edge.top-surface.top)<5 && x>=edge.left-2 && x+s.width<=edge.right+2)) {
    pickLanding(s);
    return;
  }
  useFooting(surface);
  const impact=clamp(vy,95,250);
  endStory();
  body.land(impact);
  settleSurface(surface,impact);
  const button=surface.node?.closest("button,.button");
  if (button && Math.abs(button.getBoundingClientRect().top-surface.top)<6 && !button.matches(".orb,.pip-missing") && Math.random()<.28) {
    startAntic(button,"spring");
  } else if (Math.random()<.45) {
    speak(pick(["Found a perch!", "Ten out of ten.", "Landing gear? Boots."]));
    schedule(720);
  }
}

const buttonGames = ["spring","tether","polish","piano","balance","elevator"];
let lastGame;
function playNearby() {
  const candidates=visible(".hero-links a,.filter,.button,#forecast button,.contact-nav,.text-button,.demo-preview,.image-button")
    .filter(node => !node.matches(":focus,.pip-missing") && node.getBoundingClientRect().top>105);
  if (!candidates.length) return false;
  const target=pick(candidates);
  const game=target.matches(".demo-preview,.image-button") ? "portrait" :
    pick(buttonGames.filter(name => name!==lastGame));
  startAntic(target,game);
  return true;
}
function startAntic(node,game) {
  if (busy() || gallery.open || !node.isConnected) return;
  setSmall(true);
  startStory("buttonGame");
  const s=story;
  s.target=node;
  s.game=game;
  lastGame=game;
  s.box=node.getBoundingClientRect();
  s.origin=scrollY;
  s.surface={node,left:s.box.left,right:s.box.right,top:s.box.top};
  s.dir = s.box.left+s.box.width/2>x ? 1 : -1;
  sprite.canvas.style.scale=s.dir===1?"1":"-1 1";
  useFooting(null);
  hint.hidden=true;
}
function pushButton(s,node,frames,duration,delay=0) {
  s.animations.push(node.animate(frames,{duration,delay,easing:"ease-in-out"}));
}
function buttonGame(t,s) {
  const {box,target,game}=s;
  const left=box.left+box.width/2-s.width/2;
  const delta=scrollY-s.origin;
  const top=box.top-s.height-delta;
  s.surface.top=top+s.height;
  if (!target.isConnected || top+s.height< -16 || top>innerHeight+16) {
    // The button has scrolled away. Turn the jump into a flight, without
    // holding the page or leaving a detached animation behind.
    endStory();
    if (target.isConnected && performance.now()-lastInput<1200) catchWind(delta);
    return;
  }
  s.approach ??= clamp(Math.hypot(left-s.left,top-s.top)/440,.95,2);
  if (t<s.approach) {
    const p=t/s.approach;
    x=s.left+(left-s.left)*p;
    y=s.top+(top-s.top)*p-4*p*(1-p)*Math.min(75,top,s.top);
    pose="jump";
    return;
  }
  const age=t-s.approach;
  x=left;
  y=top;
  const p=clamp(age/3.45,0,1);
  if (!s.started) {
    s.started=true;
    body.land(160);
    useFooting(s.surface);
    const lines={spring:"Boing!",tether:"A little to the left…",polish:"Missed a spot.",piano:"Do, re, mi!",balance:"Steady…",elevator:"Going up!",portrait:"Hold that pose!"};
    say("action",lines[game]);
    pose="idle";
    if (game==="piano") {
      const keys=[...target.parentElement.querySelectorAll("a,button")].slice(0,6);
      for(let i=0;i<8;i++) {
        const key=keys[i%keys.length] || target;
        pushButton(s,key,[{}, {translate:"0 6px",backgroundColor:scarfDye[1]}, {}],350,i*395);
      }
    }
    if (game==="portrait") {
      pushButton(s,target,[{}, {filter:"sepia(.85) contrast(1.2)"},{filter:"grayscale(1)"},{}],2250);
    }
  }
  const cycle=Math.sin(p*Math.PI);
  if (game==="spring") {
    const jump=Math.abs(Math.sin(p*3*Math.PI));
    const height=jump*(1-p*.56)*clamp(top-5,0,95);
    y=top-height;
    pose=jump>.14?"jump":"idle";
    const beat=Math.floor(p*3);
    if (beat!==s.beat) {
      s.beat=beat;
      pushButton(s,target,[{},{scale:"1.08 .69",translate:"0 6px"},{scale:".98 1.1"},{}],335);
    }
  } else if (game==="balance") {
    const swing=Math.sin(p*4*Math.PI)*cycle;
    pose="surf";
    x+=swing*Math.max(0,box.width-s.width)*.42;
    y+=swing*swing*4;
    sprite.canvas.style.rotate=(-swing*16)+"deg";
    if(!s.animations.length) {
      const frames=Array.from({length:31},(_,i)=>({rotate:5*Math.sin(i*4*Math.PI/30)*Math.sin(i*Math.PI/30)+"deg"}));
      pushButton(s,target,frames,3450);
    }
  } else if (game==="elevator" || game==="tether") {
    const lift=game==="elevator" ? -clamp(top-34,0,60) : 0;
    const shift=game==="tether" ? (left>innerWidth/2?-1:1)*Math.min(45,box.width*.4) : 0;
    const amount=cycle*cycle;
    x+=shift*amount;
    y+=lift*amount;
    pose=shift?"cast":"sit";
    if (!s.animations.length) pushButton(s,target,[{translate:"0 0"},{translate:shift+"px "+lift+"px"},{translate:"0 0"}],3450);
    if (shift) ribbon(6,7,14,2,age,scarfDye,4);
    else burst(0,11,(age%1),["#ffcf5b","#ffe9bc"],7);
  } else if (game==="polish") {
    pose="cast";
    x+=Math.sin(p*Math.PI*4)*cycle*Math.max(0,box.width-s.width)*.4;
    ribbon(5,9,12,3,age,scarfDye);
    burst(8,10,(age*2)%1,["#fff5ba","#7cffff"],7);
  } else if (game==="portrait") {
    pose="cast";
    pixel("#281837",5,-4,12,8);
    pixel("#fff1ad",9,-3,5,5);
    pixel("#418da4",10,-2,3,3);
    burst(15,-5,age-.65,["#fff9cc","#ffc963"]);
  } else {
    pose="sit";
    for(let i=0;i<3;i++) {
      const h=(age*14+i*8)%24;
      const dx=11+Math.sin(h*.2+i)*5;
      pixel(scarfDye[1],dx,-h,4,3);
      pixel(scarfDye[1],dx+3,-h-6,1,7);
      pixel(scarfDye[1],dx+3,-h-6,3);
    }
  }
  if (p===1) {
    x=left;
    y=top;
    locate();
    endStory();
    body.land(145);
  }
}
scenes.catchWind=glideToPage;
scenes.buttonGame=buttonGame;
