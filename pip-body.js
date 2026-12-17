// Coordinates are in sprite pixels. The extra canvas margin gives limbs and cloth room to swing.
function createPipBody(ctx) {
  const colors = {
    x: "#160f2d", h: "#433050", b: "#9c4f32", f: "#f39b58",
    y: "#ffda69", r: "#c62c42", o: "#ff7334", t: "#168780",
    s: "#58dfba", w: "#fff4ce", d: "#285268"
  };
  const head = [
    "    xxxx xxx",
    "  xxhhhhxhhxx",
    " xhhxxxxxxhhxx",
    "xhhxxxxxxxxxxx",
    "xxxxxxxxxxxxxxx",
    "xxxxxbffffxffx",
    "xxxbfffffffffx",
    "xfbbfffffffffx",
    " xbbbffffffffx",
    "  xxbbffffffx",
    "    xxxxxxxx"
  ];
  const limit = (n, max) => Math.max(-max, Math.min(n, max));
  const scarf = Array.from({length:9}, (_,i) => ({
    x: 8-i*1.65, y: 12, lastX: 8-i*1.65, lastY: 12
  }));
  let phase = 0, clock = 0;
  let lean = 0, leanRate = 0, compression = 0, compressionRate = 0;
  let facing = 1, previousSpeed = 0;
  let shoulderX = 12, shoulderY = 13;
  let blinkAt = 2, gaze=0, chin=0, crouch=0;

  function step(dt, state) {
    const {vx,vy,pose,direction} = state;
    const speed = Math.abs(vx);
    gaze+=(limit(state.look[0]/90,1)*direction-gaze)*Math.min(1,dt*12);
    chin+=(limit(state.look[1]/95,1)-chin)*Math.min(1,dt*10);
    const load=pose==="crouch"?3.6:pose==="skid"?1.6:pose==="typing"?1:0;
    crouch+=(load-crouch)*Math.min(1,dt*16);
    clock += dt;
    if (clock > blinkAt + .13) blinkAt = clock + 2 + Math.random()*3;
    if (pose === "walk" || pose === "run") phase += dt*Math.min(pose === "run" ? 12 : 10,speed*.235);
    const accel = limit((speed-previousSpeed)/dt,1200);
    previousSpeed = speed;
    const targetLean = limit(speed*.009 + accel*.001,2.2);
    leanRate += ((targetLean-lean)*145 - 19*leanRate)*dt;
    lean += leanRate*dt;
    compressionRate += (-190*compression - 15*compressionRate)*dt;
    compression += compressionRate*dt;
    const walking = pose === "walk" || pose === "run";
    const lift = walking ? -Math.abs(Math.sin(phase))*(pose === "run" ? 1.1 : .7) : 0;
    const breathing = state.still || pose==="frozen" ? 0 : Math.sin(clock*2.9)*.32;
    shoulderX = 12 + lean + (pose==="skid"?-2:0);
    shoulderY = 13 + lift + compression + breathing + crouch + (pose === "sit" ? 2 : 0);

    // Verlet integration in the moving body frame. Change direction without flipping the tail.
    const root = scarf[0];
    root.x = shoulderX - 4;
    root.y = shoulderY - 1;
    const wind = 190 + Math.sin(clock*3.8)*70 + speed*3 + state.breeze;
    for (let i=1;i<scarf.length;i++) {
      const p = scarf[i];
      if (direction !== facing) {
        p.x = 22-p.x;
        p.lastX = 22-p.lastX;
      }
      const dx = (p.x-p.lastX)*.94;
      const dy = (p.y-p.lastY)*.94;
      p.lastX = p.x - vx*direction*dt;
      p.lastY = p.y - vy*dt;
      const ripple = Math.sin(clock*8-i*.7)*165 + Math.cos(clock*4+i*.4)*65;
      p.x = p.lastX + dx - wind*dt*dt;
      p.y = p.lastY + dy + (130+ripple)*dt*dt;
    }
    facing = direction;
    for (let pass=0;pass<6;pass++) {
      for (let i=1;i<scarf.length;i++) {
        const a = scarf[i-1], b = scarf[i];
        const dx = b.x-a.x, dy = b.y-a.y;
        const length = Math.hypot(dx,dy) || .001;
        const error = (length-1.65)/length*(i===1 ? 1 : .5);
        if (i>1) {
          a.x += dx*error;
          a.y += dy*error;
        }
        b.x -= dx*error;
        b.y = Math.min(21,b.y-dy*error);
      }
    }
  }

  function block(key,x,y,w=1,h=1) {
    ctx.fillStyle = colors[key];
    ctx.fillRect(Math.round(x),Math.round(y),w,h);
  }
  function stroke(key,width,points) {
    ctx.strokeStyle = colors[key];
    ctx.lineWidth = width;
    ctx.beginPath();
    for (const [x,y] of points) ctx.lineTo(Math.round(x*2)/2,Math.round(y*2)/2);
    ctx.stroke();
  }
  function limb(points,color) {
    stroke("x",4,points);
    stroke(color,2.3,points);
  }
  function paint(state) {
    const {pose,expression,grip,scarfLoose,vy} = state;
    colors.r = state.scarfDye[0];
    colors.o = state.scarfDye[1];
    const run = pose === "run";
    const sitting = pose === "sit";
    const air = pose === "jump";
    const stride = run || pose === "walk" ? Math.sin(phase) : 0;
    const onRail = pose==="hang" && grip!==0;
    const sliding = onRail && grip===2;
    const sway = onRail ? Math.sin(clock*(sliding ? 12 : 6)) : 0;
    const sx = shoulderX + sway*.65, sy = shoulderY;
    const hip = sy + 4;
    ctx.setTransform(2,0,0,2,22,12);
    ctx.clearRect(-11,-6,44,35);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    if (state.suspended) {
      // One continuous ribbon from the shoulder loops around the heels. Its
      // tail curls back into the wind instead of leaving a bar under his feet.
      const ribbon=[];
      const curl=Math.sin(clock*3.2)*1.7;
      for(let i=0;i<=14;i++) {
        const u=i/14;
        ribbon.push([sx-4+(4-sx)*u-7*Math.sin(u*Math.PI),sy-1+(22-sy)*u]);
      }
      for(let i=0;i<=18;i++) {
        const u=i/18;
        ribbon.push([4+u*18,21+Math.sin(u*Math.PI)*2.4-(5+curl)*u**4]);
      }
      stroke("x",3.8,ribbon);stroke("r",2.9,ribbon);
      stroke("o",1.2,ribbon.map(([x,y])=>[x,y-.8]));
      block("y",20,16-curl,3,1);
      for(let i=0;i<3;i++)block("y",21+i,14-curl+(i%2),1,2);
      for(let i=0;i<3;i++)block("y",6+i*6,24+(clock*4+i*3)%4);
    } else if (!scarfLoose) {
      const points = scarf.map(p => [p.x,p.y]);
      stroke("x",3.6,points);
      stroke("r",2.9,points);
      stroke("o",1,points.map(([x,y]) => [x,y-.75]));
    }
    function arm(side) {
      const swing = -stride*side*(run ? 4 : 3);
      const handUp = pose === "hang" && !onRail;
      const origin = sx+side*3;
      let handX = origin+swing+side;
      let handY = sy+4-Math.abs(swing)*.6;
      if(pose==="cling") {handY=1;handX=sx+side*5;}
      if(pose==="crouch") {handX-=4;handY=sy+1;}
      if(pose==="skid") {handX+=4;handY=sy-2;}
      if(pose==="typing") {handX=sx+6+side*1.5;handY=sy+2+Math.sin(clock*15+side*1.6)*1.4;}
      if(pose==="aim") {handX=sx+7+side;handY=sy-2;}
      if(pose==="crossleg") {handX=sx+side*6;handY=sy+3;}
      if (air) {
        handX = sx+side*7;
        handY = sy-2+limit(vy*.012,2);
      }
      if (sitting) { handX = origin+2; handY = hip; }
      if (pose==="cast" && side===1) { handX = sx+7; handY = sy-3; }
      if (handUp) { handX = sx+side*8; handY = 1; }
      if (pose==="glide") { handX=11+side*10; handY=1; }
      if (pose==="surf") { handX=11+side*10; handY=sy+side*Math.sin(clock*6)*3; }
      if (pose==="sad") { handX=sx+side*3; handY=sy+5; }
      if (onRail) {
        handX = 22;
        handY = side===1 ? 6 : 14;
      }
      const elbowX = (origin+handX)/2 + (handUp ? side*2 : -1);
      const elbowY = (sy+handY)/2 + (handUp ? 0 : 1.2);
      limb([[origin,sy],[elbowX,elbowY],[handX,handY]],side<0 ? "s" : "t");
      block("f",handX-1,handY-1,2,2);
    }
    arm(1);
    for (const side of pose==="drive" ? [] : [1,-1]) {
      const push = stride*side;
      const lift = Math.max(0,-Math.cos(phase)*side)*(run ? 3 : 2);
      let footX = 12+side*2.5+push*(run ? 5 : 3.5);
      let footY = 21-(run || pose==="walk" ? lift : 0);
      if (air) {
        const drop = limit(vy*.012,1.6);
        footX += side*(2-drop*.65);
        footY -= (side===1 ? 2 : 4)-drop;
      }
      if (pose==="glide") {
        footX -= 3 + 2*Math.sin(clock*5+side);
        footY -= 2+side*Math.sin(clock*4);
      }
      if(pose==="skid") footX+=side===1?4:-1;
      if(pose==="cling") {footY-=2+Math.sin(clock*7)*side*2;footX-=3;}
      if(pose==="crossleg") {footY=19;footX=12-side*2;}
      if (pose==="surf") { footX+=side*2; footY-=side*Math.sin(clock*6); }
      if (pose==="kick" && side===1) {
        footX=20;
        footY=15;
      }
      if (onRail) {
        footX = sliding ? 6+side*3+sway*2 : (side===1 ? 20 : 9+sway);
        footY = sliding ? 18+side*sway*2 : 20-side;
      }
      if (sitting) {
        footX += 2+Math.sin(clock*5)*side;
        footY = 23+Math.cos(clock*5)*side;
      }
      const kneeX = pose==="crossleg"?12+side*6:(12+side*2+footX)/2+1+Math.max(0,compression)+(air || sitting ? 2 : 0);
      limb([[12+side*2,hip],[kneeX,(hip+footY)/2-.6],[footX,footY-1]],"h");
      block("x",footX-2,footY-2,6,4);
      block("b",footX-1,footY-1,4,1);
      block("w",footX-1,footY,4,1);
    }
    limb([[sx-2,sy],[10,hip],[14,hip],[sx+2,sy],[sx-2,sy]],"t");
    block("t",sx-3,sy-1,6,5);
    block("s",sx-3,sy,1,3);
    block("y",sx+1,sy,1,4);
    arm(-1);
    const hx = Math.round(sx-7+lean*.35+gaze*.68);
    const hy = Math.round(sy-12+chin*.67+limit(vy*.004,1)+(pose==="sad" ? 2 : 0));
    head.forEach((row,j) => {
      for (let i=0;i<row.length;i++) if (row[i]!==" ") block(row[i],hx+i,hy+j);
    });
    for (const eye of [7,11]) {
      const ex = hx+eye;
      block("f",ex-1,hy+5,3,3);
      if (expression==="sad") {
        block("x",ex-1,hy+6,3);
        block("x",ex+(eye===7 ? 1 : -1),hy+5);
        ctx.fillStyle = "#8cecff";
        ctx.fillRect(ex,hy+7,1,2);
      } else if (clock>blinkAt || expression==="blink") block("x",ex-1,hy+7,3);
      else if (expression==="happy" && !air) {
        block("x",ex,hy+6);
        block("x",ex-1,hy+7);
        block("x",ex+1,hy+7);
      } else {
        block("x",ex+Math.round(gaze*.86),hy+6,1,2);
        if(expression==="focused" || pose==="aim") block("x",ex+(eye===7?0:-1),hy+5,2);
      }
    }
    if (air || pose==="hang" || expression==="surprised") block("x",hx+9,hy+8,2,2);
    else if (expression==="sad") block("x",hx+8,hy+9,3);
    else if (expression==="happy") block("r",hx+8,hy+8,3);
    if (!scarfLoose) {
      block("r",sx-4,sy-2,9,2);
      block("o",sx-3,sy-2,8);
    }
  }
  return {
    step,paint,
    land(speed) { compressionRate = Math.min(58,Math.abs(speed)*.22); }
  };
}
