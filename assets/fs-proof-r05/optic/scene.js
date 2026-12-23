// Financial Stream Optical Depth. Locally served, progressively enhanced, no analytics or outside endpoints.
import {turnEye,cameraGesture} from './hero-orbit.mjs';
const asset=(name)=>new URL(name,import.meta.url).href;
const readImage=async name=>{let i=new Image();i.src=asset(name);await i.decode();return i;};
async function mount(host){
const stage=host.querySelector('.fso-stage'),canvas=host.querySelector('canvas'),lang=host.lang==='ru'?'ru':'en';
if(!stage||!canvas)return;
host.dataset.opticState='loading';

const shaders={"mesh.vert": "#version 300 es\nprecision highp float;\nlayout(location=0) in vec3 aP;\nlayout(location=1) in vec3 aN;\nlayout(location=2) in vec2 aUV;\nlayout(location=3) in float aKind;\n\nuniform vec3 uOffset,uEye,uForward,uRight,uUp;\nuniform vec2 uRotation,uLens;\nuniform float uReflect;\nout vec3 p,n,wp;\nout vec2 uv;\nflat out int kind;\n\nvec3 world(vec3 a){return vec3(uRotation.x*a.x+uRotation.y*a.z, a.y, uRotation.x*a.z-uRotation.y*a.x);}\nvoid main(){\n    p=aP; n=aN; uv=aUV; kind=int(aKind);\n    wp=world(p)+uOffset;\n    vec3 d=wp-uEye;\n    float z=dot(d,uForward);\n    gl_Position=vec4(dot(d,uRight)*uLens.x,dot(d,uUp)*uLens.y,z*1.002-0.2002,z);\n}\n", "mesh.frag": "#version 300 es\nprecision highp float;\nin vec3 p,n,wp;\nin vec2 uv;\nflat in int kind;\nout vec4 frag;\n\nuniform vec3 uEye,uHalf,uTint;\nuniform vec2 uRotation,uFrame;\nuniform float uAccent,uBevelLift;\nuniform vec2 uCenterLight;\nuniform float uCut,uBevel,uTime,uRatio;\nuniform sampler2D uTent,uInk,uMark,uMirror;\nuniform int uObject,uPass,uOptical;\nuniform vec4 uSockets[7],uMarkPlane;\n\nconst float R=.70710678118;\nconst vec3 white=vec3(1.);\nvec3 world(vec3 a){return vec3(uRotation.x*a.x+uRotation.y*a.z,a.y,uRotation.x*a.z-uRotation.y*a.x);}\nvec3 local(vec3 a){return vec3(uRotation.x*a.x-uRotation.y*a.z,a.y,uRotation.x*a.z+uRotation.y*a.x);}\nfloat sat(float a){return clamp(a,0.,1.);}\nfloat bell(float x){return exp(-x*x);}\nfloat schlick(float c){float a=sat(1.-c);return .042+.958*a*a*a*a*a;}\nfloat noise(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))))-.5;}\n\n// Finite-radius cylindrical studio: vertical flags, broad strips and scrims.\nvec2 lightUV(vec3 d,vec3 at) {\n    d=normalize(d+vec3(at.x,at.y-4.,at.z)*.047);\n    return vec2(atan(d.x,d.z)*.159154943+.5+uTime,d.y*.5+.5);\n}\nvec3 room(vec3 d,vec3 at,float lod){\n    return textureLod(uTent,lightUV(d,at),lod).rgb*2.;\n}\nvec3 tint(float amount){\n    return mix(vec3(1.),uTint,sat(amount));\n}\nfloat rimDistance(vec2 point){\n    vec2 edge=uHalf.xy-abs(point);\n    return min(min(edge.x,edge.y),(edge.x+edge.y-uCut)*R);\n}\n/*\n * The paired half-spaces describe an optically polished octagonal slab.\n * A recomputed exit point on every leg lets critical-angle paths see the\n * studio after internal reflection. Epsilon offsets stay inside the volume.\n */\nvoid hit(vec3 pos,vec3 ray,vec3 axis,float span,inout float len,inout vec3 N) {\n    float d=dot(ray,axis),s=sign(d);\n    float t=(span-dot(pos,axis)*s)/max(.000001,abs(d));\n    if(t>0.00001&&t<len){len=t;N=axis*s;}\n}\nfloat exitSurface(vec3 o,vec3 d,out vec3 N){\n    float k=1000.;N=vec3(0.,0.,1.);\n    float x=uHalf.x,y=uHalf.y,z=uHalf.z,b=uBevel;\n    float cut=(x+y-uCut)*R;\n    hit(o,d,vec3(1,0,0),x,k,N);hit(o,d,vec3(0,1,0),y,k,N);hit(o,d,vec3(0,0,1),z,k,N);\n    hit(o,d,vec3(R,R,0),cut,k,N);hit(o,d,vec3(R,-R,0),cut,k,N);\n    hit(o,d,vec3(R,0,R),(x+z-b)*R,k,N);hit(o,d,vec3(R,0,-R),(x+z-b)*R,k,N);\n    hit(o,d,vec3(0,R,R),(y+z-b)*R,k,N);hit(o,d,vec3(0,R,-R),(y+z-b)*R,k,N);\n    hit(o,d,vec3(.5,.5,R),(cut+z-b)*R,k,N);hit(o,d,vec3(.5,-.5,R),(cut+z-b)*R,k,N);\n    hit(o,d,vec3(.5,.5,-R),(cut+z-b)*R,k,N);hit(o,d,vec3(.5,-.5,-R),(cut+z-b)*R,k,N);\n    return k;\n}\nvec3 opticalEdge(vec3 I,vec3 N){\n    vec3 V=local(I);\n    vec3 T=refract(V,N,1./1.512);\n    vec3 P=p+T*.003;\n    vec3 outside=vec3(0.);\n    float dist=0.;\n    float weight=1.;\n    float bounced=0.;\n    for(int j=0;j<4;j++){\n        vec3 n2;\n        float leg=min(exitSurface(P,T,n2),11.);\n        P+=leg*T;dist+=leg;\n        float cosTheta=dot(n2,T);\n        vec3 rayOut=refract(T,-n2,1.512);\n        if(dot(rayOut,rayOut)>.5){\n            vec3 ex=world(rayOut);\n            vec2 uvOut=lightUV(ex,wp+world(P-p));\n            float dispersion=.0006+.0028*(1.-cosTheta)+.00084*bounced;\n            vec3 spread=vec3(textureLod(uTent,uvOut+vec2(dispersion,0.),1.22).r,\n                textureLod(uTent,uvOut,1.1).g,textureLod(uTent,uvOut-vec2(dispersion,0.),1.1).b)*2.;\n            float f=schlick(dot(n2,rayOut));\n            outside+=weight*(1.-f)*spread;\n            weight*=f;\n            if(weight<.12)break;\n        }\n        T=reflect(T,n2);P+=T*.002;bounced+=1.;\n    }\n    outside+=weight*room(world(T),wp,2.6);\n    float pigment=1.-exp(-.27*dist-.1*bounced);\n    vec3 transmitted=outside*tint(.06+.41*pigment);\n    vec3 reflected=room(world(reflect(V,N)),wp,1.02);\n    float f=schlick(max(0.,-dot(V,N)));\n    vec3 col=mix(transmitted,reflected,.065+f*.90);\n    // Filmic rolloff, with restrained environmental strip reflections.\n    col=mix(col,vec3(.925,.922,.905),.12);\n    if(length(N.xy)>.001) {\n        vec2 e=normalize(N.xy);\n        float j=rimDistance(p.xy)/uBevel;\n        float side=(p.z+uHalf.z)/(2.*uHalf.z);\n        float t=clamp(j/1.21,0.,1.);\n        vec3 lap=normalize(vec3(e*(1.-.67*t),.14+.74*t));\n        col=mix(col,room(world(reflect(V,lap)),wp,1.63)*tint(.19+.23*t),.32);\n        col+=.17*bell((t-.249)*25.)+.146*bell((t-.928)*30.);\n        col-=vec3(.11,.087,.067)*bell((t-.705)*14.);\n        col+=.08*bell((side-.829)*24.)+.057*bell((side-.178)*39.);\n    }\n    if(abs(N.z)<.44)col=mix(col,vec3(.752,.78,.76),.21);\n    return col/(.92+.075*col);\n}\nvec3 silver(vec3 I,vec3 N){\n    vec3 D=reflect(I,N);\n    vec3 spec=room(D,wp,2.56);\n    float x=wp.x+6.3*D.x+1.88*wp.z+uTime*7.;\n    float stripes=.57+.20*cos(x*1.22)+.09*cos(x*3.8+.6);\n    stripes+=.23*bell((fract(x*.35+.12)-.5)*18.);\n    stripes-=.14*bell((fract(x*.441+.11)-.5)*10.);\n    float anis=.011*noise(vec2(dot(wp,vec3(.9,.01,.02))*16.,wp.y*6300.));\n    vec3 col=.052+.67*spec+.26*stripes;\n    col=mix(col,vec3(.73,.748,.751),sat(N.y*.19));\n    return col*vec3(1.006,.996,.975)+anis;\n}\nvec3 crystalFront(vec3 I) {\n    vec3 V=local(I),v=refract(V,vec3(0.,0.,1.),1./1.512);\n    vec2 exitXY=p.xy-v.xy*(uHalf.z*2./v.z);\n    float a=rimDistance(p.xy),b=rimDistance(exitXY);\n    float d=b-uBevel;\n    vec2 q=uv-.5;\n    float s=wp.x*.11+wp.y*.045;\n    float sheen=bell((s-.421+uTime*3.-V.x*.91)*8.);\n    float panel=bell((s+.235+uTime*3.-V.x*.71)*7.);\n    float grad=.033*cos(q.x*5.-q.y*3.)+.021*uv.y+.021*panel;\n    float sla=q.x+q.y*.765+wp.x*.062-V.x*.72+uTime*2.4;\n    grad+=.044*bell((sla-.103)*5.5)-.027*bell((sla-.325)*6.5);\n    grad+=.028*bell((sla+.27)*22.);\n    vec3 col=vec3(.887,.884,.863)+grad*.69+vec3(.058,.051,.036)*sheen;\n    col-=vec3(.039,.022,.008)*bell((abs(q.x)-.414)*13.);\n    col+=vec3(.057,.049,.044)*bell((q.x+.305+V.x*.95-q.y*.45+uTime*2.)*8.);\n    float heel=p.y+uHalf.y;\n    col-=vec3(.201,.15,.087)*exp(-max(0.,heel)/.25);\n    col+=vec3(.053,.042,.027)*bell((heel-.436)*9.);\n    col+=vec3(.083,.046,.035)*bell((heel-.623+.05*sin(wp.x*4.))*24.);\n    col-=vec3(.083,.061,.049)*bell((heel-.741)*10.);\n    col+=vec3(.06,.048,.035)*bell((heel-.813)*9.);\n    vec3 conf=room(reflect(I,world(vec3(0.,0.,1.))),wp,4.);\n    col+=.036*(conf-.69);\n    if(d<.002)col=mix(col,opticalEdge(I,vec3(0.,0.,1.)),.78*(1.-smoothstep(-.04,.002,d)));\n    float caustic=bell((a-uBevel*1.545)*95.);\n    col-=vec3(.19,.126,.064)*exp(-abs(a-uBevel*1.45)*16.);\n    col+=vec3(.14,.139,.126)*caustic;\n    col+=.092*bell((d-.037)*63.);\n    col-=vec3(.21,.105,.033)*exp(-abs(d+.002)*44.);\n    col-=.060*tint(.12)*exp(-abs(d-.013)*36.);\n    col+=.051*bell((a-uBevel*1.82)*45.);\n    if(uObject==2){\n        vec2 markUV = vec2((p.x-.032)/2.912+.5,(p.y+.066-(uHalf.y-.479))/2.79314+1.);\n        markUV.x*=980./1024.;\n        if(markUV.x<.95&&min(markUV.x,min(markUV.y,1.-markUV.y))>0.){\n            float shadow=textureLod(uMark,markUV,3.87).a;\n            col*=1.-shadow*.161;\n        }\n    }\n    return col;\n}\nfloat socketShade(vec2 pt) {\n    float ao=0.;\n    for(int j=0;j<7;j++) {\n        vec4 a=uSockets[j];vec2 q=abs(pt-a.xy)-a.zw;\n        float g=length(max(q,0.))+min(max(q.x,q.y),0.);\n        ao+=.218*exp(-max(0.,g)*8.)+.084*exp(-max(0.,g)*1.82);\n    }\n    return ao;\n}\nvec3 tableTop(vec3 I,vec3 N) {\n    vec3 metal=silver(I,N);\n    vec2 st=gl_FragCoord.xy/uFrame;\n    vec4 reflection=textureLod(uMirror,st,.66+log2(max(1.,uRatio))*.45);\n    float g=exp(-.62*abs(wp.x));\n    vec3 col=vec3(.810,.818,.798)+.017*cos(wp.x*3.+.1)+g*.067;\n    col=mix(col,metal,.091);\n    col+=.805*(reflection.rgb-reflection.a*col);\n    col-=socketShade(wp.xz)*vec3(.88,.67,.42);\n    return col;\n}\nvec3 baseGlass(vec3 I,vec3 N) {\n    vec3 D=reflect(I,N);\n    float k=(wp.y-.1)/.47;\n    float x=wp.x+I.x*3.+sign(wp.x)*.13;\n    vec3 silverColor=silver(I,N);\n    float ray=.5+.5*sin(x*4.78+N.x*14.-uTime*25.);\n    float highlight=bell((k-.32)*8.)*.112+bell((k-.52)*12.)*.061;\n    vec3 transmission=vec3(.685,.737,.740)+ray*vec3(.039,.034,.031)+highlight;\n    transmission-=vec3(.416,.257,.112)*bell((k-.797)*22.);\n    transmission-=vec3(.27,.211,.144)*bell((k-.396)*7.);\n    transmission-=vec3(.29,.224,.175)*bell((k-.227)*26.);\n    transmission+=vec3(.15)*bell((k-.184)*40.);\n    float fi=wp.x+I.x*5.+uTime*14.6+k*.135;\n    transmission+=vec3(.026,.025,.031)*sin(fi*3.7)+vec3(.03,.034,.045)*cos(fi*8.6);\n    transmission+=vec3(.094,.085,.076)*bell((fract(fi*.48)-.5)*11.);\n    transmission+=vec3(.135,.12,.091)*bell((k-.224)*28.);\n    float f=abs(N.y);\n    vec3 col=mix(transmission,silverColor,.28+.56*f);\n    col+=.026*room(D,wp,2.)+.063*bell((k-.588)*29.);\n    col-=vec3(.14,.092,.042)*bell((k-.148)*28.);\n    col*=vec3(1.008,1.0,.986);\n    col+=vec3(.16,.149,.138)*bell((k-.951)*21.);\n    return col;\n}\n// Selective object-space refraction. The ray enters this slab at its actual\n// surface normal, travels to an approximated exit, and intersects the fixed\n// logo plane in world space. There is no screen decal or timed logo layer.\n// This is not full-scene transmission; other backdrop comes from the studio\n// map, analytic subsurface tones, and ordinary depth-sorted transparency.\nvec4 opticalTraceMark(vec3 exitPoint,vec3 exitDir,float roughness) {\n    if(exitDir.z>=-.01)return vec4(0.);\n    float l=(uMarkPlane.x-exitPoint.z)/exitDir.z;\n    if(l<.02||l>14.)return vec4(0.);\n    vec3 Q=exitPoint+exitDir*l;\n    vec2 q=vec2(Q.x/uMarkPlane.z+.5,(Q.y-uMarkPlane.y)/uMarkPlane.w+1.);\n    if(any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.))))return vec4(0.);\n    vec4 mark=textureLod(uMark,vec2(q.x*980./1024.,q.y),roughness);\n    mark.rgb=mix(mark.rgb,vec3(dot(mark.rgb,vec3(.30,.58,.12))),.14);\n    return mark;\n}\nvec4 projectedMark(vec3 I,vec3 normal){\n    if(uObject==2||uPass!=0||uOptical==0)return vec4(0.);\n    vec3 V=local(I);\n    vec3 T=refract(V,normal,1./1.512);\n    if(dot(T,T)<.4)return vec4(0.);\n    vec3 P=p+T*.0018;\n    if(normal.z>.998&&T.z<-.01){\n        float layer=(p.z+uHalf.z)/-T.z;\n        vec3 back=p+T*layer;\n        if(rimDistance(back.xy)>uBevel*.96){\n            // Parallel faces shift the intersection but preserve outgoing direction.\n            return opticalTraceMark(wp+world(back-p),I,.55);\n        }\n    }\n    for(int i=0;i<3;i++){\n        vec3 N2;float leg=exitSurface(P,T,N2);\n        if(leg>8.)break;\n        P+=leg*T;\n        vec3 O=wp+world(P-p);\n        vec3 ex=world(refract(T,-N2,1.512));\n        if(dot(ex,ex)>.2)return opticalTraceMark(O,ex,.55+float(i)*.69);\n        T=reflect(T,N2);P+=T*.0019;\n    }\n    return vec4(0.);\n}\nvoid main(){\n    vec3 N=world(n),I=normalize(wp-uEye);\n    vec3 col=vec3(0.);float opacity=1.;\n    if(kind==0) {\n        col=crystalFront(I);\n        vec4 mask=texture(uInk,uv,-.3);\n        vec4 image=projectedMark(I,n);\n        float printed=1.-smoothstep(.4,.69,abs(uv.y-.60)*2.09);\n        float brand=float(uObject==2);\n        opacity=mix(.31+.35*printed,.88,brand);\n        col=mix(col,image.rgb,image.a*.94);\n        opacity=max(opacity,image.a*.99);\n        col=mix(col,mask.rgb,mask.a);\n        opacity=max(opacity,mask.a);\n    } else if(kind==1) {\n        col=opticalEdge(I,n);\n        vec4 image=projectedMark(I,n);\n        col=mix(col,image.rgb,image.a*.78);\n        if(uBevelLift>.001){\n            float band=bell((rimDistance(p.xy)/uBevel-.72)*2.10);\n            float weight=uBevelLift*.13*band*(1.-image.a*.65);\n            col=mix(col,max(col,vec3(.965,.970,.971)),weight);\n        }\n    } else if(kind==4) {\n        vec4 mark=texture(uMark,uv,-.33);\n        if(mark.a<.01)discard;\n        col=mark.rgb;opacity=mark.a;\n        \n    } else if(kind==5||kind==6) {\n        col=baseGlass(I,N);\n    } else if(kind==7&&uPass==0) {\n        col=tableTop(I,N);\n    } else {\n        col=silver(I,N);\n    }\n    if(uPass==0 && kind==1 && uAccent > .001) {\n        float crescent = .24+.76*exp(-pow((p.y/uHalf.y + .48*p.x/uHalf.x - .30)*3.5,2.));\n        col=mix(col,vec3(.57,.76,.96),uAccent*.21*crescent);\n    }\n    // Center identity is immutable. Lights affect only the bevel of its physical glass,\n    // not the monogram, ceramic marks on its face, the floor, or the other six slabs.\n    if(uPass==0 && kind==1 && uObject==2 && uCenterLight.y>.0001) {\n        float at = p.y/uHalf.y*.76 + p.x/uHalf.x*.35;\n        float d = at-mix(-1.25,1.24,uCenterLight.x);\n        float beam = .77*exp(-d*d*31.)+.23*exp(-d*d*6.5);\n        float tintStrength = min(1.,beam*uCenterLight.y);\n        col = mix(col, min(col+vec3(.17,.24,.32),vec3(1.)), tintStrength);\n    }\n    frag=vec4(col+noise(gl_FragCoord.xy)/320.,opacity);\n}\n", "studio.vert": "#version 300 es\nprecision highp float;\nout vec2 uv;\nvoid main(){\n    uv=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));\n    gl_Position=vec4(uv*2.-1.,.99998,1.);\n}\n", "studio.frag": "#version 300 es\nprecision highp float;\nin vec2 uv;\nout vec4 frag;\nuniform sampler2D uMirror;\nuniform vec3 uEye,uForward,uRight,uUp;\nuniform bool uRayHold;\nuniform vec3 uRayEye;\nuniform mat3 uRayBasis;\nuniform vec2 uLens;\nuniform float uTime,uRatio;\n\nfloat bell(float x) { return exp(-x*x); }\nfloat smoothBand(float x, float w, float softness) {\n    return 1.-smoothstep(w-softness,w+softness,abs(x));\n}\nfloat noise(vec2 p) {\n    return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))))-.5;\n}\nvoid main(){\n    vec2 q=uv*2.-1.;\n    vec3 dir=uForward+uRight*(q.x/uLens.x)+uUp*(q.y/uLens.y);\n    vec3 wall=uEye+dir*((-8.-uEye.z)/dir.z);\n    vec2 s=vec2(wall.x*.117,(wall.y-3.1)*.117);\n    vec3 color=mix(vec3(.826,.839,.841),vec3(.985,.980,.965),.5+.5*cos(s.x*3.1+s.y*.7-.35));\n    color=mix(color,vec3(.943,.945,.938),smoothstep(.45,1.37,abs(s.x)));\n    // Only the painterly diagonal light bands use the settled view during manual orbit.\n    // The room gradient, floor, reflections, and glass use the actual camera above.\n    vec2 rayS=s;\n    if(uRayHold){\n        vec3 baseDir=uRayBasis*vec3(1.,q.x/uLens.x,q.y/uLens.y);\n        vec3 baseWall=uRayEye+baseDir*((-8.-uRayEye.z)/baseDir.z);\n        rayS=vec2(baseWall.x*.117,(baseWall.y-3.1)*.117);\n    }\n    float w=rayS.x+.535*rayS.y+.283;\n    float bands=.069*smoothBand(w,.138,.09)+.085*smoothBand(w+.222,.032,.046)\n        +.033*smoothBand(w+.368,.028,.062)+.032*smoothBand(w-.292,.042,.073);\n    color+=bands*vec3(1.22,1.08,.91)*smoothstep(.04,1.29,rayS.y+.43);\n    color-=.042*bell((w-.238)*7.)*vec3(1.,.82,.57)*smoothstep(-.32,1.1,rayS.y);\n    color+=.046*bell((s.x-.37)*3.4)*bell((s.y-.192)*2.6);\n    color+=.032*bell((s.x+.84)*3.)*bell((s.y-.05)*5.8);\n    if(dir.y<-.001) {\n        vec3 floorPoint=uEye-dir*(uEye.y/dir.y);\n        vec2 v=floorPoint.xz;\n        float r=length((v+vec2(-.25,.31))*vec2(.136,.245));\n        float dist=max(max(abs(v.x)-6.52,abs(v.y)-2.83+abs(v.x)*.19),v.y+abs(v.x)*.254-3.41);\n        float shadow=.185*exp(-max(dist,0.)*1.44)*exp(-3.*max(0.,r-1.))+.044*bell(r*.91);\n        shadow+=.251*exp(-10.*max(0.,dist))*exp(-5.*max(0.,r-1.));\n        vec3 floorCol=mix(vec3(.819,.835,.843),vec3(.961,.953,.932),.5+.5*cos(v.x*.82+.7));\n        floorCol+=.025*bell((v.x+6.)*.35);\n        float puddle=smoothstep(-15.,-3.,v.y);\n        vec2 delta=vec2(0.,1.)*min(.006,.00038*max(v.y,0.));\n        float lod=clamp(1.58+log2(1.+max(v.y-1.93,0.)*2.85*uRatio),1.,6.);\n        vec4 refl=textureLod(uMirror,uv,lod)*.54\n            +(textureLod(uMirror,uv+delta,lod+.3)+textureLod(uMirror,uv-delta,lod+.3))*.23;\n        float strength=.79*exp(-.133*max(v.y-1.43,0.));\n        floorCol+=strength*(refl.rgb-refl.a*floorCol);\n        floorCol-=shadow*vec3(.97,.81,.65);\n        floorCol+=.044*bell((abs(v.x)-5.3)*3.5)*bell((v.y-3.)*.68);\n        color=mix(color,floorCol,puddle);\n    }\n    float surround=smoothstep(.884,1.,max(abs(q.y),abs(q.x)*.949));\n    color=mix(color,vec3(.93333,.95294,.95686),surround);\n    float dither=noise(gl_FragCoord.xy)/260.;\n    frag=vec4(color+dither,1.);\n}\n"};
const gl = canvas.getContext('webgl2', {
    alpha:false, depth:true, antialias:true, stencil:false,
    preserveDrawingBuffer:false, powerPreference:'default'
});
if (!gl) throw Error('WebGL2 unavailable');
const TAU = Math.PI * 2, C = Math.cos, S = Math.sin;
const clamp = (v,lo=0,hi=1)=>Math.min(hi,Math.max(lo,v));
const mix = (a,b,u)=>a+(b-a)*u;
const smooth = u=>clamp(u)**2 * (3 - 2*clamp(u));
const add = (a,b)=>a.map((x,i)=>x+b[i]);
const sub = (a,b)=>a.map((x,i)=>x-b[i]);
const mul = (a,t)=>a.map(x=>x*t);
const dot = (a,b)=>a.reduce((acc,x,i)=>acc+x*b[i],0);
const cross = ([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const unit = a=>mul(a,1/(Math.hypot(...a)||1));
const decode = hex=>hex.match(/../g).map(x=>parseInt(x,16)/255);
function texture(img,{repeat=false,flip=true}={}) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,flip);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    return t;
}
function program(vertex,fragment) {
    const p=gl.createProgram();
    for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
        const sh=gl.createShader(type);
        gl.shaderSource(sh,src);gl.compileShader(sh);
        if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh));
        gl.attachShader(p,sh);gl.deleteShader(sh);
    }
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
        const name=gl.getActiveUniform(p,i).name;
        u[name.split('[')[0]]=gl.getUniformLocation(p,name);
    }
    return {p,u};
}
function use(mat) {
    gl.useProgram(mat.p);
    return mat.u;
}
function bind(loc,id,t) {
    gl.activeTexture(gl.TEXTURE0+id);
    gl.bindTexture(gl.TEXTURE_2D,t);
    gl.uniform1i(loc,id);
}
function makeCanvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}

