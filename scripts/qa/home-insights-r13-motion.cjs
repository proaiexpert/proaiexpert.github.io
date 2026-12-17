const {chromium,webkit}=require("playwright");
const fs=require("node:fs"),assert=require("node:assert/strict");
const dir="evidence",sel="#selected-thinking-r2",lang=process.env.LOCALE,width=Number(process.env.WIDTH),height=width===1440?900:width===390?844:700;
const route=lang==="en"?"/":"/ru/",url="https://home-insights-r1-preview.proaiexpert-github-io.pages.dev"+route;
fs.mkdirSync(dir,{recursive:true});
const result={lang,width,checks:{},errors:[]};
const check=(k,v)=>{result.checks[k]=Boolean(v);if(!v)result.errors.push(k)};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const selectors=[".st-r2__lead .st-r2__cover",".st-r2__lead-content",".st-r2__support-record:nth-child(1) .st-r2__cover",".st-r2__support-record:nth-child(1) .st-r2__support-content",".st-r2__support-record:nth-child(2) .st-r2__cover",".st-r2__support-record:nth-child(2) .st-r2__support-content"];
async function place(p,selector,offset){
 for(let i=0;i<5;i++){
  const delta=await p.evaluate(({s,y})=>{const r=document.querySelector(s).getBoundingClientRect();window.scrollTo({top:scrollY+r.top-y,behavior:"instant"});return r.top-y},{s:selector,y:offset});
  await p.waitForTimeout(220);if(Math.abs(delta)<3)break;
 }
}
async function snap(p,name){try{await p.screenshot({path:dir+"/"+name+".png",timeout:45000})}catch(e){result.errors.push("capture "+name+": "+String(e))}}
(async()=>{
 const engine=width===1440?chromium:webkit,browser=await engine.launch();
 const ctx=await browser.newContext({viewport:{width,height},isMobile:width!==1440,hasTouch:width!==1440,deviceScaleFactor:1,reducedMotion:"no-preference",recordVideo:width===320?undefined:{dir:dir+"/motion",size:{width,height}}});
 const p=await ctx.newPage();
 try{
  await p.addInitScript(()=>{window.stMotion=[];document.addEventListener("animationstart",e=>{const a=e.target;if(!a.closest?.("#selected-thinking-r2")||!/^st-r13-(cover|copy)$/.test(e.animationName))return;const r=a.getBoundingClientRect();window.stMotion.push({type:"start",name:e.animationName,record:[...a.closest("section").querySelectorAll("article")].indexOf(a.closest("article"))+1,top:r.top,bottom:r.bottom,viewport:innerHeight,t:performance.now()})});document.addEventListener("animationend",e=>{if(e.target.closest?.("#selected-thinking-r2")&&/^st-r13-(cover|copy)$/.test(e.animationName))window.stMotion.push({type:"end",name:e.animationName,record:[...e.target.closest("section").querySelectorAll("article")].indexOf(e.target.closest("article"))+1,t:performance.now()})});});
  const res=await p.goto(url,{waitUntil:"domcontentloaded",timeout:60000});check("http200",res?.status()===200);
  await p.evaluate(async(sel)=>{await document.fonts.ready;await Promise.all([...document.querySelectorAll(sel+" img")].map(i=>{i.loading="eager";return i.decode()}));},sel);
  check("exact-version",await p.evaluate(()=>document.querySelector('link[href*="editorial-aperture-r13"]')&&document.querySelector('script[src*="signature-editorial-r13"]')?true:false));
  await place(p,sel,height+50);
  const before=await p.evaluate(sel=>[...document.querySelectorAll(sel+" [data-st-r13-state]")].map(e=>e.dataset.stR13State),sel);
  result.before=before;check("fresh-pending",before.length===6&&before.every(x=>x==="pending"));
  await place(p,sel,100);await snap(p,"01-section-entry");
  // Scroll each artwork and its copy to the reading area; capture a real early frame.
  for(let i=0;i<selectors.length;i++){
   const q=sel+" "+selectors[i];await place(p,q,Math.round(height*.29));
   try{await p.waitForFunction(q=>document.querySelector(q)?.dataset.stR13State!=="pending",q,{timeout:5000})}catch(e){result.errors.push("trigger "+i+": "+String(e))}
   if(i%2===0)await snap(p,"02-record-"+(i/2+1));
   await p.waitForTimeout(1050);
  }
  result.motion=await p.evaluate(()=>window.stMotion);
  result.states=await p.evaluate(sel=>[...document.querySelectorAll(sel+" [data-st-r13-state]")].map(e=>e.dataset.stR13State),sel);
  check("six-starts",result.motion.filter(e=>e.type==="start").length===6);
  check("six-ends",result.motion.filter(e=>e.type==="end").length===6);
  check("visible-at-start",result.motion.filter(e=>e.type==="start").every(e=>e.bottom>90&&e.top<e.viewport));
  check("one-shot-rest",result.states.length===6&&result.states.every(s=>s==="rest"));
  if(width!==1440){
   const starts=result.motion.filter(e=>e.type==="start");
   check("mobile-record-order",starts.length===6&&[1,2,3].every(n=>starts.findIndex(e=>e.record===n)>=0)&&starts.findIndex(e=>e.record===1)<starts.findIndex(e=>e.record===2)&&starts.findIndex(e=>e.record===2)<starts.findIndex(e=>e.record===3));
  }
  result.layout=await p.evaluate(sel=>{const s=document.querySelector(sel);return{height:Math.round(s.getBoundingClientRect().height),overflow:s.scrollWidth-s.clientWidth,coverWidths:[...s.querySelectorAll("img")].map(i=>Math.round(i.getBoundingClientRect().width)),images:[...s.querySelectorAll("img")].map(i=>({width:i.naturalWidth,fit:getComputedStyle(i).objectFit})),closingFont:getComputedStyle(s.querySelector(".st-r2__close p")).fontSize,links:[...s.querySelectorAll("a")].map(a=>a.getAttribute("href")),cta:[...s.querySelectorAll(".st-r2__read,.st-r2__support-read,.st-r2__close a")].map(a=>a.getBoundingClientRect().height),titles:[...s.querySelectorAll("h2,h3")].map(e=>e.textContent),textOverflow:[...s.querySelectorAll("h2,h3,p,a")].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+2).map(e=>e.className||e.tagName)}},sel);
  check("layout",result.layout.overflow<=1&&result.layout.textOverflow.length===0&&result.layout.images.length===3&&result.layout.images.every(i=>i.width>0&&i.fit==="contain")&&result.layout.cta.every(x=>x>=44)&&parseFloat(result.layout.closingFont)>=16);
  await place(p,sel,100);await p.waitForTimeout(300);
  const clip=await p.evaluate(sel=>{const r=document.querySelector(sel).getBoundingClientRect();return{x:Math.floor(r.left+scrollX),y:Math.floor(r.top+scrollY),width:Math.floor(r.width),height:Math.floor(r.height)}},sel);
  try{await p.screenshot({path:dir+"/03-editorial-rest.png",fullPage:true,clip,style:".site-header,.skip-link{visibility:hidden!important}",timeout:45000})}catch(e){result.errors.push("editorial crop: "+String(e))}
  // Actual anchor from fresh document, normal state, before any focus testing.
  await p.goto("about:blank");await p.goto(url+sel,{waitUntil:"domcontentloaded",timeout:60000});await p.waitForTimeout(1800);
  result.anchor=await p.evaluate(sel=>{const s=document.querySelector(sel),h=document.querySelector("[data-site-header]").getBoundingClientRect(),t=s.querySelector("h2").getBoundingClientRect(),c=s.querySelector(".st-r2__cover").getBoundingClientRect();return{header:Math.max(0,h.bottom),title:t.top,cover:c.top,active:document.activeElement?.className}},sel);
  check("anchor-clear",result.anchor.title>=result.anchor.header-2&&result.anchor.title<height&&result.anchor.cover>=result.anchor.header-2&&!String(result.anchor.active).includes("skip-link"));await snap(p,"04-anchor");
  await place(p,sel+" .st-r2__lead .st-r2__cover",110);await p.waitForTimeout(500);result.cover=await p.evaluate(sel=>{const c=document.querySelector(sel+" .st-r2__cover"),r=c.getBoundingClientRect(),h=document.querySelector("[data-site-header]").getBoundingClientRect();return{top:r.top,header:Math.max(h.bottom,0),hit:c.contains(document.elementFromPoint(r.left+r.width/2,r.top+8))}},sel);check("cover-clear",result.cover.top>=result.cover.header-2&&result.cover.hit);await snap(p,"05-cover");
 }catch(e){result.errors.push(String(e))}
 finally{await ctx.close()}
 // Keyboard and reduced-motion checks separately, no focus pollution of screenshots.
 const reduced=await browser.newContext({viewport:{width,height},isMobile:width!==1440,hasTouch:width!==1440,reducedMotion:"reduce"});
 const k=await reduced.newPage();
 try{await k.goto(url,{waitUntil:"domcontentloaded",timeout:60000});await k.keyboard.press("Tab");await k.waitForTimeout(500);result.keyboard=await k.evaluate(()=>{const a=document.querySelector(".skip-link"),r=a.getBoundingClientRect();return{focused:document.activeElement===a,visible:r.top>=0&&r.bottom>0&&r.top<innerHeight,href:a.getAttribute("href")}});check("skip-link",result.keyboard.focused&&result.keyboard.visible&&result.keyboard.href==="#main-content");await place(k,sel,100);check("reduced-motion",await k.evaluate(sel=>[...document.querySelectorAll(sel+" [data-st-r13-state]")].length===6&&[...document.querySelectorAll(sel+" [data-st-r13-state]")].every(e=>e.dataset.stR13State==="rest"&&getComputedStyle(e).animationName==="none"&&getComputedStyle(e).opacity==="1"),sel))}catch(e){result.errors.push("keyboard/reduced "+String(e))}
 await reduced.close();await browser.close();fs.writeFileSync(dir+"/report.json",JSON.stringify(result,null,2));console.log(JSON.stringify(result));if(result.errors.length)process.exitCode=1;
})().catch(e=>{console.error(e);fs.writeFileSync(dir+"/report.json",JSON.stringify({...result,fatal:String(e)},null,2));process.exitCode=1});
