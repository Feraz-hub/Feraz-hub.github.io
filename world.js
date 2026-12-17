// Ambient scenery is painted in low resolution. Only the visible hero ticks.
const landscape=document.querySelector(".hero");
const skyCanvas=document.querySelector("#wildlife");
const skyBrush=skyCanvas.getContext("2d");
const atlas=document.querySelector("#atlas");
const mapButton=document.querySelector("#map-open");
function hourTint(){
  const hour=new Date().getHours();
  landscape.dataset.light=hour<6||hour>=20?"night":hour<10?"dawn":hour<17?"day":"dusk";
}
hourTint();
function square(ctx,color,x,y,w=1,h=1) {
  ctx.fillStyle=color;
  ctx.fillRect(Math.round(x),Math.round(y),w,h);
}
function starDot(ctx,x,y,col,size=2){
  square(ctx,col,x-size,y,size*2+1,1);
  square(ctx,col,x,y-size,1,size*2+1);
}
let skyVisible=false, ambientId, previousDraw=0;
function paintSky(time) {
  const ctx=skyBrush;
  const w=skyCanvas.width,h=skyCanvas.height;
  const small=innerWidth<=800;
  const sunX=small?w*(innerWidth<=540?.77:.85)+( .714-(innerWidth<=540?.77:.85))*460:w*.714;
  const sunY=small?h-120:h*.434;
  ctx.clearRect(0,0,w,h);
  const night=landscape.dataset.light==="night";
  const t=time/1000;
  if(night) {
    const radius=small?32:h*.154;
    const rx=small?32:w*.07;
    for(let i=-Math.floor(radius);i<=radius;i++) {
      const half=rx*Math.sqrt(1-(i/radius)**2);
      square(ctx,"#fff3c3",sunX-half,sunY+i,half*2+1);
    }
    for(let i=0;i<8;i++)square(ctx,"#efdda7",sunX+Math.sin(i*23)*radius*.64,sunY+Math.cos(i*7)*radius*.65,2+i%5,2+i%4);
  }
  for(let i=1;i<=17;i++){
    const drift=Math.sin(i*7+t*.68)*4;
    const l=small?102:w*.2;
    const x=sunX+Math.sin(i*8)*l*.3+drift;
    const y=h-(small?53:h*.25)+i*(small?1.8:h*.008);
    square(ctx,night?"#c6dfff8a":"#ffdda999",x,y,3+(i%6)*2);
  }
  for(let i=1;i<=(economy?10:24);i++){
    const x=(i*147.32+t*1.2)%w;
    const y=h*.91-4-(i*27%45)+Math.sin(t*1.4+i)*6;
    if(Math.sin(i*7+t*1.23)>.22) {
      square(ctx,"#ffe68955",x-1,y-1,3,3);
      square(ctx,"#fff4a6",x,y);
    }
  }
  if(night) {
    for(let i=0;i<42;i++) {
      const px=(13+i*47)%w,py=(i*43)%(h*.57);
      if(px<w*.46 && py<h*.47)continue;
      if(Math.sin(t+i)>.9)starDot(ctx,px,py,"#ffedbc",1);
      else square(ctx,"#fff0d180",px,py);
    }
    const streak=((t+6)%23)/2.8;
    if(streak<1)for(let j=0;j<19;j++)square(ctx,j<4?inks.w:"#ffb77e70",w*.95-streak*w*.59+j,h*.07+streak*48-j*.42,2);
  } else {
    for(let i=0;i<4;i++) {
      const x=w-(t*5.4+i*10+30)%(w+75);
      const y=sunY-22+Math.sin(t*.33)*9+Math.abs(i-2)*5;
      const wing=Math.round(Math.sin(t*4+i)*1.5);
      square(ctx,"#39203f",x,y,3,1);
      for(const d of [-1,1])square(ctx,"#39203f",x+1+d*2,y+wing,2);
    }
  }
}
function skyLoop(now) {
  if(!skyVisible || document.hidden || reduced.matches)return;
  if(now-previousDraw>(economy?145:67)) {paintSky(now);previousDraw=now;}
  ambientId=requestAnimationFrame(skyLoop);
}
function updateSky() {
  cancelAnimationFrame(ambientId);
  if(!skyVisible || document.hidden)return;
  const box=landscape.getBoundingClientRect();
  skyCanvas.width=Math.round(box.width/2);
  skyCanvas.height=Math.round(box.height/2);
  hourTint();paintSky(0);skyLoop(performance.now());
}
new IntersectionObserver(([entry])=>{skyVisible=entry.isIntersecting;updateSky();}).observe(landscape);
document.addEventListener("visibilitychange",updateSky);
reduced.addEventListener("change",updateSky);
new ResizeObserver(updateSky).observe(landscape);
window.addEventListener("scroll",()=>{
  if(skyVisible && !reduced.matches)
    landscape.style.setProperty("--sky-offset",Math.min(19,scrollY*.048)+"px");
},{passive:true});

