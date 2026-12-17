// World-space effects use CSS pixels on the half-resolution stage. Keep the
// page intact: a Highlight lends us a glyph without splitting any text nodes.
const progress = (value, duration) => clamp(value/duration,0,1);
function easeInOut(p) {
  return p*p*(3-2*p);
}
function lineBetween(ax,ay,bx,by,color,width) {
  art.beginPath();
  art.moveTo(ax,ay);
  art.lineTo(bx,by);
  art.strokeStyle=color;
  art.lineWidth=width;
  art.stroke();
}
function sparksAt(cx,cy,radius,age,colors) {
  if (age<0 || age>=1) return;
  art.save();
  art.translate(cx,cy);
  art.scale(radius/22,radius/22);
  burst(0,0,age,colors,23);
  art.restore();
}
function sceneSpace() {
  art.setTransform(.5,0,0,.5,0,0);
}
function borrowLetter(s) {
  const options=visible("main h1,main h2,main h3,.repo-info a,.intro-line,.eyebrow,.project-subtitle");
  if (!options.length) return false;
  const choices=[];
  for (const el of options) {
    const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    let text;
    while ((text=walker.nextNode())) {
      const indices=Array.from(text.data.matchAll(/[a-z]/gi));
      if (!indices.length) continue;
      const {index}=pick(indices);
      const range=new Range();
      range.setStart(text,index);
      range.setEnd(text,index+1);
      const box=range.getBoundingClientRect();
      if (!box.width || box.left<0 || box.right>innerWidth) continue;
      const style=getComputedStyle(text.parentElement);
      const char=style.textTransform==="uppercase" ? range.toString().toUpperCase() : range.toString();
      const score=Math.min(100,box.height)+Math.random()*65;
      choices.push({range,char,box,score,font:style.fontWeight+" "+style.fontSize+" "+style.fontFamily,color:style.color});
    }
  }
  if (!choices.length) return false;
  const letter=choices.sort((a,b)=>b.score-a.score)[0];
  s.letter=letter;
  s.scroll=scrollY;
  s.zombie=Math.random()<.5;
  if (CSS.highlights && window.Highlight) {
    CSS.highlights.set("pip-letter",new Highlight(letter.range));
    s.cleanup=()=>CSS.highlights.delete("pip-letter");
  }
  return true;
}
function drawMonster(s,t,cx,cy,change,impact) {
  const {char,font,color,box}=s.letter;
  const unit=clamp(s.width/19,2.25,3.8);
  const size=unit*17;
  const skin=s.zombie ? "#9de355" : "#bc80ff";
  const shade=s.zombie ? "#299169" : "#713caa";
  const ink="#21142f";
  const wobble=Math.sin(t*6)*change;
  art.save();
  art.translate(cx,cy);
  art.rotate(wobble*.11+impact*.33);
  const scale=1+impact*.18;
  art.scale(scale,scale);
  if (change>.02) {
    art.save();
    art.scale(unit*change,unit*change);
    for (const dir of [-1,1]) {
      const foot=7+Math.max(0,wobble*dir*2);
      pixel(ink,dir*4-1,4,3,foot-3);
      pixel(ink,dir*5-2,foot,5,2);
      pixel(shade,dir*5-1,foot,3);
      // Jointed reaching arms, or pointed ears for the purple gremlin.
      if (s.zombie) {
        const reach=-s.dir*5;
        lineBetween(dir*6,2,dir*8+reach,wobble*2-2,ink,4);
        lineBetween(dir*6,2,dir*8+reach,wobble*2-2,skin,2);
      } else {
        pixel(ink,dir*6-1,-10,3,6);
        pixel("#ffbc68",dir*6,-9,1,4);
      }
    }
    pixel(ink,-7,-6,15,12);
    pixel(shade,-6,-5,13,10);
    pixel(skin,-5,-6,11,8);
    art.restore();
  }
  art.font=font;
  art.textAlign="center";
  art.textBaseline="middle";
  const factor=1+(size/Math.max(1,box.height)-1)*change;
  art.scale(factor,factor);
  art.fillStyle=change>.32 ? "#fff4ba" : color;
  art.fillText(char,0,-size*.31*change/factor);
  art.restore();
  if (change<.45) return;
  art.save();
  art.translate(cx,cy);
  art.scale(unit*change,unit*change);
  for(const dir of [-1,1]) {
    pixel(ink,dir*3-2,-2,5,4);
    pixel("#fff8cf",dir*3-1,-2,3,3);
    pixel(ink,dir*3-s.dir,-1,1,2);
  }
  pixel(ink,-3,3,7,2);
  pixel("#fff4be",2,3,1,2);
  pixel("#fff4be",-2,3);
  art.restore();
}
function beam(ax,ay,bx,by,strength,tint) {
  if (strength<=0) return;
  art.save();
  art.globalAlpha=strength;
  art.lineCap="round";
  for (const [width,color] of [[18,tint+"24"],[9,tint+"84"],[5,tint],[2.6,"#fffbdc"]]) {
    lineBetween(ax,ay,bx,by,color,width);
  }
  const glow=art.createRadialGradient(bx,by,0,bx,by,26);
  glow.addColorStop(0,"#ffffdd");
  glow.addColorStop(.3,tint+"bf");
  glow.addColorStop(1,tint+"00");
  art.fillStyle=glow;
  art.fillRect(bx-26,by-26,52,52);
  art.restore();
}
function invasion(t,s) {
  if (!s.letter && !borrowLetter(s)) {
    // No visible type, no target. A stray spell tears the sky instead.
    s.kind="rift";
    return;
  }
  sceneSpace();
  const {box,range,char}=s.letter;
  if (!range.startContainer.isConnected) return endStory();
  const originX=box.left+box.width/2;
  const originY=box.top+box.height/2+s.scroll-scrollY;
  const airborne=s.kind==="hero";
  const emerge=easeInOut(progress(t,1.65));
  const restore=easeInOut(progress(t-5.42,1.65));
  const change=emerge*(1-restore);
  const u=s.width/22;
  const flight=Math.sin(Math.PI*progress(t-.8,5.9));
  if (airborne && flight>0) {
    if (footing) useFooting(null);
    pose="glide";
    scarfLoose=true;
    x=s.left+s.dir*flight*Math.min(innerWidth*.09,100);
    y=s.top-flight*Math.min(s.top-40,130);
    art.save();
    art.translate(x+s.width/2,y+s.height/2);
    art.scale(s.dir*u,u);
    for(let i=0;i<20;i++) {
      const wave=Math.sin(i*.38+t*6)*i*.11;
      pixel("#27162f",-4-i,wave,1,4+i*.38);
      pixel(scarfDye[0],-4-i,1+wave,1,2+i*.38);
      pixel(scarfDye[1],-4-i,1+wave,1,2);
      if(i===17) pixel("#ffdf77",-4-i,1+wave,1,8);
    }
    art.restore();
  }
  const cx=x+s.width/2, cy=y+s.height/2;
  const jump=Math.sin(t*4)*8;
  const space=(s.dir>0 ? innerWidth-cx : cx)-37;
  const lunge=easeInOut(progress(t-1.6,2.1));
  const distance=Math.min(space,Math.min(innerWidth*.44,305)+s.width*.3)-Math.min(40,space*.18)*lunge;
  const attackX=cx+s.dir*distance;
  const attackY=clamp(cy-30+jump,48,innerHeight-50);
  const recoil=Math.sin(Math.PI*progress(t-4.16,.54));
  const mx=originX+(attackX-originX)*change+s.dir*recoil*12;
  const my=originY+(attackY-originY)*change-Math.sin(Math.PI*change)*37-recoil*11;
  drawMonster(s,t,mx,my,change,recoil);
  if (t<2.4) say("alert",pick(["That "+char+" just blinked.","Since when do letters bite?","Hey! Back in your word!"]),"surprised");
  else if (t<5.35) {
    hint.hidden=true;
    expression="calm";
    if (!airborne) pose="cast";
    const charge=progress(t-2.45,1.47);
    const strength=progress(t-3.94,.17)*(1-progress(t-4.47,.26));
    const tint=airborne?"#ff4059":"#17cffa";
    const ax=cx+s.dir*7*u,ay=cy-1.3*u;
    if (!airborne) {
      art.save();
      art.translate(ax,ay);
      art.scale(s.dir*u,u);
      art.rotate(Math.atan2(my-ay,Math.abs(mx-ax)));
      art.translate(-recoil*2,0);
      const appear=progress(t-2.4,.5);
      art.scale(appear,appear);
      pixel("#17132f",-1,-3,13,6);
      pixel("#17132f",1,2,3,4);
      pixel("#397190",0,-2,10,4);
      pixel("#a8e7ec",0,-2,8);
      pixel("#ffae4a",1,0,4,2);
      pixel("#181330",9,-4,3,8);
      pixel("#53e2ff",10,-3,1,6);
      art.restore();
    }
    const angle=Math.atan2(my-ay,mx-ax);
    const muzzleX=ax+Math.cos(angle)*(12-recoil*2)*u;
    const muzzleY=ay+Math.sin(angle)*(12-recoil*2)*u;
    for (const source of airborne ? [1.5,5.5] : [0]) {
      const ox=airborne ? cx+s.dir*source*u : muzzleX;
      const oy=airborne ? cy-3.7*u : muzzleY;
      const radius=charge*(1-progress(t-4.45,.43));
      pixel(tint,ox-5*radius,oy-5*radius,10*radius,10*radius);
      pixel("#fffadc",ox-2*radius,oy-2*radius,4*radius,4*radius);
      if (charge<1) sparksAt(ox,oy,35,1-charge,[tint,"#fff0b4"]);
      beam(ox,oy,mx,my,strength,tint);
    }
    sparksAt(mx,my,54,(t-4.13)/1.05,[tint,"#ffdc74","#ffffff"]);
  } else {
    say("safe",pick(["Back to your sentence.","Good as new. Mostly.","No more biting."]));
    if (!airborne) pose="idle";
  }
  if (t>=7.08) {
    x=s.left;
    y=s.top;
    endStory();
    body.land(120);
  }
}
scenes.invasion=invasion;
scenes.hero=invasion;