const [logo,lightmap]=await Promise.all([readImage('brand.webp'),readImage('light-tent.webp'),...['600','700'].map(async(weight,i)=>{
try {const font=new FontFace('FS Optic Manrope','url("'+asset(['Manrope-Semibold.ttf','Manrope-Bold.ttf'][i])+'")',{weight});await font.load();document.fonts.add(font);}catch{}
})]);
const logoTex=texture(logo),lights=texture(lightmap,{repeat:true});

/* Units are geometric, independent of the display resolution. +Z faces the lens. */
const LANG = {
    en:{
        subtitle:['Accounting &','Tax Support'],
        setup:['Business','Setup'],
        quarter:['Payroll &','quarterly','filing'],
        books:['QuickBooks','Bookkeeping'],
        sales:['Sales Tax','Reporting'],
        returns:['Tax Return','Preparation'],
        advice:['Financial','Consulting']
    },
    ru:{
        subtitle:['Бухгалтерия','и налоги'],
        setup:['Регистрация','бизнеса'],
        quarter:['Payroll и','квартальные','отчёты'],
        books:['Бухучёт в','QuickBooks'],
        sales:['Отчётность','по Sales Tax'],
        returns:['Налоговые','декларации'],
        advice:['Финансовые','консультации']
    }
};
const copy=LANG[lang];
const DECK=.61, SHOE=0;
// One solid optical deck, seven slots. Heights, thicknesses and azimuths deliberately unequal.
const layout=[
    ['setup',  -3.66,-1.36,2.63,6.40,.84,.23,.12, .105,'678b91','164252',.67],
    ['quarter', 4.03,-1.52,2.57,7.22,1.41,.39,.18,-.142,'60778e','174358',-.53],
    ['brand',   0.00,-.23,4.28,7.68,1.10,.205,.165, .000,'497389','16375a',.10],
    ['books',  -5.12, .54,2.20,4.21,1.16,.25,.15, .15,'637f81','15505a',-.22],
    ['advice',  5.08, .14,2.04,4.03,1.01,.18,.13,-.14,'5c8595','164b54',.20],
    ['sales',  -2.80,1.78,2.10,3.40,1.02,.23,.15, .06,'5c7f9c','19465b',.20],
    ['returns', 2.64,1.94,2.14,5.30,1.49,.42,.18,-.04,'a58c69','3b4d52',-.44]
].map(([name,x,z,w,h,d,c,b,yaw,tint,ink,slope],i)=>({
    i,name,x,z,w,h,d,c,b,yaw,tint:decode(tint),ink:'#'+ink,slope
}));
const description = ['Financial Stream',copy.subtitle.join(' '),...['setup','books','sales','quarter','returns','advice'].map(k=>copy[k].join(' '))].join('. ');
canvas.setAttribute('aria-label',description);

