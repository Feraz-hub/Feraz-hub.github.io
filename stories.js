// Vignettes share an opening, a hold and a recovery. Each draws its own
// physical props and returns the page to its prior state on interruption.
const beats={
  wheel:["Wheels are just fast O’s.","That left a mark."],
  fishing:["An I, a line, a little patience…","I caught a hyperlink!"],
  question:["Can I borrow this question mark?","That answers that."],
  peel:["Is this wallpaper?","There’s a whole world under it."],
  supper:["My pocket has a kitchen.","Who ate the other half?"],
  clone:["One tiny assistant.","No, I’m the original!"],
  shadow:["Why are you copying me?","That wasn’t my move."],
  butterfly:["Come back, little pixel.","She likes the scarf."],
  snowman:["I’ll make some company.","He wants my scarf."],
  graffiti:["A blank bit of wall!","Signed. Very discreetly."],
  camp:["I pay rent in pixels.","Room for one more."],
  firepit:["Anyone for a marshmallow?","Toasted to perfection."],
  treasure:["Something’s under this one.","A spare star!"],
  dot:["That dot looks regulation size.","Nothing but net."],
  skate:["Four wheels. One button.","I meant to do that."],
  beanstalk:["Just one bean.","I should’ve read the packet."],
  dream:["Five more pixels…","I dreamt I was taller."],
  punch:["Can I reach through there?","Ouch. Yep."],
  push:["This page is a little off-centre.","Heavy website."],
  spinner:["Is this thing loading?","I was the loading bar."],
  stars:["Sun’s clocking out.","I’m on the night shift."],
  photo:["Hold still, little cursor.","Keeping that one."],
  frog:["I said LOG, not frog!","Ribbit. I mean, hi."],
  rocket:["Launch in three… two…","We’ll call that a prototype."],
  plane:["A very lightweight build.","Did I need that page?"],
  band:["One, two, three, four…","We’re called The Semitones."],
  crown:["A copyright crown!","King of this little corner."],
  stretch:["Morning, knees.","Ready for absolutely anything."],
  repair:["I owe this page a patch.","Good as new."],
  revenge:["We meet again, button.","Fine. Truce."],
  rainCrash:["Whoa! Slippery landing!","I think it needs a flower."],
  looseThread:["Just one loose thread…","Was that holding everything up?"],
  gravityWell:["Who moved the floor?","Gravity’s back. I think."],
  fourthWall:["Wait. Who keeps moving the page?","Feranmi! Why am I JavaScript?!"],
  forgotten:["There’s another page back here.","Is this where drafts go?"]
};
const vignettes=Object.keys(beats);
const weaves=["swing","scarfPet","dragon","trampoline","pocketSpace","sword","bridge","hammock","glove","stitch"];
function drawDoor(cx,cy,scale,t) {
  art.save();art.translate(cx,cy);art.scale(scale*.52,scale);
  for(let n=4;n>=0;n--) {
    art.beginPath();art.ellipse(0,0,29+n*2,36+n*2,0,0,Math.PI*2);
    art.fillStyle=[inks.x,inks.b,inks.w,inks.c,inks.p][n];art.fill();
  }
  for(let i=0;i<15;i++) pixel(inks.w,Math.cos(i*7+t)*22,Math.sin(i*7+t)*29,2,2);
  art.restore();
}
function decorate(s,node,frames,duration=5300) {
  if(!node || !node.isConnected || node.matches(":focus,:focus-within"))return;
  s.animations.push(node.animate(frames,{duration,easing:"ease-in-out"}));
}
function stageNote(s) {
  const center=s.left+s.width/2;
  const side=s.dir;
  const room=(side===1?innerWidth-center:center)-28;
  const stretch=Math.min(154,room);
  return {cx:center,cy:s.top+s.height/2,ground:s.top+s.height,end:center+side*stretch,side,stretch};
}
function borrowSymbol(s,char) {
  if(!CSS.highlights || !window.Highlight)return;
  for(const el of visible("h1,h2,h3,.intro-line,.eyebrow,.repo-info a,main p,footer span")) {
    const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    let node;
    while((node=walker.nextNode())) {
      const i=node.data.toUpperCase().indexOf(char);
      if(i<0)continue;
      const range=new Range();
      range.setStart(node,i);range.setEnd(node,i+1);
      const box=range.getBoundingClientRect();
      CSS.highlights.set("pip-letter",new Highlight(range));
      s.cleanup=()=>CSS.highlights.delete("pip-letter");
      return box;
    }
  }
}
function vignette(t,s) {
  sceneSpace();
  const k=s.kind;
  const {cx,cy,ground,end,side,stretch}=stageNote(s);
  const hand=cx+side*15;
  const intro=progress(t,.9);
  const p=easeInOut(progress(t-1.36,3.65));
  const back=easeInOut(progress(t-5.37,1.45));
  const hold=intro*(1-back);
  const arc=Math.sin(Math.PI*p);
  const scale=hold*3;
  const bob=Math.sin(t*4);
  const lines=beats[k];
  if(!s.opened) {
    s.opened=true;
    const symbol={wheel:"O",fishing:"I",question:"?",dot:".",crown:"©"}[k];
    if(symbol)s.source=borrowSymbol(s,symbol);
    say("intro",s.reason||lines[0]);
    if(s.focus) {
      const frame=k==="peel" || k==="plane"?{scale:".07 .65",rotate:"-8deg",opacity:.2}:
        k==="skate"?{translate:side*26+"px -24px",rotate:"6deg"}:
        k==="rainCrash"?{scale:"1.15 .76",rotate:"-3deg"}:{translate:"0 -18px",rotate:"4deg"};
      decorate(s,s.focus,[{}, {...frame,offset:.28},{...frame,offset:.7},{}],6700);
    }
    if(k==="push" || k==="gravityWell") {
      for(const el of visible("h1,h2,h3,.hero-links,.repo-info,.project-meta,.skill-row p,.eyebrow,.hero-description")) {
        const sign=el.getBoundingClientRect().top>cy?-1:1;
        decorate(s,el,[{},{translate:k==="push"?side*17+"px 0":"0 "+sign*26+"px",rotate:k==="push"?".65deg":sign*4+"deg"},{}],6100);
      }
    }
    if(["wheel","skate","push","butterfly","revenge"].includes(k)) {
      useFooting({left:Math.min(cx,end)-24,right:Math.max(cx,end)+24,top:ground});
    }
    if(k==="stars")decorate(s,document.querySelector(".hero"),[{}, {filter:"brightness(.6) hue-rotate(34deg)"},{}],6400);
    if(k==="photo") {s.px=gazeX||end;s.py=gazeY||cy;}
  }
  if(t>2 && t<4.96)hint.hidden=true;
  if(t>=4.96)say("out",lines[1],["rocket","punch","frog"].includes(k)?"surprised":"happy");
  pose="cast";
  if(s.source && (t<.9 || t>5.37)) {
    const box=s.source;
    caption({wheel:"O",fishing:"I",question:"?",dot:".",crown:"©"}[k],box.left+(hand-box.left)*hold,box.top+s.origin-scrollY+(cy-box.top-s.origin+scrollY)*hold,27);
  }
  if(k==="wheel") {
    const dx=side*stretch*p*(1-back);
    stamp("wheel",hand+dx,ground-20,scale,side*p*8);
    x=s.left+dx*.76;
    pose=arc>.12?"run":"cast"; vx=side*55*arc;
    for(let i=0;i<p*13;i++)pixel("#583652",hand+i*side*stretch/13,ground-3,4,2);
  } else if(k==="fishing") {
    const tip=hand+side*36*hold;
    lineBetween(hand,cy,tip,cy-40*hold,inks.k,5);
    caption("I",tip,cy-40*hold,19,inks.g);
    const py=ground-5-p*44;
    lineBetween(tip,cy-40*hold,end,py,inks.w,1.8);
    for(let i=-2;i<=2;i++)pixel(inks.c,end+9*i,ground+Math.sin(i+t*5)*2,9,3);
    if(p>.27)stamp("fish",end,py,scale*.88,bob*.36,side);
  } else if(k==="question") {
    const anchorY=Math.max(25,cy-114);
    caption("?",end,anchorY,36,inks.g);
    x=s.left+side*stretch*arc*.7;
    y=s.top-arc*54;
    pose="jump";
    cord(x+s.width/2, y+9,end,anchorY+15,20*(1-p),4);
  } else if(k==="peel" || k==="plane") {
    const px=hand+side*stretch*p;
    if(k==="plane")stamp("plane",px,cy-arc*85,scale*1.3,-arc*.42*side,side);
    else {
      drawDoor(end,cy-12,hold,t);
      pixel(inks.w,px-18,cy-34,35*(1-p),44);
      pixel(inks.s,px-15,cy-29,25*(1-p),13);
      if(p>.66)caption("?!",end,cy-13,24);
    }
  } else if(k==="supper" || k==="firepit") {
    stamp(k==="supper"?"fridge":"fire",end,ground-24,scale);
    const px=end+(hand-end)*p;
    if(k==="supper")stamp("sandwich",px,cy-arc*24,scale*(1-.55*p),-arc*.25);
    else {
      lineBetween(hand,cy,px,cy-15,inks.k,3);
      pixel(p>.72?inks.g:inks.w,px-5,cy-21,12,11);
      sparksAt(end,cy,24,(t%1),[inks.o,inks.g]);
    }
  } else if(k==="clone" || k==="shadow") {
    if(k==="shadow")art.filter="brightness(.25) sepia(1)";
    tinyPip(end,ground-15-arc*37+4*bob,hold*(k==="clone"?.62:.93),-side);
    art.filter="none";
    if(p>.36)caption(k==="shadow"?"!":"ha!",end,cy-51,21,inks.g);
    pose=p>.51?"idle":"cast";
  } else if(k==="butterfly") {
    const px=end+(cx-end)*p;
    stamp("moth",px,cy-42-arc*32+bob*8,scale*.75,Math.sin(9*t)*.4);
    x=s.left+arc*side*34;pose=arc>.1?"walk":"idle";vx=side*40*arc;
  } else if(k==="snowman" || k==="camp") {
    const build=scale*(.25+.75*p);
    stamp(k==="camp"?"house":"snowman",end,ground-build*6,build);
    if(k==="snowman")for(let i=0;i<16;i++)pixel(inks.w,end+Math.sin(i)*34,ground-(i*15-t*23+300)%85,4,4);
    if(k==="camp" && p>.65)for(let i=1;i<=3;i++)pixel(inks.w,end+15+4*Math.sin(t+i),ground-43-i*6,5,5);
  } else if(k==="graffiti" || k==="repair" || k==="looseThread") {
    const px=hand+side*stretch*p;
    if(k==="graffiti") {
      caption("PIP WAS HERE".slice(0,Math.ceil(p*12)),(hand+end)/2,cy-13,21,scarfDye[1]);
      sparksAt(px,cy,14,(t*2)%1,[inks.g,inks.r]);
    } else {
      for(let i=0;i<10;i++) {
        const px=hand+side*i*stretch/10;
        const sewn=k==="repair"?i<p*10:i>=p*10;
        lineBetween(px,cy-7,px+side*6,cy+8,sewn?inks.g:inks.p,sewn?3:5);
      }
      cord(hand,cy,px,cy-7,22,4);
    }
  } else if(k==="treasure") {
    stamp("chest",end,ground-13,scale);
    stamp("star",end,cy-p*45,scale*p,t*.8);
    sparksAt(end,cy-25,35,(t-3.4)/1.2,[inks.g,inks.w]);
  } else if(k==="dot") {
    lineBetween(end+side*10,ground,end+side*10,cy-52,inks.x,5);
    pixel(inks.r,end-16,cy-31,32,4);
    for(let i=-2;i<=2;i++)lineBetween(end+i*7,cy-27,end+i*4,cy-10,inks.w,2);
    const px=hand+(end-hand)*p,py=cy-arc*81-p*10;
    stamp("wheel",px,py,scale*.64,7*p);pixel(inks.o,px-7,py-7,14*hold,14*hold);
  } else if(k==="skate" || k==="revenge" || k==="rainCrash") {
    if(k==="skate") {
      x=s.left+side*arc*26; y=s.top-arc*24;pose="surf";
      for(const d of [-1,1])stamp("wheel",x+23+d*17,y+53,1.1*hold,t*6);
    } else if(k==="rainCrash") {
      y=s.top-arc*66;pose="jump";
      for(let i=0;i<12;i++)pixel(inks.c,cx+Math.sin(i)*33,ground-(i*18-t*60+500)%122,2,8);
      if(t>3.8)sparksAt(cx,ground,48,(t-4.42)/.88,[inks.s,inks.w]);
    } else {
      x=s.left+side*arc*23;
      sprite.canvas.style.rotate=-side*arc*22+"deg";
      cord(hand,cy,cx,ground,12,4);
    }
  } else if(k==="beanstalk") {
    const high=Math.min(135,s.top-10)*p*hold;
    for(let j=0;j<high;j+=3) {
      const px=cx+Math.sin(j*.1)*6;
      pixel(inks.d,px-4,ground-j,8,4);
      if(j%18===0)pixel(inks.l,px+(j%36?-16:2),ground-j,15,5);
    }
    y=s.top-high;pose="cling";
  } else if(k==="dream" || k==="stretch") {
    if(k==="dream") {
      pose="sit"; expression="blink";
      art.save();art.fillStyle="#fff4de";art.beginPath();art.ellipse(end,cy-28,34*hold,26*hold,0,0,Math.PI*2);art.fill();art.restore();
      tinyPip(end,cy-28,hold*.76);caption("z Z",cx,cy-35+bob*6,22);
    } else {
      pose="glide";sprite.canvas.style.rotate=Math.sin(t*2)*12*hold+"deg";
    }
  } else if(k==="punch") {
    drawDoor(end,cy,hold,t);
    stamp("hand",end+(hand-end)*arc,cy,scale,-.8,-side);
    sprite.canvas.style.rotate=-side*progress(arc-.8,.2)*24+"deg";
  } else if(k==="push" || k==="gravityWell") {
    sprite.canvas.style.rotate=(k==="push"?side*23:360)*arc+"deg";
    if(k==="gravityWell") {y=s.top-91*arc;pose="glide";}
    else {x=s.left+side*arc*17;expression="focused";}
  } else if(k==="spinner") {
    for(let j=0;j<12;j++)pixel(j<4?inks.c:inks.g,cx+Math.cos(t*3+j*.524)*38,cy+Math.sin(t*3+j*.524)*38,5*hold,5*hold);
    sprite.canvas.style.rotate=p*720+"deg";
  } else if(k==="stars") {
    stamp("sun",end,cy-77+p*92,scale*(1-p)*1.8);
    stamp("moon",end,cy+15-p*92,scale*p*1.8);
    cord(hand,cy,end,cy-77+p*92,19);
  } else if(k==="photo") {
    stamp("camera",hand,cy-7,scale*.86);
    const px=clamp(s.px,30,innerWidth-30),py=clamp(s.py,30,innerHeight-30);
    for(const i of [-1,1]) for(const j of [-1,1]) {
      pixel(inks.g,px+i*19-4,py+j*17,10,3);
      pixel(inks.g,px+i*22,py+j*17-5,3,10);
    }
    sparksAt(hand,cy-10,39,(t-3)/.8,[inks.w,inks.g]);
  } else if(k==="frog") {
    const spell=easeInOut(progress(t-.9,.42))*(1-easeInOut(progress(t-4.7,.5)));
    sprite.canvas.style.opacity=String(1-spell);
    stamp("frog",cx,ground-14-24*Math.abs(Math.sin(3*t))*spell,3.4*spell);
    sparksAt(cx,cy,35,(t-4.65)/.9,[inks.l,inks.c]);
  } else if(k==="rocket") {
    const crash=progress(t-3.45,1.15);
    if(crash<1)stamp("rocket",end,ground-23-arc*109,scale,-side*crash*2.6);
    sparksAt(end,ground-12,55,(t-4.4)/1.2,[inks.g,inks.o,inks.p]);
    if(crash>.64)expression="surprised";
  } else if(k==="band") {
    for(let i=0;i<4;i++){
      const px=hand+side*(12+i*stretch*.22);
      caption("CODE"[i],px,cy+Math.sin(i+t*5)*9,29,[inks.g,inks.c,inks.b,inks.r][i]);
      stamp("note",px,cy-28-(t*22+13*i)%42,scale*.53,bob*.1);
    }
  } else if(k==="crown") {
    stamp("crown",cx+(end-cx)*(1-p),cy-31-arc*34,scale);
  } else if(k==="fourthWall") {
    pose="idle";sprite.canvas.style.transform="scale("+(1+arc*.61)+")";
    caption("…",cx,cy-49,32);
  } else if(k==="forgotten") {
    const l=end-side*12;
    pixel(inks.x,l-52,cy-56,104,87);pixel("#f6f4ed",l-49,cy-53,98,81);
    for(let i=0;i<4;i++)pixel("#a09e97",l-40,cy-38+i*7,60-i*5,3);
    pixel("#e46842",l-40,cy-4,31,22);pixel("#b6c0ad",l-4,cy-4,41,22);
    caption("draft_01",l,cy-54,16);
    if(p>.43)tinyPip(l+14,cy,.49,-side);
  }
  if(t>6.83) {x=s.left;y=s.top;finishScene(k);}
}
for(const name of vignettes)scenes[name]=vignette;

