const {chromium,webkit}=require("playwright"),fs=require("node:fs");
const dir="evidence",sel="#selected-thinking-r2",lang=process.env.LOCALE,width=Number(process.env.WIDTH),height=width===1440?900:844;
const route=lang==="en"?"/":"/ru/",url="https://home-insights-r1-preview.proaiexpert-github-io.pages.dev"+route;
fs.mkdirSync(dir,{recursive:true});
const report={lang,width,checks:{},errors:[]};
function check(k,v){report.checks[k]=!!v;if(!v)report.errors.push(k)}
async function waitForVersion(p){for(let i=0;i<12;i++){const r=await p.goto(url,{waitUntil:"domcontentloaded",timeout:60000});if(r?.status()===200&&await p.locator('script[src*="signature-editorial-r14"]').count())return;await p.waitForTimeout(3000)}throw Error("R1.4 preview unavailable")}
async function scroll(p,target,offset){await p.evaluate(({target,offset})=>{const el=document.querySelector(target);const y=scrollY+el.getBoundingClientRect().top-offset;window.scrollTo({top:y,behavior:"instant"})},{target,offset})}
const pause=(p,n)=>p.waitForTimeout(n);
(async()=>{
const engine=width===1440?chromium:webkit,b=await engine.launch();
const ctx=await b.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:width!==1440,hasTouch:width!==1440,reducedMotion:"no-preference",recordVideo:{dir:dir+"/scroll",size:{width,height}}});
const p=await ctx.newPage();
try{
 await p.addInitScript(()=>{window.r14Motion=[];const original=Element.prototype.animate;Element.prototype.animate=function(frames,options){const a=original.call(this,frames,options),el=this.closest("#selected-thinking-r2 [data-st-r14-state]");if(el){const r=el.getBoundingClientRect(),record=[...el.closest("section").querySelectorAll("article")].indexOf(el.closest("article"))+1;const event={record,type:this.tagName,top:r.top,bottom:r.bottom,viewport:innerHeight,frames:frames,duration:options.duration,start:performance.now(),end:null};window.r14Motion.push(event);a.finished.then(()=>event.end=performance.now(),()=>event.cancel=true)}return a;};});
 await waitForVersion(p);
 await p.evaluate(async(sel)=>{await document.fonts.ready;await Promise.all([...document.querySelectorAll(sel+" img")].map(i=>{i.loading="eager";return i.decode()}))},sel);
 await scroll(p,sel,height+80);await pause(p,600);
 report.before=await p.evaluate(sel=>[...document.querySelectorAll(sel+" [data-st-r14-state]")].map(e=>e.dataset.stR14State),sel);
 check("initial-pending",report.before.length===6&&report.before.every(x=>x==="pending"));
 // Real scroll events at a reading pace, from before section to its end.
 const length=await p.locator(sel).evaluate(s=>s.offsetHeight);
 const step=width===1440?110:85;
 for(let n=0;n<Math.ceil((length+height+180)/step);n++){
  await p.evaluate(step=>window.scrollBy({top:step,behavior:"instant"}),step);await pause(p,155);
 }
 await pause(p,1300);
 report.motion=await p.evaluate(()=>window.r14Motion);
 report.states=await p.evaluate(sel=>[...document.querySelectorAll(sel+" [data-st-r14-state]")].map(e=>e.dataset.stR14State),sel);
 check("six-native-starts",report.motion.length===6);
 check("six-native-finishes",report.motion.length===6&&report.motion.every(e=>e.end!==null&&!e.cancel));
 check("visible-at-start",report.motion.every(e=>Math.min(e.bottom,e.viewport-38)-Math.max(e.top,90)>=Math.min((e.bottom-e.top)*.36,105)-2));
 check("aperture-not-fade",report.motion.filter(e=>e.type==="IMG").length===3&&report.motion.filter(e=>e.type==="IMG").every(e=>e.frames[0].clipPath.includes("14%")));
 check("rest",report.states.length===6&&report.states.every(x=>x==="rest"));
 if(width!==1440){const a=report.motion.filter(e=>e.type==="IMG");check("mobile-order",a.map(e=>e.record).join(",")==="1,2,3")}
 report.layout=await p.evaluate(sel=>{const s=document.querySelector(sel);return{height:s.offsetHeight,overflow:s.scrollWidth-s.clientWidth,coverWidths:[...s.querySelectorAll(".st-r2__cover")].map(e=>Math.round(e.getBoundingClientRect().width)),imageFit:[...s.querySelectorAll("img")].map(e=>getComputedStyle(e).objectFit),cta:[...s.querySelectorAll(".st-r2__read,.st-r2__support-read,.st-r2__close a")].map(e=>e.getBoundingClientRect().height),textOverflow:[...s.querySelectorAll("h2,h3,p,a")].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+2).map(e=>e.className||e.tagName)}},sel);
 check("layout",report.layout.overflow<=1&&!report.layout.textOverflow.length&&report.layout.cta.every(x=>x>=44)&&report.layout.imageFit.every(x=>x==="contain"));
 if(width===1440)check("large-secondary-covers",report.layout.coverWidths.slice(1).every(x=>x>=500));
 await scroll(p,sel,105);await pause(p,500);
 await p.screenshot({path:dir+"/entry.png",timeout:30000});
 const clip=await p.locator(sel).evaluate(s=>{const r=s.getBoundingClientRect();return{x:Math.floor(r.left+scrollX),y:Math.floor(r.top+scrollY),width:Math.floor(r.width),height:Math.floor(r.height)}});
 await p.screenshot({path:dir+"/editorial.png",fullPage:true,clip,style:".site-header,.skip-link{visibility:hidden!important}",timeout:45000});
 await scroll(p,sel+" .st-r2__supports",110);await pause(p,500);await p.screenshot({path:dir+"/secondary.png",timeout:30000});
}catch(e){report.errors.push(String(e))}
finally{await ctx.close()}
const reduced=await b.newContext({viewport:{width,height},isMobile:width!==1440,hasTouch:width!==1440,reducedMotion:"reduce"});
try{const q=await reduced.newPage();await q.goto(url+sel,{waitUntil:"domcontentloaded",timeout:60000});await pause(q,1600);
 report.anchor=await q.evaluate(sel=>{const s=document.querySelector(sel),t=s.querySelector("h2").getBoundingClientRect(),c=s.querySelector(".st-r2__cover").getBoundingClientRect(),h=document.querySelector("[data-site-header]").getBoundingClientRect();return{title:t.top,cover:c.top,header:Math.max(0,h.bottom),states:[...s.querySelectorAll("[data-st-r14-state]")].map(e=>e.dataset.stR14State),animations:s.getAnimations({subtree:true}).length}},sel);
 check("anchor",report.anchor.title>=report.anchor.header-2&&report.anchor.title<height&&report.anchor.cover>=report.anchor.header-2);
 check("reduced-motion",report.anchor.states.length===6&&report.anchor.states.every(x=>x==="rest")&&report.anchor.animations===0);
}catch(e){report.errors.push("reduced "+String(e))}
await reduced.close();await b.close();
fs.writeFileSync(dir+"/report.json",JSON.stringify(report,null,2));console.log(JSON.stringify(report));if(report.errors.length)process.exitCode=1;
})().catch(e=>{console.error(e);fs.writeFileSync(dir+"/report.json",JSON.stringify({...report,fatal:String(e)},null,2));process.exitCode=1});
