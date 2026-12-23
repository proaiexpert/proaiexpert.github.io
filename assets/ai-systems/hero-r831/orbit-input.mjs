import {direction} from './clock.mjs';
/** Gesture ownership begins only on horizontal intention; native scroll/pinch keep precedence. */
export function installOrbit(el,{now=()=>performance.now(),onYaw,onTap=()=>{},onActivate=()=>{},onStart=()=>{},onEnd=()=>{},onHome=()=>{},onKey=()=>{}}){
 let id=null,pt=null,mode='',x0=0,y0=0,lastX=0,downAt=0,travel=0;const contacts=new Set();
 function end(){const was=mode==='x',origin=id;id=null;pt=null;mode='';if(was){try{if(el.hasPointerCapture(origin))el.releasePointerCapture(origin)}catch{}onEnd()}}
 const down=e=>{
  if(e.pointerType==='touch')contacts.add(e.pointerId);
  if(!e.isPrimary||contacts.size>1){end();return}
  if(id!==null||e.button!==0)return;
  id=e.pointerId;pt=e.pointerType;x0=lastX=e.clientX;y0=e.clientY;mode='';downAt=now();travel=0;
 };
 const move=e=>{
  if(e.pointerId!==id||mode==='y')return;
  travel=Math.max(travel,Math.hypot(e.clientX-x0,e.clientY-y0));
  if(!mode){mode=direction(e.clientX-x0,e.clientY-y0);if(mode==='y'||!mode)return;
   try{el.setPointerCapture(e.pointerId)}catch{}onStart()}
  if(mode==='x'){const dx=e.clientX-lastX;lastX=e.clientX;if(dx)onYaw(dx/(el.clientWidth||1),pt);if(e.cancelable)e.preventDefault()}
 };
 function up(e){contacts.delete(e.pointerId);if(e.pointerId!==id)return;
  const tap=e.type==='pointerup'&&el.contains(e.target)&&!mode&&travel<7&&Math.hypot(e.clientX-x0,e.clientY-y0)<7&&now()-downAt<=450;
  end();if(tap)onTap()
 }
 function lost(e){if(e.target===el&&e.pointerId===id)end()}
 function leave(e){if(e.pointerType==='mouse'&&id===e.pointerId&&mode!=='x')end()}
 function key(e){if(e.altKey||e.metaKey||e.ctrlKey)return;
  if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)onActivate();return}
  if(e.key==='Home'){e.preventDefault();onHome();return}
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();onKey(e.key==='ArrowRight'?1:-1);return}
 }
 const clear=()=>{contacts.clear();end()};
 for(const [name,fn,opts] of [['pointerdown',down],['pointermove',move,{passive:false}],['pointerup',up],['pointercancel',up],['lostpointercapture',lost],['pointerleave',leave],['keydown',key],['click',e=>{if(e.detail===0)onActivate()}]])el.addEventListener(name,fn,opts);
 // An uncaptured tap may end outside, and a second touch may have started outside the art.
 const root=el.ownerDocument;const outside=e=>{if(e.pointerType==='touch'&&!el.contains(e.target)&&id!==null){contacts.add(e.pointerId);end()}};
 root.addEventListener('pointerdown',outside,{capture:true,passive:true});root.addEventListener('pointerup',up);root.addEventListener('pointercancel',up);root.addEventListener('visibilitychange',clear);
 return clear;
}
