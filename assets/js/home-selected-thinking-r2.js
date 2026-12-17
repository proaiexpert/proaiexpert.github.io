/* Selected Thinking R1.3 — viewport-local one-shot reveals.
   Each cover and its text resolve independently, so mobile copy never animates offscreen.
   Resting content is visible by default, including without JS or reduced motion. */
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
   if(el.dataset.stR13State==="rest")return;
   el.classList.remove("st-r13-enter");
   el.dataset.stR13State="rest";
  }
  targets.forEach(function(el){el.dataset.stR13State="pending";});
  observer=new IntersectionObserver(function(entries){
   entries.forEach(function(entry){
    var el=entry.target;
    if(!entry.isIntersecting || entry.intersectionRatio<.14 || el.dataset.stR13State!=="pending")return;
    observer.unobserve(el);
    if(motion && motion.matches){finish(el);return;}
    el.dataset.stR13State="reveal";
    el.classList.add("st-r13-enter");
    if(!axisPlayed && stage){axisPlayed=true;stage.classList.add("st-r13-axis");}
    function done(event){
     if(event.target!==el || !/^st-r13-(cover|copy)$/.test(event.animationName))return;
     el.removeEventListener("animationend",done);finish(el);
    }
    el.addEventListener("animationend",done);
    window.setTimeout(function(){el.removeEventListener("animationend",done);finish(el);},1100);
   });
  },{rootMargin:"-90px 0px -5% 0px",threshold:[.14]});
  targets.forEach(function(el){observer.observe(el);});
  if(motion && motion.addEventListener)motion.addEventListener("change",function(e){
   if(!e.matches)return;
   observer.disconnect();targets.forEach(finish);
  });
 });
})();
