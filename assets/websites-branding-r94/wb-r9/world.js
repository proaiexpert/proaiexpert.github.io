(() => {
'use strict';
const $ = selector => document.querySelector(selector);
const list = selector => Array.from(document.querySelectorAll(selector));
const en = document.documentElement.lang === 'en';
const t = (ru, english) => en ? english : ru;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (n, lo=0, hi=1) => Math.min(hi, Math.max(lo,n));
const press = (buttons,index) => buttons.forEach((b,i) => b.setAttribute('aria-pressed',i===index));
const choose = (buttons,fn) => buttons.forEach((b,i) => b.addEventListener('click',()=>fn(i)));
const hideOthers = (items,index) => items.forEach((el,i)=>el.hidden=i!==index);
const session = {
  get(k,max){try{const n=Number(sessionStorage.getItem('wb9.'+k));return Number.isInteger(n)&&n>=0&&n<=max?n:0}catch{return 0}},
  set(k,n){try{sessionStorage.setItem('wb9.'+k,String(n))}catch{}}
};
const dock=$('.dock'),nav=$('#nav');
dock.onclick=()=>nav.showModal();
const roots=['signature','scope','identity','build','lumen','after-click','work','start'].map(id=>$('#'+id));
const links=list('.switch,#locale').map(a=>[a,a.getAttribute('href')]);
const paths=list('.paths button'),routes=list('.routes article'),moods=list('.moods button'),voices=list('.voices p');
const choice=$('#choice'),answer=$('#answer'),brand=$('#brand'),id=$('#identity'),build=$('#build');
const questions=t([
 ['Что вы предлагаете и кому?','Чем вы отличаетесь от других?','Есть ли логотип, фотографии и тексты?'],
 ['Какой сайт будем обновлять? Что в нём важно сохранить?','Что сегодня неудобно клиентам?','Какие страницы и адреса нужно перенести?'],
 ['Какое действие клиент должен выполнить онлайн?','Что происходит после подтверждения?','С какими сервисами нужен обмен данными?']
],[
 ['What do you offer, and for whom?','What makes you different?','Do you already have a logo, photography or copy?'],
 ['Which website are we updating and what should stay?','What gets in the way for visitors?','Which pages and URLs need to carry over?'],
 ['What should customers be able to do online?','What happens after confirmation?','Which systems need to exchange data?']
]);
const notes=['','',''];
let project=0,tone=0,model=0;
// Engraved series 01–03 matches the user's chosen project and TXT number.
// Only the real selection changes the artwork and scope. Preview scrolling never writes here.
const plates=[];
function printSeries(i){
 const plate=$('.intaglio');
 if(!plates[i]){
  const [lobes,loops,ripple]=[[7,38,2],[4,43,9],[12,41,5]][i];
  const path=[],tau=2*Math.PI;
  for(let j=0;j<loops;j++){
   const phase=tau*j/loops;
   for(let n=0;n<192;n++){
    const t=tau*n/192;
    const radius=62+16*Math.sin(lobes*t+phase)+8*Math.cos(ripple*t-phase);
    const a=t+.135*Math.sin(phase+2*t);
    path.push((n?'L':'M')+(Math.cos(a)*radius).toFixed(1)+' '+(Math.sin(a)*radius).toFixed(1))
   }
   path.push('Z')
  }
  const mark=document.createElementNS('http://www.w3.org/2000/svg','path');
  mark.setAttribute('d',path.join(''));
  plates[i]=mark
 }
 plate.replaceChildren(plates[i]);
 $('.folio-no').textContent='0'+(i+1);
 $('.notebook').dataset.series=i;
 $('#brief-items').replaceChildren(...Array.from(routes[i].querySelectorAll('li'),item=>item.cloneNode(true)));
}
function pick(i){
 notes[project]=answer.value;project=i;
 press(paths,i);choice.value=String(i);
 $('.route-selection').textContent=choice.selectedOptions[0].textContent;
 $('#scope').dispatchEvent(new CustomEvent('briefchoice',{detail:i}));
 $('#question').textContent=questions[i][0];answer.value=notes[i];
 printSeries(i);
 session.set('project',i)
}
choose(paths,pick);choice.onchange=()=>pick(choice.selectedIndex);pick(session.get('project',2));
$('.folio-title-static').hidden=true;
$('.folio-static').hidden=true;
$('.notebook .project').hidden=false;
$('.folio-edit').hidden=false;
const studioName=()=>brand.value.trim()||'Lutum';
function setSizes(){
 for(const el of list('.box-name .brand-name,.label-card .brand-name')){
  const box=el.parentElement,cs=getComputedStyle(box);
  const size=parseFloat(cs.fontSize),max=box.clientWidth;
  el.style.fontSize=size+'px';
  if(el.scrollWidth>max)el.style.fontSize=Math.max(6,size*max/el.scrollWidth*.975)+'px'
 }
}
function name(){
 const value=studioName();
 for(const el of list('.brand-name'))el.textContent=value;
 $('.sample-proof').dataset.tone=tone;
 $('#examples').textContent=value+'  /  '+moods[tone].textContent;
 setSizes()
}
const still=$('.still');
const finishEntrance=()=>still.classList.add('settled');
// Read from the still life itself. A pause at its edge never spends the entrance.
// Once fully presented, the chosen identity stays intact on every return.
let lastEntrance=-1;
function develop(h){
 if(still.classList.contains('settled'))return;
 const {top,height}=still.getBoundingClientRect();
 const start=Math.min(.83*h,h-.40*height),end=Math.min(.58*h,.96*h-height);
 if(top<=end){finishEntrance();return}
 const progress=clamp((start-top)/(start-end));
 if(progress===lastEntrance)return;
 lastEntrance=progress;
 const remaining=(a,b)=>{
  const t=clamp((progress-a)/(b-a));
  return (1-t*t*(3-2*t)).toFixed(3)
 };
 still.style.setProperty('--case-left',remaining(0,.56));
 still.style.setProperty('--clay-left',remaining(.22,.81));
 still.style.setProperty('--tag-left',remaining(.54,1));
}
brand.oninput=()=>{finishEntrance();name()};brand.addEventListener('focus',()=>{if(brand.value==='Lutum')brand.select()});
const morph=(el,frames,ms=500)=>{if(!reduced.matches&&el.animate)el.animate(frames,{easing:'cubic-bezier(.19,.8,.28,1)',duration:ms})};
function setTone(i,animate=true){
 tone=i;press(moods,i);hideOthers(voices,i);id.dataset.tone=build.dataset.tone=i;
 session.set('tone',i);name();
 if(animate){
  finishEntrance();
  morph($('.face'),[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}]);
  morph($('.label-card'),[{translate:'8% -15%',rotate:'10deg'},{translate:'0 0',rotate:'0deg'}],650)
 }
}
choose(moods,setTone);setTone(session.get('tone',2),false);
document.fonts.ready.then(setSizes);
if('ResizeObserver' in window)new ResizeObserver(setSizes).observe($('.still'));
else window.addEventListener('resize',setSizes);
// A real, local DOM interface. Visual state never changes the visitor's selection.
const shop=$('.shop'),modes=list('.modes button'),resize=$('.resize'),items=list('.variants button');
const display=list('.display img'),basket=$('.basket'),listView=$('#picked'),saved=new Set(),save=$('.save-piece'),notice=$('#notice');
const product=shop.querySelector('.display');
let manual=false,previewTimer=0,shown=false;
function cancelReveal(){
 clearTimeout(previewTimer);
 previewTimer=0
}
// Count one continuous look at the product, not the edge of the catalogue.
// A completed reveal can replay only after the whole shop has left the screen.
function previewVisible(){
 const v=window.visualViewport,top=v?.offsetTop||0,h=v?.height||innerHeight;
 const rect=shop.getBoundingClientRect();
 if(shown&&(rect.bottom<top-32||rect.top>top+h+32)){
  shown=false;wire(0)
 }
 const box=product.getBoundingClientRect();
 const visible=Math.min(box.bottom,top+h)-Math.max(box.top,top);
 return !shown&&box.height>0&&visible>=.68*Math.min(h,box.height)
}
function syncPreview(){
 if(manual||reduced.matches||document.hidden||nav.open||viewer.open)return cancelReveal();
 if(!previewVisible())return cancelReveal();
 if(!previewTimer)previewTimer=setTimeout(()=>{
  previewTimer=0;
  if(!manual&&!reduced.matches&&!document.hidden&&!nav.open&&!viewer.open&&previewVisible()){
   shown=true;wire(1)
  }
 },1050)
}
function wire(i){
 shop.dataset.wire=String(i===0);press(modes,i)
}
function chooseView(i){
 manual=true;cancelReveal();
 wire(i)
}
choose(modes,chooseView);
resize.onclick=()=>{
 if(!manual)chooseView(1);
 const active=shop.classList.toggle('narrow');resize.setAttribute('aria-pressed',active);
 resize.textContent=active?t('Во всю ширину','Full width'):t('Узкий экран','Narrow view')
};
const measure=()=>{$('#pixels').textContent=shop.clientWidth+' px'};
if('ResizeObserver' in window)new ResizeObserver(measure).observe(shop);else window.addEventListener('resize',measure);measure();
function update(){
 // A read-only, on-page handoff. Keep the most recent saved item or the current piece.
 const featured=saved.size ? Array.from(saved).pop() : model;
 build.dataset.featured=String(featured);
 const selected=saved.has(model);
 $('.save-piece span').textContent=selected?t('В подборке','Saved'):t('В подборку','Save piece');
 save.setAttribute('aria-pressed',selected);
 basket.querySelector('b').textContent=saved.size;
 $('.empty').hidden=saved.size>0;
 const group=$('#picked ul');group.replaceChildren();
 for(const i of saved){
  const li=document.createElement('li'),remove=document.createElement('button'),pic=display[i].cloneNode();
  pic.hidden=false;pic.alt='';pic.loading='eager';
  remove.textContent=t('Убрать','Remove');remove.setAttribute('aria-label',remove.textContent+' '+display[i].alt);
  remove.onclick=()=>{toggle(i);($('#picked li button')||$('.back')).focus()};
  li.append(pic,document.createTextNode(display[i].alt+' · '+items[i].dataset.spec),remove);group.appendChild(li)
 }
}
function toggle(i){
 if(saved.has(i))saved.delete(i);else saved.add(i);
 notice.textContent=display[i].alt+' '+(saved.has(i)?t('добавлена','saved'):t('удалена','removed'))+'. '+t('В подборке ','Shortlist ')+saved.size;
 update()
}
choose(items,i=>{
 model=i;press(items,i);hideOthers(display,i);$('.model').textContent=display[i].alt;
 $('.ordinal').textContent='0'+(i+1)+' / 03';$('.material').textContent=items[i].dataset.spec;update();
 morph(display[i],[{opacity:.45,transform:'translateY(4%) scale(.95)'},{opacity:1,transform:'none'}],365)
});
save.onclick=()=>toggle(model);
function openBasket(open){
 listView.hidden=!open;$('.merch').hidden=open;basket.setAttribute('aria-expanded',open);
 if(!open)basket.focus()
}
basket.onclick=()=>openBasket(listView.hidden);$('.back').onclick=()=>openBasket(false);
shop.addEventListener('keydown',e=>{if(e.key==='Escape'&&!listView.hidden)openBasket(false)});
update();
// A vertical pan through the catalogue must not count as a choice.
const stopPreview=()=>{if(!manual)chooseView(1)};
for(const event of ['click','focusin']){
 shop.addEventListener(event,stopPreview,{once:true,capture:true})
}
reduced.addEventListener('change',()=>{
 cancelReveal();
 if(!manual){shown=reduced.matches;wire(shown?1:0);schedule()}
});
for(const value of [document.title,$('link[rel="canonical"]').href,'hreflang · '+list('link[hreflang]').map(l=>l.hreflang).join(' / ')]){
 const line=document.createElement('div');line.textContent=value;$('#seo').appendChild(line)
}
const index=list('.index button'),studies=list('.feature');
// All uses of a vase share one original URL. Decode the actual DOM images,
// including the hidden variants, instead of relying on lazy loading after a tap.
const requested=new WeakSet();
function preparePhoto(img){
 if(requested.has(img))return;
 requested.add(img);
 img.loading='eager';
 function ready(){
  if(img.naturalWidth){img.dataset.decoded='';delete img.dataset.mediaFailed}
  else if(img.complete)img.dataset.mediaFailed='';
 }
 img.addEventListener('error',ready,{once:true});
 if(img.decode)img.decode().then(ready,()=>{
  if(img.complete)ready();else img.addEventListener('load',ready,{once:true})
 });
 else if(img.complete)ready();
 else img.addEventListener('load',ready,{once:true});
}
list('.ceramic img,.display img,.variants img').forEach(preparePhoto);
function prepareCase(study){
 study.querySelectorAll('.case-visual img').forEach(img=>{
  img.fetchPriority='high';
  preparePhoto(img);
 })
}
choose(index,i=>{prepareCase(studies[i]);press(index,i);hideOthers(studies,i)});
if('IntersectionObserver' in window){
 const approaching=new IntersectionObserver(entries=>{
  if(!entries.some(entry=>entry.isIntersecting))return;
  approaching.disconnect();
  prepareCase(studies.find(study=>!study.hidden));
 },{rootMargin:'0px 0px 2000px'});
 // Start the selected pair as the pavilion approaches, including fast jumps.
 approaching.observe($('#lumen'));
 approaching.observe($('#after-click'));
 approaching.observe($('#work'));
}else prepareCase(studies[0]);
const viewer=$('#viewer'),shots=list('.shot-primary,.shot-detail'),preview=viewer.querySelector('img');
preview.onload=()=>preview.style.removeProperty('content');
let slide=0;
function see(index){
  // Stay within this project while switching between context and detail.
  slide=index;
  const source=shots[index].querySelector('img');
  preview.style.content=source.naturalWidth?'':getComputedStyle(source).getPropertyValue('--media-preview');
  preview.src=source.src;preview.alt=source.alt;
  viewer.querySelector('p').textContent=shots[index].closest('article').querySelector('h3').textContent+' · '+source.alt;
  viewer.querySelector('.compare').textContent=index%2?t('Общий вид','Overview'):t('Деталь','Detail');
}
function viewShot(i){see(i);viewer.showModal()}
choose(shots,viewShot);
choose(list('.case-visual .zoom'),i=>viewShot(i*2));
viewer.querySelector('.compare').onclick=()=>see(slide^1);
viewer.querySelector('.dismiss').onclick=()=>viewer.close();
viewer.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();see(slide^1)}};
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};