/*
 * Ceramic ink on a polished crystal surface. These canvases are ONLY print
 * textures for the 3D meshes; the monogram is a separate raised foil layer.
 * Icons use an original 100-unit grid and butt-joined dual-tone strokes.
 */
function icon(g,name,ink) {
    const deep='#123a55',blue=ink,aqua='#128b93';
    function path(coords,col=deep,w=3.6,close=false) {
        g.beginPath();for (let i=0;i<coords.length;i+=2)
            i?g.lineTo(coords[i],coords[i+1]):g.moveTo(coords[i],coords[i+1]);
        if(close)g.closePath();g.lineWidth=w;g.strokeStyle=col;g.stroke();
    }
    function arc(x,y,r,col=deep,l=3.6) {
        g.beginPath();g.arc(x,y,r,0,TAU);g.strokeStyle=col;g.lineWidth=l;g.stroke();
    }
    function box(x,y,w,h,r,col=deep,l=3.6) {
        g.beginPath();g.roundRect(x,y,w,h,r);g.strokeStyle=col;g.lineWidth=l;g.stroke();
    }
    function dot(x,y,col=blue,r=2.4){g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=col;g.fill()}
    g.lineJoin='round';g.lineCap='round';
    switch(name) {
    case 'setup':
        path([10,88,90,88]);path([18,88,18,22,56,9,56,88]);
        path([56,37,80,37,80,88],blue);path([31,88,31,70,43,70,43,88]);
        for(let i=0;i<3;i++)path([29,32+i*12,44,32+i*12],blue,3.8);
        for(let i=0;i<3;i++)path([67,50+i*11,70,50+i*11],aqua,3.5);
        break;
    case 'quarter':
        box(12,20,76,66,7);path([30,12,30,28],blue,5);path([70,12,70,28],blue,5);
        path([12,37,88,37]);for(let r=0;r<2;r++)for(let c=0;c<4;c++){
            const x=28+15*c,y=54+15*r;if(r==1&&c>1)continue;dot(x,y,blue,3.2);
        }
        path([57,68,63,74,75,62],aqua,4.8);
        break;
    case 'books':
        box(8,14,84,59,6);path([40,73,37,86,63,86,60,73]);
        path([27,86,73,86]);path([21,58,79,58],blue,3);
        path([26,48,26,38,34,38,34,48],blue,3.8);
        path([46,48,46,24,54,24,54,48],blue,3.8);
        path([66,48,66,31,74,31,74,48],blue,3.8);
        break;
    case 'sales':
        path([43,89,18,89,18,10,59,10,78,29,78,45]);path([59,11,59,30,77,30]);
        path([31,43,48,43],blue);path([31,56,42,56],blue);
        arc(60,61,6,blue);arc(81,83,6,blue);path([55,88,86,56],aqua,4.1);
        break;
    case 'returns':
        path([43,89,17,89,17,10,57,10,77,30,77,43]);path([57,10,57,30,77,30]);
        path([30,42,58,42],blue);path([30,55,44,55],blue);path([30,68,39,68],blue);
        arc(69,70,20,blue);path([59,70,66,77,79,63],aqua,4.1);
        break;
    case 'advice':
        path([13,87,90,87]);for(const [x,y] of [[18,64],[43,50],[68,35]]){
            path([x,86,x,y,x+12,y,x+12,86],deep,3.4);
        }
        path([12,49,33,28,48,37,80,10],blue,4.5);path([64,10,81,10,81,25],blue,4.5);
        break;
    }
}
const printBoxes={};
function makePrint(o) {
    const boxes=printBoxes[o.name]=[];
    const scale=(o.name==='brand'?1024:576)/o.w;
    const canvas=makeCanvas(Math.round(scale*o.w),Math.round(scale*o.h));
    const g=canvas.getContext('2d');g.scale(canvas.width/o.w,canvas.height/o.h);
    const offset={setup:-.25,quarter:.06,books:-.075,advice:.06};
    const center=o.w*.5+(offset[o.name]||0);
    function lines(texts,y,sz,maxW,lineht,weight=700,tracking=-.032) {
        // Align only Setup lettering to the settled front face; preserve its original widths.
        const textCenter=o.name==='setup'?o.w*.5+(lang==='ru'?-.040:-.025):center;
        g.save();g.translate(textCenter,y);g.scale(.001,.001);
        g.font=weight+' '+sz*1000+'px "FS Optic Manrope", Arial, sans-serif';
        g.letterSpacing=sz*tracking*1000+'px';
        g.textAlign='center';g.textBaseline='alphabetic';
        const tw=Math.max(...texts.map(t=>g.measureText(t).width));
        const margin= o.name==='quarter'?.405:Math.max(.21,o.b*1.65); const safeW=Math.min(maxW,(o.name==='brand'?maxW:2*Math.min(center-margin,o.w-center-margin)));const fitX=Math.min(1,safeW*1000/tw);
        g.scale(fitX,1);
        const grad=g.createLinearGradient(0,-sz*800,0,sz*1400);
        const neutralInk=o.name!=='brand';
        grad.addColorStop(0,neutralInk?'#263541':'#154367');
        grad.addColorStop(0.55,neutralInk?'#132430':'#0a2c46');
        grad.addColorStop(1,neutralInk?'#101f2b':'#0d2235');
        g.fillStyle=grad;
        texts.forEach((t,i)=>{
            const m=g.measureText(t);
            const base=y+i*lineht;
            boxes.push({text:t,corners:[textCenter-m.actualBoundingBoxLeft*fitX/1000,base-m.actualBoundingBoxAscent/1000,textCenter+m.actualBoundingBoxRight*fitX/1000,base+m.actualBoundingBoxDescent/1000]});
            g.fillText(t,0,i*lineht*1000);
        });
        g.restore();
    }
    function rule(y,w,h) {
        const grad=g.createLinearGradient(center-w/2,0,center+w/2,0);
        grad.addColorStop(0,o.ink);grad.addColorStop(1,'#38a6a3');
        g.fillStyle=grad;g.fillRect(center-w/2,y,w,h);
    }
    if (o.name==='brand') {
        lines(['Financial','Stream'],3.96,.725,3.42,.798,700,-.043);
        rule(5.19,.71,.030);
        lines(copy.subtitle,5.92,.414,3.19,.505,600,-.02);
    } else {
        const back=o.i<2,outer=o.i===3||o.i===4;
        const size=o.i===1?.43:back?.79:outer?.82:.75;
        const top=o.i===1?.115:back?.57:outer?.68:(o.i===6?1.03:.47);
        g.save();g.translate(center-size/2,top);g.scale(size/100,size/100);
        icon(g,o.name,o.ink);g.restore();
        const base=o.i===1?.80:back?(lang==='ru'?1.68:1.79):outer?(o.i===4?2.11:2.15):(o.i===6?2.335:1.83);
        const sz=o.i===1?.295*1.18:back?.345*1.13:.286*(o.i===4?1.17:1.19);
        const leading=sz*1.26;
        const pad=o.name==='setup'&&lang==='ru'?.74:back?.485:.459;
        lines(copy[o.name],base,sz,o.w-pad,leading,700,-.036);
        rule(base+leading*(copy[o.name].length-1)+(back?.33:outer?.43:.37),back?.478:.391,.028);
    }
    return texture(canvas);
}