// A woven strand keeps its dye as it becomes a bridge, a creature or a tool.
const weaveLines={
  swing:["Hold tight, knot.","I stuck the landing!"],
  scarfPet:["My scarf has opinions.","Fine. You choose the route."],
  dragon:["That tickles…","Definitely keeping the wings."],
  trampoline:["Extra spring today.","Lost a boot. Found a boot."],
  pocketSpace:["I packed light.","Mostly."],
  sword:["En garde, typo!","Clean cut."],
  bridge:["Mind the gap.","Handmade. By me."],
  hammock:["Do not disturb.","Was I snoring?"],
  glove:["I need a hand.","Just the one."],
  stitch:["A small tear in space.","Two stitches. Good as new."]
};
function scarfForm(t,s) {
  sceneSpace();
  const k=s.kind;
  const {cx,cy,ground,end,stretch,side}=stageNote(s);
  const p=easeInOut(progress(t-1.25,4.4));
  const envelope=easeInOut(progress(t,.94))*(1-easeInOut(progress(t-5.82,1.33)));
  const arc=Math.sin(p*Math.PI);
  const hold=side*stretch*envelope;
  const hand=cx+side*13, bob=Math.sin(t*4);
  const colours=[scarfDye[1],inks.g,inks.w];
  if(!s.woven) {
    s.woven=true;
    say("begin",weaveLines[k][0]);
    s.home=footing;
    if(s.focus && k==="glove")decorate(s,s.focus,[{},{translate:side*28+"px -36px",rotate:side*4+"deg"},{}],6750);
  }
  if(t>1.45 && t<5.46)hint.hidden=true;
  scarfLoose=envelope>.2;
  pose="cast";
  if(k==="swing") {
    const anchor=cx+side*stretch*.5;
    const length=Math.min(142,cy-26);
    x=s.left+side*stretch*arc;
    y=s.top-Math.sin(arc*Math.PI)*29;
    pose="glide";
    cord(x+23,y+3,anchor,cy-length,5,6);
    stamp("star",anchor,cy-length,2.2*envelope,t*.6);
  } else if(k==="dragon" || k==="scarfPet") {
    const flight=k==="dragon";
    if(flight) {
      x=s.left+side*stretch*arc*.65;
      y=s.top-arc*Math.min(120,s.top-8);
      pose="crossleg";
    }
    const px=flight?x+23:hand;
    const py=flight?y+47:cy;
    const head=flight?Math.min(57,stretch*.38):stretch*.74;
    const amp=flight?7:16;
    for(let i=flight?-49:0;i<head;i+=2) {
      const u=i/head;
      const dx=px+side*i*envelope;
      const dy=py+Math.sin(6*u+t*3.2)*amp*(flight?Math.abs(u):1)-u*9;
      pixel(inks.x,dx-1,dy-2,5,16);
      pixel(scarfDye[0],dx,dy,4,12);
      pixel(scarfDye[1],dx,dy,4,5);
      if(i%10===0 || i%10===1)pixel(inks.g,dx,dy+5,4,5);
    }
    const hx=px+side*head*envelope,hy=py+Math.sin(6+t*3.2)*amp-9;
    if(flight) {
      stamp("dragon",hx,hy,2.8*envelope,.08*bob,side);
      for(const n of [-1,1]) {
        const tip=px+n*45*envelope;
        cord(px,py,tip,py-19+bob*18,-18,9);
        lineBetween(tip,py-19+bob*18,px+n*19,py+6,inks.g,3);
      }
      sparksAt(hx+side*19,hy+5,27,(t*1.6)%1,colours);
    } else {
      pixel(inks.x,hx-13,hy-5,27,17);
      pixel(scarfDye[0],hx-11,hy-3,23,13);
      for(const eye of [-1,1]){pixel(inks.w,hx+eye*5-2,hy-2,5,6);pixel(inks.x,hx+eye*5-side,hy,2,3);}
      if(t>3 && t<5)caption("NO.",hx,hy-22,22);
    }
  } else if(k==="trampoline" || k==="hammock" || k==="bridge") {
    const left=Math.max(8,cx-65),right=Math.min(innerWidth-8,cx+85);
    const bounce=Math.abs(Math.sin(p*Math.PI*3));
    const sag=k==="trampoline"?(1-bounce)*14:k==="hammock"?28:4;
    if(k==="trampoline"){pose="jump";y=s.top-81*bounce+sag*.48;}
    if(k==="hammock"){pose="sit";expression="blink";y=s.top+9*envelope;x=s.left+Math.sin(t*2.5)*6*envelope;}
    if(k==="bridge"){pose="walk";x=s.left+side*arc*43;vx=side*arc*41;}
    for(const post of [left,right]) {
      pixel(inks.x,post-3,ground-8,6,18);
      pixel(inks.g,post-1,ground-8,2,14);
    }
    cord(left,ground,right,ground,sag,k==="bridge"?13:8);
    for(let i=0;i<=12;i++) {
      const u=i/12;
      pixel(inks.g,left+(right-left)*u,ground+sag*u*(1-u)*2-2,3,5);
    }
  } else if(k==="pocketSpace") {
    drawDoor(hand+hold*.45,cy,envelope,t);
    const i=Math.floor(t/1.8)%4;
    stamp(["coffee","fridge","house","rocket"][i],hand+hold*.65,cy-Math.sin(t%1.8/1.8*Math.PI)*33,3.8*envelope);
  } else if(k==="sword") {
    const strike=Math.sin(progress(t-3.3,.68)*Math.PI);
    stamp("sword",hand+side*19,cy-17,3.6*envelope,side*(strike*1.35-.6),side);
    if(t<3.65)beetle(hand+side*42,cy-7,t,.69);
    sparksAt(hand+side*42,cy,36,(t-3.62)/.85,colours);
  } else if(k==="glove") {
    const tip=hand+hold*.61;
    cord(hand,cy,tip,cy-12-arc*28,12,8);
    stamp("hand",tip,cy-12-arc*28,3.55*envelope,.23*bob,side);
  } else {
    drawDoor(end,cy-17,envelope*(1-p),t);
    for(let i=0;i<Math.floor(p*9);i++)lineBetween(end-15,cy-56+i*8,end+15,cy-50+i*8,inks.g,3);
    cord(hand,cy,end,cy-56+p*72,22,3);
    stamp("star",end,cy-56+p*72,1.55*envelope);
  }
  if(t>5.46)say("done",weaveLines[k][1]);
  if(t>7.17){x=s.left;y=s.top;finishScene(k);}
}
for(const name of weaves)scenes[name]=scarfForm;
