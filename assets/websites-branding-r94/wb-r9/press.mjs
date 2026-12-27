import * as T from '../hero/three.module.min.js';

const PI=Math.PI,TAU=PI*2;
const clamp=n=>Math.min(1,Math.max(0,n));
const ease=n=>clamp(n)**2*(3-2*clamp(n));
function group(parent,x=0,y=0,z=0){
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}
function mesh(parent,geometry,material,x=0,y=0,z=0){
 const m=new T.Mesh(geometry,material);parent.add(m);m.position.set(x,y,z);return m
}
const vertex=`
varying vec2 coords;
varying vec3 norm,loc,objectN;
void main(){
 coords=uv;loc=position;objectN=normal;
 norm=normalMatrix*normal;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
function shader(uniforms,body){
 return new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:`
 varying vec2 coords;
 varying vec3 norm,loc,objectN;
 uniform sampler2D first,second,third;
 uniform float r,inked,p,t;
 float band(float x,float w){return exp(-x*x/(w*w));}
 `+body+`
 void main(){
   gl_FragColor=vec4(clamp(shade(),0.,1.),1.);
   #include <colorspace_fragment>
 }`})
}
// Broad studio soft boxes and narrow edge lights, modelled in reflection space.
function material(color,metal=1){
 const uniforms={base:{value:new T.Color(color)},polish:{value:metal}};
 return shader(uniforms,`
 uniform vec3 base;
 uniform float polish;
 vec3 shade(){
  vec3 n=normalize(norm);
  vec3 refl=reflect(vec3(0.,0.,-1.),n);
  float v=dot(refl,normalize(vec3(.92,-.34,.18)));
  float light=.18+.48*max(0.,dot(n,normalize(vec3(-.36,.8,.6))));
  float rim=pow(1.-abs(n.z),3.);
  float soft=band(v+.31,.31)+.66*band(v-.77,.16);
  float line=band(v+.55,.043)+.64*band(v-.9,.035);
  float ceiling=smoothstep(.3,.9,refl.y);
  vec3 col=base*(light+polish*(soft*.96+.22*ceiling));
  col+=vec3(1.,.83,.6)*(.03+polish*.32)*line;
  return col+vec3(.6,.79,.74)*(.11*rim+.055*soft);
 }`)
}
function circle(parent,rad,depth,mat,z){
 const m=mesh(parent,new T.CylinderGeometry(rad,rad,depth,80),mat,0,0,z);
 m.rotation.x=PI/2;return m
}
function rim(parent,r,d,m,z){return mesh(parent,new T.TorusGeometry(r,d,10,112),m,0,0,z)}
function shadow(parent,size,z,opacity=.68){
 const sm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{power:{value:opacity}},vertexShader:vertex,
 fragmentShader:`varying vec2 coords;uniform float power;
 void main(){float d=length(coords-.5)*2.;
 gl_FragColor=vec4(.009,.047,.041,power*(1.-smoothstep(.50,1.,d)));}`});
 return mesh(parent,new T.PlaneGeometry(size,size),sm,0,-.11,z)
}
function folio(obj,u,brass,porcelain,jade,bronze){
 const w=10.25,h=6.37,a=w/2,b=h/2,d=.28;
 const shape=new T.Shape();
 shape.moveTo(-a+d,-b);shape.lineTo(a-d,-b);shape.quadraticCurveTo(a,-b,a,-b+d);
 shape.lineTo(a,b-d);shape.quadraticCurveTo(a,b,a-d,b);shape.lineTo(-a+d,b);
 shape.quadraticCurveTo(-a,b,-a,b-d);shape.lineTo(-a,-b+d);shape.quadraticCurveTo(-a,-b,-a+d,-b);
 const card=new T.ExtrudeGeometry(shape,{depth:.094,bevelSize:.053,bevelThickness:.046,bevelSegments:4,curveSegments:12});
 const side=new T.ShapeGeometry(shape,12),uv=side.getAttribute('uv');
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/w+.5,uv.getY(i)/h+.5);
 const plate=shader(u,`
 vec3 shade(){
   float scan=.51+coords.y*.12;
   float reveal=smoothstep(scan-.004,scan+.004,coords.x);
   vec3 front=texture2D(first,coords).rgb;
   vec3 draft=texture2D(second,coords).rgb;
   vec3 book=texture2D(third,coords).rgb;
   float spread=smoothstep(.02,.96,t);
   vec3 col=mix(front,draft,(1.-reveal)*spread);
   float site=smoothstep(.93,1.03,coords.x+1.5*(t-1.2));
   col=mix(col,book,site);
   float shade=.53+.47*smoothstep(.57,1.,length((coords-vec2(.713,.413))*vec2(2.93,1.85))*1.71);
   col*=shade;
   col+=spread*(1.-site)*vec3(.91,.49,.19)*band(coords.x-scan,.0026);
   float l=band(coords.x+coords.y*.4-.02-p*.94,.18);
   return col*(.93+.19*l)+vec3(.07,.074,.05)*l;
 }`);
 const pages=[];
 for(let i=0;i<4;i++){
  const leaf=group(obj);
  mesh(leaf,card,[brass,porcelain,jade,brass][i],0,0,-.15);
  mesh(leaf,side,[plate,jade,bronze,porcelain][i],0,0,0);
  pages.push(leaf)
 }
 const dial=group(pages[0],2.18,-.45,.022);
 shadow(dial,6.3,.008,.91);
 circle(dial,2.17,.095,bronze,.103);rim(dial,2.135,.062,brass,.187);
 circle(dial,2.055,.11,jade,.173);rim(dial,1.993,.019,brass,.235);
 const turbine=group(dial,0,0,.24);
 // A relief assembled from turned, overlapping leaves. Each contracts into a minute index.
 const fin=new T.BoxGeometry(1,1,1,1,9,1),pos=fin.attributes.position;
 for(let i=0;i<pos.count;i++){
  const v=pos.getY(i)+.5,x=pos.getX(i);
  pos.setXYZ(i,x*(.62+.48*v)+.32*Math.sin(PI*v),v,pos.getZ(i)*.42+(.57+x)*Math.sin(PI*v)*.67+.23*v);
 }
 fin.computeVertexNormals();
 const fins=[];
 for(let i=0;i<60;i++){
  const pivot=group(turbine);
  const blade=mesh(pivot,fin,i%5===0?porcelain:brass);
  fins.push({pivot,blade})
 }
 const hub=group(dial,0,0,.31);
 circle(hub,.66,.35,bronze,.23);rim(hub,.62,.057,brass,.42);
 const cab=mesh(hub,new T.SphereGeometry(.57,56,24),jade,0,0,.4);cab.scale.z=.72;
 const time=group(dial,0,0,.31);
 for(let i=0;i<2;i++){
  const arm=group(time);arm.rotation.z=i===0?PI/3:-PI/3;
  const l=i===0?1.04:1.53;
  mesh(arm,new T.BoxGeometry(i===0?.158:.102,l+.22,.088),i===0?porcelain:brass,0,(l-.22)/2,i*.1);
 }
 circle(time,.15,.09,brass,.2);
 return ({t,progress:p,x,y})=>{
  const cut=Math.sin(t*PI/2),clock=ease(t-1);
  obj.rotation.set(.38-.14*cut+.045*y,-.32+.61*cut+.1*x,.154-.255*cut-.07*clock+.032*x);
  obj.position.set(.25-.6*cut,-.62+.72*cut+.16*clock,0);
  pages.forEach((page,i)=>{
   const f=i/3;
   page.position.set(f*(-1.1+2.29*cut+.77*clock),f*(.46-.64*cut-.26*clock),-i*(.32+.16*(1-cut)));
   page.rotation.z=f*(.131-.31*cut-.22*clock);
  });
  turbine.rotation.z=TAU*(.26*(1-p)+.12*cut);
  fins.forEach(({pivot,blade},i)=>{
   const d=ease((t-1.02-.19*(i/59))/.72);
   pivot.rotation.z=i*TAU/60;
   blade.position.y=.53+d*(i%5===0?1.06:1.24);
   blade.position.z=.085;
   blade.scale.set(.192-.063*d-.069*cut,1.38-d*(i%5===0?1.03:1.20),.52-.32*d);
   blade.rotation.z=.23*(1-d)-.38*cut;
   blade.rotation.y=.34*cut;
  });
  hub.scale.setScalar(1-.74*clock);
  time.scale.setScalar(Math.max(.001,clock));time.rotation.z=1.65*(1-clock);
 }
}
function press(obj,u,brass,porcelain,jade,bronze){
 const w=12.35,h=7.2;
 const wave=s=>.35*Math.sin(s*TAU+.64);
 const bow=s=>.93*Math.cos(s*TAU+.44)-.36*Math.sin(PI*s)+.57*(2*s-1)**6;
 const point=(s,y=0,z=0)=>new T.Vector3(w*(s-.5),y+wave(s),z+bow(s));
 const leaf=new T.PlaneGeometry(w,h,152,1),pos=leaf.attributes.position;
 for(let i=0;i<pos.count;i++){
  const v=point(leaf.attributes.uv.getX(i),pos.getY(i));
  pos.setXYZ(i,v.x,v.y,v.z)
 }
 leaf.computeVertexNormals();
 const print=`
 vec3 printAt(vec2 st){
   vec3 logInk=mix(texture2D(second,st).rgb,texture2D(third,st).rgb,inked);
   return mix(logInk,texture2D(first,st).rgb,smoothstep(r-.001,r+.001,st.x));
 }`;
 mesh(obj,leaf,shader(u,print+`
 vec3 shade(){
  float d=coords.x-r;
  vec3 col=printAt(coords);
  vec3 n=normalize(norm);
  float glow=band(n.x-.12,.13);
  float shine=band(coords.x+coords.y*.13-.23-p*.32,.18);
  col*=.82+.14*n.y+.16*glow+.18*shine;
  col+=vec3(.65,.96,.82)*(.06*glow+.029*shine);
  col*=1.-.69*band(d-.034,.061)-.22*band(d+.045,.018);
  col+=vec3(.46,.97,.84)*.13*band(d-.064,.015);
  col+=vec3(1.,.53,.23)*.16*band(d+.064,.016);
  return col;
 }`));
 mesh(obj,leaf,jade,0,-.075,-.14);
 for(const edge of [-h/2,h/2]){
  for(const depth of [0,-.14]){
   const path=new T.CatmullRomCurve3(Array.from({length:94},(_,i)=>point(i/93,edge+depth*.35,depth)));
   mesh(obj,new T.TubeGeometry(path,104,.028,7,false),brass)
  }
 }
 const roller=group(obj);
 const glass=shader(u,print+`
 vec3 shade(){
   vec3 n=normalize(norm);
   float x=objectN.x;
   float a=asin(clamp(x,-1.,1.));
   float cut=sin(a*38.-p*23.);
   float f=x+.022*cut;
   float y=loc.y/7.2+.5;
   vec2 st=vec2(r+.031*f+.003*cut,y);
   vec3 through=printAt(st);
   float outside=1.-smoothstep(.481,.50,abs(y-.5));
   vec3 col=mix(vec3(.022,.089,.067),through,outside)*vec3(.36,.67,.54);
   col+=vec3(.016,.074,.072)*(.66+.31*cut);
   col*=.65+.46*band(f+.1,.44)+.18*cut;
   float stripes=band(f+.38,.057)+.42*band(f+.72,.08)+.63*band(f-.75,.028);
   float wide=band(f+.28,.32)+.38*band(f-.55,.095);
   col+=vec3(.77,.96,.91)*(.46*stripes+.196*wide)*(.84+.12*cut);
   col+=vec3(.49,.94,.81)*(.17*pow(1.-abs(n.z),2.)+.26*band(cut-.8,.13)*wide);
   col+=vec3(1.,.49,.16)*.38*band(f-.907,.061);
   return col*(.83+.17*outside);
 }`);
 mesh(roller,new T.CylinderGeometry(.739,.739,7.15,128,1,true),glass);
 for(const side of [-1,1]){
  for(const [y,radius,height,m] of [[3.56,.747,.088,brass],[3.64,.744,.084,bronze],[3.785,.776,.22,brass],[3.914,.72,.061,bronze],[3.96,.619,.049,brass],[4,.43,.075,jade],[4.07,.29,.074,brass]]){
   mesh(roller,new T.CylinderGeometry(radius,radius,height,96),m,0,y*side,0)
  }
  for(let i=0;i<3;i++){
   const trim=mesh(roller,new T.TorusGeometry(.776,.013,6,96),i===1?bronze:brass,0,side*(3.71+.045*i),0);
   trim.rotation.x=PI/2;
  }
 }
 // The verification mark rises out of the engraved imprint as the cylinder clears it.
 const seal=group(obj),center=1110/1560;
 seal.position.copy(point(center,0,.16));
 seal.rotation.y=-Math.atan((bow(center+.01)-bow(center-.01))/(.02*w));
 shadow(seal,5.4,.005,.89);
 circle(seal,2,.27,bronze,.156);rim(seal,1.98,.069,brass,.31);
 circle(seal,1.897,.055,brass,.31);
 circle(seal,1.571,.068,jade,.36);rim(seal,1.585,.054,bronze,.412);rim(seal,1.45,.019,brass,.436);
 const reed=new T.BoxGeometry(.036,.183,.047);
 const stamp=new T.InstancedMesh(reed,bronze,96);seal.add(stamp);
 for(let i=0;i<96;i++){
  const a=i*TAU/96;
  stamp.setMatrixAt(i,new T.Matrix4().makeRotationZ(a).setPosition(-1.777*Math.sin(a),1.777*Math.cos(a),.343));
 }
 const check=new T.Shape();check.moveTo(-.944,.01);check.lineTo(-.70,.24);check.lineTo(-.196,-.27);check.lineTo(.77,.704);
 check.lineTo(1.003,.47);check.lineTo(-.196,-.722);check.closePath();
 mesh(seal,new T.ExtrudeGeometry(check,{depth:.095,bevelSize:.025,bevelThickness:.03,bevelSegments:3}),brass,0,0,.462);
 return ({r,cast,x,y,progress})=>{
  obj.rotation.set(.21+y*.055,-.20+x*.077+progress*.14,.088-.075*progress+.025*x);
  obj.position.set(0,.15,0);
  roller.position.copy(point(r,0,.729));
  roller.rotation.y=-(r-.07)*14;
  // The faceted optics remain camera-facing; the turned caps follow the glass.
  roller.children[0].rotation.y=-roller.rotation.y;
  seal.visible=cast>.74;
  if(seal.visible){
   const up=ease((cast-.74)/.26);
   seal.scale.setScalar(.89+.11*up);
   seal.position.z=bow(center)+.16-(1-up)*1.1;
   seal.rotation.z=-.18*(1-up)
  }
 }
}
export function createObject(holder,panels,edition,request){
 const canvas=document.createElement('canvas');
 const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
 if(!context)return null;
 const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-7.4,7.4,5,-5,.1,90),obj=group(scene);
 cam.position.z=28;
 canvas.className='object-webgl';holder.append(canvas);
 const maps=panels.map(c=>{
  const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;
  m.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),4);return m
 });
 const [first,second,third]=maps.map(value=>({value}));
 const u={first,second,third,p:{value:0},t:{value:0},r:{value:0},inked:{value:0}};
 const move=(edition?folio:press)(obj,u,material('#d0834e'),material('#fff0da',.52),material('#155349',.76),material('#8a462b',.96));
 const tag=edition?'rendered':'proof-ready';
 let lost=false,error=false,wide=0,tall=0;
 renderer.debug.onShaderError=(gl,program,vs,fs)=>{error=true;console.warn(gl.getShaderInfoLog(fs)||gl.getProgramInfoLog(program))};
 canvas.addEventListener('webglcontextlost',ev=>{ev.preventDefault();lost=true;holder.classList.remove(tag)});
 canvas.addEventListener('webglcontextrestored',()=>{lost=false;request()});
 return {
  refresh(){for(const map of maps)map.needsUpdate=true},
  draw(state){
   if(lost)return;
   const w=holder.clientWidth,h=holder.clientHeight;
   if(!w||!h)return;
   if(wide!==w||tall!==h){
    wide=w;tall=h;renderer.setPixelRatio(Math.min(2,devicePixelRatio,1560/w));
    renderer.setSize(w,h,false);
    cam.top=7.4*h/w;cam.bottom=-cam.top;cam.updateProjectionMatrix()
   }
   move(state);
   u.p.value=state.progress;u.t.value=state.t;u.r.value=state.r;u.inked.value=state.cast;
   renderer.render(scene,cam);
   if(error)throw Error('Optics unavailable');
   holder.classList.add(tag)
  },
  stop(){holder.classList.remove(tag);canvas.remove();renderer.dispose()}
 }
}
