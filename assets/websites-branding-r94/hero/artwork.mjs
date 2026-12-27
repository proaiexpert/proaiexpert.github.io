const en=document.documentElement.lang==='en';
export const print=document.createElement('canvas'),mobile=document.createElement('canvas');
const W=1800,H=1070,cream='#f7e3bb',ink='#112e2b',copper='#c88953';
print.width=W;print.height=H;mobile.width=700;mobile.height=1460;
function line(c,x,y,x1,y1,color,w=1.6){
 c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.strokeStyle=color;c.lineWidth=w;c.stroke();
}
function title(c,s,x,y,size,color,weight=500,tracking=0,align='left',italic=false){
 c.font=italic?'italic '+size+'px "Times New Roman",serif':weight+' '+size+'px Studio,Arial';
 c.textAlign=align;c.fillStyle=color;c.letterSpacing=tracking+'px';c.fillText(s,x,y)
}
function fill(c,colors,x=1,y=1){
 const {width:w,height:h}=c.canvas,g=c.createLinearGradient(0,0,x*w,y*h);
 colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));c.fillStyle=g;c.fillRect(0,0,w,h);
}
function arc(c,x,y,r,ink,from=0,to=2*Math.PI,w=1.2){
 c.beginPath();c.arc(x,y,r,from,to);c.lineWidth=w;c.strokeStyle=ink;c.stroke()
}
function grain(ctx,amount){
 let seed=69;const cv=document.createElement('canvas');cv.width=224;cv.height=208;
 const c=cv.getContext('2d'),im=c.createImageData(cv.width,cv.height);
 for(let i=0;i<im.data.length;i+=4){seed=(Math.imul(1664525,seed)+1013904223)>>>0;im.data[i]=im.data[i+1]=im.data[i+2]=seed>>>24;im.data[i+3]=255}
 c.putImageData(im,0,0);ctx.save();ctx.globalAlpha=amount;ctx.globalCompositeOperation='soft-light';
 ctx.fillStyle=ctx.createPattern(cv,'repeat');ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height);ctx.restore()
}
function engrave(c,x,y,r,n,ink){
 c.save();c.translate(x,y);
 for(let j=0;j<n;j++){
  c.rotate(2*Math.PI/n);const a=Math.sin(j/n*Math.PI*6);
  line(c,(.36+.035*a)*r,0,(.98-.085*a)*r,0,ink,j%8===0?3.1:1.15)
 }
 c.restore()
}
function printPlate(){
 const c=print.getContext('2d');c.clearRect(0,0,W,H);
 fill(c,['#582a1c','#a85c35','#6b321f','#aa5d33','#43261e'],1,.42);
 // Dark stained paper with fine copper guilloché, registration marks and a blind rule.
 c.fillStyle='#112e2b';c.fillRect(0,0,720,H);
 c.fillStyle='#091f1d';c.fillRect(0,0,360,H);
 engrave(c,1237,543,643,418,'#f3c081b5');
 for(let j=0;j<15;j++)arc(c,1237,543,179+j*21.1,'#ffdc9157');
 for(const y of [43,50,169,906,1017,1024])line(c,45,y,1755,y,'#f1c584c9',y===50?3.3:1.6);
 title(c,'PROAI',56,129,42,cream,620,2);
 title(c,'EXPERT',405,129,42,cream,620,2);
 title(c,'TYPE STUDY',899,127,27,cream,600,2,'center');
 title(c,'Nº  01',1737,127,33,cream,540,2,'right');
 title(c,'P',40,806,758,'#e4ae6b',430,-26,'left',true);
 c.save();c.translate(651,799);c.rotate(-Math.PI/2);
 title(c,en?'The letterform':'Анатомия буквы',0,0,59,'#f6d3a2',470,-2);c.restore();
 arc(c,311,505,236,'#ffdb9f62',0,2*Math.PI,1.6);
 for(let y=0;y<3;y++)line(c,41,278+155*y,683,278+155*y,'#cda46865');
 title(c,'STUDIO',54,978,29,cream,580,3);title(c,'EDITION',406,978,29,cream,580,3);
 title(c,'PRINT   /   02',1737,978,30,cream,550,2,'right');grain(c,.36)
}
// One master for the two adaptive layouts. The cut follows the enamel die.
function specimen(c,x,y,k,outline){
 c.save();c.translate(x,y);c.scale(k,k);c.rotate(-.121);
 const die=new Path2D('M-161 193 L-161 -182 Q-161 -202 -141 -202 H11 C108 -202 162 -151 162 -64 C162 21 104 74 11 74 H-50 Q-61 74 -61 85 V141 Q-61 154 -73 160 L-147 200 Q-161 205 -161 193 Z M-61 -7 Q-61 2 -52 2 H6 C49 2 72 -22 72 -64 C72 -105 48 -130 6 -130 H-52 Q-61 -130 -61 -121 Z');
 const brass=c.createLinearGradient(-180,-170,155,210);
 ['#ab6633','#fdd896','#c68853','#fddba3','#845436'].forEach((col,i)=>brass.addColorStop(i/4,col));
 const jade=c.createLinearGradient(-125,-135,124,118);
 ['#123b36','#287060','#0b3934','#082825'].forEach((col,i)=>jade.addColorStop(i/3,col));
 c.lineJoin='round';
 for(let i=14;i>=1;i--){
  c.save();c.scale(1+i*.045,1+i*.045);c.globalAlpha=(15-i)*.027;
  c.strokeStyle=brass;c.lineWidth=i%4?.65:1.3;c.stroke(die);c.restore()
 }
 if(outline){c.restore();return}
 c.shadowColor='#00120edf';c.shadowOffsetY=16*k;c.shadowOffsetX=6*k;c.shadowBlur=k*18;
 for(let i=8;i>=0;i--){
  c.save();c.translate(i*5.6,2.2*i);c.rotate(i*.012);
  c.fillStyle=i===0?jade:i%3?'#122421':'#61311b';
  c.lineWidth=i===0?5:2.5;c.strokeStyle=brass;
  c.fill(die,'evenodd');c.stroke(die);c.restore();c.shadowColor='transparent';
 }
 for(let j=0;j<3;j++)line(c,-148,154-j*6,-119+j*6,139-j*3,cream,1.25);
 c.restore()
}
function layout(surface,narrow,outline=false){
 const c=surface.getContext('2d'),w=surface.width,h=surface.height;
 const margin=narrow?48:82,cy=narrow?176:99,x=narrow?328:1243,y=narrow?940:550;
 const metal='#ebbc87';
 fill(c,['#123b35','#082a27','#0a2424','#143d35'],.89,.47);
 const glow=c.createRadialGradient(x,y,0,x,y,narrow?445:770);
 glow.addColorStop(0,'#3f7762');glow.addColorStop(1,'#1a493d00');
 c.fillStyle=glow;c.fillRect(0,0,w,h);
 c.save();c.beginPath();c.rect(0,narrow?612:156,w,narrow?657:736);c.clip();
 specimen(c,x,y,narrow?1.135:1.57,outline);c.restore();
 if(narrow){
  title(c,'9:41',68,69,28,cream,660,0);
  c.fillStyle=cream;for(let i=0;i<4;i++)c.fillRect(533+i*11,65-4*i,7,6+i*4);
  c.fillRect(598,51,34,17);
 }
 title(c,'ProAI Expert',margin,cy+5,narrow?44:55,cream,655,-2);
 for(const v of [-21,-5])line(c,w-margin-74,cy+v,w-margin,cy+v,cream,4);
 line(c,margin,cy+53,w-margin,cy+53,'#e8d7b278',2);
 title(c,en?'01   /   Letter studies':'01   /   Коллекция литер',margin,narrow?313:284,narrow?28:35,metal,505,0);
 title(c,en?'Letter':'Форма',margin-8,narrow?457:529,narrow?135:182,cream,515,narrow?-8:-10);
 title(c,en?'forms.':'буквы.',margin-9,narrow?586:707,narrow?159:222,metal,460,narrow?-7:-9,'left',true);
 const baseline=narrow?1355:982,ax=narrow?606:637;
 line(c,margin,baseline-83,w-margin,baseline-83,'#e3c79970',2);
 title(c,en?'Studio collection':'Этюды студии',margin,baseline+13,narrow?35:43,cream,465,-1);
 arc(c,ax,baseline,narrow?43:47,metal,0,Math.PI*2,2.2);
 line(c,ax-18,baseline,ax+17,baseline,cream,3.5);line(c,ax+17,baseline,ax+4,baseline-14,cream,3.5);line(c,ax+17,baseline,ax+4,baseline+14,cream,3.5);
 if(narrow)line(c,247,1428,453,1428,cream,7);
 grain(c,.135)
}
export const backdrop=document.createElement('canvas');backdrop.width=W;backdrop.height=H;
export const keyboard=document.createElement('canvas');
function keys(){
 keyboard.width=1100;keyboard.height=606;
 const c=keyboard.getContext('2d');
 fill(c,['#473f38','#85786b','#574e45','#332e29'],.65,.88);
 const box=(x,y,w,h,r,ink)=>{c.fillStyle=ink;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
 box(88,30,924,346,20,'#392f27');
 for(let row=0;row<6;row++){
  const columns=[15,14,14,13,12,8][row],space=row===5?5:1;
  const unit=900/(columns+space-1);
  let x=100;
  for(let i=0;i<columns;i++){
   const w=unit*(row===5&&i===3?space:1);
   box(x,39+55*row,w-6,50,7,'#958071');box(x,38+55*row,w-6,48,7,'#151617');
   if(w<110)box(x+w*.32,55+55*row,9,3,1,'#988d7c');
   x+=w;
  }
 }
 for(let i=0;i<2;i++)for(let v=0;v<35;v++)for(let j=0;j<5;j++)box(26+9*j+1006*i,46+v*9,4,4,2,'#251f1b');
 box(348,394,404,182,16,'#302923');box(351,397,398,176,15,'#675e55');
 grain(c,.23)
}
export function refresh(){printPlate();layout(backdrop,false,true);layout(mobile,true);keys()}


