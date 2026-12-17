// Reuse the actual project preview as the backdrop. Never read an iframe's
// contents or draw cross-origin pixels into the character canvas.
const projectNotes={
  zentor:["Can I sign in with my scarf?","QR check-in • lecturer console"],
  crash:["I know a shortcut!","Midnight Coupe • impact study"],
  roblox:["That chest is humming.","A new thread for the scarf"],
  "ipod-player":["One more track.","Headphones on • click wheel"],
  "tic-tac-toe":["I get the middle square.","Two Pips • one board"],
  hangman:["Hold on! I brought rope.","Rescue the missing letters"],
  "flip-cards":["Nobody look behind these.","Match the pairs"],
  "Country-API":["My suitcase is all scarf.","Country explorer"],
  bean_scene:["Make that a double.","Bean Scene • coffee break"]
};
function nearbyProject() {
  return pick(visible(".demo-preview,.image-button,.zentor-image,.repo-row:not(:has(.demo-preview))")
    .filter(el=>inFrame(el) && el.getBoundingClientRect().top>125));
}
function projectName(el) {
  return el.dataset.gallery || el.closest(".repo-row")?.dataset.repo || (el.matches(".zentor-image")?"zentor":"demo");
}
function projectVisit(t,s) {
  if(!s.focus?.isConnected) return endStory();
  const kind=projectName(s.focus);
  const box=s.box;
  const shift=s.origin-scrollY;
  if(box.top+shift< -20 || box.top+shift>innerHeight) {
    endStory();
    if(performance.now()-lastInput<1000)catchWind(-shift);
    return;
  }
  sceneSpace();
  const top=box.top+shift;
  const cx=box.left+box.width/2;
  const w=Math.min(box.width-16,360);
  const title=s.focus.closest(".repo-row")?.querySelector(".repo-info a")?.textContent;
  const [intro,label]=projectNotes[kind]||["Going in!",title||"Project arcade"];
  const enter=easeInOut(progress(t-.9,1.25));
  const exit=easeInOut(progress(t-6,1.25));
  const stage=enter-exit;
  const floor=top+Math.min(130,box.height-10);
  if(t<.99) say("intro",intro);
  else hint.hidden=true;
  if(!s.built) {
    s.built=true;
    s.animations.push(s.focus.animate([{}, {filter:"brightness(.55) saturate(.82)",offset:.29},
      {filter:"brightness(.55) saturate(.82)",offset:.78},{}],{duration:7300}));
    useFooting(null);
  }
  if(stage>0) {
    art.save();art.globalAlpha=stage;
    pixel("#201334ed",cx-w/2,floor-76,w,80);
    pixel("#442b5e",cx-w/2,floor,w,3);
    caption(label,cx,floor-65,18);
    art.restore();
  }
  const a=clamp((t-2.15)/3.85,0,1);
  const px=cx-w*.25;
  const bx=cx+w*.18, by=floor-26;
  x=s.left+(px-s.width/2-s.left)*stage;
  y=s.top+shift+(floor-s.height-s.top-shift)*stage-Math.sin(stage*Math.PI)*46;
  pose=stage<.99?"jump":"cast";
  sprite.canvas.style.scale=stage>.1?"1 1":s.dir===1?"1 1":"-1 1";
  if(stage>.93) {
    const beat=Math.sin(a*25);
    if(kind==="zentor") {
      stamp("pad",bx,by,3);
      pixel("#7bf6b0",bx-24,by-12+24*a,50,2);
      if(a>.68)caption("PRESENT",bx,by,20,"#82ffca");
    } else if(kind==="crash") {
      const drive=easeInOut(progress(a,.74));
      x+=w*.38*drive*(1-easeInOut(progress(t-5.24,.74)));
      pose="drive";
      stamp("car",x+s.width/2,floor-13,3.6,drive===1?-.12:0);
      for(let j=0;j<4;j++) for(let i=0;i<3;i++) {
        const blow=progress(a-.72,.28);
        pixel(i%2?"#9e6d75":"#b88b7d",cx+w*.13+30+i*11+blow*(j+3)*5,floor-11-j*11-blow*(i+3)*12+blow*blow*55,10,10);
      }
      sparksAt(x+46,floor-15,50,(a-.72)*4,[inks.o,inks.w,inks.g]);
    } else if(kind==="roblox") {
      stamp("chest",bx,by+5,4);
      if(a>.38) {
        stamp("star",bx,by-20,2+Math.sin(t*4)*.5,t);
        sparksAt(bx,by-9,43,(a-.38)*2,[inks.g,inks.w]);
        if(!s.gift) {s.gift=true;scarfDye=s.dye;}
      }
    } else if(kind==="ipod-player") {
      y-=Math.abs(beat)*5;
      stamp("headphones",px,y+15,2.7,beat*.15);
      for(let i=0;i<4;i++)stamp("note",bx-30+i*20,by+Math.sin(a*17+i)*12,1.8,beat*.16);
    } else if(kind==="tic-tac-toe") {
      for(const n of [-8,8]) {
        lineBetween(bx+n,by-24,bx+n,by+24,inks.g,2);
        lineBetween(bx-24,by+n,bx+24,by+n,inks.g,2);
      }
      [4,0,1,7,2,8,6,3].slice(0,Math.floor(a*9)).forEach((k,i)=>caption(i%2?"O":"X",bx+(k%3-1)*16,by+(Math.floor(k/3)-1)*16,17,i%2?inks.c:inks.w));
      if(a>.87)lineBetween(bx-23,by-23,bx+22,by+22,inks.c,3);
      tinyPip(bx+52,by+6,.64,-1);
    } else if(kind==="hangman") {
      cord(px+12,by,bx,by-21,14*(1-a),4);
      tinyPip(bx,by+3-12*a,.6);
      caption("S A V "+(a>.6?"E":"_"),bx+42,by,17);
    } else if(kind==="flip-cards") {
      for(let i=0;i<4;i++) {
        const tx=bx-45+i*27;
        const face=a>.14+i*.18;
        pixel(face?inks.w:inks.p,tx-11,by-16,23,33);
        if(face)stamp(i%2?"star":"moth",tx,by,1.65);
        else caption("?",tx,by,19);
      }
    } else if(kind==="Country-API") {
      pose="walk";vx=54;
      x+=Math.sin(a*Math.PI)*w*.48;
      stamp("suitcase",x+44,by+12,2.5,.1*beat);
      stamp("plane",cx+w*.34-a*w*.5,by-11,2.5,0,-1);
    } else if(kind==="bean_scene") {
      stamp("coffee",px+28,by+5-Math.sin(a*Math.PI)*12,2.5);
      if(a>.5) {x+=beat*9;y-=Math.abs(beat)*12;pose="jump";}
      for(let i=0;i<4;i++)pixel(inks.w,px+24+i*2+Math.sin(i+t*5)*4,by-14-i*5,3,3);
    } else {
      const stars=Math.ceil(a*5);
      for(let i=0;i<stars;i++) stamp("star",bx-46+i*22,by-6*Math.sin(t*5+i),2,beat*.2);
      if(title && !s.note) {s.note=true; s.focus.closest(".repo-row")?.classList.add("pip-discovered");}
    }
  }
  if(t>=7.3) {
    x=s.left;y=s.top+shift;
    useFooting({node:s.focus,left:box.left,right:box.right,top});
    finishScene(kind);
    speak(kind==="tic-tac-toe"?"I lost. To myself.":kind==="bean_scene"?"I can hear colours!":kind==="roblox"?"It fits!":s.focus.closest(".repo-row")?.dataset.pip||"Back in one piece!");
  }
}
scenes.project=projectVisit;