// Threads fan out one stitch at a time. Each tread firms up before his boots arrive.
function weaveStairs(t,s) {
  sceneSpace();
  const w=s.width, h=s.height;
  const stride=Math.min(w*1.24,((s.dir>0 ? innerWidth-s.left-w : s.left)-9)/4);
  const rise=Math.min(37,(s.top-12)/4);
  const base=s.top+h;
  if (t<1.15) say("loom","Scarf, knit me a shortcut.");
  else hint.hidden=true;
  for(let i=1;i<=4;i++) {
    const age=t-(i-1)*1.22;
    const spread=easeInOut(progress(age,.83))*(i===4 ? 1 : 1-easeInOut(progress(t-5.5-i*.25,.85)));
    if (!spread) continue;
    const edge=s.left+w/2+s.dir*(i*stride-w*.56);
    const level=base-rise*i;
    const tip=edge+s.dir*w*1.12*spread;
    const bounce=Math.sin(Math.PI*progress(age-1.32,.36))*3;
    const left=Math.min(edge,tip);
    const length=Math.abs(tip-edge);
    const floor=level+bounce;
    pixel("#211633",left-1,floor-1,length+2,13);
    pixel(scarfDye[0],left,floor,length,9);
    pixel(scarfDye[1],left,floor,length,4);
    pixel("#ffe699",left,floor,length,2);
    for (let j=5;j<length-4;j+=9) {
      pixel("#ffdb75",left+j,floor+5,3,3);
      pixel("#ffdb75",left+j-2,floor+6,7,1);
    }
    if (age<1.22) {
      for(let k=0;k<3;k++) {
        art.beginPath();
        art.moveTo(x+w/2+s.dir*w*.33,y+h*.43);
        art.quadraticCurveTo(tip,level-28+Math.sin(age*6+k)*16,tip,floor+k*3);
        art.strokeStyle=[scarfDye[1],"#ffeda9",scarfDye[0]][k];
        art.lineWidth=2.5;
        art.stroke();
      }
      sparksAt(tip,floor,24,age/1.22,["#ffd164","#ffefa2",scarfDye[1]]);
    }
  }
  const step=clamp((t-.72)/1.22,0,4);
  const completed=Math.floor(step);
  const p=progress((step-completed)*1.22,.71);
  const position=completed+easeInOut(p);
  if (t>.72 && footing) useFooting(null);
  x=s.left+s.dir*stride*position;
  y=s.top-rise*position-4*p*(1-p)*Math.min(22,s.top-rise*completed-4);
  vy=p>0 && p<1 ? (2*p-1)*78 : 0;
  pose=t<.72 ? "cast" : position===4 ? "sit" : p<1 ? "jump" : "cast";
  if (p===1 && s.landed!==completed) {
    s.landed=completed;
    body.land(102);
  }
  if (t>7.2) {
    useFooting(makeStep(x+w/2,y+h,w*1.12));
    endStory();
  }
}
scenes.stairs=weaveStairs;

