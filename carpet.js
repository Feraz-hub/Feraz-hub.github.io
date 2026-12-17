// The rug is drawn once as a flat textile. During flight the weft bends in
// narrow strips, with free corners and a quiet centre under Pip's weight.
function makeTextile() {
  const rug=document.createElement("canvas");
  rug.width=105; rug.height=31;
  const brush=rug.getContext("2d");
  const [shade,light]=scarfDye;
  const gold="#ffcb59",bone="#fff0ae",blue="#203254",turquoise="#64e7d6",ink="#22142d";
  function rect(col,l,t,w,h) {brush.fillStyle=col;brush.fillRect(l,t,w,h);}
  function diamond(cx,cy,r,colour) {
    for(let i=-r;i<=r;i++){
      const span=r-Math.abs(i);
      rect(colour,cx-span,cy+i,span*2+1,1);
    }
  }
  [ink,gold,shade,light,blue,gold,shade].forEach((colour,i)=>rect(colour,i,i,105-i*2,31-i*2));
  for(let i=8;i<99;i+=8) {
    for(const y of [3,27]){rect(blue,i-2,y-1,5,3);diamond(i,y,1,bone);}
  }
  for(const side of [-1,1]) {
    for(const y of [8,15,22]) diamond(52+side*49,y,1,bone);
    for(const d of [16,35]) {
      const mid=52+side*d;
      diamond(mid,15,8,blue);diamond(mid,15,6,gold);
      diamond(mid,15,4,light);diamond(mid,15,2,blue);diamond(mid,15,1,bone);
    }
    for(const y of [9,21]) for(const d of [8,25,42]) {
      const mid=52+side*d;
      diamond(mid,y,2,gold);diamond(mid,y,1,turquoise);
    }
  }
  diamond(52,15,13,ink);diamond(52,15,11,gold);diamond(52,15,9,blue);
  diamond(52,15,6,turquoise);diamond(52,15,4,shade);diamond(52,15,2,bone);
  return rug;
}
function rideCarpet(t,s) {
  sceneSpace();
  const w=s.width,h=s.height,dir=s.dir;
  const start=s.left+w/2, floor=s.top+h;
  // Size the weave to the rider. Reserve space for the loose gold fringe.
  const span=Math.round(Math.min(w*2.5,innerWidth*.32));
  const hem=span/2+14;
  if(!s.rug) {
    s.rug=makeTextile();
    s.launch=clamp(start+dir*w*1.15,hem,innerWidth-hem);
    s.dest=dir===1?innerWidth-hem:hem;
    if(Math.abs(s.dest-s.launch)<innerWidth*.22)s.dest=innerWidth-s.dest;
    const edges=ledgesInView().filter(e=>e.left<=s.dest-w/2 && e.right>=s.dest+w/2 &&
      e.top>innerHeight*.5 && e.top<innerHeight-35 && !e.node.matches(":focus,.orb,.pip-missing"));
    s.ground=pick(edges)||scarfSupport(s.dest,innerHeight-65,92);
    s.stop=s.ground.top;
  }
  const toss=easeInOut(progress(t-.65,.94));
  const jump=progress(t-1.95,1.32);
  const spread=easeInOut(progress(t-2.08,1.03));
  const fly=progress(t-4.05,6.65);
  const land=progress(t-10.85,1.04);
  const close=easeInOut(progress(t-11.1,.9));
  const carry=spread*(1-close);
  const bank=Math.sin(2*Math.PI*fly)*-.115;
  const sail=easeInOut(fly);
  const lift=4*sail*(1-sail);
  const cx=s.launch+(s.dest-s.launch)*sail;
  const height=Math.min(innerHeight*.36,Math.min(floor,s.stop)-110);
  const pressure=Math.sin(progress(t-3.27,.57)*Math.PI)*6;
  const baseline=floor+(s.stop-floor)*sail-height*lift+Math.sin(fly*Math.PI*4)*13*lift+pressure;
  if(t<.65) {
    say("ready","No runway? No problem.");
    pose="cast"; return;
  }
  if(t>=1.45 && t<12.05)hint.hidden=true;
  if(t<1.95) {
    pose=t<1.6?"cast":"crouch";
    scarfLoose=true;
    if(t>1.45)hint.hidden=true;
    // The tossed scarf unfolds directly on the ground.
  } else {
    if(footing && !s.down)useFooting(null);
    x=start+(s.launch-start)*easeInOut(jump)+(cx-s.launch)-w/2;
    y=baseline-h-4*jump*(1-jump)*93-4*land*(1-land)*38;
    vy=jump<1?(2*jump-1)*125:0;
    pose=jump<1 || land>0 && land<1?"jump":t<3.78?"crouch":land===1?"idle":"crossleg";
    if(jump===1 && !s.aboard) {s.aboard=true;body.land(155);}
    sprite.canvas.style.rotate=dir*bank+"rad";
    if(land===1 && !s.down) {
      s.down=true;
      useFooting(s.origin===scrollY && s.ground.node?.isConnected ? s.ground:scarfSupport(s.dest,s.stop,92));
      body.land(126);
    }
  }
  if(t<12.05) {
    const scarfX=start+dir*13+(s.launch-start-dir*13)*toss+(cx-s.launch);
    const scarfY=floor-25+25*toss-4*toss*(1-toss)*52+(baseline-floor)-close*24;
    const width=51+carry*(span-51), depth=7+carry*(span*.18-7);
    const size=span/202;
    const phase=t*4.6;
    const edge=u=>Math.abs(u)**2;
    const curl=u=>size*edge(u)*((-7+Math.sin(phase+u*4)*5)*carry+(u>0?-8:0)*lift)+
      Math.sin(phase+u*4)*2*(1-carry)+bank*u*width*.5;
    art.save();
    art.translate(scarfX,scarfY+3);
    art.scale(dir,1);
    art.rotate(-Math.sin(Math.PI*toss)*.66);
    art.imageSmoothingEnabled=false;
    if(lift>.01) {
      art.globalAlpha=.26*lift;
      for(let j=0;j<5;j++) {
        art.fillStyle="#ffc966";art.beginPath();art.ellipse(0,6,width*.43+j*2,5+j*2,0,0,Math.PI*2);art.fill();
      }
      art.globalAlpha=1;
    }
    const columns=Math.min(s.rug.width,Math.round(width));
    for(let i=0;i<columns;i++) {
      const u=i/(columns-1)*2-1;
      const drawX=Math.round((i/columns-.5)*width);
      const row=curl(u)-depth*.48;
      const thick=Math.round(((i+1)/columns-.5)*width)-drawX;
      pixel("#251631",drawX,row+depth-1,thick,3);
      pixel(scarfDye[0],drawX,row+depth-1,thick,2);
      art.drawImage(s.rug,Math.round((u+1)*52),0,1,31,drawX,Math.floor(row),thick,Math.ceil(depth));
    }
    for(const side of [-1,1]) {
      const edgeX=side*width/2;
      for(let k=0;k<4;k++) {
        const knot=curl(side)+depth*(k/4-.37);
        const tail=edgeX+side*(4+carry*3)-lift*3;
        const sway=knot+Math.sin(phase+k*.74)*1.4+carry*(4+side);
        lineBetween(edgeX,knot,tail,sway,"#572937",3.5);
        lineBetween(edgeX,knot,tail,sway,"#ffdb73",2);
        pixel(k%2?"#ffe596":scarfDye[1],tail-2,sway-1,4,4);
      }
    }
    art.restore();
    if(t>2 && t<3.5)for(const side of [-1,1])sparksAt(scarfX+side*width*.45,scarfY,31,(t-2)/1.52,["#fff6bc","#ffb859",scarfDye[1]]);
    if(lift>.01)for(let i=0;i<16;i++) {
      const age=(i/16+t*.68)%1;
      const px=cx-dir*(width*.46+age*61),py=baseline+Math.sin(i*7+age*5)*14+age*26;
      pixel(i%3?"#ffdd7e":"#baffef",px,py,4*(1-age),4*(1-age));
    }
  } else {
    scarfLoose=false;
    say("home","Perfect fit. As always.");
    if(t>13.85)finishScene("carpet");
  }
}
scenes.carpet=rideCarpet;
