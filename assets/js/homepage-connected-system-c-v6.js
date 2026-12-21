(()=>{'use strict';
const section=document.querySelector('#connected-system-next.oc[data-p4c-widget]');
if(!section)return;
const s=section,wrap=s.querySelector('.oc-wrap'),rig=s.querySelector('.oc-rig'),shell=s.querySelector('.oc9-shell'),panes=[...s.querySelectorAll('.oc9-copy-frame')],traces=[...s.querySelectorAll('.oc9-trace')],reduce=matchMedia('(prefers-reduced-motion: reduce)');
if(panes.length!==4||traces.length!==4)return;
let active=0,durationTimer=0,runway=0,topOffset=0,tick=0,ready=false;
const optic=s.querySelector('.oc9-aperture'), inserts=[...s.querySelectorAll('.oc12-piece')];
let opticalGeneration=0, opticalAnimations=[];
const opticBeat=36;
let mainInkMotion=null, mainInkGeneration=0;
function settleMainInk(prev,next,motion){
  if(prev===next&&motion)return;
  const generation=++mainInkGeneration;
  mainInkMotion?.cancel();
  mainInkMotion=null;
  const body=panes[next].querySelector('.oc-body');
  if(prev===next||!motion||!body||typeof body.animate!=='function')return;
  const drift=window.innerWidth<481?3:4.25;
  const animation=body.animate([
    {opacity:.82,transform:'translate3d('+(-drift)+'px,0,1px)'},
    {opacity:.95,transform:'translate3d('+(-drift*.33)+'px,0,1px)',offset:.49},
    {opacity:1,transform:'translate3d(0,0,1px)'}
  ],{duration:228,easing:'cubic-bezier(.23,.52,.32,1)',fill:'both'});
  mainInkMotion=animation;
  animation.finished.then(()=>{
    if(mainInkGeneration!==generation||mainInkMotion!==animation)return;
    animation.cancel();
    mainInkMotion=null;
  },()=>{});
}

function exchangeGlass(prev,next,motion){
  if(inserts.length!==4)return;
  if(prev===next&&motion)return;
  const before=index=>{
    const piece=inserts[index];
    if(piece.hidden)return null;
    return {matrix:getComputedStyle(piece).transform,alpha:+getComputedStyle(piece.querySelector('.oc12-glass')).opacity};
  };
  const old=before(prev),incoming=before(next),revision=++opticalGeneration;
  opticalAnimations.forEach(a=>a.cancel());
  opticalAnimations=[];
  inserts.forEach((piece,i)=>{
    piece.hidden=i!==next;
    if(i===next)piece.dataset.pieceState='current';
    else delete piece.dataset.pieceState;
  });
  if(!old||!motion||prev===next||typeof Element.prototype.animate!=='function')return;
  const forward=next>prev?1:-1,width=optic.offsetWidth,near=width<110;
  const travel=Math.min(29,width*(near?.053:.098)), tip=near?6:13, depth=near?14:36; 
  const shape=(x,z,y)=>'translate3d('+x+'px,0,'+z+'px) rotateY('+y+'deg)';
  const exiting=inserts[prev],arriving=inserts[next];
  exiting.hidden=false;
  exiting.dataset.pieceState='outgoing';
  const out=exiting.animate([{transform:old.matrix},{transform:shape(-forward*travel,-depth,forward*tip)}],
    {duration:305,delay:opticBeat,easing:'cubic-bezier(.33,.09,.51,.98)',fill:'both'});
  const dim=exiting.querySelector('.oc12-glass').animate([{opacity:Math.min(.66,old.alpha)},{opacity:.26,offset:.46},{opacity:0}],
    {duration:305,delay:opticBeat,easing:'ease-out',fill:'both'});
  const enterFrames=incoming?[{transform:incoming.matrix},{transform:'none'}]:
    [{transform:shape(forward*travel,-depth*.6,-forward*tip)},
     {transform:shape(forward*travel*.8,-depth*.44,-forward*tip*.85),offset:.18},{transform:'none'}];
  const enter=arriving.animate(enterFrames,
    {duration:440,delay:opticBeat,easing:incoming?'cubic-bezier(.28,.54,.32,1)':'cubic-bezier(.28,.31,.33,1)',fill:'both'});
  const lit=arriving.querySelector('.oc12-glass').animate([{opacity:Math.max(.64,incoming?.alpha??.76)},{opacity:1}],
    {duration:330,delay:opticBeat,easing:'ease-out',fill:'both'});
  opticalAnimations=[out,dim,enter,lit];
  out.finished.then(()=>{if(revision!==opticalGeneration)return;exiting.hidden=true;delete exiting.dataset.pieceState;out.cancel();dim.cancel();},()=>{});
  enter.finished.then(()=>{if(revision!==opticalGeneration)return;enter.cancel();lit.cancel();},()=>{});
}
const mobileCut=[[0,.041],[.032,0],[.93,0],[1,.068],[1,.25],[.965,.293],[.965,.389],[1,.425],[1,.95],[.956,1],[.032,1],[0,.955]];
const standardCut=[[0,.070],[.027,0],[.907,0],[1,.117],[1,.327],[.958,.402],[.958,.574],[1,.666],[1,.890],[.936,1],[.027,1],[0,.927]];
function mountSides(){
 const coords=matchMedia('(max-width:480px)').matches?mobileCut:standardCut;
 [shell].forEach(p=>{const w=p.offsetWidth,h=p.offsetHeight;
 const xy=coords.map(([x,y])=>[x*w,y*h]);
 p.querySelectorAll('.oc6-side').forEach((face,i)=>{const [x,y]=xy[i],[nx,ny]=xy[(i+1)%xy.length],dx=nx-x,dy=ny-y;
  face.style.width=(Math.hypot(dx,dy)+.7)+'px';face.style.transform='translate3d('+x+'px,'+y+'px,calc(-1 * var(--d))) rotateZ('+Math.atan2(dy,dx)+'rad) rotateX(90deg)';});});
}
function paint(next,animated){
 const before=active; active=next; s.dataset.step=String(next+1);
 clearTimeout(durationTimer);delete s.dataset.local;
 panes.forEach((p,i)=>{
  const current=i===next; p.dataset.depth=current?'0':'1'; p.inert=!current;
  if(current){p.dataset.current='true';p.removeAttribute('aria-hidden');traces[i].hidden=false;traces[i].dataset.windowCurrent='true'}
  else{delete p.dataset.current;p.setAttribute('aria-hidden','true');traces[i].hidden=true;delete traces[i].dataset.windowCurrent}
 });
 settleMainInk(before,next,animated);
 exchangeGlass(before,next,animated);
 if(before!==next&&animated){void traces[next].offsetWidth;s.dataset.local='running';durationTimer=setTimeout(()=>{delete s.dataset.local},700)}
}
// Scroll owns the stage. A single optional reading pass may finish it while the visitor rests.
const settleDelay=6000,readDelay=6500,visibleThreshold=.65;
let timer=0,phase='waiting',lastInput=performance.now(),lastY=scrollY,direction=0,bridge=null,seen=false,observer=null;
const pointerIds=new Set(),touchIds=new Set();
const mobileLandscape=matchMedia('(orientation: landscape) and (max-width: 1024px) and (max-height: 500px) and (pointer: coarse)');
const mobilePortrait=matchMedia('(orientation: portrait) and (max-width: 480px) and (pointer: coarse)');
let resizeMap=null,lastLand=null;
const clamp=x=>Math.max(0,Math.min(1,x));
const clock=()=>performance.now();
function setPhase(value){phase=value;s.dataset.p4cAuto=value}
function clearTimer(){if(timer){clearTimeout(timer);timer=0}}
function physicalProgress(){return (topOffset-s.getBoundingClientRect().top)/runway}
function rawProgress(){
 const physical=physicalProgress();
 if(!mobileLandscape.matches||!resizeMap||physical<=0||physical>=1)return physical;
 const {at,value}=resizeMap;
 return physical<at?value*(physical/at):value+(1-value)*(physical-at)/(1-at);
}
function activeRatio(){
 const b=shell.getBoundingClientRect(),header=document.querySelector('[data-site-header]');
 const top=header&&getComputedStyle(header).position==='fixed'?Math.max(0,header.getBoundingClientRect().bottom):0;
 if(!b.width||!b.height)return 0;
 const vv=mobileLandscape.matches?window.visualViewport:null;
 const low=vv?Math.max(top,vv.offsetTop):top;
 const high=vv?Math.min(document.documentElement.clientHeight,vv.offsetTop+vv.height):document.documentElement.clientHeight;
 return (Math.max(0,Math.min(b.bottom,high)-Math.max(b.top,low))/b.height)
  *(Math.max(0,Math.min(b.right,document.documentElement.clientWidth)-Math.max(b.left,0))/b.width);
}
function resetEncounter(){
 clearTimer();setPhase('waiting');bridge=null;direction=0;lastInput=clock();seen=false;
}
function mappedProgress(p){
 if(!bridge)return clamp(p);
 const {at,value,left}=bridge;
 return p<at?value*clamp((p-left)/(at-left)):value+(1-value)*clamp((p-at)/(1-at));
}
function readPosition(animated){
 if(!ready)return;
 const physical=physicalProgress(),current=rawProgress();
 if(mobileLandscape.matches&&s.dataset.p4cFlow==='scroll'){
  if(physical<=0||physical>=1)resizeMap=null;
  lastLand={y:scrollY,physical,logical:current};
 }
 if(bridge&&current>=1)bridge=null;
 const next=Math.min(3,Math.floor(mappedProgress(current)*4));
 if(next!==active)paint(next,animated&&!reduce.matches);
}
function mayPlay(){
 return ready&&!reduce.matches&&!document.hidden&&pointerIds.size===0&&touchIds.size===0
  &&active<3&&(phase==='waiting'||phase==='playing')&&(phase==='playing'||direction>=0)&&activeRatio()>=visibleThreshold;
}
function auditPresence(){
 if(!ready)return;
 const ratio=activeRatio();
 if(ratio<.035){
  if(seen){resetEncounter();if(mobileLandscape.matches)resizeMap=null;readPosition(false)}
  return;
 }
 seen=true;
 if(!mayPlay()){clearTimer();return}
 if(timer)return;
 const wait=phase==='playing'?readDelay:Math.max(0,settleDelay-(clock()-lastInput));
 timer=setTimeout(()=>{
  timer=0;
  if(!mayPlay())return;
  setPhase('playing');
  const at=Math.min(.98,rawProgress()), next=active+1;
  bridge={at,value:(next+.5)/4,left:Math.min(0,at-.11)};
  paint(next,true);
  if(next===3){setPhase('done');return}
  auditPresence();
 },wait);
}
function manualActivity(){
 lastInput=clock();clearTimer();
 if(phase==='playing')setPhase('manual');
}
function onScroll(){
 if(!ready)return;
 const y=scrollY,dy=y-lastY;
 if(Math.abs(dy)>.2){
  lastY=y;direction=Math.sign(dy);manualActivity();
 }
 if(tick)return;
 tick=requestAnimationFrame(()=>{tick=0;readPosition(true);auditPresence()});
}
function onWheel(e){
 if(e.ctrlKey||e.metaKey||!s.contains(e.target))return;
 if(Math.abs(e.deltaY)>.1&&Math.abs(e.deltaY)>=Math.abs(e.deltaX))direction=Math.sign(e.deltaY);
 manualActivity();auditPresence();
}
function onFocus(e){
 if(s.contains(e.target)){manualActivity();auditPresence()}
}
function onPointerDown(e){
 if(e.pointerType==='touch'||!s.contains(e.target))return;
 pointerIds.add(e.pointerId);manualActivity();
}
function onPointerEnd(e){
 if(!pointerIds.delete(e.pointerId))return;
 manualActivity();auditPresence();
}
function onTouchStart(e){
 if(!s.contains(e.target))return;
 for(const t of e.changedTouches)touchIds.add(t.identifier);
 manualActivity();
}
function onTouchEnd(e){
 let changed=false;for(const t of e.changedTouches)if(touchIds.delete(t.identifier))changed=true;
 if(changed){manualActivity();auditPresence()}
}
function keys(e){
 if(!s.contains(e.target)&&(activeRatio()<visibleThreshold||e.target?.matches?.('input,textarea,select,[contenteditable=true]')))return;
 if(phase==='playing')manualActivity();
 else if(phase==='waiting'){manualActivity();auditPresence()}
}
function onVisibility(){
 if(document.hidden){clearTimer();pointerIds.clear();touchIds.clear()}
 else{lastY=scrollY;lastInput=clock();readPosition(false);auditPresence()}
}
function preference(){
 clearTimer();lastInput=clock();
 if(reduce.matches&&phase==='playing')setPhase('manual');
 if(reduce.matches&&mobileLandscape.matches)paint(active,false);
 setLayout();
}
function landscapeLayout(viewport,header){
 const previous=lastLand;
 const stillLandscape=s.dataset.p4cMobile==='land'&&s.dataset.p4cFlow==='scroll';
 s.dataset.p4cMobile='land';
 delete s.dataset.p4cFit;
 const panel=wrap.getBoundingClientRect().height;
 const usable=Math.min(viewport,window.visualViewport?.height||viewport);
 const floor=header+5;
 if(panel+floor>usable-3){
  // Under extreme browser zoom/split screen use the original non-sticky glass in native flow.
  resizeMap=null;lastLand=null;return false;
 }
 topOffset=floor;
 runway=648;
 s.style.setProperty('--p4c-pin-top',topOffset+'px');
 s.style.setProperty('--p4c-section-h',(Math.ceil(panel)+runway)+'px');
 s.dataset.p4cFlow='scroll';
 const physical=physicalProgress();
 if(stillLandscape&&previous&&Math.abs(previous.y-scrollY)<8
  &&previous.logical>0&&previous.logical<1&&physical>0&&physical<1
  &&Math.abs(physical-previous.physical)>.002){
  resizeMap={at:physical,value:previous.logical};
 }
 ready=true;mountSides();readPosition(false);auditPresence();
 return true;
}
function setLayout(){
 s.dataset.mounted='true';s.dataset.shot='rest';shell.inert=true;
 // Reduced-motion remains the same optical object; state changes simply settle without movement.
 const land=mobileLandscape.matches;
 if(!land||s.dataset.p4cMobile!=='land'||!ready)paint(active,false);
 const viewport=document.documentElement.clientHeight;
 const bar=document.querySelector('[data-site-header]');
 const header=bar&&getComputedStyle(bar).position==='fixed'?bar.getBoundingClientRect().height:0;
 if(land&&landscapeLayout(viewport,header))return;
 if(!land){delete s.dataset.p4cMobile;lastLand=null;resizeMap=null}
 const available=Math.max(1,(land?Math.min(viewport,window.visualViewport?.height||viewport):viewport)-header);
 // Measure the unmodified sculpture first. If needed reclaim only its outside padding.
 delete s.dataset.p4cFit;
 let panel=wrap.getBoundingClientRect().height;
 if(available-panel<12){
  s.dataset.p4cFit='compact';
  panel=wrap.getBoundingClientRect().height;
 }
 const room=available-panel;
 if(room>=4&&!land){
  const portrait=mobilePortrait.matches;
  topOffset=Math.round(header+Math.max(4,Math.min(portrait?68:90,room*(portrait?.23:.31))));
  runway=Math.round(Math.max(360,Math.min(830,viewport*1.06)));
  s.style.setProperty('--p4c-pin-top',topOffset+'px');
  s.style.setProperty('--p4c-section-h',(Math.ceil(panel)+runway)+'px');
  s.dataset.p4cFlow='scroll';
 }else{
  // At an exceptionally short viewport or high zoom, keep the same full C in normal flow.
  // Its own center travels through the usable viewport; no content is trapped behind the header.
  s.dataset.p4cFlow='flow';
  s.style.removeProperty('--p4c-section-h');
  s.style.removeProperty('--p4c-pin-top');
  const art=rig.getBoundingClientRect(),body=wrap.getBoundingClientRect();
  const focal=art.top-body.top+art.height*.52;
  topOffset=header+available*.82-focal;
  runway=Math.max(96,Math.round(available*.67));
 }
 ready=true;mountSides();readPosition(false);auditPresence();
}
setPhase('waiting');
addEventListener('scroll',onScroll,{passive:true});
addEventListener('wheel',onWheel,{passive:true});
document.addEventListener('focusin',onFocus);
addEventListener('resize',setLayout,{passive:true});
// On Safari browser-chrome changes visual height without a new user scroll. Do not remount C.
window.visualViewport?.addEventListener('resize',()=>{
 if(!mobileLandscape.matches||!ready)return;
 const vis=window.visualViewport;
 const b=wrap.getBoundingClientRect();
 if(s.dataset.p4cFlow==='flow'||b.height+topOffset>vis.height-3)setLayout();
 else auditPresence();
},{passive:true});
addEventListener('pointerdown',onPointerDown,{passive:true});
addEventListener('pointerup',onPointerEnd,{passive:true});
addEventListener('pointercancel',onPointerEnd,{passive:true});
addEventListener('touchstart',onTouchStart,{passive:true});
addEventListener('touchend',onTouchEnd,{passive:true});
addEventListener('touchcancel',onTouchEnd,{passive:true});
addEventListener('keydown',keys);
addEventListener('pageshow',e=>{lastY=scrollY;if(e.persisted){lastInput=clock();clearTimer()}setLayout()});
addEventListener('pagehide',clearTimer);
document.addEventListener('visibilitychange',onVisibility);
reduce.addEventListener?.('change',preference);
if('IntersectionObserver' in window){observer=new IntersectionObserver(auditPresence,{threshold:[0,.035,.4,.65,.95,1]});observer.observe(shell)}
document.fonts?.ready?.then(setLayout);
setLayout();
})();
