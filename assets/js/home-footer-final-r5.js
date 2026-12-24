/* R5 signature 02 — local, pointer-driven lunar outline. No idle loop. */
(() => {
  'use strict';
  const zone=document.querySelector('[data-pf5-signature]');
  const rim=zone?.querySelector('#pf5-rim');
  if(!zone||!rim)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let x=530,y=86,tx=x,ty=y,frame=0,touchActive=false;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const draw=()=>{rim.setAttribute('cx',x.toFixed(2));rim.setAttribute('cy',y.toFixed(2));};
  const render=()=>{frame=0;if(reduced.matches){x=tx=530;y=ty=86;draw();return}x+=(tx-x)*.20;y+=(ty-y)*.20;if(Math.abs(tx-x)<.15)x=tx;if(Math.abs(ty-y)<.15)y=ty;draw();if(x!==tx||y!==ty)frame=requestAnimationFrame(render);};
  const place=(a,b)=>{if(reduced.matches)return;tx=clamp(a,0,1100);ty=clamp(b,30,140);if(!frame)frame=requestAnimationFrame(render);};
  const pointer=e=>{const r=zone.querySelector('svg').getBoundingClientRect();if(r.width&&r.height)place((e.clientX-r.left)*1100/r.width,(e.clientY-r.top)*166/r.height);};
  zone.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')touchActive=true;pointer(e);},{passive:true});
  zone.addEventListener('pointermove',e=>{if(e.pointerType!=='touch'||touchActive)pointer(e);},{passive:true});
  zone.addEventListener('pointerup',()=>{touchActive=false;},{passive:true});
  zone.addEventListener('pointercancel',()=>{touchActive=false;},{passive:true});
  zone.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')place(530,86);},{passive:true});
  reduced.addEventListener?.('change',()=>{if(reduced.matches){if(frame)cancelAnimationFrame(frame);frame=0;x=tx=530;y=ty=86;draw();}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&frame){cancelAnimationFrame(frame);frame=0;x=tx;y=ty;draw();}});
  draw();
})();
