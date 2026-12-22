import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
// Five fixed studio reflectors outside the cutaway. No pointer-following sun, bloom or heavy textures.
function silk(){
 const w=256,h=128,a=new Float32Array(w*h*4);
 const cards=[
  [-2.7,6,3.6,.67,.14,7.5,.86,.94,1],
  [1.2,3.2,-4.2,.66,.15,6.5,.93,.96,1],
  [4.8,3,.5,.22,.32,3.8,1,.83,.64],
  [-4.8,1.5,-1,.36,.08,5,.66,.80,1],
  [.6,.3,5.2,.75,.029,3.5,.89,.95,1]
 ].map(c=>{const n=new T.Vector3(...c.slice(0,3)).normalize();const u=new T.Vector3(0,1,0).cross(n).normalize();const v=n.clone().cross(u);return[n,u,v,...c.slice(3)]});
 const D=new T.Vector3();
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const phi=(x+.5)/w*2*Math.PI-Math.PI,lat=((y+.5)/h-.5)*Math.PI;D.set(Math.cos(phi)*Math.cos(lat),Math.sin(lat),Math.sin(phi)*Math.cos(lat));let t=.15+.15*Math.max(0,D.y), rgb=[t*.83,t*.89,t];
  for(const [n,u,v,sx,sy,p,r,g,b] of cards){const facing=D.dot(n);if(facing<.48)continue;const du=Math.abs(D.dot(u)/facing)/sx,dv=Math.abs(D.dot(v)/facing)/sy;const c=p*Math.exp(-2*(du**8+dv**6));rgb[0]+=c*r;rgb[1]+=c*g;rgb[2]+=c*b}
  const i=(y*w+x)*4;a[i]=rgb[0];a[i+1]=rgb[1];a[i+2]=rgb[2];a[i+3]=1;
 }
 const tx=new T.DataTexture(a,w,h,T.RGBAFormat,T.FloatType);tx.mapping=T.EquirectangularReflectionMapping;tx.needsUpdate=true;return tx
}
export async function make(host,url,onLoss){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power',failIfMajorPerformanceCaveat:true,premultipliedAlpha:true});renderer.setClearColor(0,0);renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75));renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.06;renderer.outputColorSpace=T.SRGBColorSpace;
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-4.35,4.35,2.6,-2.6,.1,80);const center=new T.Vector3(-.55,.69,0);camera.position.set(4,6.3,8.8);camera.lookAt(center);
 const profile=silk(),gen=new T.PMREMGenerator(renderer),target=gen.fromEquirectangular(profile);scene.environment=target.texture;scene.environmentIntensity=1.18;gen.dispose();profile.dispose();
 const fixed=(v,c,p)=>{const k=new T.DirectionalLight(c,p);k.position.set(...v);scene.add(k)};fixed([-2.7,6,3.6],0xe1eeff,1.85);fixed([1.2,3.2,-4.2],0xedf5ff,2.1);fixed([4.8,3,.5],0xffd4ae,1.25);
 let asset;try{asset=await new GLTFLoader().loadAsync(url)}catch(e){target.dispose();renderer.dispose();throw e}
 const actors=asset.scene;scene.add(actors);
 // Indicate the active part using existing inlaid traces, never a new glowing object or moving studio light.
 const paths=[
  {match:/^Intake signal filament/,from:0,to:.25,power:.82,items:[]},
  {match:/^(Automatic branch|Supervision branch)(?: \d+)?$/,from:.25,to:.5,power:1.18,items:[]},
  {match:/^(Dock contact fingers|Handoff core)/,from:.5,to:.75,power:1.05,items:[]},
  {match:/^Commissioning seam$/,from:.76,to:1.07,power:.67,items:[]}
 ];
 const neutral=new T.Color(0x88c5df),copper=new T.Color(0xe4ae63);
 const sourceMaterials=new Set();
 actors.traverse(o=>{
  if(!o.isMesh)return;o.frustumCulled=false;
  const path=paths.find(p=>p.match.test(o.name.replace(/_+/g,' ')));
  if(path&&!Array.isArray(o.material)&&o.material?.emissive){
   sourceMaterials.add(o.material);o.material=o.material.clone();const m=o.material;
   m.emissive.copy(/Supervision|fingers/.test(o.name)?copper:neutral);
   const base=/^Dock/.test(o.name)?0:.14;m.emissiveIntensity=base;
   path.items.push({m,base});return
  }
  const arr=Array.isArray(o.material)?o.material:[o.material];
  for(const m of arr){if(m.name.includes('Graphite - DLC brushed')){m.roughness=.34;m.color.multiplyScalar(.87)}
   if(m.name.includes('Nickel - lunar face')){m.metalness=.88;m.roughness=.205}
   if(m.name.includes('Smoked fused silica')){m.transparent=true;m.depthWrite=false;m.side=T.DoubleSide;m.opacity=.34;m.roughness=.14}if(m.name.includes('Lunar pilot'))m.emissiveIntensity=.85}
 });
 const fade=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t)};
 const cue=v=>{for(const a of paths){const intensity=a.power*fade((v-a.from+.008)/.047)*fade((a.to-v+.022)/.092);for(const {m,base} of a.items)m.emissiveIntensity=base+intensity}};
 const mix=new T.AnimationMixer(actors),clip=asset.animations[0];if(!clip)throw Error('Assembly timeline unavailable');const action=mix.clipAction(clip);action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play();
 const canvas=renderer.domElement;canvas.setAttribute('aria-hidden','true');canvas.addEventListener('webglcontextlost',onLoss,{once:true});host.appendChild(canvas);
 const resize=()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);const ratio=w/h;const halfW=Math.max(4.36,2.26*ratio);camera.left=-halfW;camera.right=halfW;camera.top=halfW/ratio;camera.bottom=-camera.top;camera.updateProjectionMatrix()};
 resize();
 return{resize,draw(v){action.paused=false;mix.setTime(Math.min(clip.duration-.0001,Math.max(0,v)*clip.duration));cue(v);renderer.render(scene,camera)},dispose(){canvas.removeEventListener('webglcontextlost',onLoss);canvas.remove();mix.stopAllAction();target.dispose();actors.traverse(o=>{o.geometry?.dispose();if(o.material){const a=Array.isArray(o.material)?o.material:[o.material];a.forEach(m=>sourceMaterials.add(m))}});sourceMaterials.forEach(m=>m.dispose());renderer.dispose()}}
}
