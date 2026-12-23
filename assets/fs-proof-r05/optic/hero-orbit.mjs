/* Bounded eye motion after the original shot. No unbounded animation loop. */
export function turnEye(eye, target, yaw) {
  if (!yaw) return eye;
  const x=eye[0]-target[0], z=eye[2]-target[2], c=Math.cos(yaw), s=Math.sin(yaw);
  return [target[0]+c*x+s*z,eye[1],target[2]-s*x+c*z];
}
export function cameraGesture(stage, {eligible, wake, quiet, status, now=()=>performance.now()}) {
  let input=null, angle=0, back=null, swallowed=null;
  const rad=Math.PI/180;
  function sample(t) {
    if(back){
      const u=Math.min(1,Math.max(0,(t-back.t)/350));
      angle=back.a*(1-u)**3;
      if(u===1){back=null;angle=0;status('idle');}
    }
    return angle;
  }
  function down(e){
    // Leave multi-touch to the browser, and do not restart mid-pinch.
    if(!e.isPrimary){cancel();return;}
    if(!eligible() || e.button!==0 || input)return;
    swallowed=null;
    input={id:e.pointerId,x:e.clientX,y:e.clientY,start:sample(now()),drag:false,kind:e.pointerType};
  }
  function move(e){
    if(!input||input.id!==e.pointerId)return false;
    const p=input, dx=e.clientX-p.x, dy=e.clientY-p.y, ax=Math.abs(dx), ay=Math.abs(dy);
    if(!p.drag){
      if(ay>=10 && ay>=ax/1.35){input=null;return false;}
      if(ax<12||ax<=ay*1.35)return false;
      p.drag=true;p.start=sample(now());back=null;quiet();status('dragging');
      try{stage.setPointerCapture(p.id);}catch{}
    }
    // Let the object follow the hand. Swipe travel gives full range without covering the artwork.
    const cap=p.kind==='mouse'?16:12;
    const travel=Math.max(66,stage.getBoundingClientRect().width*.32);
    const delta=Math.sign(dx)*Math.max(0,ax-12);
    // Positive orbit looks through the foreground Returns plate toward the wordmark.
    // A shorter positive arc keeps the identity readable without moving any glass.
    const positive=6;
    const range=delta<0?positive:cap;
    angle=Math.max(-cap*rad,Math.min(positive*rad,p.start-range*rad*delta/travel));
    wake();return true;
  }
  function end(e,blockClick=false){
    if(!input||input.id!==e.pointerId)return false;
    const p=input;input=null;
    if(!p.drag)return false;
    if(blockClick)swallowed={id:p.id,x:e.clientX,y:e.clientY,t:now()};
    if(stage.hasPointerCapture?.(p.id)){try{stage.releasePointerCapture(p.id);}catch{}}
    if(angle){back={a:angle,t:now()};status('returning');}else{back=null;status('idle');}
    wake();return true;
  }
  function cancel(immediate=false){
    if(input)end({pointerId:input.id});
    if(immediate){input=back=swallowed=null;angle=0;status('idle');}
  }
  function click(e){
    const p=swallowed;if(!p)return false;swallowed=null;
    if(e.detail===0||now()-p.t>420)return false;
    if(e.pointerId>0 && p.id!==e.pointerId)return false;
    if(Math.hypot(e.clientX-p.x,e.clientY-p.y)>12)return false;
    return true;
  }
  return {down,move,end,cancel,sample,click,
    get dragging(){return !!input?.drag},get returning(){return !!back}, get candidate(){return !!input}};
}