/*
 * Convex lofts cut from an ordered polygon and a profile of [inset, height].
 * A bevel is never a screen-space outline. All facets are in the depth buffer.
 */
function polygon(width,height,cut) {
    const a=width/2,b=height/2,c=cut;
    return [[-a+c,-b],[a-c,-b],[a,-b+c],[a,b-c],[a-c,b],[-a+c,b],[-a,b-c],[-a,-b+c]];
}
function insetPolygon(poly,k) {
    return poly.map((p,i)=>{
        const prev=poly[(i+poly.length-1)%poly.length], next=poly[(i+1)%poly.length];
        const a=unit(sub(p,prev)),b=unit(sub(next,p)),d=add(a,b),s=k/(1+dot(a,b));
        return add(p,[-d[1]*s,d[0]*s]);
    });
}
function mesh(data) {
    const vao=gl.createVertexArray();gl.bindVertexArray(vao);
    const vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
    let k=0;[3,3,2,1].forEach((size,i)=>{
        gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,size,gl.FLOAT,false,36,k*4);
        k+=size;
    });
    gl.bindVertexArray(null);
    return {vao,count:data.length/9};
}
function emit(data,a,b,c,id,map=(p)=>[0,0]){
    const normal=unit(cross(sub(b,a),sub(c,a)));
    for(const p of [a,b,c])data.push(...p,...normal,...map(p),id);
}
function loft(data,shape,profile,tag,topTag=tag,horizontal=false,uv,idCaps=true) {
    const rings=profile.map(([inset,h])=>insetPolygon(shape,inset).map(([x,y])=>horizontal?[x,h,-y]:[x,y,h]));
    const n=shape.length;
    for(let i=1;i<rings.length;i++) {
        const a=rings[i-1],b=rings[i];
        for(let j=0;j<n;j++){
            const k=(j+1)%n;
            const t=profile[i][2]??tag;
            emit(data,a[j],a[k],b[k],t,uv);emit(data,a[j],b[k],b[j],t,uv);
        }
    }
    if(idCaps) {
        const a=rings[0],b=rings[rings.length-1];
        for(let i=1;i<n-1;i++){
            emit(data,a[0],a[i+1],a[i],tag,uv);
            emit(data,b[0],b[i],b[i+1],topTag,uv);
        }
    }
}
function prism(o){
    const {w,h,c,b,d}=o,D=d*.5,Q=b*.118,data=[];
    // Multiple sequential lap angles: outer arris, broad cut, fine inner land.
    const upper=[[0,-.31],[.019,-.119],[.052,-.018],[.118,.145],
        [.285,.369],[.346,.436],[.603,.681],[.803,.836],[.942,.936],
        [1.024,.981],[1.107,.995],[1.23,1.]].map(([x,z])=>[x*b,D+(z-1)*b]);
    const profile=[...upper.slice().reverse().map(([x,y])=>[x,-y]),...upper];
    const shape=polygon(w,h,c).map(([x,y])=>[x,y-o.slope*(.5+x/w)*smooth((y+.05*h)/(.55*h))]);
    loft(data,shape,profile,1,0,false,([x,y])=>[x/w+.5,y/h+.5]);
    return mesh(data);
}
function plate(o) {
    const {w,h,c,d}=o,low=-h*.5-SHOE,shape=polygon(w+.074,d+.20,.139),data=[];
    const profile=[[.048,0],[.027,.008],[.008,.019],[.008,.033],[.014,.039],
        [.014,.045],[0,.055],[0,.096],[.004,.105],[.024,.126],[.040,.132]];
    loft(data,shape,profile.map(([inset,y])=>[inset,low+y]),2,3,true);
    return mesh(data);
}
function raisedMark(o) {
    // The identity asset contains a thin, disconnected divider from the wordmark
    // at x=1020. UVs leave the entire monogram intact and stop at x=980.
    const half=1.366,w=2*half,h=w*940/980;
    const y=o.h/2-.48,z=o.d/2+.042;
    const corners=[[-half,y-h,z],[half,y-h,z],[half,y,z],[-half,y,z]],data=[];
    const uv=([px,py])=>[(px/w+.5)*980/1024,(py-y)/h+1];
    emit(data,corners[0],corners[1],corners[2],4,uv);
    emit(data,corners[0],corners[2],corners[3],4,uv);
    return mesh(data);
}
function plinth() {
    const data=[];
    // A single low plinth with a warm satin-metal perimeter and thick clear upper deck.
    const outline=[[-5.57,-3.25],[4.80,-3.25],[6.08,-2.66],[6.38,-1.67],[6.31,1.31],
        [5.12,2.57],[-4.85,2.57],[-6.34,1.74],[-6.42,-2.25]];
    loft(data,outline,[[.13,.009],[.07,.036],[.019,.068],[.013,.132],[.058,.185]],2,3,true);
    loft(data,outline,[[.085,.179],[.039,.216],[.016,.253],[0,.291],[0,.433],
        [.014,.472],[.046,.515],[.116,.572],[.18,DECK]],5,7,true);
    return mesh(data);
}
const slabs=layout.map(o=>({...o,print:makePrint(o),glass:prism(o),foil:o.name==='brand'?raisedMark(o):null}));
const baseMesh=plinth();
function draw(geom){
    gl.bindVertexArray(geom.vao);gl.drawArrays(gl.TRIANGLES,0,geom.count);
}

