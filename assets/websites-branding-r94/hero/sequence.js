(() => {
 'use strict';
 const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
 const hero=$('#signature'),scene=$('#exhibit'),nav=$('#nav'),play=$('#play');
 const english=document.documentElement.lang==='en',alt=$('#locale');
 const stages=all('[data-stop]'),views=all('[data-view]');
 if(english){
  alt.textContent='RU';alt.lang='ru';
  for(const [id,word] of Object.entries({'.home':'ProAI Expert — Home','#menu':'Menu','#nav':'Menu','#play':'Replay','.chapters':'Stages','.formats':'View the website','#close':'Close'}))$(id).setAttribute('aria-label',word);
 }
 if(!english)$('#menu').setAttribute('aria-label','Меню');
 alt.setAttribute('aria-label',english?'Русский':'English');
 for(const a of all('[data-go]')){
  a.setAttribute('href','/'+(english?'':'ru/')+a.dataset.go);
  a.removeAttribute('rel');a.removeAttribute('target')
 }
 $('#menu').onclick=()=>nav.showModal();
 $('#close').onclick=()=>nav.close();
 nav.onclick=e=>{if(e.target===nav||e.target.closest('a'))nav.close()};
 const reduced=matchMedia('(prefers-reduced-motion:reduce)'),portrait=matchMedia('(orientation:portrait)');
 const clamp=n=>Math.max(0,Math.min(1,n)),smooth=n=>{n=clamp(n);return n*n*(3-2*n)};
 const state=window.signatureState={p:reduced.matches?1:0,x:0,y:0,focus:Number(portrait.matches),tall:portrait.matches};
 const target={...state};
 let rewind=0;
 let raf=0,last=0,auto=!reduced.matches,started=false,visible=true,elapsed=0,phase=-1,gesture=null;
 const backup=$('.backup');
 const base=new URL('.',document.currentScript.src);
 const asset=(step,format)=>new URL(step===0?'plate.webp':(step===1?'spread':format)+(english?'-en':'-ru')+'.webp',base).href;
 function paint(){
  const next=Math.round(state.p*2),format=target.focus?'phone':'wide';
  if(next!==phase){
   phase=next;hero.dataset.step=phase;stages.forEach((el,i)=>el.setAttribute('aria-pressed',i===phase))
  }
  if(hero.dataset.focus!==format){
   hero.dataset.focus=format;views.forEach(el=>el.setAttribute('aria-pressed',el.dataset.view===format))
  }
  if(scene.dataset.render!=='webgl'){
   const name=asset(next,format);
   if(backup.dataset.image!==name){
    backup.dataset.image=name;
    backup.style.backgroundImage='url("'+name+'")'
   }
  }
  hero.style.setProperty('--phase',state.p.toFixed(4));hero.style.setProperty('--mx',state.x.toFixed(3));
  window.dispatchEvent(new Event('signature-frame'))
 }
 function setAuto(on){
  auto=on;
  play.classList.toggle('playing',on);
  play.setAttribute('aria-label',on?(english?'Pause':'Пауза'):(english?'Replay':'Повторить'))
 }
 function animate(){
  if(reduced.matches){Object.assign(state,target);paint();return}
  if(!raf&&!document.hidden&&!nav.open&&visible&&started)raf=requestAnimationFrame(tick)
 }
 function tick(t){
  raf=0;if(!visible||nav.open||document.hidden){last=0;return}
  const dt=last?Math.min(Math.max(t-last,1),70):16;
  last=t;
  const before=state.p;
  if(auto){
   elapsed+=dt;
   const playhead=elapsed<0?rewind*smooth(-elapsed/740):elapsed<4250?.5*smooth((elapsed-1020)/2070):.5+.5*smooth((elapsed-4250)/2420);
   state.p=target.p=playhead;
   if(elapsed>=6670)setAuto(false)
  }
  let moving=false,changed=before!==state.p;
  for(const k of ['p','x','y','focus']){
   const delta=target[k]-state[k];if(!delta)continue;
   changed=true;
   const ease=1-Math.exp(-dt/(k==='focus'?147:gesture?.axis==='x'?32:79));
   if(Math.abs(delta)<.00065)state[k]=target[k];
   else{state[k]+=delta*ease;moving=true}
  }
  if(changed)paint();
  if(moving||auto)animate();else last=0
 }
 function stop(){
  setAuto(false);target.p=state.p;target.x=state.x;target.y=state.y;last=0
 }
 function select(p,f=target.focus){
  gesture=null;stop();
  target.x=target.y=0;target.p=p;target.focus=f;
  if(!started||scene.dataset.render==='fallback'){Object.assign(state,target);paint()}
  else animate()
 }
 for(const [i,button] of stages.entries()){
  button.onclick=()=>select(i/2);
  button.onkeydown=e=>{
   const dest={ArrowLeft:Math.max(0,i-1),ArrowRight:Math.min(2,i+1),Home:0,End:2}[e.key];
   if(dest==null)return;
   e.preventDefault();stages[dest].focus();select(dest/2)
  }
 }
 views.forEach(el=>el.onclick=()=>select(1,Number(el.dataset.view==='phone')));
 play.onclick=()=>{
  if(auto){stop();return}
  rewind=state.p;elapsed=rewind>.001?-740:0;
  target.x=target.y=0;target.focus=Number(portrait.matches);
  setAuto(true);animate()
 };
 portrait.addEventListener('change',()=>{
  gesture=null;target.tall=state.tall=portrait.matches;
  state.focus=target.focus=Number(portrait.matches);state.x=state.y=target.x=target.y=0;paint()
 });
 reduced.addEventListener('change',()=>{cancelAnimationFrame(raf);raf=0;select(1)});
 // The browser owns pan-y, pinch and wheel. Only intent along the horizontal axis
 // becomes a gesture, with a relative origin so the same frame can be examined indefinitely.
 scene.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse')return;
  if(!e.isPrimary){gesture=null;return}
  gesture={id:e.pointerId,x:e.clientX,y:e.clientY,axis:'',w:scene.clientWidth}
 },{passive:true});
 let prevX=null;
 scene.addEventListener('pointermove',e=>{
  if(nav.open)return;
  if(e.pointerType==='mouse'){
   if(reduced.matches||gesture)return;
   const dx=prevX===null?0:e.clientX-prevX;
   if(prevX===null)prevX=e.clientX;
   if(Math.abs(dx)<2)return;
   prevX=e.clientX;const b=scene.getBoundingClientRect();
   const u=clamp((e.clientX-b.left)/b.width),v=clamp((e.clientY-b.top)/b.height);
   if(auto)stop();
   target.x=u*2-1;target.y=v*2-1;target.p=clamp((u-.132)/.736);
   animate();return
  }
  const g=gesture;if(!g||g.id!==e.pointerId)return;
  const dx=e.clientX-g.x,dy=e.clientY-g.y;
  if(!g.axis){
   if(Math.max(Math.abs(dx),Math.abs(dy))<7)return;
   if(Math.abs(dy)*1.1>=Math.abs(dx)){gesture=null;return}
   stop();g.origin=state.p;g.axis='x';
   if(scene.hasPointerCapture?.(g.id)===false)scene.setPointerCapture(g.id)
  }
  const raw=g.origin-dx/(g.w*.614);
  if(raw<0||raw>1){g.x=e.clientX;g.origin=clamp(raw)}
  g.next=clamp(raw);
  if(!reduced.matches){
   target.p=g.next;target.x=(g.next-.5)*.78;target.y=0;animate()
  }
 },{passive:true});
 function end(e){
  if(e.type==='lostpointercapture'&&e.target!==scene)return;
  const g=gesture;if(!g||g.id!==e.pointerId)return;
  gesture=null;
  if(g.axis!=='x'||e.type==='pointercancel')return;
  const nearest=Math.round(g.next*2)/2;
  if(reduced.matches){select(nearest);return}
  if(Math.abs(nearest-g.next)<.045)target.p=nearest;
  target.x=target.y=0;animate()
 }
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])scene.addEventListener(evt,end,{passive:true});
 scene.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')prevX=null});
 function resume(){last=0;animate()}
 document.addEventListener('visibilitychange',resume);
 nav.addEventListener('close',resume);
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;if(visible)resume()
 }).observe(scene);
 function begin(){
  if(started)return;started=true;
  if(!scene.dataset.render)scene.dataset.render='fallback';
  if(scene.dataset.render==='fallback')paint();
  animate()
 }
 window.addEventListener('signature-fallback',paint);
 setAuto(auto);paint();
 if(scene.dataset.prepared)begin();
 else{
  window.addEventListener('signature-ready',begin,{once:true});
  window.addEventListener('load',()=>{if(!scene.dataset.initializing)begin()},{once:true})
 }
})();

