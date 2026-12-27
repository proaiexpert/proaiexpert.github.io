/* Two independent, reversible demos. Neither one writes to the brief. */
(() => {
 'use strict';
 const src=document.currentScript.src, en=document.documentElement.lang==='en';
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=x=>Math.min(1,Math.max(0,x));
 const ease=x=>clamp(x)**2*(3-2*clamp(x));
 const scope=document.querySelector('#scope'), study=document.querySelector('#after-click');
 const build=document.querySelector('#build'), brand=document.querySelector('#brand');
 const pieces=[...build.querySelectorAll('.display img')];
 const project=()=>document.querySelector('#choice').selectedIndex;

 function exhibit(root,isEdition){
  const all=s=>Array.from(root.querySelectorAll(s));
  const art=root.querySelector(isEdition?'.scope-object':'.proof-art');
  const controls=root.querySelector(isEdition?'.paths':'.proof-steps');
  const buttons=[...controls.querySelectorAll('button')];
  const copy=all(isEdition?'.routes article':'.proof-lines p');
  const panels=all('canvas');
  if(isEdition)panels.push(...[1,2].map(()=>{const c=document.createElement('canvas');art.appendChild(c);return c}));
  let view=-1, pending=0,last=0, locked=null, reference=0;
  let x=0,y=0, progress=0,target=0,px=0,py=0,graphics=null,painter,revision=0;
  let active=false, loading=false,dirty=true, model,variant,logo;
  const grid=root.querySelector(isEdition?'.scope-grid':'.proof-layout');
  const focus=root.querySelector('.proof-focus');
  const rail=root.querySelector('.proof-rail');
  let track=root, origin=0, distance=1;
  function fit(){
   const h=document.documentElement.clientHeight||innerHeight;
   const narrow=focus&&getComputedStyle(focus).display!=='contents';
   const frame=narrow?focus:grid, height=frame.offsetHeight;
   track=narrow?rail:root;
   if(isEdition){
    // If text is enlarged, let the heading leave first. Keep the example and its copy together.
    const box=grid.getBoundingClientRect(), details=root.querySelector('.routes').getBoundingClientRect();
    const crop=Math.max(0,details.bottom-box.top+14-h);
    origin=height<=h?(h-height)/2:-crop;
    distance=Math.max(1,root.offsetHeight-height);
   }else{
    const outer=frame.getBoundingClientRect();
    const visual=art.getBoundingClientRect().top-outer.top;
    const end=root.querySelector('figcaption').getBoundingClientRect().bottom-outer.top;
    const bottom=h-14-end, top=(narrow?55:10)-visual;
    // Count only travel where the complete print and longest caption are in view.
    // Free travel before and after the hold is part of the reading distance.
    const span=Math.max(540,Math.min(960,h*1.04));
    const rest=top<=bottom?Math.max(top,Math.min(bottom,(h-height)/2)):(top+bottom)/2;
    const lead=Math.min(.27*span,Math.max(0,bottom-rest));
    const trail=Math.min(.27*span,Math.max(0,rest-top));
    const hold=Math.round(span-lead-trail);
    origin=rest+lead;
    distance=hold+lead+trail;
    if(motion.matches)delete root.dataset.read;
    else root.dataset.read=narrow?'narrow':'wide';
    root.style.setProperty('--read-height',height+hold+'px');
    root.style.setProperty('--rest-top',rest+'px');
   }
   if(isEdition)root.style.setProperty('--rest-top',origin+'px');
   sample();
   schedule();
  }
  function display(i){
   if(view===i)return;
   view=i;root.dataset.view=i;
   copy.forEach((p,j)=>{
    p.classList.toggle('current',j===i);
    p.setAttribute('aria-hidden',j!==i);
    if(isEdition){
     buttons[j].classList.toggle('showing',j===i);
     if(j===i)buttons[j].setAttribute('aria-current','step');else buttons[j].removeAttribute('aria-current');
     panels[j].hidden=j!==i;
    }else buttons[j].setAttribute('aria-pressed',j===i);
   });
   if(isEdition)art.style.setProperty('--rest',[-9,5,-3][i]+'deg');
  }
  function schedule(){
   if(!pending&&active)pending=requestAnimationFrame(tick);
  }
  function tick(now){
   pending=0;
   if(!active)return;
   const k=motion.matches?1:1-Math.exp(-Math.min(70,last?now-last:17)/87);
   last=now;
   const step=(a,b)=>Math.abs(a-b)<.001?b:a+(b-a)*k;
   progress=step(progress,target);px=step(px,x);py=step(py,y);
   // Let the middle layout settle before the next pass begins.
   const t=ease((progress-.224)/.202)+ease((progress-.574)/.202);
   const r=.068+.478*Math.min(1,t)+.404*Math.max(0,t-1);
   const cast=ease((r-.70)/.235);
   if(!isEdition){
    root.style.setProperty('--reveal',(r*100).toFixed(2)+'%');
    root.style.setProperty('--cast',cast.toFixed(3));
   }
   if(graphics){
    try{graphics.draw({t,r,cast,x:px,y:py,progress})}
    catch{graphics.stop();graphics=null}
   }
   if(progress!==target||px!==x||py!==y)schedule();else last=0;
  }
  function seek(p){
   const next=clamp(p);
   if(target===next&&view>=0)return;
   target=next;
   display(target<.325?0:target<.675?1:2);
   schedule();
  }
  function sample(){
   if(motion.matches){seek((locked??(isEdition?project():1))/2);return}
   if(locked!==null){seek(locked/2);return}
   seek((origin-track.getBoundingClientRect().top)/distance);
  }
  function manual(i){
   locked=i;reference=scrollY;seek(i/2);
  }
  if(isEdition)root.addEventListener('briefchoice',e=>{
   const box=root.getBoundingClientRect();
   if((box.bottom>0&&box.top<innerHeight)||motion.matches)manual(e.detail)
  });
  else buttons.forEach((b,i)=>b.addEventListener('click',()=>manual(i)));
  art.addEventListener('pointermove',e=>{
   if(motion.matches||e.pointerType!=='mouse'||!(e.movementX||e.movementY))return;
   const b=art.getBoundingClientRect();
   x=clamp((e.clientX-b.left)/b.width)*2-1;
   y=clamp((e.clientY-b.top)/b.height)*2-1;
   if(!isEdition&&Math.abs(e.movementX)>0){
    locked=null;seek(.5+x*.61);
   }
   schedule();
  },{passive:true});
  art.addEventListener('pointerleave',()=>{x=0;y=0;schedule()});
  function scroll(){
   if(motion.matches)return;
   if(!active){if(!isEdition)return;sample();return}
   // A deliberate new scroll resumes the illustration, never the task selector.
   if(locked!==null&&Math.abs(scrollY-reference)>(isEdition?88:145))locked=null;
   sample();
  }
  function sync(){
   if(isEdition)return;
   const next=pieces[Number(build.dataset.featured)]||pieces[0], label=brand.value.trim()||'Lutum';
   if(next===variant&&label===logo)return;
   variant=next;logo=label;model=variant.alt;
   all('[data-im-model]').forEach(el=>el.textContent=model);
   const base=art.querySelector('.proof-plain');
   base.querySelector('i').textContent=logo;base.querySelector('span').textContent=model+' × 6';
   base.querySelector('img').src=variant.src;
   dirty=true;if(active)paint();
  }
  async function paint(){
   if(!painter||!dirty)return;
   const token=++revision;
   let image;
   if(!isEdition){
    image=new Image();image.src=variant.src;
    try{await image.decode()}catch{image=variant}
   }
   if(token!==revision||!active)return;
   panels.forEach((canvas,i)=>{
    if(isEdition)canvas.dataset.plate=i;
    painter(canvas,i,{en,logo,model,image});
   });
   art.classList.add('painted');
   dirty=false;graphics?.refresh();schedule();
  }
  async function mount(){
   if(loading)return;
   loading=true;
   try{
    const paintModule=await import(new URL('plates.mjs',src).href);
    painter=isEdition?paintModule.edition:paintModule.impression;
    await paint();
    if(!active){loading=false;return}
    const module=await import(new URL('press.mjs',src).href);
    if(!active){loading=false;return}
    graphics=module.createObject(art,panels,isEdition,schedule);
    schedule();
   }catch{/* All stages also work with the printed, non-WebGL plates. */}
  }
  function visibility(on){
   active=on;
   if(!active){x=y=0;locked=null;return}
   sample();progress=target;
   if(!loading)mount();else if(dirty)paint();
   schedule();
  }
  if(!isEdition){
   sync();
   brand.addEventListener('input',sync);
   new MutationObserver(sync).observe(build,{attributes:true,attributeFilter:['data-featured']});
   root.classList.add('proof-active');
  }
  controls.hidden=false;
  display(0);fit();
  addEventListener('scroll',scroll,{passive:true});
  addEventListener('resize',fit);
  motion.addEventListener('change',()=>{locked=null;x=0;y=0;fit()});
  if('ResizeObserver' in window){
   let sizing=0;
   const resize=new ResizeObserver(()=>{
    if(!sizing)sizing=requestAnimationFrame(()=>{sizing=0;fit()})
   });
   resize.observe(grid);
   if(focus){resize.observe(focus);resize.observe(art)}
  }
  document.fonts.ready.then(fit);
  if('IntersectionObserver' in window){
   new IntersectionObserver(([entry])=>visibility(entry.isIntersecting),{rootMargin:'420px 0px'}).observe(root);
  }else visibility(true);
 }
 exhibit(scope,true);
 exhibit(study,false);
})();
