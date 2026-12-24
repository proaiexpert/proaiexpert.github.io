// All processing is deterministic, local, synthetic and never sends a message.
import {extract as readDates,check,examples} from './rules.mjs';
export {examples};
export const replies=Object.freeze({ru:'Проверка в среду, сдача в четверг. Подтверждаю.',en:'Review on Wednesday, handoff on Thursday. Confirmed.'});
const weekdays=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const weekdaysRu=['Понедельник','Вторник','Среда','Четверг','Пятница','Суббота','Воскресенье'];
const inflectedRu=['понедельник','вторник','среду','четверг','пятницу','субботу','воскресенье'];
const l10n={
 en:{day:weekdays,capture:'Request received',extract:'Dates extracted',inspect:'Missing review date',clarify:'Clarification prepared',confirm:'Owner confirmation',validate:'Dates validated',resolve:'Plan agreed',notReady:'Review required',ask:'When is the structural review?',missing:'Review date missing',present:'Review date stated',unknown:'Not specified',notSupported:'Not enough information',confirmed:'Confirmation recorded',invalid:'Confirmation invalid',valid:'Review before handoff',ready:'Plan agreed',sent:'Nothing sent',scheduled:'Review confirmed',again:'Replay',show:'Show result',armed:'Ready to run'},
 ru:{day:weekdaysRu,capture:'Запрос принят',extract:'Сроки извлечены',inspect:'Нет даты проверки',clarify:'Подготовлен вопрос',confirm:'Ответ руководителя',validate:'Сроки проверены',resolve:'План согласован',notReady:'Нужна проверка',ask:'Когда проверим конструкции?',missing:'Нет даты проверки',present:'Дата проверки указана',unknown:'Не указан',notSupported:'Нужны уточнения',confirmed:'Подтверждение записано',invalid:'Нет подтверждения',valid:'Проверка до сдачи',ready:'План согласован',sent:'Ничего не отправлено',scheduled:'Проверка согласована',again:'Повторить',show:'Показать итог',armed:'Готов к запуску'}
};
const capture=req=>({text:req.text.trim(),lang:req.lang});
const extract=job=>readDates(job.text,job.lang);
const inspect=dates=>({...check(dates),lang:dates.lang});
const clarify=gap=>({question:l10n[gap.lang].ask});
function confirm(event){
 if(event?.kind!=='synthetic_owner_reply'||!Object.hasOwn(l10n,event.lang)||typeof event.text!=='string')return {verified:false,review:-1,handoff:-1,text:''};
 const p=event.lang==='ru'?new RegExp('^Проверка в(?:о)? ('+inflectedRu.join('|')+'), сдача в(?:о)? ('+inflectedRu.join('|')+')\\. Подтверждаю\\.$','iu'):new RegExp('^Review on ('+weekdays.join('|')+'), handoff on ('+weekdays.join('|')+')\\. Confirmed\\.$','i');
 const m=p.exec(event.text.trim());
 const names=event.lang==='ru'?inflectedRu:weekdays.map(x=>x.toLowerCase());
 return {verified:!!m,review:m?names.indexOf(m[1].toLowerCase()):-1,handoff:m?names.indexOf(m[2].toLowerCase()):-1,text:event.text,lang:event.lang};
}
function verify(dates,ans){
 const eligible=check(dates).supported&&dates.review&&ans.verified&&ans.lang===dates.lang&&ans.handoff===dates.to&&ans.review>=0&&ans.review<ans.handoff;
 return {valid:!!eligible,review:ans.review,handoff:ans.handoff,lang:dates.lang};
}
function resolve(plan,ask){return {state:plan.valid?'READY':'REVIEW_REQUIRED',review:plan.review,handoff:plan.handoff,question:ask.question,sent:false,source:'synthetic demonstration'};}
export function* run(req, event) {
  const job = yield capture(req);
  const dates = yield extract(job);
  const gap = yield inspect(dates);
  const ask = yield clarify(gap);
  const ans = yield confirm(event);
  const p = yield verify(dates, ans);
  return resolve(p, ask);
}
export function execute(req,event){const it=run(req,event);let step=it.next();const values=[step.value];while(!step.done){step=it.next(step.value);values.push(step.value)}return values;}
// Readable bounds, not outer decorative shells. All rectangles are CSS pixels
// relative to the actual layout viewport; visualViewport supplies the visible part.
export const timingPolicy=Object.freeze({entry:.85,hold:.72,settle:210,rapid:185,loss:155});
const rect=e=>{const b=e.getBoundingClientRect();return {top:b.top,bottom:b.bottom,left:b.left,right:b.right};};
const intersect=(a,b)=>({top:Math.max(a.top,b.top),bottom:Math.min(a.bottom,b.bottom),left:Math.max(a.left,b.left),right:Math.min(a.right,b.right)});
const area=r=>Math.max(0,r.bottom-r.top)*Math.max(0,r.right-r.left);
const union=rs=>({top:Math.min(...rs.map(x=>x.top)),bottom:Math.max(...rs.map(x=>x.bottom)),left:Math.min(...rs.map(x=>x.left)),right:Math.max(...rs.map(x=>x.right))});
export function coverage(bounds,view){const total=area(bounds);return total>0?area(intersect(bounds,view))/total:0;}
export function legible(bounds,view){if(!bounds||area(bounds)<=0)return false;return coverage(bounds,view)>=.94&&bounds.top>=view.top-2&&bounds.bottom<=view.bottom+2&&bounds.left>=view.left-2&&bounds.right<=view.right+2;}
export function actualViewport(headerNode,win=window){
 const vv=win.visualViewport,top=vv?.offsetTop||0,left=vv?.offsetLeft||0;
 const v={top,bottom:top+(vv?.height||win.innerHeight),left,right:left+(vv?.width||win.innerWidth)};
 if(!headerNode)return v;
 const h=rect(headerNode);
 // The header covers a real strip only when it intersects the top of the
 // visible viewport and substantially spans its width. Hidden header costs 0.
 if(h.bottom>v.top&&h.top<=v.top+2&&h.left<=v.left+2&&h.right>=v.right-2)v.top=Math.min(v.bottom,Math.max(v.top,h.bottom));
 return v;
}
export function measureLayout(root){
 const doc=root.ownerDocument,listing=root.querySelector('.r5-list'),header=doc.querySelector('.site-header'),view=actualViewport(header,doc.defaultView),list=rect(listing);
 const groups=[['.r5-request blockquote'],['.r5-dates'],['.r5-gap'],['.r5-question>span','.r5-question strong'],['.r5-human>span','.r5-human strong'],['.r5-validation'],['.r5-plate-copy','.r5-plandates']];
 const results=groups.map(ss=>union(ss.map(sel=>rect(root.querySelector(sel)))));
 const code=[...root.querySelectorAll('.r5-runline code')].map(rect);
 return {view,list,result:union(results),results,code,compact:listing.scrollHeight>listing.clientHeight+2};
}
export function gateState(m,mode='entry',index=0){
 const listClip=intersect(m.list,m.view),entry=mode==='entry',threshold=entry?timingPolicy.entry:timingPolicy.hold;
 const panelOK=coverage(m.list,m.view)>=threshold&&coverage(m.result,m.view)>=threshold;
 const current=legible(m.code[index],listClip)&&legible(m.results[index],m.view);
 if(!entry)return {ok:panelOK&&current,panels:panelOK,current};
 // At a natural initial rest the visible endpoints of the genuine result
 // must fit, so a readable request cannot lead to an offscreen READY plate.
 // In compact mode the active code inside the listing advances in place.
 const endpoints=legible(m.results[0],m.view)&&legible(m.results.at(-1),m.view)&&(m.compact||legible(m.code.at(-1),listClip));
 return {ok:panelOK&&current&&endpoints,panels:panelOK,current,endpoints};
}
function mount(root){
 const lang=root.dataset.lang,t=l10n[lang],req={lang,text:root.querySelector('[data-fixture=input]').textContent.trim()},event={lang,kind:'synthetic_owner_reply',text:root.querySelector('[data-fixture=answer]').textContent.trim()};
 const headerNode=document.querySelector('.site-header'),listing=root.querySelector('.r5-list'),surface=root.querySelector('.r5-surface'),rows=[...root.querySelectorAll('[data-result-step]')],lines=[...root.querySelectorAll('.r5-runline')],button=root.querySelector('[data-toggle]'),media=matchMedia('(prefers-reduced-motion: reduce)'),status=root.querySelectorAll('[data-status]'),announce=root.querySelector('[data-announce]');
 const write=(k,v)=>root.querySelectorAll('[data-bind="'+k+'"]').forEach(e=>e.textContent=v);
 const stageNames=['capture','extract','inspect','clarify','confirm','validate','resolve'];
 const stamps=[850,2000,3300,4650,6450,7950,9300]; // active milliseconds, never hidden.
 const starts=[0,1120,2260,3560,5150,6900,8430];
 let phase=0,elapsed=0,lastTick=0,raf=0,iter=null,prev,started=false,completed=false,lastLine=-1,blockedIndex=-1;
 let wake=0,lossSince=0,lastMotion=performance.now(),lastScrollY=window.scrollY,lastScrollAt=lastMotion,rapidUntil=0,motionTrail=[];
 const indexAt=time=>Math.max(0,starts.findLastIndex(x=>time>=x));
 const snapshot=()=>measureLayout(root);
 function clearWake(){if(wake){clearTimeout(wake);wake=0;}}
 function wakeAfter(delay){clearWake();wake=setTimeout(()=>{wake=0;schedule()},Math.max(8,delay));}
 function next(n){
   const result=iter.next(prev);prev=result.value; const v=result.value; phase=n;root.dataset.stage=String(n);root.querySelector('[data-counter]').textContent=String(n).padStart(2,'0')+' / 07';rows.forEach(r=>{if(+r.dataset.resultStep===n)r.dataset.reached='true'});
   status.forEach(e=>e.textContent=(n===3&&!v.reviewDateMissing)?t.present:(n===7&&v.state!=='READY')?t.notReady:t[stageNames[n-1]]);
   if(n===1)write('input',v.text);
   if(n===2){write('from',t.day[v.from]||t.unknown);write('to',t.day[v.to]||t.unknown);}
   if(n===3)write('gap',v.reviewDateMissing?t.missing:t.present);
   if(n===4)write('ask',v.question);
   if(n===5){write('answer',v.text||t.invalid);root.dataset.confirmed=String(v.verified);}
   if(n===6){root.dataset.verified=String(v.valid);write('validation',v.valid?t.valid:t.invalid);if(v.valid)write('gap',lang==='ru'?'Дата согласована':'Review confirmed');}
   if(n===7){root.dataset.workflowState=v.state;root.dataset.sent=String(v.sent);write('state',v.state==='READY'?(lang==='ru'?'ГОТОВО':'READY'):t.notReady);write('plan',v.state==='READY'?t.ready:t.notReady);write('review',v.state==='READY'?t.day[v.review]:t.unknown);write('handoff',v.state==='READY'?t.day[v.handoff]:t.unknown);}
   root.style.setProperty('--progress',n/7*100+'%');
 }
 function focusLine(i){
  if(i===lastLine)return;lastLine=i;
  if(listing.scrollHeight>listing.clientHeight+2){const row=lines[i],target=row.offsetTop-row.offsetHeight;listing.scrollTop=Math.max(0,Math.min(target,listing.scrollHeight-listing.clientHeight));}
 }
 function reset(){clearWake();cancelAnimationFrame(raf);raf=0;phase=0;elapsed=0;lastTick=0;lossSince=0;blockedIndex=-1;lastMotion=performance.now();rapidUntil=0;motionTrail=[];iter=run(req,event);prev=undefined;started=false;completed=false;lastLine=-1;listing.scrollTop=0;root.dataset.anim='armed';root.dataset.stage='0';root.querySelector('[data-counter]').textContent='00 / 07';delete root.dataset.confirmed;delete root.dataset.verified;delete root.dataset.workflowState;delete root.dataset.sent;root.style.setProperty('--progress','0%');status.forEach(e=>e.textContent=t.armed);rows.forEach(e=>delete e.dataset.reached);lines.forEach(l=>{l.removeAttribute('data-line');l.querySelectorAll('i').forEach(i=>i.removeAttribute('data-lit'))});button.textContent=t.show;announce.textContent='';}
 function done(manual=false){clearWake();cancelAnimationFrame(raf);raf=0;focusLine(lines.length-1);while(phase<7)next(phase+1);completed=true;root.dataset.anim='done';lines.forEach(l=>{l.dataset.line='done';l.querySelectorAll('i').forEach(i=>i.dataset.lit='1')});button.textContent=t.again;announce.textContent=status[0].textContent+' · '+t.sent;}
 function render(){
   lines.forEach((l,i)=>{let at=starts[i];if(elapsed>=at){l.dataset.line=elapsed>=stamps[i]?'done':'live';let ts=[...l.querySelectorAll('i')];ts.forEach((token,j)=>{if(elapsed>=at+Math.min(510,stamps[i]-at)*j/Math.max(1,ts.length-1))token.dataset.lit='1';})}});
   while(phase<7&&elapsed>=stamps[phase])next(phase+1);
 }
 function hold(now){
   lastTick=0;
   if(!lossSince)lossSince=now;
   if(started&&now-lossSince>=timingPolicy.loss){root.dataset.anim='paused';return;}
   if(started)raf=requestAnimationFrame(tick);
 }
 function tick(ts){
   raf=0;if(completed)return;if(media.matches){done();return;}
   if(document.hidden){lastTick=0;if(started)root.dataset.anim='paused';return;}
   const now=performance.now();
   if(!started){
     if(now-lastMotion<timingPolicy.settle||now<rapidUntil){lastTick=0;wakeAfter(Math.max(timingPolicy.settle-(now-lastMotion),rapidUntil-now));return;}
     if(!gateState(snapshot(),'entry',0).ok){root.dataset.anim='armed';return;}
     started=true;root.dataset.anim='playing';lastTick=ts;lossSince=0;raf=requestAnimationFrame(tick);return;
   }
   if(now<rapidUntil){hold(now);wakeAfter(rapidUntil-now+8);return;}
   const target=blockedIndex>=0?blockedIndex:indexAt(elapsed);
   focusLine(target);
   if(!gateState(snapshot(),'hold',target).ok){hold(now);return;}
   const delta=lastTick?Math.min(Math.max(0,ts-lastTick),90):0,candidate=Math.min(stamps[6]+280,elapsed+delta),nextIndex=indexAt(candidate);
   // A new line and its real result must be readable before the generator
   // commits a step. Short code windows track the active line locally only.
   if(nextIndex!==target){focusLine(nextIndex);if(!gateState(snapshot(),'hold',nextIndex).ok){blockedIndex=nextIndex;hold(now);return;}}
   blockedIndex=-1;lossSince=0;root.dataset.anim='playing';elapsed=candidate;lastTick=ts;render();
   if(phase===7&&elapsed>=stamps[6]+280){done();return;}
   raf=requestAnimationFrame(tick);
 }
 function schedule(){
   if(raf||completed||document.hidden)return;
   const now=performance.now();
   if(!started){
     const wait=Math.max(timingPolicy.settle-(now-lastMotion),rapidUntil-now);
     if(wait>0){wakeAfter(wait+5);return;}
     if(gateState(snapshot(),'entry',0).ok){clearWake();raf=requestAnimationFrame(tick);}
     return;
   }
   if(now<rapidUntil){wakeAfter(rapidUntil-now+5);return;}
   const target=blockedIndex>=0?blockedIndex:indexAt(elapsed);focusLine(target);
   if(gateState(snapshot(),'hold',target).ok){clearWake();raf=requestAnimationFrame(tick);}
 }
 function scroll(){
   const now=performance.now(),y=window.scrollY,dy=Math.abs(y-lastScrollY),dt=Math.max(1,now-lastScrollAt);
   if(dy>=1)lastMotion=now;
   // A wheel jump or a quick inertial pass cannot spend animation time;
   // small positioning motion is intentionally allowed during a readable run.
   if(dy>=1){motionTrail=motionTrail.filter(a=>now-a.t<=120);motionTrail.push({t:now,dy});}
   if(dy>=45||motionTrail.reduce((sum,a)=>sum+a.dy,0)>=70)rapidUntil=now+timingPolicy.rapid;
   lastScrollY=y;lastScrollAt=now;schedule();
 }
 function resize(){lastLine=-1;if(!started)lastMotion=performance.now();schedule();}
 function change(){if(media.matches){done();}else schedule();}
 button.hidden=false;button.addEventListener('click',()=>{if(completed){reset();if(media.matches)done(true);else schedule();}else done(true);});
 reset();
 if(media.matches){done();}else {
   if('IntersectionObserver' in window){const o=new IntersectionObserver(schedule,{threshold:[0,.25,.5,.72,.85,1]});o.observe(listing);o.observe(surface);}
   headerNode?.addEventListener('transitionend',e=>{if(e.propertyName==='transform')schedule()});
   headerNode?.addEventListener('transitioncancel',e=>{if(e.propertyName==='transform')schedule()});
   window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('resize',resize,{passive:true});
   window.visualViewport?.addEventListener('resize',resize,{passive:true});window.visualViewport?.addEventListener('scroll',schedule,{passive:true});
   document.addEventListener('visibilitychange',()=>{lastTick=0;schedule()});schedule();
 }
 media.addEventListener?.('change',change);
}
if(typeof document!=='undefined')document.querySelectorAll('[data-execution-r5]').forEach(mount);
