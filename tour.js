// Offer the tour only on an untouched visit to the top of the page.
const stops = [
  [".hero-links","You’re still here! Come with me."],
  [".zentor-project","Zentor checks attendance on campus. See that rotating QR code?"],
  [".creative-grid","That blue coupe met a wall in Blender. I’d rather walk."],
  [".repo-heading","This is the arcade. I like Flip Cards. I always forget the last pair."],
  ["#about","Feranmi studies computer science at Babcock University."],
  ["#weather","This sky follows the forecast. I keep an umbrella in my scarf."],
  [".lab-grid","Plan your classes here, or check whether two colors are readable."],
  ["#contact","End of the tour! You can reach Feranmi here."]
];
let tourTimer;
let tourFrame;
let stopIndex=0;
function stopTour() {
  clearTimeout(tourTimer);
  cancelAnimationFrame(tourFrame);
  if (!touring) return;
  touring=false;
  hint.hidden=true;
  idleSince=performance.now();
  nextTrick=idleSince+4800;
  dock();
  schedule();
}
function nextStop() {
  if (!touring || stopIndex===stops.length) return stopTour();
  const [selector,words]=stops[stopIndex++];
  const node=document.querySelector(selector);
  const from=scrollY;
  const top=node.getBoundingClientRect().top+from;
  const destination=clamp(top-Math.min(190,innerHeight*.26),0,document.documentElement.scrollHeight-innerHeight);
  const start=performance.now();
  const duration=clamp(Math.abs(destination-from)*.76,850,4100);
  hint.hidden=true;
  route=null;
  const startX=x, startY=y;
  const endX=clamp(node.getBoundingClientRect().left+12,8,innerWidth-player.offsetWidth-8);
  const endY=clamp(top-destination-player.offsetHeight,20,innerHeight-80);
  pose="glide";
  useFooting(null);
  function travel(now) {
    const t=clamp((now-start)/duration,0,1);
    const p=t*t*(3-2*t);
    x=startX+(endX-startX)*p;
    y=startY+(endY-startY)*p-Math.sin(Math.PI*p)*Math.min(58,startY,endY);
    locate();
    window.scrollTo({top:from+(destination-from)*p,behavior:"instant"});
    if (t<1) {
      tourFrame=requestAnimationFrame(travel);
      return;
    }
    pose="idle";
    const edge=ledgesInView().find(item => item.node===node);
    useFooting(edge && Math.abs(edge.top-y-player.offsetHeight)<2 && x+player.offsetWidth<=edge.right ? edge : scarfSupport(x+player.offsetWidth/2,y+player.offsetHeight));
    speak(words);
    clearTimeout(silence);
    tourTimer=setTimeout(nextStop,7900);
  }
  tourFrame=requestAnimationFrame(travel);
}
function beginTour() {
  if (scrollY>4 || reduced.matches || gallery.open || document.hidden) return;
  if (busy() || performing() || eclipseController) {
    tourTimer=setTimeout(beginTour,800);
    return;
  }
  clearTimeout(timer);
  clearTimeout(arrival);
  clearTimeout(scrollTimer);
  resetStage();
  fallen=false;
  touring=true;
  setSmall(true);
  route=null;
  nextStop();
}
for(const event of ["pointerdown","pointermove","touchstart","wheel","keydown","visibilitychange","pagehide","pip-layout"]) {
  window.addEventListener(event,stopTour,{passive:true,capture:true});
}
reduced.addEventListener("change",stopTour);
dock();
resume();
if (!location.hash && scrollY<5 && !reduced.matches) tourTimer=setTimeout(beginTour,75000);
