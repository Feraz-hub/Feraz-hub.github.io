// Build a short path through real, reachable ledges. Costs favour a running
// approach and low hops. Large gaps can be bridged by a scarf swing.
function planJourney(destination, width, height, leap) {
  const from={left:x,top:y,surface:footing};
  const target={left:destination.left,top:destination.top,surface:destination.surface};
  const distance=Math.hypot(target.left-x,target.top-y);
  if (leap || distance<235 || Math.abs(from.top-target.top)<2 || gallery.open)
    return [from,target];
  const candidates=[];
  for(const ledge of ledgesInView()) {
    if (ledge.node===target.surface.node || ledge.node.matches(":focus,.orb,.pip-missing")) continue;
    const top=ledge.top-height;
    const fraction=clamp(((top-y)*(target.top-y)+(ledge.left-x)*(target.left-x))/(distance*distance),0,1);
    const left=clamp(x+(target.left-x)*fraction,ledge.left,ledge.right-width);
    const d=Math.hypot(left-x,top-y);
    const remaining=Math.hypot(left-target.left,top-target.top);
    if(d>47 && remaining>50 && d+remaining<distance*1.33)
      candidates.push({surface:ledge,left,top,d});
  }
  candidates.sort((a,b)=>a.d-b.d);
  const nodes=[from,...candidates.slice(0,28),target];
  from.cost=0;
  from.count=0;
  for(let i=1;i<nodes.length;i++) {
    const end=nodes[i];
    end.cost=Infinity;
    for(let j=0;j<i;j++) {
      const prev=nodes[j];
      if(prev.count>=3 || prev.cost>=end.cost) continue;
      const dx=Math.abs(end.left-prev.left);
      const rise=prev.top-end.top;
      const jump=Math.hypot(dx,rise);
      const penalty=Math.max(0,jump-222)**2/170+Math.max(0,rise-138)*2;
      const cost=prev.cost+jump+64+penalty;
      if(cost<end.cost) {
        end.cost=cost;
        end.parent=prev;
        end.count=prev.count+1;
      }
    }
  }
  const path=[];
  for(let node=target;node;node=node.parent) path.unshift(node);
  return path;
}

function place(left,top,instant=false,finish="idle",leap=false,requested=null) {
  const width=player.offsetWidth, height=player.offsetHeight;
  if(!instant) y=clamp(y,-height-6,innerHeight+6);
  const endX=clamp(left,0,innerWidth-width);
  let endY=clamp(top,0,innerHeight-height-5);
  const real=requested || nearbyLedge(endX,endY+height,width,story?.focus?2:12);
  if(real)endY=real.top-height;
  const surface=chooseLanding(endX,endY,real);
  if(instant || reduced.matches || (!leap && Math.hypot(endX-x,endY-y)<2)) {
    route=null;
    x=endX; y=endY;
    vx=vy=0;
    useFooting(surface);
    pose=finish;
    locate(); draw();
    return 0;
  }
  const path=planJourney({left:endX,top:endY,surface},width,height,leap);
  let duration=0;
  const legs=[];
  for(let i=1;i<path.length;i++) {
    const a=path[i-1], b=path[i];
    const dx=b.left-a.left, dy=b.top-a.top;
    const ground=!leap && Math.abs(dy)<1 && a.left>=b.surface.left-1 && a.left+width<=b.surface.right+1;
    const run=Math.abs(dx)>152;
    const speed=(run?198:110)*clamp(width/60,.9,1.5);
    const catchEdge=!ground && !leap && dy<-72 && b.surface.node && Math.random()<.32;
    const reach=catchEdge ? height*.88 : 0;
    const rise=Math.min(Math.max(0,Math.min(a.top,b.top)-5),clamp(width*.88,29,89));
    const up=Math.sqrt(2*(rise+Math.max(0,-dy-reach))/1320);
    const down=Math.sqrt(2*(rise+Math.max(0,dy+reach))/1320);
    const time=ground ? Math.max(.48,Math.abs(dx)/speed) :
      Math.max(.55,up+down,Math.hypot(dx,dy)/414);
    const prep=ground?0:.19;
    const pull=catchEdge?.84:0;
    const span=prep+time+pull+(ground?.12:.14);
    legs.push({a,b,dx,dy,ground,run,reach,time,prep,pull,span,start:duration,
      up:up*time/(up+down||1),gravity:1320*((up+down)/time)**2});
    duration+=span;
  }
  route={legs,finish,start:performance.now(),duration,index:0,scale:22/width,offset:0};
  return Math.ceil(duration*1000);
}
function advance(now) {
  if(!route) return;
  const r=route;
  const elapsed=clamp((now-r.start)/1000,0,r.duration);
  while(r.index<r.legs.length-1 && elapsed>=r.legs[r.index+1].start) r.index++;
  const l=r.legs[r.index], age=elapsed-l.start;
  const {a,b,dx,prep,time,reach,pull}=l;
  const p=clamp((age-prep)/time,0,1);
  if(Math.abs(dx)>1) sprite.canvas.style.scale=dx<0?"-1 1":"1 1";
  if(age<prep) {
    pose="crouch";
    vx=vy=0;
    x=a.left; y=a.top+r.offset;
  } else if(p<1) {
    if(!l.departed) {
      l.departed=true;
      useFooting(l.ground ? b.surface : null);
    }
    // A short acceleration phase, a long even stride and a softer braking tail.
    const ramp=.21;
    const q=p<.5?p:1-p;
    const d=(q<ramp?q*q/(2*ramp):q-ramp/2)/(1-ramp);
    x=a.left+dx*(p<.5?d:1-d);
    vx=dx*Math.min(1,q/ramp)*r.scale/((1-ramp)*time);
    y=a.top+r.offset;
    if(l.ground) {
      pose=p>.88 && l.run?"skid":l.run?"run":"walk";
      vy=0;
    } else {
      const t=p*time;
      y+=l.gravity*t*(t/2-l.up);
      vy=l.gravity*(t-l.up)*r.scale;
      pose=reach && p>.83?"cling":"jump";
    }
  } else {
    const hoist=clamp((age-prep-time-.21)/(pull-.21||1),0,1);
    const hanging=reach && age<prep+time+pull;
    x=b.left;
    y=b.top+r.offset+(hanging?reach*(1-hoist*hoist*(3-2*hoist)):0);
    vx=vy=0;
    if(hanging) pose="cling";
    else {
      if(!l.landed) {
        l.landed=true;
        const impact=(time-l.up)*l.gravity*r.scale;
        if(!l.ground) {
          body.land(impact);
          settleSurface(b.surface,impact);
        }
        useFooting(b.surface);
      }
      pose=r.index===r.legs.length-1?r.finish:"idle";
    }
  }
  if(elapsed>=r.duration) {
    pose=r.finish;
    route=null;
  }
  locate();
}
let gazeX=0, gazeY=0, lastLook=0;
function lookAt(px,py) {
  gazeX=px; gazeY=py; lastLook=performance.now();
}
window.addEventListener("pointermove",e=>lookAt(e.clientX,e.clientY),{passive:true});
window.addEventListener("pointerdown",e=>lookAt(e.clientX,e.clientY),{passive:true});
function lookDirection() {
  if(route) {
    const target=route.legs[route.index].b;
    return [target.left-x,target.top+route.offset-y];
  }
  return performance.now()-lastLook<2650 && !story?[gazeX-x-23,gazeY-y-18]:[0,0];
}