const desktopFinish=matchMedia('(min-width:1181px) and (hover:hover) and (pointer:fine)');
const renderProgram=program(shaders['mesh.vert'],shaders['mesh.frag']);
const studioProgram=program(shaders['studio.vert'],shaders['studio.frag']);
function setLens(u,view,reflection=null){
    let {eye,forward,right,up,lens}=view;
    if(reflection!==null){
        const invert=([x,y,z])=>[x,-y,z];
        eye=invert(eye);eye[1]+=2*reflection;
        forward=invert(forward);right=invert(right);up=invert(up);
    }
    gl.uniform3fv(u.uEye,eye);gl.uniform3fv(u.uForward,forward);gl.uniform3fv(u.uRight,right);
    gl.uniform3fv(u.uUp,up);gl.uniform2fv(u.uLens,lens);
}
function reflector() {
    let width,height;
    const fb=gl.createFramebuffer(),tex=gl.createTexture(),depth=gl.createRenderbuffer();
    return {
        tex,
        setup(){
            const w=Math.max(1,Math.ceil(canvas.width*.52)),h=Math.max(1,Math.ceil(canvas.height*.52));
            gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,w,h);
            if(width!==w||height!==h){
                width=w;height=h;
                gl.bindTexture(gl.TEXTURE_2D,tex);
                gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
                gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
                gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
                gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
                gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
                gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
                gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
                gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);
                gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
                if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Reflection target unavailable');
            }
            gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
            gl.frontFace(gl.CW);
        },
        finish(){
            gl.frontFace(gl.CCW);
            gl.bindFramebuffer(gl.FRAMEBUFFER,null);
            gl.bindTexture(gl.TEXTURE_2D,tex);gl.generateMipmap(gl.TEXTURE_2D);
        }
    };
}
const ground=reflector(),deck=reflector();
gl.enable(gl.CULL_FACE);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
let current;
function product(state,pass) {
    const u=use(renderProgram);
    setLens(u,state,pass===0?null:pass===1?DECK:0);
    gl.uniform2f(u.uFrame,canvas.width,canvas.height);
    gl.uniform1f(u.uRatio,canvas.width/1280);
    gl.uniform1i(u.uPass,pass);gl.uniform1i(u.uOptical,1);
    gl.uniform1f(u.uTime,state.light);
    gl.uniform1f(u.uBevelLift,desktopFinish.matches?state.bevelLift:0);
    gl.uniform2fv(u.uCenterLight,state.centerLight||[0,0]);
    gl.uniform4fv(u.uMarkPlane,new Float32Array([.362,DECK+7.68-.48,2.732,2.732*940/980]));
    bind(u.uTent,0,lights);bind(u.uMark,1,logoTex);bind(u.uMirror,2,pass===0?deck.tex:lights);
    gl.uniform4fv(u.uSockets,new Float32Array(state.models.flatMap(o=>[o.x,o.z,o.w/2,o.d/2])));
    if(pass!==1) {
        gl.uniform3f(u.uOffset,0,0,0);gl.uniform2f(u.uRotation,1,0);
        gl.uniform1f(u.uAccent,0);gl.uniform1i(u.uObject,-1);bind(u.uInk,3,logoTex);
        draw(baseMesh);
    }
    for(const o of state.sorted){
        gl.uniform3f(u.uOffset,o.x,DECK+SHOE+o.h*.5,o.z);
        gl.uniform2f(u.uRotation,C(o.yaw),S(o.yaw));gl.uniform3f(u.uHalf,o.w/2,o.h/2,o.d/2);
        gl.uniform1f(u.uCut,o.c);gl.uniform1f(u.uBevel,o.b);gl.uniform3fv(u.uTint,o.tint);
        gl.uniform1f(u.uAccent,o.name===motionState.key?motionState.glint:0);gl.uniform1i(u.uObject,o.i);bind(u.uInk,3,o.print);
        draw(o.glass);if(o.foil)draw(o.foil);
    }
}
function render(state) {
    current=state;
    ground.setup();product(state,2);ground.finish();
    deck.setup();product(state,1);deck.finish();
    gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(.94,.933,.90,1.);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const u=use(studioProgram);setLens(u,state);
    const holdRays=state.orbitYaw!==0;
    gl.uniform1i(u.uRayHold,holdRays?1:0);
    if(holdRays){
        gl.uniform3fv(u.uRayEye,FINAL_EYE);
        gl.uniformMatrix3fv(u.uRayBasis,false,rayHomeBasis);
    }
    gl.uniform1f(u.uRatio,canvas.width/1280);bind(u.uMirror,0,ground.tex);
    gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3);
    product(state,0);
}

