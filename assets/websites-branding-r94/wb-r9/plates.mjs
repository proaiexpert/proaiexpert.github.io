// Original engraved artwork. These same plates are readable without a GPU.
const tau=Math.PI*2, paper='#faedd6',jade='#123d36', copper='#edb886';
function studio(canvas,w,h){
 canvas.width=w;canvas.height=h;
 const c=canvas.getContext('2d');
 function gradient(colors,x=0,y=0,r=w,b=h){
  const g=c.createLinearGradient(x,y,r,b);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g
 }
 function text(str,x,y,size,ink,style='500',max=w){
  c.font=style+' '+size+'px '+(style==='italic'||style==='normal'?'Georgia, "Times New Roman", serif':'Studio, Arial, sans-serif');
  c.fillStyle=ink;c.fillText(str,x,y,max);
 }
 function line(x,y,r,b,ink,weight=2){
  c.strokeStyle=ink;c.lineWidth=weight;c.beginPath();c.moveTo(x,y);c.lineTo(r,b);c.stroke()
 }
 function rect(x,y,width,height,color){c.fillStyle=color;c.fillRect(x,y,width,height)}
 function ring(x,y,r,col,weight=0){
  c.beginPath();c.arc(x,y,r,0,tau);
  if(weight){c.lineWidth=weight;c.strokeStyle=col;c.stroke()}else{c.fillStyle=col;c.fill()}
 }
 function grain(){
  const sample=document.createElement('canvas');sample.width=sample.height=137;
  const sc=sample.getContext('2d'),noise=sc.createImageData(137,137);
  let seed=3884;
  for(let n=0;n<noise.data.length;n+=4){
   seed=(1664525*seed+1013904223)>>>0;
   noise.data[n]=noise.data[n+1]=noise.data[n+2]=seed>>>24;noise.data[n+3]=18;
  }
  sc.putImageData(noise,0,0);c.globalCompositeOperation='soft-light';
  rect(0,0,w,h,c.createPattern(sample,'repeat'));c.globalCompositeOperation='source-over'
 }
 return {c,gradient,text,line,rect,ring,grain};
}
export function edition(canvas,index,{en}){
 const {c,gradient,text,line,rect,ring,sun,grain}=studio(canvas,1320,820);
 const wire=index===1,cal=index===2, ink=wire?jade:paper, metal=wire?'#82442d':copper;
 rect(0,0,1320,820,gradient(wire?['#edddbf','#fff9e9','#ddcdb0']:['#092724','#22564c','#082e2b','#072323']));
 if(wire){
  for(let i=0;i<1320;i+=41)line(i,0,i,820,'#202f2926',1.2);
  for(let i=0;i<820;i+=41)line(0,i,1320,i,'#202f2926',1.2)
 }
 c.strokeStyle=wire?'#3e5d4e77':'#f7d2a06e';c.lineWidth=2;c.strokeRect(26,26,1268,768);
 text('ProAI',86,115,54,ink,'normal');
 text('EXPERT',256,112,21,ink);
 for(let i=0;i<3;i++)line(736+i*148,96,823+i*148,96,metal,5);
 for(let i=0;i<2;i++)line(1160,90+i*14,1230,90+i*14,ink,4);
 line(85,158,1230,158,wire?'#24504891':'#efc9a287',2);
 if(cal){
  text(en?'Bookings':'Запись',80,282,91,paper,'normal',545);
  const days=[en?'M':'П',en?'T':'В',en?'W':'С',en?'T':'Ч',en?'F':'П',en?'S':'С',en?'S':'В'];
  c.textAlign='center';
  for(let i=0;i<28;i++){
   const x=113+(i%7)*74,y=361+Math.floor(i/7)*66;
   if(i===20)ring(x,y-13,32,copper);
   text(i<7?days[i]:String(i-6),x,y,i<7?26:36,i<7?copper:i===20?jade:paper)
  }
  c.textAlign='left';text('10:10',82,727,74,copper,'normal');
  line(285,702,307,724,paper,6);line(305,724,353,672,paper,6)
 }else{
  if(wire){
   for(let i of [87,578])line(i,178,i,747,'#7d462c75');
   for(let i of [220,518,580,640,716])line(44,i,655,i,'#7d462c75');
   c.strokeStyle='#1f433b';c.lineWidth=3;c.font='italic 405px "Times New Roman",serif';c.strokeText('Aa',104,518,449);
   c.strokeRect(88,639,310,77);line(88,639,398,716,'#80412699');line(398,639,88,716,'#80412699');
  }else{
   text('Aa',98,531,427,gradient(['#f7d6a4','#fff0d3','#e8ae76'],100,205,503,534),'italic',443);
   text(en?'Visual identity':'Айдентика',96,704,49,paper,'500',345);
   line(483,689,568,689,copper,4);line(541,662,568,689,copper,4);line(541,716,568,689,copper,4)
  }
  line(88,578,573,578,metal)
 }
 for(let i=0;i<16;i++)ring(941,468,245+i*4,wire?'#16393244':'#efc79052',1.3);
 if(wire){
  line(615,468,1280,468,'#2a594d83');line(941,160,941,779,'#2a594d83');
  for(let i=0;i<28;i++){
   const a=tau*i/28;line(941,468,941+Math.cos(a)*251,468+Math.sin(a)*251,'#32625172')
  }
 }
 flatDial(canvas,index);grain()
}
export function flatDial(canvas,i){
 const c=canvas.getContext('2d');c.save();c.translate(941,468);
 for(let n=0;n<48;n++){
  c.rotate(tau/48);c.fillStyle=n%4?'#ce8856':'#ffe4be';c.fillRect(-8,i===2?-259:-257,14,i===2?32:175)
 }
 if(i===2){
  c.beginPath();c.moveTo(-108,-65);c.lineTo(0,0);c.lineTo(149,-88);c.strokeStyle='#ffe3bc';c.lineWidth=16;c.stroke()
 }
 c.restore()
}
export function impression(canvas,index,{en,logo,model,image}){
 const {c,gradient,text,line,rect,ring,grain}=studio(canvas,1560,910);
 const front=index===0, reply=index===2;
 const ground=front?['#f7e8ce','#ebc59a','#fff1d7','#dba673']:['#062123','#1b574a','#063830','#081f20'];
 const ink=front?jade:paper,metal=front?'#824524':copper, hair=front?'#83472991':'#eab47b8f';
 rect(0,0,1560,910,gradient(ground,0,0,1500,550));
 c.strokeStyle=hair;c.lineWidth=2;c.strokeRect(25,25,1510,860);c.strokeRect(33,33,1494,844);
 // Border engraving follows the press from the catalogue to the stock check.
 for(let j=0;j<42;j++){
  c.beginPath();c.moveTo(56+j*1.8,34);
  c.bezierCurveTo(28+j*6,380,250-j*6,470,95+j*1.3,877);
  c.strokeStyle=hair;c.lineWidth=.95;c.stroke()
 }
 const x=214;
 text(front?logo:reply?(en?'Reply':'Ответ'):'CRM',x,184,front?105:86,ink,front?'italic':'normal',505);
 line(x,239,712,239,hair);
 text(model,x-4,458,175,ink,'normal',510);
 text(en?'6 pieces':'6 шт.',x+5,556,63,ink,'500');
 line(x,622,712,622,hair);
 text(front?(en?'Check stock':'Есть в наличии?'):reply?(en?'In stock':'В наличии'):(en?'In review':'На проверке'),x+2,729,55,metal,'500',495);
 const cx=1110,cy=453;
 if(front){
  for(let i=0;i<34;i++){
   const r=191+i*5.1;
   c.beginPath();c.arc(cx,438,r,Math.PI,2*Math.PI);c.lineTo(cx+r,785);c.lineTo(cx-r,785);c.lineTo(cx-r,438);
   c.strokeStyle=i%5===0?'#ae6336bc':'#b36c4082';c.lineWidth=i%5===0?3:1.5;c.stroke()
  }
  c.save();c.translate(cx,792);c.scale(1,.15);
  const shadow=c.createRadialGradient(0,0,0,0,0,343);
  shadow.addColorStop(0,'#281702cf');shadow.addColorStop(1,'#64341200');ring(0,0,345,shadow);c.restore();
  if(image?.naturalWidth){
   c.save();c.shadowColor='#4d1d0869';c.shadowBlur=44;c.shadowOffsetX=29;c.shadowOffsetY=12;
   c.drawImage(image,cx-397,49,794,794);c.restore();
  }
 }else{
  c.save();c.translate(cx,cy);
  for(let i=0;i<72;i++){
   c.rotate(tau/72);c.beginPath();c.ellipse(29,0,340,157,0,0,tau);
   c.lineWidth=1.45;c.strokeStyle='#ebb77994';c.stroke()
  }
  if(reply){
   const alloy=gradient(['#74401c','#f6c28b','#fff0c6','#b66b39','#ffd6ad','#b56130'],-205,-173,255,150);
   c.shadowColor='#020e11bd';c.shadowBlur=40;c.shadowOffsetY=28;ring(0,0,259,alloy);
   c.shadowColor='transparent';ring(0,0,245,'#874424',4);
   for(let i=0;i<132;i++){c.rotate(tau/132);line(0,-229,0,-241,'#713617',3)}
   ring(0,0,221,'#8d4c2b',5);ring(0,0,202,'#143f36');ring(0,0,182,alloy,3);
   c.lineJoin='round';c.lineCap='round';c.beginPath();c.moveTo(-95,-1);c.lineTo(-21,70);c.lineTo(105,-72);
   c.lineWidth=32;c.strokeStyle=alloy;c.stroke()
  }else{
   ring(0,0,135,'#123e39');ring(0,0,129,copper,3);
   text('06',-78,49,148,paper,'italic')
  }
  c.restore()
 }
 grain()
}
