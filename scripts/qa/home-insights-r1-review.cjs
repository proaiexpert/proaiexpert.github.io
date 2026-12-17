const {chromium,webkit}=require("playwright");
const assert=require("node:assert/strict"),fs=require("node:fs");
const dir="evidence";fs.mkdirSync(dir,{recursive:true});
const remote="https://e6d9b4ad.proaiexpert-github-io.pages.dev";
const local="http://127.0.0.1:8123",sel="#selected-thinking-r2";
const records=[];
async function snapshot(page,url,save){
 const response=await page.goto(url,{waitUntil:"domcontentloaded",timeout:90000});assert.equal(response.status(),200,url);
 const section=page.locator(sel);await section.scrollIntoViewIfNeeded();
 await page.evaluate(async(sel)=>{const s=document.querySelector(sel);for(const i of s.querySelectorAll("img")){i.loading="eager";await i.decode()}await document.fonts.ready},sel);
 await page.waitForTimeout(1450);
 const data=await section.evaluate(s=>({
  text:s.innerText.replace(/\s+/g," ").trim(),
  links:[...s.querySelectorAll("a")].map(a=>a.getAttribute("href")),
  images:[...s.querySelectorAll("img")].map(i=>({src:i.getAttribute("src"),srcset:i.getAttribute("srcset"),sizes:i.getAttribute("sizes"),current:new URL(i.currentSrc).pathname,w:i.naturalWidth,h:i.naturalHeight,fit:getComputedStyle(i).objectFit})),
  articleCount:s.querySelectorAll("article").length,
  width:s.clientWidth,scroll:s.scrollWidth,viewport:innerWidth,
  sectionBounds:s.getBoundingClientRect().width,
  pageOverflow:document.documentElement.scrollWidth-innerWidth,
  css:[...document.querySelectorAll("link[rel=stylesheet]")].some(l=>l.href.includes("home-selected-thinking-r2.css?v=editorial-aperture-r1")),
  overflow:[...s.querySelectorAll("h2,h3,p,a,figure")].filter(e=>e.scrollWidth>e.clientWidth+2&&e.clientWidth>0).map(e=>e.className||e.tagName)
 }));
 assert.equal(data.articleCount,3);assert.equal(data.images.length,3);assert.equal(data.links.length,7);
 assert(data.css);assert(data.scroll<=data.width+1);assert(data.sectionBounds<=data.viewport+1);
 assert.deepEqual(data.overflow,[]);
 data.images.forEach((i,n)=>{assert(i.w>0&&i.h>0);assert.equal(i.fit,"contain");assert(i.current.includes("article0"+(n+1)+"-hero-"));});
 if(save)await section.screenshot({path:dir+"/"+save+".png",animations:"disabled",timeout:60000});
 return data;
}
(async()=>{
 for(const [engine,driver,width,height,mobile] of [["chromium",chromium,1440,900,false],["webkit",webkit,390,844,true],["webkit",webkit,320,700,true]]){
  const browser=await driver.launch();
  for(const [locale,route] of [["en","/"],["ru","/ru/"]]){
   const context=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,reducedMotion:"reduce"});
   const page=await context.newPage();
   try{
    const a=await snapshot(page,local+route,null);
    const b=await snapshot(page,remote+route,locale+"-"+engine+"-"+width);
    assert.equal(a.text,b.text);assert.deepEqual(a.links,b.links);
    assert.deepEqual(a.images.map(i=>[i.src,i.srcset,i.sizes]),b.images.map(i=>[i.src,i.srcset,i.sizes]));
    records.push({locale,engine,width,local:a,preview:b,status:"PASS"});
   }catch(e){records.push({locale,engine,width,status:"FAIL",error:String(e)});}
   finally{await context.close();fs.writeFileSync(dir+"/report.json",JSON.stringify(records,null,2));}
  }
  await browser.close();
 }
 assert(records.length===6&&records.every(r=>r.status==="PASS"),JSON.stringify(records.filter(r=>r.status==="FAIL")));
 console.log("6/6 actual compiled and hosted browser scenarios passed.");
})().catch(e=>{console.error(e);process.exitCode=1});
