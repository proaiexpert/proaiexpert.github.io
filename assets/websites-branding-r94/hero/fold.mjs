import {createType} from './letterpress.mjs';
import * as T from './three.module.min.js';
import {print, mobile, backdrop, keyboard, refresh} from './artwork.mjs';
const holder=document.querySelector('#surface'),root=document.querySelector('#exhibit');
const N=5,panelW=2.17,height=6.45,bookW=panelW*N;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
let renderer,scene,camera,model,mark,type;
const folder=new T.Group(),site=new T.Group(),phone=new T.Group(),panelGroups=[];
function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
const grain=canvas(196,256),gc=grain.getContext('2d'),id=gc.createImageData(grain.width,grain.height);let seed=17;
for(let i=0;i<id.data.length;i+=4){seed=(1664525*seed+1013904223)>>>0;let a=125+(seed%65)-32;id.data[i]=id.data[i+1]=id.data[i+2]=a;id.data[i+3]=255}gc.putImageData(id,0,0);
function makeTex(source,part=null){let tx=new T.CanvasTexture(source);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());tx.minFilter=T.LinearMipmapLinearFilter;if(part!==null){tx.repeat.set(1/N,1);tx.offset.set(part/N,0)}return tx}
function light(color,power,x,y,z){let l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l);return l}
function softbox(){let c=canvas(512,256),ctx=c.getContext('2d'),g=ctx.createLinearGradient(0,0,0,256);g.addColorStop(0,'#788985');g.addColorStop(.4,'#303f44');g.addColorStop(.7,'#19282d');g.addColorStop(1,'#171d21');ctx.fillStyle=g;ctx.fillRect(0,0,512,256);
 function glow(x,y,w,h,col){let q=ctx.createRadialGradient(x,y,2,x,y,w);q.addColorStop(0,col);q.addColorStop(1,'#333a3900');ctx.save();ctx.translate(x,y);ctx.scale(1,h/w);ctx.translate(-x,-y);ctx.fillStyle=q;ctx.fillRect(x-w,y-w,w*2,w*2);ctx.restore()}
 glow(96,86,108,46,'#ffd6ae');glow(310,65,100,40,'#d3e3d4');glow(435,120,80,76,'#90c7ba');let r=ctx.createLinearGradient(0,0,512,0);r.addColorStop(0,'#c08b68');r.addColorStop(.50,'#c4b399');r.addColorStop(1,'#4f7b77');ctx.globalAlpha=.43;ctx.fillStyle=r;ctx.fillRect(32,36,447,13);ctx.globalAlpha=1;let tx=new T.CanvasTexture(c);tx.mapping=T.EquirectangularReflectionMapping;tx.colorSpace=T.SRGBColorSpace;
 let pmrem=new T.PMREMGenerator(renderer);let rt=pmrem.fromEquirectangular(tx);scene.environment=rt.texture;scene.environmentIntensity=1.31;tx.dispose();pmrem.dispose();
}
function polygon(path,w,h,chamfer,reverse=false){let x=w/2,y=h/2,z=Math.min(chamfer,x*.88,y*.88);if(!reverse){path.moveTo(-x+z,-y);path.lineTo(x-z,-y);path.quadraticCurveTo(x,-y,x,-y+z);path.lineTo(x,y-z);path.quadraticCurveTo(x,y,x-z,y);path.lineTo(-x+z,y);path.quadraticCurveTo(-x,y,-x,y-z);path.lineTo(-x,-y+z);path.quadraticCurveTo(-x,-y,-x+z,-y);}else{path.moveTo(-x+z,-y);path.quadraticCurveTo(-x,-y,-x,-y+z);path.lineTo(-x,y-z);path.quadraticCurveTo(-x,y,-x+z,y);path.lineTo(x-z,y);path.quadraticCurveTo(x,y,x,y-z);path.lineTo(x,-y+z);path.quadraticCurveTo(x,-y,x-z,-y);path.lineTo(-x+z,-y)}path.closePath()}
function frameGeom(w,h,edge,depth,bev,chamfer=.25){let sh=new T.Shape();polygon(sh,w,h,chamfer);let hole=new T.Path();polygon(hole,w-edge*2,h-edge*2,Math.max(.06,chamfer-edge*.4),true);sh.holes.push(hole);let g=new T.ExtrudeGeometry(sh,{depth,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:5,curveSegments:12,steps:1});g.translate(0,0,-depth*.5);return g}
function rounded(w,h,r,depth=0){
 const shape=new T.Shape();polygon(shape,w,h,r);
 if(depth){
  const g=new T.ExtrudeGeometry(shape,{depth,bevelThickness:.026,bevelSize:.026,bevelSegments:5,curveSegments:12});
  return g.translate(0,0,-depth/2);
 }
 const g=new T.ShapeGeometry(shape,14),pos=g.attributes.position,uv=g.attributes.uv;
 for(let i=0;i<pos.count;i++)uv.setXY(i,.5+pos.getX(i)/w,.5+pos.getY(i)/h);
 return g;
}
function mount(parent,geometry,material,x=0,y=0,z=0){
 const m=new T.Mesh(geometry,material);parent.add(m);m.position.set(x,y,z);return m
}
function artwork(source,part=null){
 return makeTex(source,part)
}
function handset(){
 const steel=new T.MeshStandardMaterial({color:0xd4a472,metalness:.84,roughness:.27});
 const glass=new T.MeshStandardMaterial({color:0x131817,metalness:.6,roughness:.22});
 const black=new T.MeshBasicMaterial({color:0x0a0e0d,toneMapped:false});
 const body=mount(phone,rounded(2.60,5.27,.405,.212),steel);
 body.castShadow=true;
 mount(phone,rounded(2.59,5.27,.402),glass,0,0,.135);
 mount(phone,frameGeom(2.588,5.259,.022,.019,.007,.401),steel,0,0,.137);
 mount(phone,rounded(2.44,5.096,.336),new T.MeshBasicMaterial({map:artwork(mobile),toneMapped:false}),0,0,.151);
 mount(phone,rounded(.71,.178,.09),black,0,2.339,.16);
 mount(phone,new T.CircleGeometry(.046,24),new T.MeshStandardMaterial({color:0x253448,metalness:.57,roughness:.17}),.246,2.34,.165);
 for(const [x,y,h] of [[-1.325,1.32,.26],[-1.325,.74,.48],[-1.325,.08,.48],[1.325,.43,.79]]){
  mount(phone,new T.BoxGeometry(.042,h,.098),steel,x,y,.002)
 }
}
function makeModel(){
 model=new T.Group();scene.add(model);model.add(folder,site,phone);
 let grainMap=new T.CanvasTexture(grain);grainMap.wrapS=grainMap.wrapT=T.RepeatWrapping;grainMap.repeat.set(1.3,3);
 const edgeMat=new T.MeshStandardMaterial({color:0x492f2a,metalness:.50,roughness:.56});
 const backMat=new T.MeshStandardMaterial({color:0x283b3c,metalness:.15,roughness:.72,bumpMap:grainMap,bumpScale:.015});
 const foilMat=new T.MeshStandardMaterial({color:0xd59964,metalness:.62,roughness:.38,bumpMap:grainMap,bumpScale:.012});
 const rimMat=new T.MeshStandardMaterial({color:0x3a4440,metalness:.72,roughness:.42});
 for(let i=0;i<N;i++){
  const p=new T.Group();folder.add(p);
  const printMat=new T.MeshStandardMaterial({map:artwork(print,i),roughness:.48,metalness:.21,bumpMap:grainMap,bumpScale:.016});
  const core=new T.Mesh(new T.BoxGeometry(panelW-.012,height,.11),[edgeMat,edgeMat,edgeMat,edgeMat,printMat,backMat]);p.add(core);core.castShadow=true;core.receiveShadow=true;
  const rail=new T.Mesh(new T.BoxGeometry(.024,height-.14,.018),i%2===0?foilMat:rimMat);rail.position.set(-panelW/2+.028,0,.065);p.add(rail);
  panelGroups.push({p});
 }
 type=createType(T);mark=type.group;model.add(mark);
 // The last two folds become the screen hinge and the leading edge of the deck.
 const metal=new T.MeshStandardMaterial({color:0xba8c65,roughness:.33,metalness:.8,transparent:true,depthWrite:false});
 const bezel=new T.MeshStandardMaterial({color:0x121717,metalness:.38,roughness:.29,transparent:true,depthWrite:false});
 const open=artwork(backdrop);
 const screenMat=new T.MeshBasicMaterial({map:open,transparent:true,depthWrite:false,toneMapped:false});
 const keysMat=new T.MeshBasicMaterial({map:artwork(keyboard),transparent:true,depthWrite:false,toneMapped:false});
 mount(site,rounded(bookW+.24,height+.27,.222,.074),metal,0,-.028,-.078);
 mount(site,rounded(bookW+.246,height+.265,.219),bezel,0,-.026,-.002).renderOrder=1;
 const front=mount(site,rounded(bookW,height,.11),screenMat,0,0,.008);front.renderOrder=2;
 const contact=mount(site,front.geometry,new T.ShadowMaterial({color:0x020e10,opacity:.28,depthWrite:false}),0,0,.012);
 contact.receiveShadow=true;contact.renderOrder=3;
 const deck=new T.Group();site.add(deck);deck.position.set(0,-height/2-.13,.008);
 const depth=3.06;
 mount(deck,rounded(bookW+.34,depth,.225,.101),metal,0,-depth/2,-.059).renderOrder=4;
 mount(deck,rounded(bookW+.292,depth-.045,.2),keysMat,0,-depth/2,.023).renderOrder=5;
 mount(deck,rounded(1.55,.087,.04),bezel,0,-depth+.009,-.024).rotation.x=-Math.PI/2;
 mount(deck,new T.BoxGeometry(9.56,.112,.112),bezel,0,-.03,.022).renderOrder=6;
 site.userData={metal,bezel,screenMat,keysMat,shade:contact.material,deck};
 handset()
}
function layout(s){
 const p=clamp(s.p),cast=smooth(p/.515),lift=smooth((p-.495)/.505),birth=smooth((p-.666)/.334);
 const reveal=smooth((p-.588)/.205),f=s.focus;
 const ang=1.108*(1-smooth(p/.808));
 // Each board is hinged to the preceding board, sharing one registered print.
 const dx=Math.cos(ang)*panelW;
 for(let i=0;i<N;i++){
  const panel=panelGroups[i].p;
  panel.position.set((i-2)*dx,0,-.5*Math.sin(ang)*panelW);
  panel.rotation.y=i%2===0?ang:-ang
 }
 const portrait=s.tall;
 const slope=portrait?1:0,arc=Math.sin(Math.PI*lift);
 const tx=s.x*(1-.55*lift),ty=s.y*(1-.5*lift);
 model.rotation.set(.065*ty,.088*tx,0);
 const screenX=portrait?mix(-.24,-.54,f):mix(-1.37,-1.78,f);
 const screenY=portrait?mix(.9,1.27,f):mix(1.026,1.11,f);
 const screenScale=portrait?mix(1.024,.986,f):mix(1,.872,f);
 const sx=mix(.043,portrait?-.071:-.085,lift);
 const sy=mix(-.04,portrait?.192:.168,lift);
 const sz=mix(-.027,portrait?.124:.072,lift);
 const sc=mix(.95,screenScale,lift);
 site.position.set(screenX*lift,screenY*lift,.51-(portrait?1.48:1.13)*lift);
 site.rotation.set(sx,sy,sz);site.scale.setScalar(sc);
 site.visible=reveal>.001;
 const m=site.userData;m.screenMat.opacity=reveal;m.metal.opacity=reveal;
 m.bezel.opacity=reveal;m.shade.opacity=.29*reveal;
 m.deck.rotation.x=-1.49+.191*birth;
 m.deck.scale.y=.03+.97*birth;m.deck.visible=birth>.001;m.keysMat.opacity=birth;
 // The physical edition nests behind the lid without stray cropped lettering.
 folder.rotation.set(mix(.19,.054,cast)-.098*lift,mix(-.28,.03,cast)+.098*lift,-.12+.067*cast+.082*lift);
 folder.position.set(screenX*lift,screenY*lift,-1.83*lift);
 folder.scale.setScalar((1-.087*lift)*mix(1,screenScale,lift));
 folder.visible=lift<.998;
 type.pose(p,tx,ty,f*birth);
 const px=portrait?mix(1.72,1.313,f):mix(.986,.34,f);
 const py=portrait?mix(1.23,1.58,f):mix(.91,.97,f);
 const scale=portrait?mix(1.185,1.166,f):mix(1.12,.976,f);
 mark.position.set(.24+2.04*cast+(px-2.28)*lift+.086*tx+.28*slope*arc,
   .02+(py-.02)*lift+.32*slope*arc,2.27+(portrait?-.83:-1.03)*lift+.64*arc);
 mark.rotation.set(.05+.112*ty-.154*lift,-.405-.139*Math.sin(p*Math.PI)+.12*tx-(portrait?.062:.039)*lift,.14-.156*cast+(portrait?-.087:-.081)*lift+.113*arc);
 mark.scale.setScalar(1.147-.183*cast+(scale-.964)*lift+.037*arc);
 const phoneX=portrait?mix(3.86,3.27,f):mix(4.625,4.02,f);
 const phoneY=portrait?mix(-2.04,-1.79,f):mix(-.6,-.2,f);
 const phoneSize=portrait?mix(.856,1.052,f):mix(.984,1.235,f);
 phone.visible=birth>.001;
 phone.position.set(phoneX+.49*(1-birth),phoneY-(1-birth)*(portrait?1.39:1.61),(portrait?3.33:3.65)+.62*f-.45*(1-birth));
 phone.rotation.set(-.074,-.346-.892*(1-birth),-.139-.16*(1-birth));
 phone.scale.setScalar(phoneSize*birth);
 const span=8.01+4.53*cast+((portrait?13.72:16.29)-12.54)*lift;
 const vert=8.34+.57*cast+((portrait?13.1:10.74)-8.91)*lift;
 const distance=Math.max(span/camera.aspect,vert)/(2*Math.tan(camera.fov*Math.PI/360));
 camera.position.set(0,.043,distance);camera.lookAt(0,.043,0)
}
let lost=false,lastW=0,lastH=0,lastDpr=0;
const frame=()=>new Promise(requestAnimationFrame);
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
const read=()=>window.signatureState||{p:0,x:0,y:0,focus:0,tall:false};
function draw(s=read()){
 if(lost||document.hidden)return;
 layout(s);renderer.render(scene,camera)
}
function size(){
 const w=Math.max(1,holder.clientWidth),h=Math.max(1,holder.clientHeight);
 const dpr=Math.min(devicePixelRatio||1,w<550?1.95:1.45);
 if(w===lastW&&h===lastH&&dpr===lastDpr)return false;
 lastW=w;lastH=h;lastDpr=dpr;
 renderer.setDrawingBufferSize(w,h,dpr);
 camera.aspect=w/h;camera.updateProjectionMatrix();return true
}
function fallback(){
 lost=true;root.classList.remove('ready');root.dataset.render='fallback';window.dispatchEvent(new Event('signature-fallback'))
}
async function show(){
 await frame();
 if(lost)return;
 root.classList.add('ready');root.dataset.render='webgl';
 if(!reduce.matches)await new Promise(resolve=>setTimeout(resolve,232))
}
async function init(){
 root.dataset.initializing='true';
 if(!window.WebGL2RenderingContext){fallback();return}
 if(document.fonts){
  const word=document.documentElement.lang==='ru'?'Форма':'Letter';
  await Promise.allSettled([document.fonts.load('515 44px Studio',word),document.fonts.load('655 36px Studio','ProAI Expert')]);
  await document.fonts.ready
 }
 if(document.hidden)await new Promise(resolve=>document.addEventListener('visibilitychange',resolve,{once:true}));
 await frame();
 const canvas=document.createElement('canvas');
 const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'default'});
 if(!context){fallback();return}
 renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true,powerPreference:'default'});renderer.setClearColor(0x000000,0);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure= .96;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;holder.append(renderer.domElement);
 scene=new T.Scene();camera=new T.PerspectiveCamera(34,1,.1,100);scene.add(new T.HemisphereLight(0xd2c5b4,0x435b5a,1.95));
 let key=light(0xf7cfa4,2.74,-4.5,5.5,7.5);key.castShadow=true;key.shadow.mapSize.set(768,768);key.shadow.camera.left=-8;key.shadow.camera.right=8;key.shadow.camera.top=7;key.shadow.camera.bottom=-7;key.shadow.camera.far=24;key.shadow.bias=-.0007;key.shadow.normalBias=.018;key.shadow.radius=3;key.target.position.set(0,0,0);scene.add(key.target);
 light(0x9ccbbf,2.1,5,1.8,7);light(0xc18b65,.70,1,-5,3);

 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
 renderer.domElement.addEventListener('webglcontextrestored',()=>{
  lost=false;lastW=0;size();draw();show()
 });
 softbox();refresh();makeModel();size();
 // Compile and upload the final materials behind the poster too. Scrubbing must not pause at first reveal.
 if(!reduce.matches&&read().p<.6){
  draw({...read(),p:1});await frame();
 }
 size();draw();
 new ResizeObserver(()=>{if(size())draw()}).observe(holder);
 window.addEventListener('signature-frame',()=>draw());
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)draw()});
 await show();
}
init().catch(e=>{fallback();console.warn('Letterpress fallback',e.message)}).finally(()=>{
 root.dataset.prepared='true';window.dispatchEvent(new Event('signature-ready'))
});


