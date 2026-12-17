// The page editor only applies reversible, local visual changes. Never execute
// a string from the terminal or touch form data.
const patches={
  aurora:["sky.add(‘aurora’)","I can paint with light!"],
  bug:["bugs.pop()","Why does it have LEGS?!"],
  bloom:["flowers.grow(12)","I made the page a garden."],
  gravity:["gravity *= -1","Wrong sign. My bad."],
  pixels:["world.grid = true","Who left the wireframe on?"]
};
function desk(t,s,fold) {
  const unit=s.width/22;
  art.save();
  art.translate(x+s.width/2,y+s.height/2);
  art.scale(s.dir*unit,unit);
  art.translate(6,9);
  art.scale(fold,fold);
  const rim="#1b1330";
  pixel(rim,-1,-3,21,5);
  pixel("#be6b44",0,-2,19,2);
  pixel("#ffd88e",0,-2,18);
  pixel(rim,0,-5,17,3);
  pixel("#8fa1b3",1,-4,15);
  for(let i=0;i<5;i++) pixel(i===Math.floor(t*12)%5?"#fff1ac":"#413969",1+i*2,-5,1,1);
  pixel(rim,11,-19,11,16);
  pixel("#696294",12,-18,9,13);
  pixel("#241e42",12,-17,8,10);
  for(let i=0;i<4;i++) pixel(i%2?"#f4b566":"#78ffd1",13,-16+i*2,1+Math.floor((t*5+i)%6));
  pixel("#79f4c0",18,-5,2);
  pixel("#21132a",2,0,2,3);
  pixel("#21132a",16,0,2,3);
  art.restore();
}
function terminal(t,s) {
  const text=patches[s.patch][0].replaceAll("‘","'").replaceAll("’","'");
  const left=clamp(x+s.width/2+s.dir*65-91,6,innerWidth-188);
  const top=y-52;
  art.save();
  // The interpreter runs in a tiny speech panel. Keep its type crisp at 1x.
  art.translate(left,top);
  pixel("#181129",0,0,182,48);
  pixel("#524468",3,3,176,12);
  pixel("#ff846d",8,7,5,5);
  pixel("#ffd47c",16,7,5,5);
  pixel("#73dbb4",24,7,5,5);
  art.font="bold 12px monospace";
  art.fillStyle="#fff0c7";
  art.fillText("pip.js",70,13);
  art.font="bold 14px monospace";
  art.fillStyle="#89f9c0";
  const count=Math.floor(text.length*progress(t-.45,2.54));
  art.fillText("> "+text.slice(0,count)+(Math.floor(t*4)%2?"_":""),9,36);
  art.restore();
}
function beetle(px,py,t,scale=1) {
  art.save(); art.translate(px,py);
  art.scale(scale*2.5,scale*2.5);
  const ink="#21162c";
  for (const side of [-1,1]) {
    for(let k=0;k<3;k++) {
      const h=k*3-2+Math.sin(14*t+k*2+side);
      pixel(ink,side*6-1,h,3,2);
      pixel(ink,side*8,h+1,1,2);
    }
    lineBetween(side*2,-3,side*5,-8,ink,1.5);
    pixel("#ffb052",side*5-1,-9,2,2);
  }
  pixel(ink,-6,-4,13,10);pixel(ink,-4,-6,9,13);
  pixel("#8d243f",-5,-3,11,8);pixel("#ff6152",-4,-4,9,7);
  pixel("#ffbc62",-3,-4,6,1);
  pixel(ink,-4,-2,9,4);
  for(const side of [-1,1]) pixel("#b5ff99",side*2-1,-1,2,2);
  pixel(ink,0,3,1,3);
  art.restore();
}
// Compute each projectile's muzzle position and target at its actual firing
// and impact times. A dropped render frame cannot skip a hit or stretch a shot.
function fireRounds(age,s,target,rounds=3,interval=.81) {
  pose="aim";
  expression="focused";
  const u=s.width/22;
  const gripX=x+s.width/2+s.dir*7.5*u, gripY=y+s.height*.47;
  const flight=.36;
  const shell=Math.min(rounds-1,Math.max(0,Math.floor((age-.48)/interval)));
  const fired=.48+shell*interval;
  const elapsed=age-fired;
  const [tx,ty]=target(fired+flight);
  const angle=Math.atan2(ty-gripY,Math.abs(tx-gripX));
  const kick=Math.sin(Math.PI*progress(elapsed,.22));
  const pull=progress(age,.33);
  art.save();
  art.translate(gripX,gripY);
  art.scale(s.dir*u,u);
  art.rotate(angle-.19*kick);
  art.scale(pull,pull);
  art.translate(-kick*2.1,0);
  // A profile with an offset grip, steel slide, sights, trigger guard and bore.
  const ink="#170f2b";
  pixel(ink,-2,-4,17,6);pixel(ink,0,0,4,7);pixel(ink,2,2,5,1);
  pixel(ink,6,0,1,3);pixel(ink,1,-5,2,1);pixel(ink,12,-5,2);
  pixel("#657699",-1,-3,14,3);pixel("#d4dee2",0,-3,13);
  pixel("#3a3a55",1,0,10,1);pixel("#c66e40",1,1,2,5);
  pixel("#ffca68",4,1);pixel("#ffcc71",12,-5);
  pixel("#414264",14,-3,1,3);
  if(elapsed>=0 && elapsed<.105) {
    pixel("#ff9447",15,-4,5,5);pixel("#ffec83",16,-3,7,3);pixel("#fffcea",16,-2,9);
  }
  art.restore();
  if(elapsed<0) return;
  const sx=gripX+s.dir*u*(15*Math.cos(angle)+2*Math.sin(angle));
  const sy=gripY+u*(15*Math.sin(angle)-2*Math.cos(angle));
  if(elapsed<flight) {
    const p=elapsed/flight;
    art.save();art.translate(sx+(tx-sx)*p,sy+(ty-sy)*p);
    art.rotate(Math.atan2(ty-sy,tx-sx));
    pixel(ink,-6,-4,12,8);pixel(ink,6,-2,3,4);
    pixel("#ffae39",-5,-2,11,4);pixel("#fff8b0",-3,-2,7,2);
    art.restore();
  }
  if(elapsed<.67) {
    const p=elapsed/.67;
    art.save();art.translate(gripX-s.dir*p*32,gripY-85*p+124*p*p);
    art.rotate(10*p);pixel(ink,-4,-3,9,6);pixel("#ffbf6b",-3,-2,6,3);art.restore();
  }
  sparksAt(tx,ty,31,(elapsed-flight)/.42,["#ffe769","#ff8b40","#faf4be"]);
}
function codePatch(s) {
  const nodes=visible("main h1,main h2,main h3,.hero-links,.intro-line,.repo-info,.filters,.eyebrow,.tags,.project-meta");
  const options={duration:4700,easing:"ease-in-out"};
  for(const [i,el] of nodes.entries()) {
    const effect={
      gravity:{translate:"0 -18px",rotate:(i%2?4:-4)+"deg"},
      aurora:{color:i%2?"#eba143":"#45bcac",textShadow:"2px 3px #37203f"},
      bug:{textShadow:"-3px 0 #17dcd8,3px 0 #ed4562",translate:(i%2?4:-4)+"px 0"},
      pixels:{outline:"2px dashed #db6f56",outlineOffset:"5px"},
      bloom:{translate:"0 4px",rotate:(i%2?1:-1)+"deg"}
    }[s.patch];
    s.animations.push(el.animate([{}, {...effect,offset:.19},{...effect,offset:.78},{}],options));
  }
  s.beds=nodes.map(el=>el.getBoundingClientRect());
}
function developer(t,s) {
  sceneSpace();
  if(!s.patch) {
    s.patch=mind.nextPatch();
    if(!footing?.node)useFooting(nearbyLedge(x,y+s.height,s.width,1)||scarfSupport(x+s.width/2,y+s.height));
  }
  const bad=s.patch==="bug";
  if(t<3.6) {
    pose="typing";expression="focused";
    desk(t,s,easeInOut(progress(t,.48)));
    if(t>.44) terminal(t,s);
    return;
  }
  if(!s.beds) codePatch(s);
  const age=t-3.6;
  if(age<.72) desk(t,s,1-easeInOut(progress(age,.72)));
  if(age<2.35) say("compiled",patches[s.patch][1],bad?"surprised":"happy");
  if(bad) {
    const cx=s.left+s.width/2;
    const room=Math.min(275,(s.dir===1?innerWidth-cx:cx)-26);
    const path=a=>{
      const p=easeInOut(progress(a,1.6));
      return [cx+s.dir*(44+(room-44)*p-15*Math.sin(a*3)*p),
        s.top+6-39*Math.sin(Math.PI*p)+Math.sin(a*6)*11];
    };
    const [bx,by]=path(age);
    const hit=age-4.14;
    if(hit<.38) beetle(bx,by,age,progress(age,.33)*(1-progress(hit,.38)));
    if(age>1.68 && age<4.82) {
      hint.hidden=true;
      fireRounds(age-1.68,s,a=>path(a+1.68));
    } else pose="idle";
    if(age>4.65) say("fixed","Zero bugs. For now.");
    if(age>6.75) finishScene("debugged");
    return;
  }
  pose="cast";
  const strength=easeInOut(progress(age,.82))*(1-easeInOut(progress(age-3.44,1.2)));
  if(s.patch==="aurora") {
    for(let i=0;i<4;i++) {
      art.beginPath();
      for(let j=0;j<=64;j++) art.lineTo(j*innerWidth/64,innerHeight*.29+Math.sin(j*.115+t)*48+Math.sin(j*.27-t)*18+i*13);
      art.lineWidth=14;art.strokeStyle=["#52f1ce","#69baff","#bb80ff","#ffb592"][i];
      art.globalAlpha=.47*strength;art.stroke();
    }
    art.globalAlpha=1;
  } else if(s.patch==="bloom") {
    for(const bed of s.beds.slice(0,5)) for(let i=0;i<3;i++)
      flower(bed.left+bed.width*(i+1)/4,bed.top,strength,32+10*(i%2),t+i,["#ffb348","#ff6f7f","#bc8cff"][i],0);
  } else if(s.patch==="pixels") {
    art.globalAlpha=.25*strength;
    for(let j=0;j<innerWidth;j+=32) lineBetween(j,0,j,innerHeight,"#36bcaf",2);
    for(let j=0;j<innerHeight;j+=32) lineBetween(0,j,innerWidth,j,"#36bcaf",2);
    art.globalAlpha=1;
  } else {
    const h=Math.min(89,s.top-30)*strength;
    y=s.top-h;pose="glide";
    for(let i=0;i<15;i++) pixel("#ffb545",x+s.width/2+Math.sin(i)*31,y+s.height+(i*19-age*42+300)%92,4,4);
    if(age>2.5) say("undo","Found the undo key.");
  }
  if(age>4.82) { y=s.top; finishScene(s.patch); }
}
scenes.developer=developer;