/* Optical Depth: translate a camera through space, along the polished edge
   and away from the close plane, not a constant-radius orbit. The fixed
   shared desk and brand establish the coordinate frame for the whole shot. */
const DURATION=5.75, SETTLE=5.52;
const FINAL_EYE=[3.56,10.07,30.18], FINAL_TARGET=[.015,3.92,.08];
const rayHomeForward=unit(sub(FINAL_TARGET,FINAL_EYE));
const rayHomeRight=unit(cross(rayHomeForward,[0,1,0]));
const rayHomeBasis=new Float32Array([...rayHomeForward,...rayHomeRight,...cross(rayHomeRight,rayHomeForward)]);
const ease = s=>1-(1-clamp(s))**2.35;
function bez(a,b,c,d,u) {
    const v=1-u;
    return a.map((x,i)=>x*v**3+3*b[i]*v*v*u+3*c[i]*v*u*u+d[i]*u**3);
}
function stateAt(seconds, orbitYaw=0) {
    const time=clamp(Number(seconds)||0,0,DURATION),u=ease(time/SETTLE);
    const rise=Math.sin(Math.PI*smooth(time/SETTLE));
    let eye=bez([7.50,5.15,17.32],[3.35,5.38,19.84],[1.32,9.35,25.14],FINAL_EYE,u);
    const target=bez([.26,3.99,.71],[.10,3.70,.52],[-.09,3.91,.12],FINAL_TARGET,u);
    eye[0]+=.55*rise;eye[1]+=.42*rise;
    if(orbitYaw && time===DURATION)eye=turnEye(eye,target,orbitYaw);
    const line=sub(target,eye),radius=Math.hypot(...line),forward=unit(line);
    const right=unit(cross(forward,[0,1,0]));
    const up=cross(right,forward);
    const ratio=canvas.width/canvas.height;
    const width=mix(15.62,14.75,u)*Math.max(1,ratio/(2048/1773));
    const lens=[2*radius/width,2*radius/width*ratio];
    const drawTrack=smooth((time-1.30)/3.25);
    const foregroundX=mix(mix(3.20,3.00,smooth(time/.59)),2.76,drawTrack);
    const models=slabs.map(o=>{
        if(o.name==='sales'){
            const rail=smooth((time-.54)/3.06);
            return {...o,x:mix(-2.51,-2.73,rail),z:mix(1.04,1.68,rail)};
        }
        if(o.name!=='returns')return o;
        return {...o,x:foregroundX,z:mix(1.61,1.48,drawTrack)};
    });
    const sorted=[...models].sort((l,r)=>dot(sub([r.x,0,r.z],[l.x,0,l.z]),forward));
    const azDeg=Math.atan2(-line[0],-line[2])*180/Math.PI;
    const elDeg=Math.atan2(-line[1],Math.hypot(line[0],line[2]))*180/Math.PI;
    return {models,sorted,eye,forward,right,up,lens,azDeg,elDeg,lookAt:target,orbitYaw,bevelLift:smooth((time-.24)/1.08),light:.006+.0022*(1-Math.cos(time/DURATION*Math.PI))};
}

  // The approved optical path and final camera are unchanged; the center responds in light only.
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let reduced=motion.matches;
  const radians=degrees=>degrees*Math.PI/180;
  const motionState={key:null,yaw:0,glint:0};
  let desired=null,desiredYaw=0,visible=true,failed=false,finished=reduced,first=true;
  let elapsed=reduced?DURATION:0,last=0,raf=0,geometry=null,touch=null,mouse=null,pulse=null;
  let dirty=true;
  const CENTER_SWEEP_MS=920,CENTER_COOLDOWN_MS=1550;
  let centerRun=null,centerLast=-Infinity,centerStill=false,centerInside=false,centerMouseDown=null;
  const quietLight=[0,0];
  let lastOrbit=0;
  const orbit=cameraGesture(stage,{
    eligible:()=>finished&&!reduced&&!failed&&visible&&!document.hidden,
    status:value=>{if(value==='idle')delete host.dataset.orbit;else host.dataset.orbit=value;},
    quiet:()=>{touch=null;mouse=null;centerInside=false;centerMouseDown=null;clearCenter();idle();
      motionState.key=null;motionState.yaw=0;motionState.glint=0;},wake
  });
  function setStill(on){
    if(centerStill!==on){centerStill=on;wake();}
  }
  function clearCenter(){
    if(centerRun){centerRun=null;wake();}
    setStill(false);
  }
  function inviteCenter(toggle=false){
    if(!finished||failed)return;
    if(reduced){setStill(toggle?!centerStill:true);return;}
    const now=performance.now();
    if(centerRun||now-centerLast<CENTER_COOLDOWN_MS)return;
    centerRun={from:null};
    centerLast=now;
    wake();
  }
  function centerLightAt(ms){
    // A short, soft optical cue during the existing intro: no geometry, tint or logo changes.
    if(!finished){
      const u=clamp((elapsed-.15)/1.05);
      return [smooth(u),.68*Math.sin(Math.PI*u)**2];
    }
    if(reduced)return centerStill?[.6,.60]:quietLight;
    if(!centerRun||motionState.key!==null)return quietLight;
    centerRun.from??=ms;
    const u=clamp((ms-centerRun.from)/CENTER_SWEEP_MS);
    if(u>=1){centerRun=null;return quietLight;}
    const gain=smooth(u/.27)*smooth((1-u)/.31);
    return [smooth(u),.98*gain];
  }
  function wake(){
    if(!raf&&!failed&&visible&&!document.hidden)raf=requestAnimationFrame(frame);
  }
  function request(key,yaw){
    if(reduced)yaw=0;
    if(desired===key&&desiredYaw===yaw)return;
    desired=key;desiredYaw=yaw;wake();
  }
  function idle(){pulse=null;request(null,0);}
  // Finish one plate's return before passing the effect to a different plate.
  function advancePlaque(dt){
    if(reduced){motionState.key=desired;motionState.yaw=0;motionState.glint=desired?1:0;return false;}
    const inPlace=motionState.key===desired;
    const response=1-Math.exp(-Math.min(dt,.15)*(inPlace&&desired?14:25));
    motionState.yaw=mix(motionState.yaw,inPlace?desiredYaw:0,response);
    motionState.glint=mix(motionState.glint,inPlace&&desired?1:0,response);
    if(!inPlace&&Math.abs(motionState.yaw)<.002&&motionState.glint<.022){
      motionState.key=desired;motionState.yaw=0;motionState.glint=0;
    }
    if(Math.abs(motionState.yaw-(motionState.key===desired?desiredYaw:0))<.00025)motionState.yaw=motionState.key===desired?desiredYaw:0;
    if(Math.abs(motionState.glint-(motionState.key===desired&&desired?1:0))<.004)motionState.glint=motionState.key===desired&&desired?1:0;
    return motionState.key!==desired||motionState.yaw!==desiredYaw||motionState.glint!==(desired?1:0);
  }
  function physicalHit(x,y){
    if(!geometry)return null;
    const rect=canvas.getBoundingClientRect();
    if(rect.width===0||rect.height===0||x<rect.left||x>rect.right||y<rect.top||y>rect.bottom)return null;
    const px=2*(x-rect.left)/rect.width-1,py=1-2*(y-rect.top)/rect.height;
    const {eye,forward,right,up,lens,models}=geometry;
    const dir=unit(add(forward,add(mul(right,px/lens[0]),mul(up,py/lens[1]))));
    let front=Infinity,hit=null;
    // Pick against the unperturbed glass (avoids mouse flipping at edges due to movement).
    for(const o of models){
      const c=C(o.yaw),s=S(o.yaw),inv=([u,v,w])=>[c*u-s*w,v,s*u+c*w];
      const from=inv(sub(eye,[o.x,DECK+o.h*.5,o.z])),ray=inv(dir);
      const h=[o.w*.485,o.h*.465,o.d*.5];
      let near=0,far=Infinity;
      for(let axis=0;axis<3;axis++){
        if(Math.abs(ray[axis])<1e-7){if(Math.abs(from[axis])>h[axis]){far=-1;break;}continue;}
        let a=(-h[axis]-from[axis])/ray[axis],b=(h[axis]-from[axis])/ray[axis];
        if(a>b)[a,b]=[b,a];near=Math.max(near,a);far=Math.min(far,b);
      }
      if(near<=far&&near<front){front=near;hit=o.name;}
    }
    return hit;
  }
  function updateHover(){
    if(!finished||!mouse||touch||orbit.dragging||orbit.returning)return;
    const key=physicalHit(mouse.x,mouse.y);
    if(key==='brand'){
      idle();
      if(!centerInside)inviteCenter();
      centerInside=true;
      return;
    }
    centerInside=false;
    if(reduced)setStill(false);
    if(!key){idle();return;}
    clearCenter();
    const o=geometry.models.find(p=>p.name===key);
    pulse=null;
    // Plate sides on the opposite end incline inward towards Financial Stream.
    request(key,radians(o.x<0?5.5:-5.5));
  }
  function fallback(reason){
    failed=true;orbit.cancel(true);cancelAnimationFrame(raf);raf=0;host.dataset.opticState=reason;
    host.removeAttribute('data-live');host.removeAttribute('data-optic-active');host.removeAttribute('data-optic-center');
  }
  function fit(){
    const r=stage.getBoundingClientRect();if(r.width<1||r.height<1)return;
    const cap=r.width<520?650:990,scale=Math.min(window.devicePixelRatio||1,1.65,cap/r.width);
    const w=Math.max(1,Math.round(r.width*scale)),h=Math.max(1,Math.round(r.height*scale));
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;dirty=true;wake();}
  }
  function frame(ms){
    raf=0;if(failed||!visible||document.hidden){last=0;return;}
    // Limit redundant frames on fast displays; use uncapped visible clock for the shot itself.
    if(last&&ms-last<24){wake();return;}
    const dt=last?Math.max(0,(ms-last)/1000):1/60;
    const oldElapsed=elapsed;
    if(last&&!finished)elapsed=Math.min(DURATION,elapsed+dt);
    last=ms;
    const angle=orbit.sample(ms);
    if(!geometry||dirty||elapsed!==oldElapsed||angle!==lastOrbit)geometry=stateAt(elapsed,angle);
    lastOrbit=angle;
    if(!finished&&elapsed===DURATION){finished=true;host.dataset.opticState='settled';updateHover();}
    if(pulse&&motionState.key===pulse.key){
      pulse.from??=ms;
      if(ms-pulse.from>=210)idle();
    }
    const moving=advancePlaque(dt);
    let state=geometry;
    const idx=motionState.key?geometry.models.findIndex(p=>p.name===motionState.key):-1;
    if(idx!==-1){
      const models=geometry.models.slice();const o=models[idx];
      models[idx]={...o,yaw:o.yaw+motionState.yaw};
      state={...geometry,models,sorted:geometry.sorted.map(p=>p.i===o.i?models[idx]:p)};
    }
    try{
      const centerLight=centerLightAt(ms);
      render({...state,centerLight});
      if(centerLight[1]>.0001&&finished)host.dataset.opticCenter=reduced?'still':'sweep';else host.removeAttribute('data-optic-center');
      if(first){first=false;host.dataset.live='';host.dataset.opticState=reduced?'reduced':finished?'settled':'intro';}
      if(motionState.key)host.dataset.opticActive=motionState.key;else host.removeAttribute('data-optic-active');
      dirty=false;
    }catch{fallback('poster');return;}
    if(!finished||moving||pulse||centerRun||orbit.returning)wake();else last=0;
  }
  function clearTouch(e,allowTap=false){
    if(!touch||touch.id!==e.pointerId)return;
    const t=touch,id=t.id;touch=null;
    if(allowTap&&!t.drag&&Math.hypot(e.clientX-t.x,e.clientY-t.y)<7&&physicalHit(e.clientX,e.clientY)===t.key){
      const o=geometry.models.find(p=>p.name===t.key);
      if(t.key==='brand')inviteCenter(reduced);
      else if(reduced){request(t.key===desired?null:t.key,0);}
      else{pulse={key:t.key,from:null};request(t.key,radians(o.x<0?4.1:-4.1));wake();}
    }else idle();
    if(stage.hasPointerCapture?.(id))stage.releasePointerCapture(id);
  }
  function down(e){
    orbit.down(e);
    if(!e.isPrimary){if(touch)clearTouch({pointerId:touch.id});else if(pulse)idle();return;}
    if(!finished||e.button!==0)return;
    const key=physicalHit(e.clientX,e.clientY);
    if(e.pointerType==='mouse'){
      centerMouseDown=key==='brand'?{id:e.pointerId,x:e.clientX,y:e.clientY}:null;
      return;
    }
    mouse=null;centerInside=false;
    if(key!=='brand')clearCenter();
    if(!reduced||!key||key==='brand')idle();
    if(key){touch={id:e.pointerId,x:e.clientX,y:e.clientY,key,drag:false};}
  }
  function up(e){
    if(orbit.end(e,true)){touch=null;mouse=null;centerMouseDown=null;return;}
    if(e.pointerType==='mouse'){
      const click=centerMouseDown;centerMouseDown=null;
      if(e.isPrimary&&click&&click.id===e.pointerId&&Math.hypot(e.clientX-click.x,e.clientY-click.y)<7&&physicalHit(e.clientX,e.clientY)==='brand'){
        inviteCenter();
      }
      return;
    }
    clearTouch(e,true);
  }
  function move(e){
    if(!e.isPrimary)return;
    if(orbit.move(e))return;
    if(e.pointerType==='mouse'){mouse={x:e.clientX,y:e.clientY};updateHover();return;}
    // Keep the original tap. Any non-tap gesture belongs to scroll, pinch or the camera.
    if(touch&&touch.id===e.pointerId&&Math.hypot(e.clientX-touch.x,e.clientY-touch.y)>=8){
      touch=null;idle();
    }
  }
  stage.addEventListener('click',e=>{if(orbit.click(e)){e.preventDefault();e.stopImmediatePropagation();}},true);
  window.addEventListener('pointerdown',e=>{if(!e.isPrimary&&orbit.candidate)orbit.cancel();},{capture:true,passive:true});
  window.addEventListener('blur',()=>{orbit.cancel(true);touch=mouse=null;centerMouseDown=null;idle();dirty=true;wake();});
  stage.addEventListener('pointerdown',down,{passive:true});
  stage.addEventListener('pointermove',move,{passive:true});
  stage.addEventListener('pointerup',up,{passive:true});
  for(const event of ['pointercancel','lostpointercapture'])
    stage.addEventListener(event,e=>{orbit.end(e);if(centerMouseDown?.id===e.pointerId)centerMouseDown=null;clearTouch(e);},{passive:true});
  stage.addEventListener('pointerleave',e=>{
    if(!orbit.dragging)orbit.end(e);
    if(e.pointerType==='mouse'){
      mouse=null;centerInside=false;centerMouseDown=null;
      if(reduced)setStill(false);
      if(!touch)idle();
    }else if(touch&&(!touch.drag||reduced)){clearTouch(e);}
  },{passive:true});
  if('ResizeObserver' in window)new ResizeObserver(fit).observe(stage);else window.addEventListener('resize',fit,{passive:true});
  if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{
    visible=e.isIntersecting;last=0;
    if(!visible){orbit.cancel(true);dirty=true;mouse=null;centerInside=false;centerMouseDown=null;if(touch)clearTouch({pointerId:touch.id});idle();clearCenter();}
    else wake();
  },{rootMargin:'20px'}).observe(host);
  document.addEventListener('visibilitychange',()=>{
    last=0;if(document.hidden){orbit.cancel(true);dirty=true;mouse=null;centerInside=false;centerMouseDown=null;if(touch)clearTouch({pointerId:touch.id});idle();clearCenter();}else wake();
  });
  desktopFinish.addEventListener?.('change',wake);
  motion.addEventListener?.('change',()=>{
    if(motion.matches&&!reduced){
      orbit.cancel(true);reduced=true;finished=true;elapsed=DURATION;last=0;pulse=null;centerRun=null;centerStill=centerInside;dirty=true;
      host.dataset.opticState='reduced';wake();
    }
  });
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback('context-lost');});
  fit();wake();

}
for(const host of document.querySelectorAll('[data-fs-optic]')){
 const start=()=>mount(host).catch(()=>{host.removeAttribute('data-live');host.dataset.opticState='poster';});
 if('IntersectionObserver' in window){let io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();start();}},{rootMargin:'140px'});io.observe(host);}else start();
}