// A continuous horizon between chapters, plus a winding trail on the map.
function horizon(canvas,kind) {
  const ctx=canvas.getContext("2d");
  const w=canvas.width, h=canvas.height;
  const [sky,far,mid,near,accent]={
    forest:["#efad75","#c76565","#733765","#281c43","#ffe08a"],
    city:["#9589cf","#72518b","#422854","#1b1639","#ffcd8a"],
    coast:["#65b8bd","#428b99","#345779","#201933","#fff0ad"],
    map:["#342454","#593867","#382544","#201531","#ffdd88"]
  }[kind];
  const map=kind==="map";
  const gradient=ctx.createLinearGradient(0,0,0,h);
  gradient.addColorStop(0,sky);gradient.addColorStop(1,map?"#a65b62":accent);
  ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
  for(let i=0;i<41;i++)square(ctx,accent,(i*139)%w,(i*23)%(h*.46));
  const sunX=w*(kind==="city"?.3:.74);
  for(let y=-17;y<=17;y++) {
    const radius=Math.sqrt(289-y*y);
    if(y>4 && y%4===0)continue;
    square(ctx,accent,sunX-radius,h*.45+y,Math.ceil(radius*2));
  }
  for(let x=0;x<w;x++) {
    const a=Math.abs(((x+32)%103)-51)*.39;
    const top=h*.63-a-6*Math.sin(x*.046);
    square(ctx,far,x,top,1,h);
    square(ctx,mid,x,h*.68+6*Math.sin(x*.053)+Math.cos(x*.15)*3,1,h);
    square(ctx,near,x,h*.91+3*Math.sin(x*.054),1,h);
  }
  if(kind==="city") {
    for(let i=0;i<38;i++) {
      const x=i*13,top=h*.81-(i*73)%30;
      square(ctx,near,x,top,11,h);
      square(ctx,near,x+3,top-4,6,6);
      for(let j=0;j<8;j++)if((i+j)%3)square(ctx,accent,x+2+j%2*5,top+4+5*Math.floor(j/2),2,2);
    }
  } else {
    if(kind==="coast")for(let i=0;i<76;i++)square(ctx,accent,(i*51)%w,h*.75+i%8,3+i%7);
    for(let i=0;i<44;i++) {
      const x=(i*97)%w, high=9+i*41%26;
      if(kind==="coast" && x>w*.24 && x<w*.84)continue;
      for(let j=0;j<high;j++) {
        const spread=Math.floor(j*.17+(j%7)*.48);
        square(ctx,near,x-spread,h-high+j,1+spread*2);
      }
    }
  }
  if(map) {
    const stops=[[19,67],[72,37],[127,65],[186,26],[246,55],[302,22]];
    ctx.setLineDash([3,3]);ctx.strokeStyle=accent;ctx.lineWidth=1.7;ctx.beginPath();
    stops.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
    stops.forEach(([x,y],i)=>{
      square(ctx,near,x-7,y-7,15,15);square(ctx,accent,x-5,y-5,11,11);
      ctx.fillStyle=near;ctx.font="bold 9px monospace";ctx.textAlign="center";ctx.fillText(String(i+1),x+.5,y+3.5);
    });
  }
}
for(const canvas of document.querySelectorAll("[data-horizon]"))horizon(canvas,canvas.dataset.horizon);