function rift(t,s) {
  sceneSpace();
  const cx=clamp(s.left+s.width/2+s.dir*Math.min(210,innerWidth*.32),80,innerWidth-80);
  const cy=clamp(s.top,innerHeight*.29,innerHeight*.71);
  const length=Math.min(226,innerHeight*.27);
  const split=easeInOut(progress(t-.6,2.25))*(1-easeInOut(progress(t-4.65,1.75)));
  if (!s.fabric) {
    s.fabric=true;
    magicLayer.classList.add("behind");
    for (const el of visible("main h1, main h2, main h3, .hero-description, .hero-links, .project-meta, .repo-info, .tags, .skill-row p, .filters")) {
      const box=el.getBoundingClientRect();
      const side=box.left+box.width/2<cx?-1:1;
      const warp={translate:side*13+"px "+(box.top<cy?-7:7)+"px",rotate:side*1.8+"deg",scale:"1.035 .94"};
      s.animations.push(el.animate([{}, {...warp,offset:.43}, {...warp,offset:.69},{}],{duration:6400,easing:"ease-in-out"}));
    }
  }
  if (t<2.6) say("pull","It’s just one loose thread…");
  else if (t<5) say("torn","That’s a lot of space.","surprised");
  else say("sew","A stitch here, a knot there.");
  pose=t<2.6 || t>4.6 ? "cast" : "surf";
  const seam=(i)=>cx+Math.sin(i*4.4)*10+Math.cos(i*1.8)*6;
  const spread=(i)=>Math.sin(Math.PI*i/24)*split*(48+9*Math.sin(i*1.7+t*2));
  const row=i=>cy+length*(i/12-1)*Math.sqrt(split);
  if (split>0) {
    art.save();
    art.beginPath();
    for(let i=0;i<=24;i++) art.lineTo(seam(i)-spread(i),row(i));
    for(let i=24;i>=0;i--) art.lineTo(seam(i)+spread(i),row(i));
    art.closePath();
    art.strokeStyle="#583488";
    art.lineWidth=10*split;
    art.stroke();
    art.strokeStyle="#91fff9";
    art.lineWidth=4*split;
    art.stroke();
    art.clip();
    const night=art.createRadialGradient(cx,cy,6,cx,cy,length);
    night.addColorStop(0,"#432681");
    night.addColorStop(.6,"#130c3b");
    night.addColorStop(1,"#050825");
    art.fillStyle=night;
    art.fillRect(cx-100,cy-length,200,length*2);
    for(let i=0;i<85;i++) {
      const radius=(i*43+t*(7+i%7))%length;
      const a=i*2.4+t*.16;
      const px=cx+Math.cos(a)*radius, py=cy+Math.sin(a)*radius;
      pixel(i%3?"#fffad1":"#85f5ff",px,py,2+i%3,2+i%3);
    }
    art.translate(cx,cy);
    art.rotate(-.46);
    art.fillStyle="#ec7b77";
    art.beginPath();
    art.arc(0,0,18,0,Math.PI*2);
    art.fill();
    art.strokeStyle="#ffeeae";
    art.lineWidth=4;
    art.beginPath();
    art.ellipse(0,0,33,7,0,0,Math.PI*2);
    art.stroke();
    art.restore();
    for(let i=0;i<18;i++) {
      const k=(i/18+t*.36)%1;
      const j=i%2?1:-1;
      pixel(i%3?scarfDye[1]:"#8af9ff",cx+j*(56+65*k)*split,cy+Math.sin(i*2.3+t)*length*split,5*(1-k),6);
    }
    const thread=clamp(Math.floor((t-4.6)*14),0,24);
    if (thread) {
      for(let i=1;i<thread;i+=2) lineBetween(seam(i)-spread(i)-3,row(i),seam(i+1)+spread(i+1)+3,row(i+1),scarfDye[1],3);
      lineBetween(x+s.width/2,y+s.height/2,seam(thread),row(thread),scarfDye[1],3);
    }
  }
  if(t>7.4) endStory();
}
scenes.rift=rift;

