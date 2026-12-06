import { chromium, webkit } from 'playwright';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const base='http://127.0.0.1:8765';
const canonical='https://proai-expert.com';
const pairs=[
  [0,'/insights/','/ru/insights/'],
  [5,'/insights/ai-search-optimization-for-service-businesses/','/ru/insights/ai-search-optimization-dlya-servisnogo-biznesa/'],
  [10,'/insights/why-service-business-websites-fail-to-convert-high-intent-visitors/','/ru/insights/arkhitektura-konversii-gde-sayt-teryaet-klienta-eshche-do-pervogo-kontakta/'],
  [11,'/insights/how-much-does-a-business-website-cost-in-2026-a-strategic-budget-view/','/ru/insights/ekonomika-proekta-pochemu-otsenka-po-stranitsam-oshibochna/'],
];
const assets=['/assets/css/header-system-v1.css','/assets/css/header-footer-logo-r1.css','/assets/css/insights-editorial-v2.css'];
const scripts=['/assets/js/header-system-v1.js','/assets/js/header-footer-logo-r1.js','/assets/js/insights-editorial-v2.js'];
assert(!readFileSync('_layouts/insights-hub-v2.html','utf8').includes('rel="stylesheet">\\n<link'));
const results=[];
for(const engine of [chromium,webkit]){
  const browser=await engine.launch();
  try {
    for(const [id,en,ru] of pairs){
      for(const [lang,route] of [['en',en],['ru',ru]]){
        for(const width of id===0?[320,390,844,1440]:[390,1440]){
          for(const js of id===0?[true,false]:[true]){
            const context=await browser.newContext({viewport:{width,height:width===844?390:900},javaScriptEnabled:js});
            const localErrors=[],pageErrors=[],loaded=new Set();
            try {
              // No external resources, analytics or live-site requests in QA.
              await context.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
              const page=await context.newPage();
              page.on('pageerror',e=>pageErrors.push(e.message));
              page.on('requestfailed',r=>{if(r.url().startsWith(base+'/'))localErrors.push(r.url()+' '+r.failure()?.errorText)});
              page.on('response',r=>{if(r.url().startsWith(base+'/')){if(r.status()>=400)localErrors.push(r.url()+' '+r.status());else if(r.ok())loaded.add(new URL(r.url()).pathname)}});
              const response=await page.goto(base+route,{waitUntil:'load',timeout:20000});
              assert(response?.ok(),'HTML response');
              const data=await page.evaluate(({assets,scripts})=>{
                const head=document.head;
                const attr=(selector,key)=>[...head.querySelectorAll(selector)].map(el=>el.getAttribute(key));
                const pathname=v=>new URL(v,location.href).pathname;
                const styles=attr('link[rel="stylesheet"]','href').map(pathname);
                const scriptPaths=[...document.querySelectorAll('script[src]')].map(el=>pathname(el.getAttribute('src')));
                return {
                  lang:document.documentElement.lang,
                  canonical:attr('link[rel="canonical"]','href'),
                  alternates:[...head.querySelectorAll('link[rel="alternate"][hreflang]')].map(e=>[e.hreflang,e.href]),
                  meta:Object.fromEntries(['og:title','og:description','og:url','og:image','og:image:width','og:image:height','og:type'].map(k=>[k,attr('meta[property="'+k+'"]','content')])),
                  twitterCard:attr('meta[name="twitter:card"]','content'),
                  twitterImage:attr('meta[name="twitter:image"]','content'),
                  misplaced:document.body.querySelectorAll('meta[property^="og:"],meta[name^="twitter:"],link[rel="canonical"],link[hreflang]').length,
                  styles:assets.every(a=>styles.includes(a)),
                  scripts:scripts.every(a=>scriptPaths.includes(a)),
                  cssApplied:assets.every(a=>[...document.styleSheets].some(s=>s.href&&pathname(s.href)===a)),
                  header:document.querySelectorAll('header[data-site-header]').length,
                  footer:document.querySelectorAll('footer[data-site-footer-canonical="golden-r1"]').length,
                  main:document.querySelectorAll('main#main-content').length,
                  overflow:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)>innerWidth+1,
                  hub:document.querySelectorAll('.insights-v2__masthead').length,
                  domainNav:document.querySelectorAll('.insights-v2__domain-list a[href^="#library-"]').length,
                  article:document.querySelectorAll('article[data-insight-v2-article]').length,
                  schema:[...head.querySelectorAll('script[type="application/ld+json"]')].some(s=>{try{return (JSON.parse(s.textContent)['@graph']||[]).some(n=>n['@type']==='Article')}catch{return false}}),
                };
              },{assets,scripts});
              assert.equal(data.lang,lang);
              assert.deepEqual(data.canonical,[canonical+route]);
              for(const [l,p] of [['en',en],['ru',ru],['x-default',en]]){
                assert(data.alternates.some(a=>a[0]===l&&a[1]===canonical+p),'hreflang '+l);
              }
              for(const [key,vals] of Object.entries(data.meta))assert(vals.length===1&&vals[0],'exact head '+key);
              assert.deepEqual(data.meta['og:url'],[canonical+route]);
              assert.deepEqual(data.meta['og:image:width'],['1200']);
              assert.deepEqual(data.meta['og:image:height'],['630']);
              assert.deepEqual(data.twitterCard,['summary_large_image']);
              assert.deepEqual(data.twitterImage,data.meta['og:image']);
              assert.equal(data.misplaced,0,'metadata outside head');
              assert(data.styles&&data.scripts&&data.cssApplied,'required assets');
              for(const p of assets)assert(loaded.has(p),'CSS loaded '+p);
              if(js)for(const p of scripts)assert(loaded.has(p),'JS loaded '+p);
              assert.equal(data.header,1);assert.equal(data.footer,1);assert.equal(data.main,1);
              assert(!data.overflow,'horizontal overflow');
              if(id===0){assert.equal(data.hub,1);assert.equal(data.domainNav,3)}
              else{assert.equal(data.article,1);assert(data.schema,'Article schema')}
              assert.deepEqual(localErrors,[]);assert.deepEqual(pageErrors,[]);
              results.push({engine:engine.name(),id,lang,width,js,pass:true});
            } catch(e){results.push({engine:engine.name(),id,lang,width,js,pass:false,error:e.message,localErrors,pageErrors})}
            finally{await context.close()}
          }
        }
      }
    }
  }finally{await browser.close()}
}
for(const result of results)console.log(JSON.stringify(result));
const failed=results.filter(r=>!r.pass);
console.log(JSON.stringify({total:results.length,passed:results.length-failed.length,failed:failed.length}));
assert.equal(failed.length,0,'Browser regression failures');