// The three lost stitches are optional. Store completed ids only.
const threadClues=[
  ["The missing letter","I slipped out of Z_NTOR. Which letter belongs in the gap?",["E","A","I"],0,"A gold thread unwinds from the QR code. Pip remembers his first check-in."],
  ["The reversed note","The scarf has a message on its lining. Read P I P backwards.",["IPP","PIP","PPI"],1,"A second voice answers. It sounds exactly like Pip."],
  ["The broken loop","The pattern broke. Sun, moon, star. Sun, moon, …",["Moon","Sun","Star"],2,"Behind the last stitch, two bright eyes blink in the dark."]
];
const quest=document.querySelector("#quest");
const questResult=document.querySelector("#quest-result");
function renderProgress() {
  const total=mind.saved.threads.length;
  document.querySelector("#thread-progress").textContent=total+" / 3 threads found";
  document.querySelector("#finale").hidden=total!==3;
  document.querySelectorAll("[data-thread]").forEach(el=>{
    const found=mind.saved.threads.includes(Number(el.dataset.thread));
    el.classList.toggle("found",found);
    el.setAttribute("aria-label",found?"Read recovered memory":"Investigate a loose thread");
  });
  document.querySelector("#ending-log").textContent=mind.saved.endings.length?mind.saved.endings.length+" of 2 endings seen":"";
}
function showMap(thread) {
  stopTour();endStory();resetStage();endWeatherShow();releaseGrip();restoreLight();clearTimeout(timer);
  quest.hidden=thread===undefined;
  questResult.textContent="";
  if(thread!==undefined) {
    const [title,question,answers,correct,note]=threadClues[thread];
    quest.querySelector("h3").textContent=title;
    quest.querySelector("p").textContent=question;
    const choices=quest.querySelector("div");
    choices.replaceChildren();
    if(mind.saved.threads.includes(thread))questResult.textContent=note;
    else answers.forEach((word,i)=>{
      const choice=document.createElement("button");
      choice.textContent=word;
      choice.onclick=()=>{
        if(i!==correct){questResult.textContent="That knot slipped. Try again.";return;}
        if(!mind.saved.threads.includes(thread))mind.saved.threads.push(thread);
        mind.save();renderProgress();choices.replaceChildren();questResult.textContent=note;
      };
      choices.append(choice);
    });
  }
  atlas.showModal();atlas.scrollTop=0;
  if(thread!==undefined)quest.scrollIntoView({block:"nearest",behavior:"instant"});
}
mapButton.onclick=()=>showMap();
document.querySelectorAll("[data-thread]").forEach(btn=>btn.onclick=()=>showMap(Number(btn.dataset.thread)));
document.querySelectorAll("#atlas a").forEach(a=>a.addEventListener("click",()=>atlas.close()));
document.querySelectorAll("[data-ending]").forEach(btn=>btn.onclick=()=>{
  const end=btn.dataset.ending;
  if(!mind.saved.endings.includes(end))mind.saved.endings.push(end);
  mind.save();renderProgress();
  questResult.textContent=end==="stitch"?"The world holds. Pip leaves one gold stitch in every new scarf.":"The seam opens. On the other side, a smaller Pip waves back.";
  if(!reduced.matches) {
    atlas.close();
    startStory(end);
    mind.queue(end==="stitch"?"stars":"clone",end==="stitch"?"Every thread counts.":"Meet the other developer!");
  }
});
atlas.addEventListener("close",()=>{if(!busy())schedule(1300);});
renderProgress();

const curtain=document.querySelector("#curtain");
if(!reduced.matches && getComputedStyle(curtain).visibility==="visible") {
  curtain.style.animation="none";
  curtain.style.visibility="visible";
  const lift=curtain.animate([{clipPath:"inset(0)"},{clipPath:"inset(0 0 100%)"}],
    {duration:720,easing:"cubic-bezier(.23,.8,.3,1)",fill:"forwards"});
  lift.onfinish=()=>curtain.remove();
} else curtain.remove();