// The draft exists only on this device. Contact receives the public service identifier.
$('#brief').onclick=()=>{
 const lines=['ProAI Expert   /   '+t('Сайты и брендинг','Websites & branding'),choice.selectedOptions[0].textContent,'',
 t('Что войдёт в работу','Proposed scope'),...list('#brief-items li').map(el=>'• '+el.textContent),''];
 [...questions[project],t('Какое действие на сайте важнее всего?','What is the most important action on the site?'),t('Какие языки, материалы и страницы понадобятся?','Which languages, content and pages are needed?'),t('Когда нужен запуск и какой бюджет вы рассматриваете?','What launch date and budget do you have in mind?')].forEach((q,i)=>lines.push('0'+(i+1)+'   '+q,i===0?answer.value.trim():'',''));
 if($('#reference').checked)lines.push(t('Пример айдентики из демо ProAI','Identity reference from the ProAI demo'),$('#examples').textContent,voices[tone].textContent,'');
 lines.push(t('Обсудить проект','Discuss your project'),$('.start-link').href);
 const file=new Blob(['\uFEFF'+lines.join('\r\n')],{type:'text/plain;charset=utf-8'});
 const url=URL.createObjectURL(file),link=document.createElement('a');
 link.href=url;link.download='ProAI-'+(en?'brief':'brif')+'-0'+(project+1)+'.txt';
 document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
};
// No scroll interception. Only visible artwork has a small depth response.
const mark=$('.imprint'),reflection=$('#proof-light'),notebook=$('.notebook');
let lightAt=null,lastLight=-1;
function illuminate(h){
 const box=mark.getBoundingClientRect();
 if(box.bottom<0||box.top>h)return;
 const x=lightAt??(.22+.52*clamp(1-box.top/h));
 const position=Math.round(45+1015*x);
 if(position!==lastLight){reflection.setAttribute('cx',position);lastLight=position}
}
mark.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||reduced.matches)return;
 const b=mark.getBoundingClientRect();
 lightAt=clamp((e.clientX-b.left)/b.width);schedule()
},{passive:true});
mark.addEventListener('pointerleave',()=>{lightAt=null;schedule()});
reduced.addEventListener('change',()=>{
 if(reduced.matches){lastLight=-1;reflection.setAttribute('cx','430')}else schedule()
});
let scheduled=0,reading=-1;
function follow(){
 scheduled=0;const h=innerHeight;
 syncPreview();
 const idx=roots.reduce((n,el,i)=>el.getBoundingClientRect().top<=h*.42?i:n,0);
 if(idx!==reading){
  reading=idx;
  links.forEach(([a,href])=>a.setAttribute('href',href+(idx?'#'+roots[idx].id:'')))
 }
 // The footer takes over navigation before the floating button can cover the brief.
 dock.hidden=roots[0].getBoundingClientRect().bottom>50 || notebook.getBoundingClientRect().top<92;
 if(reduced.matches)return;
 develop(h);
 illuminate(h);
 for(const el of [id,$('#start'),...list('.feature:not([hidden]) .case-visual')]){
  const box=el.getBoundingClientRect();if(box.top>h||box.bottom<0)continue;
  const n=Math.min(1,Math.max(-1,(box.top+box.bottom-h)/(box.height+h)));
  el.style.setProperty('--par',n.toFixed(3));el.style.setProperty('--drift',n*28+'px')
 }
}
const schedule=()=>{if(!scheduled)scheduled=requestAnimationFrame(follow)};
if(!reduced.matches)wire(0);
const overlays=new MutationObserver(syncPreview);
for(const dialog of [nav,viewer])overlays.observe(dialog,{attributes:true,attributeFilter:['open']});
document.addEventListener('visibilitychange',syncPreview);
window.visualViewport?.addEventListener('resize',schedule,{passive:true});
if('ResizeObserver' in window)new ResizeObserver(schedule).observe(product);
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);follow();
if('IntersectionObserver' in window){
 const io=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(!entry.isIntersecting)return;
  const element=entry.target;
  const visibleHeight=Math.min(innerHeight,entry.boundingClientRect.height);
  if(entry.intersectionRect.height<visibleHeight*.18)return;
  io.unobserve(element);element.classList.add('seen');
 }),{threshold:[0,.1,.18,.28,.42,.55,.65,.72,.82,.97]});
 for(const el of list('.wrap,.voices,.bench,.checks,.case-visual,.case-desc'))io.observe(el);
 document.documentElement.classList.add('watch')
}
})();
