const {chromium,webkit}=require("playwright");
const assert=require("node:assert/strict"),fs=require("node:fs");
const base="https://1c383631.proaiexpert-github-io.pages.dev",old="https://e6d9b4ad.proaiexpert-github-io.pages.dev";
const sel="#selected-thinking-r2",dir="evidence",records=[];
fs.mkdirSync(dir,{recursive:true});
const normal=(p)=>p.evaluate(()=>document.activeElement?.className||document.activeElement?.tagName);
async function settle(p){await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(450)}
async function jump(p,target,offset){await p.evaluate(({target,offset})=>{let e=document.querySelector(target);window.scrollTo({top:scrollY+e.getBoundingClientRect().top-offset,behavior:"instant"})},{target,offset});}
async function decode(p){await p.evaluate(async(sel)=>{await Promise.all([...document.querySelectorAll(sel+" img")].map(async i=>{i.loading="eager";await i.decode()}))},sel);}
async function metrics(p){return p.evaluate(sel=>{const s=document.querySelector(sel),h=document.querySelector("[data-site-header]"),r=s.getBoundingClientRect(),cover=s.querySelector(".st-r2__lead .st-r2__cover"),cr=cover.getBoundingClientRect(),hr=h.getBoundingClientRect(),title=s.querySelector("h2").getBoundingClientRect();return {
 height:Math.round(r.height),width:r.width,scroll:s.scrollWidth,client:s.clientWidth,pageOverflow:document.documentElement.scrollWidth-innerWidth,
 top:r.top,headerBottom:Math.max(0,hr.bottom),titleTop:title.top,coverTop:cr.top,
 images:[...s.querySelectorAll("img")].map(i=>({current:new URL(i.currentSrc).pathname,w:i.naturalWidth,h:i.naturalHeight,fit:getComputedStyle(i).objectFit,displayWidth:i.getBoundingClientRect().width})),
 fonts:[...s.querySelectorAll("h2,h3,p,a")].map(e=>getComputedStyle(e).fontSize),links:[...s.querySelectorAll("a")].map(e=>e.getAttribute("href")),
 targetSizes:[...s.querySelectorAll(".st-r2__read,.st-r2__support-read,.st-r2__close a")].map(e=>e.getBoundingClientRect().height),
 overflow:[...s.querySelectorAll("h2,h3,p,a,figure")].filter(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+2).map(e=>e.className||e.tagName),
 state:s.dataset.stR31State,active:document.activeElement?.className||document.activeElement?.tagName,
 css:[...document.querySelectorAll("link[rel=stylesheet]")].some(l=>l.href.includes("home-selected-thinking-r2.css?v=editorial-aperture-r11"))
}},sel);}
async function run(){
 for(const [engine,driver,width,height,mobile] of [["chromium",chromium,1440,900,false],["webkit",webkit,390,844,true],["webkit",webkit,320,700,true]]){
  const browser=await driver.launch();
  for(const [lang,route] of [["en","/"],["ru","/ru/"]]){
   const name=lang+"-"+engine+"-"+width,rec={lang,engine,width,status:"FAIL"};
   const ctx=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,reducedMotion:"no-preference"});
   const p=await ctx.newPage();
   try{
    await p.addInitScript(()=>{window.stEvidence={states:[],animations:[]};new MutationObserver(ms=>{for(const m of ms){if(m.target.id==="selected-thinking-r2"&&m.attributeName==="data-st-r31-state")window.stEvidence.states.push(m.target.dataset.stR31State)}}).observe(document,{subtree:true,attributes:true,attributeFilter:["data-st-r31-state"]});document.addEventListener("animationstart",e=>{if(e.target.closest?.("#selected-thinking-r2"))window.stEvidence.animations.push(e.animationName)});});
    if(mobile){await p.goto(old+route,{waitUntil:"domcontentloaded",timeout:60000});await settle(p);await decode(p);rec.old=await metrics(p);}
    const res=await p.goto(base+route,{waitUntil:"domcontentloaded",timeout:60000});assert.equal(res.status(),200);
    await settle(p);await decode(p);
    await jump(p,sel,106);
    try{await p.waitForFunction(()=>window.stEvidence.states.includes("reveal")&&window.stEvidence.states.includes("rest"),{},{timeout:15000,polling:100})}catch{}
    rec.motion=await p.evaluate(()=>window.stEvidence);
    rec.motionPass=rec.motion.states.includes("reveal")&&rec.motion.states.includes("rest")&&rec.motion.animations.includes("st-r1-resolve");
    await jump(p,sel,106);await p.waitForTimeout(350);
    rec.restAfterScroll=(await metrics(p)).state;
    // Actual direct hash entry from a new document, not a synthetic offset.
    await p.goto("about:blank");
    const rr=await p.goto(base+route+sel,{waitUntil:"domcontentloaded",timeout:60000});assert.equal(rr.status(),200);
    await settle(p);await decode(p);await p.waitForTimeout(1750);
    try{await p.waitForFunction(()=>{const s=document.querySelector("#selected-thinking-r2");return s&&s.dataset.stR31State==="rest"},{},{timeout:12000,polling:100})}catch{}
    rec.anchor=await metrics(p);
    rec.anchorPass=rec.anchor.css&&rec.anchor.titleTop>=rec.anchor.headerBottom-2&&rec.anchor.titleTop<height&&rec.anchor.coverTop>=rec.anchor.headerBottom-2&&!String(rec.anchor.active).includes("skip-link");
    await p.screenshot({path:dir+"/"+name+"-anchor.png"});
    // Normal viewport with the first artwork clear of the fixed header.
    await jump(p,sel+" .st-r2__lead .st-r2__cover",105);await p.waitForTimeout(400);
    rec.cover=await p.evaluate(sel=>{const c=document.querySelector(sel+" .st-r2__lead .st-r2__cover"),r=c.getBoundingClientRect(),h=document.querySelector("[data-site-header]").getBoundingClientRect();return {top:r.top,bottom:r.bottom,headerBottom:Math.max(h.bottom,0),visible:c.contains(document.elementFromPoint(r.left+r.width/2,Math.max(r.top+8,0))) }},sel);
    rec.coverPass=rec.cover.top>=rec.cover.headerBottom-2&&rec.cover.visible;
    await p.screenshot({path:dir+"/"+name+"-lead.png"});
    rec.now=await metrics(p);
    
    // Editorial crop only: hide persistent global overlays in screenshot style, not product.
    // Scroll to a known offset and use document-coordinate clip, no locator auto-scroll.
    await jump(p,sel,106);await p.waitForTimeout(300);
    const clip=await p.evaluate(sel=>{const r=document.querySelector(sel).getBoundingClientRect();return{x:Math.max(0,Math.floor(r.left+scrollX)),y:Math.floor(r.top+scrollY),width:Math.floor(r.width),height:Math.floor(r.height)}},sel);
    await p.screenshot({path:dir+"/"+name+"-editorial.png",fullPage:true,clip,style:".site-header,.skip-link{visibility:hidden!important}",timeout:60000});
    // Keyboard focus only after all resting screenshots, skip link preserved.
    const keyboard=await p.evaluate(()=>{const a=document.querySelector(".skip-link");if(!a)return null;a.focus({preventScroll:true});const r=a.getBoundingClientRect();return{focused:document.activeElement===a,href:a.getAttribute("href"),visible:r.bottom>0&&r.top<innerHeight}});
    rec.keyboard=keyboard;
    const failures=[];if(!rec.motionPass||rec.restAfterScroll!=="rest")failures.push("motion");if(!rec.anchorPass)failures.push("anchor");if(!rec.coverPass)failures.push("cover");if(!keyboard?.focused||!keyboard.visible||keyboard.href!=="#main-content")failures.push("skip-link");if(rec.now.images.length!==3||!rec.now.images.every(i=>i.w>0&&i.h>0&&i.fit==="contain")||rec.now.scroll>rec.now.client+1||rec.now.overflow.length||!rec.now.targetSizes.every(n=>n>=44))failures.push("layout");if(mobile&&(JSON.stringify(rec.now.fonts)!==JSON.stringify(rec.old.fonts)||JSON.stringify(rec.now.links)!==JSON.stringify(rec.old.links)||rec.now.height>=rec.old.height-40||!rec.now.images.every((i,n)=>Math.abs(i.displayWidth-rec.old.images[n].displayWidth)<1)))failures.push("density");rec.failures=failures;rec.status=failures.length?"FAIL":"PASS";
   }catch(e){rec.error=String(e);console.log(name,rec.error);}
   finally{records.push(rec);fs.writeFileSync(dir+"/report.json",JSON.stringify(records,null,2));await ctx.close();}
  }
  await browser.close();
 }
 console.log(JSON.stringify(records.map(r=>({lang:r.lang,width:r.width,status:r.status,old:r.old?.height,new:r.now?.height,error:r.error}))));
 assert(records.length===6&&records.every(r=>r.status==="PASS"),"Targeted visual gate failed");
}
run().catch(e=>{console.error(e);process.exitCode=1});
