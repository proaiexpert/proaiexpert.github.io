/* Selected Thinking R1.3 — viewport-local one-shot reveals.
   No pre-hidden content. Revalidate a queued entry at paint time. */
(function(){
 "use strict";
 var sections=document.querySelectorAll("[data-st-r31]");
 if(!sections.length)return;
 var motion=window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
 sections.forEach(function(section){
  var targets=Array.from(section.querySelectorAll(".st-r2__cover,.st-r2__lead-content,.st-r2__support-content"));
  if((motion && motion.matches)||!("IntersectionObserver" in window)){
   targets.forEach(function(el){el.dataset.stR13State="rest";});
   return;
  }
  var stage=section.querySelector(".st-r2__stage"),axisPlayed=false,observer;
  function finish(el){
   el.dataset.stR13State="rest";
   el.classList.remove("st-r13-enter");
  }
  function visible(el){
   var r=el.getBoundingClientRect(),h=window.innerHeight;
   var pixels=Math.max(0,Math.min(r.bottom,h-24)-Math.max(r.top,90));
   return pixels>=Math.min(r.height*.18,60);
  }
  targets.forEach(function(el){el.dataset.stR13State="pending";});
  observer=new IntersectionObserver(function(entries){
   entries.forEach(function(entry){
    var el=entry.target;
    if(!entry.isIntersecting || entry.intersectionRatio<.18 || el.dataset.stR13State!=="pending")return;
    if(!visible(el))return;
    el.dataset.stR13State="queued";
    requestAnimationFrame(function(){
     if(el.dataset.stR13State!=="queued")return;
     if(motion && motion.matches){observer.unobserve(el);finish(el);return;}
     if(!visible(el)){el.dataset.stR13State="pending";observer.unobserve(el);observer.observe(el);return;}
     observer.unobserve(el);
     var timer,started=false;
     function cleanup(){
      clearTimeout(timer);
      el.removeEventListener("animationstart",start);
      el.removeEventListener("animationend",end);
      el.removeEventListener("animationcancel",end);
     }
     function matches(e){return e.target===el && /^st-r13-(cover|copy)$/.test(e.animationName);}
     function start(e){
      if(!matches(e))return;
      if(!visible(el)){
       cleanup();el.dataset.stR13State="pending";el.classList.remove("st-r13-enter");observer.observe(el);return;
      }
      started=true;el.dataset.stR13State="reveal";
      clearTimeout(timer);timer=setTimeout(function(){cleanup();finish(el);},3000);
      if(!axisPlayed && stage){axisPlayed=true;stage.classList.add("st-r13-axis");}
     }
     function end(e){if(!matches(e))return;cleanup();finish(el);}
     el.addEventListener("animationstart",start);
     el.addEventListener("animationend",end);
     el.addEventListener("animationcancel",end);
     el.classList.add("st-r13-enter");
     timer=setTimeout(function(){if(!started){cleanup();finish(el);}},4000);
    });
   });
  },{rootMargin:"-90px 0px -5% 0px",threshold:[.18]});
  targets.forEach(function(el){observer.observe(el);});
  if(motion && motion.addEventListener)motion.addEventListener("change",function(e){
   if(!e.matches)return;
   observer.disconnect();targets.forEach(finish);
  });
 });
})();