function gardenSpot() {
  const beds=ledgesInView().filter(edge => edge.top>135 && edge.top<innerHeight-24 &&
    edge.node.matches("h1,h2,h3,.button,.filter,.repo-info a,#forecast button,.intro-line,.eyebrow") &&
    !edge.node.matches(":focus,.pip-missing") && !edge.node.closest("form:focus-within"));
  if (!beds.length) return null;
  const bed=pick(beds);
  const dir=(bed.left+bed.right)/2>innerWidth*.5 ? 1:-1;
  const button=bed.node.matches("button,.button");
  if (button) bed.top=bed.node.getBoundingClientRect().top;
  const root=clamp((bed.left+bed.right)/2,26,innerWidth-26);
  return {bed,root,dir,scroll:scrollY,mode:pick(["bloom","bloom","giant","wilt"])};
}
function flower(cx,cy,p,height,phase,color,wilt) {
  const stem="#166458";
  const tipX=cx+Math.sin(phase)*5*p+12*wilt;
  const tipY=cy-height*p+height*.48*wilt;
  art.beginPath();
  art.moveTo(cx,cy);
  art.quadraticCurveTo(cx-4,cy-height*p*.84,tipX,tipY);
  art.strokeStyle=stem;
  art.lineWidth=3.5;
  art.stroke();
  for (const dir of [-1,1]) {
    const leaf=cy-height*(dir>0?.35:.52)*p;
    pixel("#188357",cx+(dir>0?0:-10)*p,leaf,10*p,5*p);
    pixel("#7ecf57",cx+(dir>0?6:-12)*p,leaf-3*p,6*p,4*p);
  }
  const scale=progress(p-.58,.42)*(1-wilt*.6);
  if (scale<=0) return;
  art.save();
  art.translate(tipX,tipY);
  art.scale(scale,scale);
  art.rotate(Math.sin(phase)*.16+wilt*1.2);
  for (let j=0;j<5;j++) {
    art.rotate(2*Math.PI/5);
    pixel("#482045",-5,-14,10,12);
    pixel(color,-4,-12,8,10);
    pixel("#fff5cb",-2,-11,4,3);
  }
  pixel("#723938",-6,-5,12,10);
  pixel("#ffcc4d",-4,-4,8,7);
  art.restore();
}
function waterPage(t,s) {
  sceneSpace();
  const {bed,root,scroll,mode}=s.plant;
  const node=bed.node;
  const dy=scrollY-scroll;
  const top=bed.top-dy;
  if (!node.isConnected || top<0 || top>innerHeight+36) {
    endStory();
    if (Math.abs(dy)>40 && performance.now()-lastInput<1200) catchWind(dy);
    return;
  }
  y=s.top-dy;
  if (footing) {
    footing.top=y+s.height;
    useFooting(footing);
  }
  const unit=s.width/22;
  const handX=x+s.width/2+7*s.dir*unit,handY=y+s.height*.46;
  const pour=easeInOut(progress(t,.9))*(1-easeInOut(progress(t-2.6,.75)));
  const colors=["#f86d87","#ffc548","#a17aff"];
  if (t<3.35) {
    pose="cast";
    say("water",pick(["You look thirsty.","I found a seed in my boot.","One drop. Maybe two."]));
    art.save();
    art.translate(handX,handY);
    art.scale(unit*s.dir,unit);
    art.rotate(pour*.42);
    pixel("#152c49",-2,-6,7,6);
    pixel("#a5f3ee",-1,-5,5,4);
    pixel("#152c49",0,-3,10,9);
    pixel("#39bfb6",1,-2,8,7);
    pixel("#9cfff2",1,-2,8,2);
    for(let k=0;k<7;k++) pixel("#277a91",9+k,2-k,2,3);
    pixel("#a4fff5",14,-6,4,3);
    art.restore();
    const angle=pour*.42;
    const mouth=handX+s.dir*(17*Math.cos(angle)+4*Math.sin(angle))*unit;
    const lip=handY+(17*Math.sin(angle)-4*Math.cos(angle))*unit;
    for (let i=0;i<22;i++) {
      const p=(t-.55-i*.085)/.69;
      if (p<0 || p>=1) continue;
      const dx=root+(i%5-2)*5-mouth;
      const px=mouth+dx*p;
      const py=lip+(top-lip)*p*p-22*p*(1-p);
      pixel("#2576b4",px-1,py,5,6);
      pixel("#a0f4ff",px,py,3,4);
    }
  } else {
    pose="idle";
    say("result",mode==="giant"?"I said ONE drop!":mode==="wilt"?"Oh no. Too much?":"A whole little garden!",mode==="bloom"?"happy":"surprised");
  }
  const rise=easeInOut(progress(t-1.55,1.9));
  const fade=easeInOut(progress(t-5.7,1.4));
  const wilt=mode==="wilt"?easeInOut(progress(t-3.3,1.48)):0;
  if (t>1.5 && !s.sown) {
    s.sown=true;
    s.soilHeight=node.getBoundingClientRect().height;
    const peak=mode==="giant"?{scale:"1.12 1.22"}:mode==="wilt"?{scale:".78 .65",filter:"sepia(1) saturate(.4)"}:{scale:"1.02 1.04"};
    const siblings=node.matches("button,.button") ? [...node.parentElement.children].filter(el=>el!==node) : [];
    for (const el of [node,...siblings]) {
      const shift=el===node ? peak : {translate:Math.sign(el.getBoundingClientRect().left-bed.left)*(mode==="giant"?14:-5)+"px 0"};
      s.animations.push(el.animate([{}, {...shift,offset:.48},{...shift,offset:.74},{}],{duration:5550,easing:"ease-in-out"}));
    }
  }
  if (s.sown && rise>0 && fade<1) {
    const spread=Math.min(36,(bed.right-bed.left)*.33);
    // Anchor the roots to the animated upper edge without forcing layout per frame.
    const heightShift=mode==="giant" ? -.11 : mode==="wilt" ? .175 : -.02;
    const level=top+s.soilHeight*heightShift*easeInOut(progress(t-1.5,2.66))*(1-fade);
    for (let i=-1;i<=1;i++) {
      const stage=easeInOut(progress(t-1.55-Math.abs(i)*.56,1.65))*(1-fade);
      if (stage) flower(root+spread*i,level,stage,(mode==="giant"?83:55)-Math.abs(i)*15,t*2.2+i,colors[i+1],wilt);
    }
    sparksAt(root,level-44,49,(t-3.2)/1.4,colors);
  }
  if (t>7.12) endStory();
}
scenes.grow=waterPage;
