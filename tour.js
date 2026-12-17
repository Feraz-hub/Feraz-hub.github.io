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
  const duration=clamp(Math.abs(destination-from)*.5,550,2050);
  hint.hidden=true;
  pose="glide";
  useFooting(null);
  function travel(now) {
    const t=clamp((now-start)/duration,0,1);
    window.scrollTo({top:from+(destination-from)*t*t*(3-2*t),behavior:"instant"});
    if (t<1) {
      tourFrame=requestAnimationFrame(travel);
      return;
    }
    const box=node.getBoundingClientRect();
    const edge=ledgesInView().find(item => item.node===node);
    if (edge) place(edge.left,edge.top-player.offsetHeight,true,"idle",false,edge);
    else place(box.left+8,clamp(box.top-48,90,innerHeight-82),true);
    speak(words);
    clearTimeout(silence);
    tourTimer=setTimeout(nextStop,5100);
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
  place(innerWidth*.68,innerHeight*.36,true);
  nextStop();
}
for(const event of ["pointerdown","pointermove","touchstart","wheel","keydown","visibilitychange","pagehide","pip-layout"]) {
  window.addEventListener(event,stopTour,{passive:true,capture:true});
}
reduced.addEventListener("change",stopTour);
dock();
resume();
if (!location.hash && scrollY<5 && !reduced.matches) tourTimer=setTimeout(beginTour,24000);
