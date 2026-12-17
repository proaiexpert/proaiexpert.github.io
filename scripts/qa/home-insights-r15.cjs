const {chromium,webkit}=require("playwright"),fs=require("node:fs");
const dir="evidence",sel="#selected-thinking-r2",lang=process.env.LOCALE,width=+process.env.WIDTH,height=+process.env.HEIGHT,portrait=width<height,record=width===390||width===1440;
const route=lang==="en"?"/":"/ru/",base="https://b4cb3922.proaiexpert-github-io.pages.dev"+route,url="https://home-insights-r1-preview.proaiexpert-github-io.pages.dev"+route;
fs.mkdirSync(dir,{recursive:true});const report={lang,width,height,checks:{},errors:[]};
function check(k,v){report.checks[k]=!!v;if(!v)report.errors.push(k)}
const pause=(p,n)=>p.waitForTimeout(n);
async function go(p,u,version){for(let i=0;i<10;i++){const response=await p.goto(u,{waitUntil:"domcontentloaded",timeout:60000});if(response?.status()===200&&await p.locator('script[src*="signature-editorial-'+version+'"]').count())return;await pause(p,3000)}throw Error("preview version unavailable: "+version)}
async function settle(p){await p.evaluate(async(sel)=>{await document.fonts.ready;await Promise.all([...document.querySelectorAll(sel+" img")].map(i=>{i.loading="eager";return i.decode()}))},sel)}
async function place(p,q,offset){for(let i=0;i<4;i++){await p.evaluate(({q,offset})=>{const e=document.querySelector(q);window.scrollTo({top:scrollY+e.getBoundingClientRect().top-offset,behavior:"instant"})},{q,offset});await pause(p,200)}}
async function geometry(p){return p.locator(sel).evaluate(s=>{const a=s.getBoundingClientRect();const rect=e=>{const r=e.getBoundingClientRect();return [r.x-a.x,r.y-a.y,r.width,r.height].map(x=>Math.round(x*10)/10)};const box=q=>rect(s.querySelector(q));const font=q=>parseFloat(getComputedStyle(s.querySelector(q)).fontSize);const visible=q=>{const e=s.querySelector(q);return !!e&&getComputedStyle(e).display!=="none"&&e.getBoundingClientRect().height>0};return {height:Math.round(a.height),header:box(".st-r2__header"),lead:box(".st-r2__lead"),supports:box(".st-r2__supports"),covers:[...s.querySelectorAll(".st-r2__cover")].map(rect),heading:font("h2"),leadTitle:font(".st-r2__lead-title"),supportTitle:font(".st-r2__support-record h3"),portraitLabel:visible(".st-r15__portrait-label"),featured:visible(".st-r15__featured"),featuredBeforeCover:visible(".st-r15__featured")&&s.querySelector(".st-r15__featured").getBoundingClientRect().bottom<=s.querySelector(".st-r2__cover").getBoundingClientRect().top,more:visible(".st-r15__further"),overflow:s.scrollWidth-s.clientWidth,textOverflow:[...s.querySelectorAll("h2,h3,p,a")].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+2).map(e=>e.className||e.tagName),links:[...s.querySelectorAll("a")].map(a=>a.getAttribute("href")),cta:[...s.querySelectorAll(".st-r2__read,.st-r2__support-read,.st-r2__close a")].map(e=>e.getBoundingClientRect().height)}})}
async function crop(p,name){await place(p,sel,105);await pause(p,250);const clip=await p.locator(sel).evaluate(s=>{const r=s.getBoundingClientRect();return{x:Math.floor(r.left+scrollX),y:Math.floor(r.top+scrollY),width:Math.floor(r.width),height:Math.floor(r.height)}});await p.screenshot({path:dir+"/"+name+".png",fullPage:true,clip,style:".site-header,.skip-link{visibility:hidden!important}",timeout:45000})}
(async()=>{
const engine=width===1440?chromium:webkit,b=await engine.launch();
const opts={viewport:{width,height},deviceScaleFactor:1,isMobile:width!==1440,hasTouch:width!==1440};
const reduced=await b.newContext({...opts,reducedMotion:"reduce"});const q=await reduced.newPage();
try{
 await go(q,base,"r14");await settle(q);report.baseline=await geometry(q);
 if(portrait)await crop(q,"before");
 await go(q,url,"r15");await settle(q);report.layout=await geometry(q);await crop(q,"after");
 const a=report.baseline,c=report.layout;
 check("links-unchanged",JSON.stringify(a.links)===JSON.stringify(c.links));
 check("no-overflow",c.overflow<=1&&!c.textOverflow.length&&c.cta.every(x=>x>=44));
 check("reduced-motion",await q.locator(sel).evaluate(s=>[...s.querySelectorAll("[data-st-r14-state]")].length===6&&[...s.querySelectorAll("[data-st-r14-state]")].every(e=>e.dataset.stR14State==="rest")&&s.getAnimations({subtree:true}).length===0));
 if(portrait){check("portrait-hierarchy",c.portraitLabel&&c.featured&&c.featuredBeforeCover&&c.more&&c.heading>c.leadTitle&&c.leadTitle>c.supportTitle&&c.covers[1][2]<c.covers[0][2]*.9&&c.covers[2][2]<c.covers[0][2]*.9)}
 else{const key=["height","header","lead","supports","covers","heading","leadTitle","supportTitle"];check("wide-layout-unchanged",key.every(k=>JSON.stringify(a[k])===JSON.stringify(c[k]))&&!c.portraitLabel&&!c.featured&&!c.more)}
}catch(e){report.errors.push("geometry: "+String(e))}
await reduced.close();
const ctx=await b.newContext({...opts,reducedMotion:"no-preference",recordVideo:record?{dir:dir+"/scroll",size:{width,height}}:undefined});const p=await ctx.newPage();
try{
 await p.addInitScript(()=>{window.r15Motion=[];window.r15Light=[];const original=Element.prototype.animate;Element.prototype.animate=function(frames,options){const a=original.call(this,frames,options),el=this.closest("#selected-thinking-r2 [data-st-r14-state]");if(el){const r=el.getBoundingClientRect(),event={type:this.tagName,duration:options.duration,top:r.top,bottom:r.bottom,viewport:innerHeight,start:performance.now(),end:null};window.r15Motion.push(event);a.finished.then(()=>event.end=performance.now(),()=>event.cancel=true)}return a;};for(const event of ["animationstart","animationend","animationcancel"])document.addEventListener(event,e=>{if(e.animationName==="st-r14-light"&&e.target.closest("#selected-thinking-r2"))window.r15Light.push({event,elapsed:e.elapsedTime,record:[...e.target.closest("section").querySelectorAll("article")].indexOf(e.target.closest("article"))+1,t:performance.now()})});});
 await go(p,url,"r15");await settle(p);await place(p,sel,height+70);await pause(p,400);
 const pending=await p.locator(sel).evaluate(s=>[...s.querySelectorAll("[data-st-r14-state]")].map(e=>e.dataset.stR14State));check("fresh-pending",pending.length===6&&pending.every(x=>x==="pending"));
 // Traverse at reading speed, with time to see each light wave, no animation disabling.
 const length=await p.locator(sel).evaluate(s=>s.offsetHeight),step=width===1440?90:65;
 for(let n=0;n<Math.ceil((length+height+150)/step);n++){await p.evaluate(step=>window.scrollBy({top:step,behavior:"instant"}),step);await pause(p,250)}
 await pause(p,2400);
 report.motion=await p.evaluate(()=>window.r15Motion);report.light=await p.evaluate(()=>window.r15Light);
 report.states=await p.locator(sel).evaluate(s=>[...s.querySelectorAll("[data-st-r14-state]")].map(e=>({state:e.dataset.stR14State,active:e.classList.contains("st-r14-active")})));
 check("six-native-finishes",report.motion.length===6&&report.motion.every(e=>e.end!==null&&!e.cancel));
 check("tempo",report.motion.filter(e=>e.type==="IMG"&&e.duration===2000).length===3&&report.motion.filter(e=>e.type==="H3"&&e.duration===900).length===3);
 check("visible-at-start",report.motion.every(e=>Math.min(e.bottom,e.viewport-38)-Math.max(e.top,90)>=Math.min((e.bottom-e.top)*.36,105)-2));
 check("uninterrupted-light",report.light.filter(e=>e.event==="animationstart").length===3&&report.light.filter(e=>e.event==="animationend"&&Math.abs(e.elapsed-2)<.01).length===3&&!report.light.some(e=>e.event==="animationcancel"));
 check("rest",report.states.length===6&&report.states.every(e=>e.state==="rest"&&!e.active));
 if(portrait)check("portrait-light-order",report.light.filter(e=>e.event==="animationstart").map(e=>e.record).join(",")==="1,2,3");
 await place(p,sel,105);await pause(p,300);await p.screenshot({path:dir+"/entry.png",timeout:30000});
}catch(e){report.errors.push("motion: "+String(e))}
finally{await ctx.close()}
await b.close();fs.writeFileSync(dir+"/report.json",JSON.stringify(report,null,2));console.log(JSON.stringify(report));if(report.errors.length)process.exitCode=1;
})().catch(e=>{console.error(e);fs.writeFileSync(dir+"/report.json",JSON.stringify({...report,fatal:String(e)},null,2));process.exitCode=1});
