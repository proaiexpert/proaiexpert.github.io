/* Insights Library R3 — optional optical glint. All links, titles and covers are readable before JS. */
(function(){
  "use strict";
  var section=document.querySelector("[data-insights-library-r3]");
  if(!section||!window.IntersectionObserver)return;
  var covers=Array.from(section.querySelectorAll(".il-cover"));
  var reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
  if(reduced.matches)return;
  var observer=new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if(!entry.isIntersecting||entry.intersectionRatio<.30)return;
      var cover=entry.target;
      observer.unobserve(cover);
      if(!reduced.matches)cover.classList.add("il-r3-reveal");
    });
  },{threshold:[.30]});
  covers.forEach(function(cover){
    observer.observe(cover);
    cover.addEventListener("animationend",function(event){
      if(event.target===cover&&event.animationName==="il-r3-sheen")cover.classList.remove("il-r3-reveal");
    });
  });
  section.addEventListener("focusin",function(event){
    var record=event.target.closest(".il-record");
    if(!record)return;
    var cover=record.querySelector(".il-cover");
    if(cover){observer.unobserve(cover);cover.classList.remove("il-r3-reveal");}
  });
  if(typeof reduced.addEventListener==="function")reduced.addEventListener("change",function(event){
    if(event.matches){observer.disconnect();covers.forEach(function(cover){cover.classList.remove("il-r3-reveal");});}
  });
})();
