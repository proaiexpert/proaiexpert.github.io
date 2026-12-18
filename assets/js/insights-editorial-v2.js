/* ProAI Expert — Insights Editorial V2 R2
   Small semantic runtime: one-shot entry, chapter state, progress. */
(function(){
  'use strict';
  var root=document.documentElement;
  root.classList.add('insights-v2-js');
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-insights-v2-entry]').forEach(function(el){
    if(reduce){el.classList.add('is-resolved');return;}
    requestAnimationFrame(function(){el.classList.add('is-resolved');});
  });
  var lead=document.querySelector('[data-insights-v2-lead]');
  if(lead){
    if(reduce){lead.classList.add('is-signature-resolved');}
    else if('IntersectionObserver' in window){
      var leadIO=new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
          if(entry.isIntersecting){lead.classList.add('is-signature-resolved');leadIO.disconnect();}
        });
      },{rootMargin:'0px 0px -15% 0px',threshold:.18});
      leadIO.observe(lead);
    }else{lead.classList.add('is-signature-resolved');}
  }
  var article=document.querySelector('[data-insight-v2-article]');
  if(!article)return;
  // Progressive keyboard support for Article 05 scrollable decision tables.
  // Without JavaScript the tables retain native touch scroll and full text.
  document.querySelectorAll('[data-ai-search-table][role="region"][tabindex="0"]').forEach(function(el){
    el.addEventListener('keydown',function(event){
      if(event.target!==el||(event.key!=='ArrowRight'&&event.key!=='ArrowLeft'))return;
      var max=el.scrollWidth-el.clientWidth;
      if(max<=1)return;
      var before=el.scrollLeft;
      el.scrollLeft=Math.max(0,Math.min(max,before+(event.key==='ArrowRight'?96:-96)));
      if(el.scrollLeft!==before)event.preventDefault();
    });
  });

  // Shared chapter state: native hash navigation remains usable without JavaScript.
  var tocLinks=Array.prototype.slice.call(article.querySelectorAll('.insight-v2-rail a[href^="#"],.insight-v2-contents a[href^="#"]'));
  var sections=[], known=Object.create(null);
  tocLinks.forEach(function(link){
    var id=link.getAttribute('href').slice(1);
    var el=document.getElementById(id);
    if(el&&article.contains(el)&&!known[id]){known[id]=el;sections.push(el);}
  });
  if(!sections.length)return;
  var active=null, scheduled=false;
  function setActive(id){
    if(active===id)return;
    active=id;
    tocLinks.forEach(function(link){
      var current=link.getAttribute('href')==='#'+id;
      link.classList.toggle('is-active',current);
      if(current)link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  function update(){
    scheduled=false;
    var offset=parseFloat(getComputedStyle(article).getPropertyValue('--iv2-anchor-offset'))||112;
    var best=null,bestTop=-Infinity;
    sections.forEach(function(section){
      var top=section.getBoundingClientRect().top;
      if(top<=offset+12&&top>bestTop){bestTop=top;best=section;}
    });
    setActive(best?best.id:null);
  }
  function queue(){
    if(scheduled)return;
    scheduled=true; requestAnimationFrame(update);
  }
  tocLinks.forEach(function(link){link.addEventListener('click',function(){
    var id=link.getAttribute('href').slice(1);
    if(known[id])setActive(id);
  });});
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',queue);
  window.addEventListener('hashchange',queue);
  window.addEventListener('load',queue);
  queue();
})();
