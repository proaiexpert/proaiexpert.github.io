// Rendering must not spend animation time before the poster has handed off.
export const POSTER_WIDTH=910,POSTER_HEIGHT=720;
export function projectionContain(width,viewWidth,viewHeight,imgWidth=POSTER_WIDTH,imgHeight=POSTER_HEIGHT){
  if(!(width>0&&viewWidth>0&&viewHeight>0&&imgWidth>0&&imgHeight>0))throw new RangeError('empty projection');
  const ratio=viewWidth/viewHeight,h=Math.max(width*imgHeight/imgWidth,width/ratio);
  return [h*ratio,h];
}
export function playbackDelta(elapsed,fps=24){
  // Do not fast-forward to catch up with shader compilation, a resumed tab,
  // resize, or a long OS/GPU stall. At normal cadence use real elapsed time.
  return Number.isFinite(elapsed)&&elapsed>0?Math.min(elapsed,2/fps):0;
}
export const nextPaint=()=>new Promise(resolve=>requestAnimationFrame(resolve));
// The PNG/WebP matches this exact live view, camera and light. Transparent
// glass, shadow and antialias must be composited exactly once, not crossfaded.
export async function revealScene({decode=async()=>{},draw,next=nextPaint,live,setPhase}){
  try{await decode()}catch{} // still allow a working GL scene if the image is missing
  if(!live())return false;
  draw();                   // warm shaders with the poster still fully visible
  await next();if(!live())return false;
  await next();if(!live())return false;
  draw();                   // fresh buffer, still frame 1, for the commit paint
  setPhase('live');         // one style change swaps both layers together
  return true;
}
