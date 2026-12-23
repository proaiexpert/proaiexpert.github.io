// Native A3 R8 geometry, native transforms, native camera. No third-party requests.
import {sampleNative} from './pose.mjs';
import {batchMechanism} from './batch.mjs';
import {SceneClock} from './clock.mjs';
import {Scenario} from './scenario.mjs';
import {installOrbit} from './orbit-input.mjs';
import {POSTER_WIDTH,POSTER_HEIGHT,projectionContain,playbackDelta,revealScene} from './startup.mjs';
const root=document.querySelector('[data-a3]');
const texts={
ru:{start:'Входит задача',context:'Собирает контекст',rules:'Проверяет правила',wait:'Ждёт решения',ok:'Допуск получен',out:'Задача готова к исполнению',fallback:'Статичный пример: после проверки и подтверждения задача готова к исполнению.'},
en:{start:'A task enters',context:'Gathering context',rules:'Checking rules',wait:'Awaiting a decision',ok:'Approval received',out:'Ready to proceed',fallback:'Illustration: the task is ready after review and approval.'}
};
if(root) prepare(root);
async function prepare(g){
 const $=s=>g.querySelector(s),art=$('[data-art]'),canvas=$('[data-canvas]'),poster=$('[data-poster]'),status=$('[data-status]'),l=g.dataset.locale,T=texts[l],dir=new URL('./',import.meta.url).href;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),clock=new SceneClock({first:1,hold:161,finish:282,fps:24,stills:[58,111,150]},{reduced:reduce.matches}),sc=new Scenario(clock);
 let visible=false,begun=false,dead=false,ready=false,raf=0,prev=0,dirty=true,angle=0,lastRendered='',samples=[],core;
 const set=(el,v)=>{if(el.textContent!==v)el.textContent=v};
 function ui(){
  const f=clock.frame,ph=clock.phase,key=f>=256?'out':f>=162&&clock.approved?'ok':f>=135?'wait':f>=92?'rules':f>=45?'context':'start';
  set(status,T[key]);
  g.dataset.inspect=String(ph==='final'||ph==='held'||clock.paused||clock.reduced);
  g.dataset.state=ph;g.dataset.frame=String(Math.round(f));g.dataset.approved=String(clock.approved);g.dataset.source=sc.source;g.dataset.stage=key;
 }
 function fallback(){
  dead=true;ready=false;cancelAnimationFrame(raf);raf=0;delete g.dataset.handoff;g.dataset.ready='false';g.dataset.error='true';
  art.removeAttribute('tabindex');art.removeAttribute('aria-keyshortcuts');art.setAttribute('aria-describedby','ai831-caption');
  // Leave the current complete image on screen while the fallback is decoded.
  const pic=new Image();pic.src=dir+'poster-'+l+'.webp';
  pic.decode().then(()=>{poster.src=pic.src}).catch(()=>{});
  set(status,T.fallback);poster.alt=T.fallback;
 }
 function wake(reset=false){if(reset)prev=0;if(!dead&&ready&&visible&&!document.hidden&&!raf)raf=requestAnimationFrame(paint)}
 function paint(now){raf=0;if(!ready||dead||!visible||document.hidden)return;
  const dt=prev?(now-prev)/1000:0;prev=now;
  if(!clock.reduced&&!clock.paused&&['intro','release'].includes(clock.phase)){if(dt>0&&dt<5){samples.push(dt);if(samples.length>24)samples.shift()}sc.step(playbackDelta(dt,clock.spec.fps))}
  ui();
  const key=clock.frame.toFixed(3)+'/'+angle.toFixed(5);
  if(dirty||lastRendered!==key){try{core.draw(clock.frame,angle);lastRendered=key;dirty=false}catch(e){fallback();return}}
  const ongoing=!clock.reduced&&!clock.paused&&['intro','release'].includes(clock.phase);
  if(ongoing)wake();else prev=0;
 }
 // Local playback only; a finished scene never replays from a tap or key.
 function toggle(){
  if(!ready||dead||clock.phase==='final')return;
  if(clock.reduced){if(clock.phase==='held')sc.confirmStill();else sc.nextStill()}
  else if(clock.paused)clock.resume();else clock.freeze();
  dirty=true;ui();wake(true)
 }
 const canInspect=()=>clock.phase==='final'||clock.phase==='held'||clock.paused||clock.reduced;
 function orbit(dx){if(!ready||!canInspect())return;angle=Math.max(-Math.PI,Math.min(Math.PI,angle-dx));dirty=true;wake(true)}
 installOrbit(art,{onTap:toggle,onActivate:toggle,onStart(){if(canInspect())g.dataset.dragging='true'},onEnd(){g.dataset.dragging='false'},onYaw(fraction){orbit(fraction*Math.PI*1.55)},onKey(sign){orbit(sign*Math.PI/15)},onHome(){if(canInspect()){angle=0;dirty=true;wake(true)}}});
 document.addEventListener('visibilitychange',()=>{prev=0;if(document.hidden){cancelAnimationFrame(raf);raf=0}else wake(true)});
 reduce.addEventListener('change',e=>{clock.setReduced(e.matches);dirty=true;ui();wake(true)});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
 async function start(){
  if(begun||dead)return;begun=true;
  try{
   const [THREE,{GLTFLoader},{mergeGeometries},spec]=await Promise.all([import('three'),import('three/addons/loaders/GLTFLoader.js'),import('three/addons/utils/BufferGeometryUtils.js'),fetch(dir+'camera.json').then(r=>{if(!r.ok)throw Error('camera');return r.json()})]);
   const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});renderer.setClearColor(0,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.AgXToneMapping;renderer.toneMappingExposure=1.0;
   const scene=new THREE.Scene(),cam=new THREE.OrthographicCamera(-3,3,3,-3,.02,100),gl=await new GLTFLoader().loadAsync(dir+'scene-'+l+'.glb');
   scene.add(gl.scene);const mix=new THREE.AnimationMixer(gl.scene),action=mix.clipAction(gl.animations[0]);action.setLoop(THREE.LoopOnce,1);action.clampWhenFinished=true;action.play();
   makeStudio(THREE,renderer,scene,spec);let signMat=null;
   let meshN=0;gl.scene.traverse(o=>{if(o.isMesh){meshN++;const ma=Array.isArray(o.material)?o.material:[o.material];for(const m of ma){
      // All markings reflect the same physical lights and environment as their host.
      if(m?.name===spec.signal?.material||o.name===spec.signal?.node)signMat=m;}}});
   batchMechanism(THREE,gl,mergeGeometries);
   const gate=gl.scene.getObjectByName(THREE.PropertyBinding.sanitizeNodeName('103 | RELEASE · movable register'));const carriage=gl.scene.getObjectByName(THREE.PropertyBinding.sanitizeNodeName('207 | TASK / ЗАДАЧА · 07'));
   const frames=spec.frames;if(frames.length!==282||!gl.animations.length)throw Error('unapproved geometry');
   const axis=new THREE.Vector3(0,1,0),target=new THREE.Vector3(...spec.worldCenter),p=new THREE.Vector3(),q=new THREE.Quaternion(),unit=new THREE.Vector3(),m4=new THREE.Matrix4(),k1=new THREE.Quaternion(),k2=new THREE.Quaternion(),pos2=new THREE.Vector3();
   function poseAt(fr){
    const a=Math.floor(fr)-1,i=Math.min(281,Math.max(0,a)),j=Math.min(281,i+1),t=fr-Math.floor(fr),c=frames[i],n=frames[j];p.fromArray(c.position).lerp(pos2.fromArray(n.position),t);
    m4.set(...c.cameraMatrixRowMajor.flat());k1.setFromRotationMatrix(m4);m4.set(...n.cameraMatrixRowMajor.flat());k2.setFromRotationMatrix(m4);
    q.copy(k1).slerp(k2,t);return c.orthoWidth+(n.orthoWidth-c.orthoWidth)*t;
   }
   let w=0,h=0,seq=0,budget=1.65;
   function draw(fr,yaw){
    const W=art.clientWidth,H=art.clientHeight;if(!W||!H)return;
    if(samples.length>=3&&samples.slice(-3).every(d=>d>.12)&&budget>1){budget=1;w=0}else if(samples.length>=5&&samples.slice(-4).every(d=>d>.25)&&budget>.78){budget=.78;w=0}
    if(w!==W||h!==H){w=W;h=H;renderer.setPixelRatio(Math.min(devicePixelRatio||1,budget,Math.sqrt(1100000/(W*H))));renderer.setSize(W,H,false)}
    const width=poseAt(fr),[dw,dh]=projectionContain(width,W,H,poster.naturalWidth||POSTER_WIDTH,poster.naturalHeight||POSTER_HEIGHT);
    cam.left=-dw/2;cam.right=dw/2;cam.top=dh/2;cam.bottom=-dh/2;cam.updateProjectionMatrix();
    cam.position.copy(p);cam.quaternion.copy(q);
    if(yaw){cam.position.sub(target).applyAxisAngle(axis,yaw).add(target);cam.quaternion.premultiply(k2.setFromAxisAngle(axis,yaw))}
    cam.updateMatrixWorld();
    sampleNative(action,mix,(fr-1)/24,gl.animations[0].duration);
    if(signMat&&spec.signal?.samples){const s=spec.signal.samples[Math.round(fr)-1];if(s){const b=s.color||s.baseColor;if(b)signMat.color.fromArray(b);if(s.emissionColor)signMat.emissive.fromArray(s.emissionColor);if(s.strength!==undefined)signMat.emissiveIntensity=s.strength}}
    renderer.render(scene,cam);if(gate&&carriage){g.dataset.pose=[...gate.quaternion.toArray(),...carriage.position.toArray()].map(n=>n.toFixed(4)).join(',')}g.dataset.view=yaw.toFixed(4);g.dataset.renderCount=String(++seq);g.dataset.triangles=String(renderer.info.render.triangles);
    g.dataset.drawCalls=String(renderer.info.render.calls);
    if(samples.length)g.dataset.cadence=String(Math.round(100*samples.length/samples.reduce((a,b)=>a+b,0))/100);
   }
   core={draw};g.dataset.meshes=String(meshN);g.dataset.renderer='Three.js '+THREE.REVISION+' · WebGL2';g.dataset.resource='scene-'+l+'.glb';
   let revealDrawn=false;
   new ResizeObserver(()=>{
    dirty=true;
    // If orientation changes mid-handoff, the held first pose is rendered
    // at its new aspect immediately, without advancing or stretching it.
    if(revealDrawn&&!dead&&!ready){try{draw(clock.frame,angle)}catch{fallback()}}else wake(true)
   }).observe(art);
   // Await a decoded start still when available. The controls stay laid out
   // (and inert) throughout loading. Do not start or advance the clock yet.
   const live=await revealScene({
    decode:()=>poster.decode?.(),draw:()=>{draw(clock.frame,angle);revealDrawn=true},live:()=>!dead,
    setPhase:phase=>{g.dataset.handoff=phase}
   });
   if(!live||dead)return;
   ready=true;g.dataset.ready='true';art.tabIndex=0;art.setAttribute('aria-keyshortcuts','Space Enter ArrowLeft ArrowRight Home');art.setAttribute('aria-describedby','ai831-caption ai831-keys');
   ui();wake(true);
  }catch(e){console.warn('A3 static fallback:',e?.message);fallback()}
 }
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting&&entry.intersectionRatio>=.34;if(visible){start();wake(true)}else{cancelAnimationFrame(raf);raf=0;prev=0}},{threshold:[0,.34]}).observe(art);
 ui();
}
// PBR studio: native rectangular softboxes are reflected by the metals. This is a
// lightweight image-based mobile equivalent to Cycles' multi-bounce illumination.
function makeStudio(T,r,scene,s){
 const tmp=new T.Scene();tmp.background=new T.Color(.012,.017,.025);
 const soft=(p,size,col,e,quat)=>{const ma=new T.MeshBasicMaterial({color:new T.Color(...col).multiplyScalar(e),side:T.DoubleSide,toneMapped:false});const a=new T.Mesh(new T.PlaneGeometry(size[0],size[1]),ma);a.position.fromArray(p);if(quat)a.quaternion.fromArray(quat);else a.lookAt(0,0,0);tmp.add(a)};
 const center=new T.Vector3(...s.worldCenter);
 for(const light of s.studioLights){
  const pos=new T.Vector3(...light.position).sub(center);
  const quat=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().set(...light.matrixRowMajor.flat()));
  soft(pos.toArray(),[light.size,light.height],light.colorLinear,Math.min(31,light.watts/(7.5*light.size*light.height)),quat.toArray());
 }
 const pm=new T.PMREMGenerator(r),rt=pm.fromScene(tmp,0,.05,80,{size:128,position:new T.Vector3()});scene.environment=rt.texture;scene.environmentIntensity=1.15;pm.dispose();
 tmp.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});tmp.clear();
 // No gray card, isotropic fill or omnidirectional light washing the plate interiors.
 // Compact direct key preserves pearl, markings and the nickel edge while the
 // six native strip reflections, not a global exposure, describe the body.
 const key=new T.DirectionalLight(0xe5edf8,1.32);key.position.set(-3,7,4);scene.add(key);
 const rim=new T.DirectionalLight(0xf1ddc6,.32);rim.position.set(4,4,-3);scene.add(rim);
 // Front-sided transparent contact sweep; disappears naturally when looking from below.
 const a=document.createElement('canvas');a.width=a.height=128;const ctx=a.getContext('2d'),grad=ctx.createRadialGradient(64,64,3,64,64,64);
 grad.addColorStop(0,'rgba(0,0,0,.82)');grad.addColorStop(.24,'rgba(0,0,0,.55)');grad.addColorStop(.65,'rgba(0,0,0,.14)');grad.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
 const ink=new T.MeshBasicMaterial({map:new T.CanvasTexture(a),transparent:true,depthWrite:false});
 // The physical shadow stays attached to the mechanism, never to a DOM
 // rectangle. Fade THIS transparent material (not the model) to zero before
 // the viewport clips it. NDC is invariant to DPR, yaw and canvas size.
 ink.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec2 shadowScreen;\n'+shader.vertexShader.replace('#include <project_vertex>',
   '#include <project_vertex>\nshadowScreen=gl_Position.xy/gl_Position.w*.5+.5;');
  shader.fragmentShader='varying vec2 shadowScreen;\n'+shader.fragmentShader.replace('#include <map_fragment>',
   '#include <map_fragment>\nvec2 ed=min(shadowScreen,1.-shadowScreen);\nfloat feather=smoothstep(.018,.14,min(ed.x,ed.y));\ndiffuseColor.a*=feather;');
 };
 const ground=new T.Mesh(new T.PlaneGeometry(4.5,2.8),ink);ground.rotation.x=-Math.PI/2;ground.position.set(-.04,.002,0);scene.add(ground);
 return rt;
}
