// Local memory is deliberately small. No names, cursor history or form values
// are persisted. Failing storage (e.g. private browsing) is fine.
const mind=(()=>{
  let memory={};
  try { memory=JSON.parse(localStorage.getItem("pip.world.1")) || {}; } catch {}
  const saved={
    visits:(Number(memory.visits)||0)+1,
    threads:Array.isArray(memory.threads)?memory.threads:[],
    endings:Array.isArray(memory.endings)?memory.endings:[],
    patches:Number(memory.patches)||0,
    skills:Array.isArray(memory.skills)?memory.skills:[],
    last:typeof memory.last==="string"?memory.last:""
  };
  function save() {
    try {localStorage.setItem("pip.world.1",JSON.stringify(saved));}catch {}
  }
  save();
  const recent=[];
  const next=[];
  let count=0, mood="curious", rival=null;
  const hour=new Date().getHours();
  const routine=hour<6?"dream":hour<11?"stretch":hour<17?"butterfly":hour<21?"supper":"firepit";
  let patchBag=[];
  function nextPatch() {
    if(!patchBag.length) {
      patchBag=["bloom","pixels","gravity","aurora","bug"];
      for(let i=4;i>0;i--) {
        const j=Math.floor(Math.random()*(i+1));
        [patchBag[i],patchBag[j]]=[patchBag[j],patchBag[i]];
      }
      if(!saved.patches || Math.random()<.46) patchBag.push(patchBag.splice(patchBag.indexOf("bug"),1)[0]);
    }
    return patchBag.pop();
  }
  function remember(kind,detail) {
    recent.push(kind);
    if(recent.length>7) recent.shift();
    saved.last=detail||kind;
    if(kind==="developer") saved.patches++;
    if(weaves.includes(kind) && !saved.skills.includes(kind)) saved.skills.push(kind);
    mood=({debugged:"proud",gravity:"embarrassed",rift:"scared",dream:"sleepy",spring:"mischievous",
      bloom:"delighted",clone:"curious",rain:"worried",hammock:"sleepy",skate:"reckless"})[detail||kind] || pick(["curious","bored","mischievous","confident"]);
    save();
  }
  function queue(kind,reason,ttl=47000) {
    if(next.length>=3 || next.some(item=>item.kind===kind))return;
    next.push({kind,reason,expires:performance.now()+ttl});
  }
  function decide() {
    if(gallery.open || busy() || getSelection().toString() || document.activeElement.matches("input,textarea,select,iframe"))return false;
    count++;
    const near=nearbyProject();
    let kind, reason;
    while(next.length && !kind) {
      const job=next.shift();
      if(job.expires>performance.now()) {kind=job.kind;reason=job.reason;}
    }
    const firstVisitHere=near && !recent.includes("project");
    if(!kind && firstVisitHere && (count===1 || Math.random()<.78))kind="project";
    if(!kind && (count===1 || count%8===0))kind="developer";
    if(count===2 && scrollY<100) { if(kind)queue(kind,reason);kind="carpet";reason=null; }
    if(!kind && count===3)kind=routine;
    if(!kind && localWeather && sky(localWeather.weather_code)==="Snow" && visible("#conditions").length && !recent.includes("snowman"))kind="snowman";
    if(!kind && Math.random()<.32) return false; // leave room for button games and the original spells
    if(!kind) {
      const pool=[...vignettes,...weaves,"developer","invasion","stairs","hero","rift","carpet"];
      if(rival?.isConnected && inFrame(rival))pool.push("revenge","revenge","revenge");
      if(mood==="sleepy")pool.push("hammock","dream");
      if(mood==="mischievous")pool.push("shadow","crown","gravityWell");
      if(mood==="proud" || mood==="confident")pool.push("rocket","dragon","swing");
      if(mood==="scared" || mood==="worried")pool.push("repair","firepit");
      if(mood==="embarrassed")pool.push("repair","developer");
      if(mood==="bored")pool.push("band","camp","skate");
      if(hour<7 || hour>20)pool.push("stars","dream","firepit");
      const choices=pool.filter(k=>!recent.includes(k) && suitable(k));
      kind=pick(choices)||"developer";
    }
    if(kind==="project" && !near)kind="developer";
    if(!suitable(kind))kind="stairs";
    const focus=kind==="project"?near:kind==="revenge"?rival:sceneTarget(kind);
    startStory(kind,Math.random()<.66,focus);
    if(!story)return false;
    story.reason=reason;
    return true;
  }
  function greet() {
    if(document.hidden || reduced.matches || scrollY>6 || busy() || gallery.open || performing())return;
    const last=saved.last;
    speak(saved.visits>1 ? last==="debugged"?"You're back! Checked for bugs?":
      saved.threads.length?"Hey, thread hunter!":"You again?! I just fixed this place.":
      pick(["Pip here. I wrote the bugs.","I guard the pixels. Mostly.","Shh. Feranmi thinks I’m working."]));
  }
  function mark(button) {rival=button; mood="mischievous";}
  return {decide,remember,queue,greet,saved,save,mark,nextPatch,get mood(){return mood;}};
})();
function inFrame(el) {
  const box=el.getBoundingClientRect();
  return box.top>65 && box.bottom<innerHeight-5 && box.width>0 && box.left>=0;
}
function finishScene(outcome) {
  const kind=story.kind;
  mind.remember(kind,outcome);
  if(outcome==="debugged" && Math.random()<.6)mind.queue("repair","I owe this page a patch.");
  if(kind==="wheel")mind.queue("drive","I found the last wheel!");
  if(kind==="rocket")mind.queue("repair","No one mention the rocket.");
  if(kind==="clone")mind.queue("shadow","That had better be my shadow.");
  if(kind==="scarfPet")mind.queue("dragon","So THAT’S what you were growing into.");
  if(kind==="rainCrash")mind.queue("grow","Might as well use the rain.");
  if(kind==="looseThread")mind.queue("rift","Uh…");
  endStory();
}
function sceneTarget(kind) {
  if(["skate","peel","plane","revenge","rainCrash","treasure","fold","hammock","bridge","glove"].includes(kind))
    return pick(visible(".hero-links a,.filter,.button,.demo-preview,.image-button,.project-image,#forecast button,.contact-nav")
      .filter(n=>inFrame(n) && !n.matches(":focus,.pip-missing") && n.getBoundingClientRect().top>135));
}
function suitable(kind) {
  if(["wheel","fishing","question","crown","dot"].includes(kind))
    return visible("h1,h2,h3,.repo-info a,.intro-line,.eyebrow").length>0;
  if(["skate","peel","plane","revenge","rainCrash","treasure","fold","hammock","bridge","glove"].includes(kind))
    return !!sceneTarget(kind);
  return true;
}
setTimeout(()=>mind.greet(),850);
