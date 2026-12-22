(function(){
 'use strict';
 const sec=document.querySelector('[data-a-local]'); if (!sec) return;
 const track=sec.querySelector('.pa-a-track'),frame=sec.querySelector('.pa-a-sticky'),view=sec.querySelector('.pa-a-viewport'),poster=sec.querySelector('.pa-a-poster'),
 steps=[...sec.querySelectorAll('[data-a-step]')],marks=[...sec.querySelectorAll('.pa-a-index li')],motion=matchMedia('(prefers-reduced-motion: reduce)');
 const entry=document.currentScript.src,where=n=>new URL(n,entry).href;
 let initialized=false,near=false,ready=false,loading=false,renderer=null,frameId=0,last=-1,p=0,aim=0,lastTick=0,phase=-1,allow3D=true,failTimer=0,generation=0,underLoad=false,slowFrames=0;
 const controls=[...sec.querySelectorAll('[data-a-go]')];
 let sample=-1, inTrack=false,land=window.innerWidth>window.innerHeight;const warmed=new Set();
 const limited=n=>Math.max(0,Math.min(1,n));
 const stop=()=>{if(frameId)cancelAnimationFrame(frameId);frameId=0;underLoad=false;lastTick=0;slowFrames=0};
 function imageURL(i){return where('pose'+i+(view.clientWidth<485?'-sm':'')+'.webp?v=7')}
 function flat(v){
   const data=!!navigator.connection?.saveData;
   const n=Math.round(v*(data?4:20)),tag=data?'s'+n:n;
   if(tag===sample)return; sample=tag;
   const url=i=>data?imageURL(i):where('scrub/'+String(i).padStart(2,'0')+'.webp?v=7.1');
   const src=url(n);if(poster.src!==src){poster.srcset='';poster.src=src}
   // Warm only adjoining poses; low-data clients stay on the original five references.
   if(!data && typeof Image!=='undefined')for(const i of [n+1,n-1,n+2,n-2]){
     if(i<0||i>20||warmed.has(i))continue;warmed.add(i);const image=new Image();image.decoding='async';image.src=url(i)
   }
 }
 function present(v){
   const k=Math.min(3,Math.floor(v*4));
   if(k!==phase){phase=k;sec.dataset.aPhase=String(k+1);steps.forEach((el,j)=>{el.classList.toggle('is-now',j===k);el.setAttribute('aria-hidden',String(j!==k))});marks.forEach((el,j)=>el.classList.toggle('is-now',j===k));controls.forEach((el,j)=>{if(j===k)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current')})}
   if(!(renderer&&ready)&&near){flat(v)}
 }
 function progress(){
  if(!initialized)return;
  const top=parseFloat(getComputedStyle(frame).top)||0;
  const raw=(top-track.getBoundingClientRect().top)/Math.max(1,track.offsetHeight-frame.offsetHeight);aim=limited(raw);inTrack=raw>=0&&raw<=1;
 }
 function tick(timestamp){
  frameId=0;
  if(!initialized||document.hidden||!near||!(renderer&&ready))return;
  const elapsed=lastTick ? timestamp-lastTick:17;
  lastTick=timestamp;
  // Derive copy and the active marker from current geometry even if a scroll
  // event queued behind a previous GPU frame; the easing applies to 3D only.
  progress();present(aim);
  const overBudget=underLoad&&elapsed>145;
  // A missed frame must not create a queue of stale views. A held pause or
  // large jump goes straight to the scroll position; ordinary movement eases for a few frames.
  if(last<0||elapsed>64||Math.abs(aim-p)>.4)p=aim;
  else p+=(aim-p)*(1-Math.exp(-Math.max(10,elapsed)/27));
  if(Math.abs(aim-p)<.002)p=aim;
  const before=performance.now();
  if(p!==last){last=p;renderer.draw(p)}
  if(overBudget||performance.now()-before>115){slowFrames++}else if(underLoad){slowFrames=0}
  // Preserve WebGL on responsive devices; if rendering repeatedly starves
  // input, advance the same designed chapter with the reference stills.
  if(slowFrames>=2){downgrade();return}
  underLoad=p!==aim;
  if(underLoad)frameId=requestAnimationFrame(tick);
 }
 function schedule(){
  if(!initialized||!near||document.hidden)return;
  progress();present(aim);
  if(renderer&&ready&&!frameId&&aim!==last)frameId=requestAnimationFrame(tick)
 }
 function downgrade(){
  generation++;clearTimeout(failTimer);stop();allow3D=false;loading=false;ready=false;try{renderer?.dispose()}catch{}renderer=null;
  view.querySelector('canvas')?.remove();poster.hidden=false;poster.style.opacity='';sec.dataset.aRenderer='images';if(initialized)present(aim)
 }
 async function start3D(){
  if(!allow3D||ready||loading||!initialized||document.hidden)return;
  loading=true;const attempt=++generation;failTimer=setTimeout(()=>{if(attempt===generation&&loading)downgrade()},8000);
  // Check support before downloading either the model or the renderer.
  try{
   const probe=document.createElement('canvas');
   const gl=probe.getContext('webgl2',{failIfMajorPerformanceCaveat:true});
   if(!gl){downgrade();return}
   gl.getExtension('WEBGL_lose_context')?.loseContext();
   const m=await import(where('relay-view.js?v=5.0'));
   if(!initialized||attempt!==generation)return;
   const r=await m.make(view,where('relay.glb'),()=>{if(attempt===generation)downgrade()});
   if(!initialized||attempt!==generation){r.dispose();return} clearTimeout(failTimer);
   renderer=r;progress();last=p=aim;present(aim);renderer.draw(p);ready=true;loading=false;sec.dataset.aRenderer='webgl';
   // Poster is retained behind the real canvas until its first rendered frame.
   poster.style.opacity='0';
  }catch(e){if(attempt===generation)downgrade()}
 }
 function nearby(isNear){near=isNear;if(near&&initialized){schedule();start3D()}else stop()}
 function resized(){if(renderer&&ready)renderer.resize();last=-1;lastTick=0;schedule()}
 function stillImages(){
 for(const im of sec.querySelectorAll('[data-a-src]')){if(!im.getAttribute('src')){im.srcset=im.dataset.aSrc.replace('.webp','-sm.webp')+' 600w, '+im.dataset.aSrc+' 1040w';im.sizes='(max-width: 700px) 90vw, 37vw';im.src=im.dataset.aSrc}}
 }
 function toggle(){
  // Toolbar, zoom and landscape change layout only, never the existence of the four-stage instrument.
  const wanted=!motion.matches;
  if(!wanted){stillImages();sec.dataset.aRenderer='stills'}
  if(wanted===initialized)return;initialized=wanted;sec.classList.toggle('pa-a-live',wanted);
  if(wanted){sec.dataset.aRenderer='images';phase=-1;last=-1;progress();p=aim;present(aim);if(near){schedule();start3D()}}
  else{generation++;clearTimeout(failTimer);loading=false;stop();poster.style.opacity='';if(renderer){renderer.dispose();renderer=null}ready=false;steps.forEach(e=>e.removeAttribute('aria-hidden'));sec.dataset.aRenderer='stills'}
 }
 function jump(v){
   if(!initialized)return;
   const top=parseFloat(getComputedStyle(frame).top)||0;
   const y=window.scrollY+track.getBoundingClientRect().top-top+Math.max(1,track.offsetHeight-frame.offsetHeight)*v;
   window.scrollTo({top:y,behavior:'instant'});schedule()
 }
 controls.forEach((button,i)=>button.addEventListener('click',()=>jump((i+.5)/4)));
 function onsize(){
   const next=window.innerWidth>window.innerHeight, hold=next!==land&&initialized&&inTrack&&!motion.matches?aim:null;
   land=next;toggle();if(hold!==null)jump(hold);resized()
 }
 allow3D=!(navigator.connection?.saveData);
 
 sec.dataset.aRenderer='images';toggle();
 if('IntersectionObserver' in window){const io=new IntersectionObserver(e=>nearby(e.some(x=>x.isIntersecting)),{rootMargin:'380px 0px'});io.observe(track)}else nearby(true);
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',onsize,{passive:true});window.addEventListener('pageshow',onsize);motion.addEventListener?.('change',onsize);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(near){schedule();start3D()}});
 if('ResizeObserver' in window)new ResizeObserver(resized).observe(view)
})();
