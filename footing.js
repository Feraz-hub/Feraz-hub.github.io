// A surface describes a continuous horizontal span in viewport coordinates.
const textMeasure = document.createElement("canvas").getContext("2d");
let footing = null;
const platform = document.createElement("div");
platform.className = "pip-platform";
platform.setAttribute("aria-hidden","true");
document.body.append(platform);

function ledgesInView() {
  const surfaces = [];
  const width = player.offsetWidth;
  const height = player.offsetHeight;
  function add(node,left,right,top) {
    left = Math.max(0,left);
    right = Math.min(document.documentElement.clientWidth,right);
    if (right-left>=width && top>=height+4 && top<innerHeight-5) {
      surfaces.push({node,left,right,top});
    }
  }
  if (gallery.open) {
    const box = gallery.getBoundingClientRect();
    add(gallery,box.left,box.right,box.top);
    return surfaces;
  }
  for (const node of document.querySelectorAll("main article,.section,.repo-row,.image-button,.button,.filter,.skill-row,.weather,.hero-links a,main button,main input,.contact-nav,.header")) {
    const rect = node.getBoundingClientRect();
    if (rect.bottom<0 || rect.top>innerHeight || rect.width<width) continue;
    const style = getComputedStyle(node);
    const inset = Math.min(parseFloat(style.borderTopLeftRadius)||0,rect.width/2);
    if (parseFloat(style.borderTopWidth)>0) add(node,rect.left+inset,rect.right-inset,rect.top);
    if (parseFloat(style.borderBottomWidth)>0) add(node,rect.left+inset,rect.right-inset,rect.bottom);
  }
  const range = document.createRange();
  for (const node of document.querySelectorAll("h1,h2,h3,.intro-line,.repo-info a,.eyebrow,.wordmark")) {
    const box = node.getBoundingClientRect();
    if (box.bottom<height || box.top>innerHeight || box.width<width || node.closest("dialog")) continue;
    const walker = document.createTreeWalker(node,NodeFilter.SHOW_TEXT);
    let part;
    while ((part=walker.nextNode())) {
      const style = getComputedStyle(part.parentElement);
      textMeasure.font = style.fontWeight+" "+style.fontSize+" "+style.fontFamily;
      for (const word of part.data.matchAll(/\S+/g)) {
        range.setStart(part,word.index);
        range.setEnd(part,word.index+word[0].length);
        const rect = range.getBoundingClientRect();
        const metrics = textMeasure.measureText(word[0]);
        const top = rect.top + metrics.fontBoundingBoxAscent - metrics.actualBoundingBoxAscent;
        add(node,rect.left,rect.right,Number.isFinite(top) ? top : rect.top);
      }
    }
  }
  return surfaces;
}
function makeStep(center,top,width=player.offsetWidth+18) {
  return {left:Math.max(0,center-width/2),right:Math.min(innerWidth,center+width/2),top};
}
function useFooting(surface) {
  footing = surface;
  platform.hidden = !surface || !!surface.node;
  if (platform.hidden) return;
  const host = gallery.open ? gallery : document.body;
  if (platform.parentElement!==host) host.append(platform);
  platform.style.width = (surface.right-surface.left)+"px";
  platform.style.transform = `translate3d(${surface.left}px,${surface.top}px,0)`;
}
function chooseLanding(left,top,requested) {
  const width = player.offsetWidth;
  const feet = top+player.offsetHeight;
  if (requested) return requested;
  if (footing && Math.abs(footing.top-feet)<1 && left>=footing.left && left+width<=footing.right) return footing;
  if (Math.abs(y-top)<1) {
    // Grow a bridge under a horizontal chase before the first running step.
    return {left:Math.max(0,Math.min(x,left)-6),right:Math.max(x,left)+width+6,top:feet};
  }
  return makeStep(left+width/2,feet);
}
function goToLedge(surface,finish="idle") {
  const width = player.offsetWidth;
  const end = x < (surface.left+surface.right-width)/2 ? surface.right-width : surface.left;
  return place(end,surface.top-player.offsetHeight,false,finish,false,surface);
}
function followSurface(delta) {
  if (route) {
    route.startY -= delta;
    route.surface.top -= delta;
  } else if (footing) {
    footing.top -= delta;
  }
  y -= delta;
  if (footing) useFooting(footing);
  locate();
}

// Flex the supporting word or border without changing document flow.
function settleSurface(surface,impact) {
  const node = surface?.node;
  if (!node || reduced.matches || !node.isConnected || node===gallery || impact<28) return;
  const box = node.getBoundingClientRect();
  const center = x+player.offsetWidth/2;
  const side = center<box.left+box.width/2 ? -1 : 1;
  const dip = clamp(impact*.012,1.5,4);
  const letters = node.matches("h1,h2,h3,.eyebrow,.intro-line");
  const tilt = side*(letters ? .8 : .27);
  node.animate([
    {translate:"0 0",rotate:"0deg"},
    {translate:"0 "+dip+"px",rotate:tilt+"deg",scale:letters ? "1.01 .955" : "1",offset:.23},
    {translate:"0 -1px",rotate:-tilt*.4+"deg",offset:.59},
    {translate:"0 0",rotate:"0deg"}
  ],{duration:440,easing:"ease-out"});
  const section = node.closest(".section");
  if (section && section!==node) section.animate(
    [{translate:"0 0"},{translate:"0 1.5px"},{translate:"0 0"}],{duration:390}
  );
}
