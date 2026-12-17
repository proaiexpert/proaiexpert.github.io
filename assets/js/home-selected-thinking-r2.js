/* R1.5 Optical Tempo — one optical aperture per visible cover.
   Resting content is never hidden. Native animation promises replace timer-based cleanup. */
(function(){
 "use strict";
 var sections=document.querySelectorAll("[data-st-r31]");
 var reduce=window.matchMedia("(prefers-reduced-motion: reduce)");
 var canAnimate=!!(window.IntersectionObserver&&Element.prototype.animate);
 var desktop=window.matchMedia("(min-width: 801px)");
 sections.forEach(function(section){
  var targets=Array.from(section.querySelectorAll(".st-r2__cover,.st-r2__lead-content,.st-r2__support-content"));
  var stage=section.querySelector(".st-r2__stage"),axis=false,observer,active=new Map();
  function rest(el){el.classList.remove("st-r14-active");el.dataset.stR14State="rest";}
  if(reduce.matches||!canAnimate){targets.forEach(rest);return;}
  function visible(el){
   var r=el.getBoundingClientRect(),h=window.innerHeight;
   var pixels=Math.max(0,Math.min(r.bottom,h-38)-Math.max(r.top,90));
   return r.height>0&&pixels>=Math.min(r.height*.36,105);
  }
  function start(el){
   var cover=el.classList.contains("st-r2__cover");
   var surface=cover?el.querySelector("img"):el.querySelector("h3");
   if(!surface){rest(el);return;}
   el.dataset.stR14State="reveal";
   var frames=cover?
    [{clipPath:"inset(0 14% 0 14%)",transform:"scale(1.045)"},{clipPath:"inset(0 0% 0 0%)",transform:"scale(1)",offset:.70},{clipPath:"inset(0)",transform:"scale(1)"}]:
    [{transform:"translate3d(0,16px,0)",opacity:.86},{transform:"translate3d(0,0,0)",opacity:1}];
   var timing={duration:cover?2000:900,easing:"cubic-bezier(.2,.75,.2,1)",fill:"none",delay:!cover&&desktop.matches?90:0};
   var animation=surface.animate(frames,timing);
   active.set(el,animation);
   // The silver edge owns its lifetime; WAAPI completion must never cut it off.
   if(cover){
    function lightDone(event){
     if(event.target!==el||event.animationName!=="st-r14-light")return;
     el.removeEventListener("animationend",lightDone);
     el.removeEventListener("animationcancel",lightDone);
     el.classList.remove("st-r14-active");
    }
    el.addEventListener("animationend",lightDone);
    el.addEventListener("animationcancel",lightDone);
    el.classList.add("st-r14-active");
   }
   if(!axis&&stage){axis=true;stage.classList.add("st-r14-axis");}
   animation.finished.then(function(){active.delete(el);el.dataset.stR14State="rest";},function(){active.delete(el);rest(el);});
  }
  targets.forEach(function(el){el.dataset.stR14State="pending";});
  observer=new IntersectionObserver(function(entries){
   entries.forEach(function(entry){
    var el=entry.target;
    if(!entry.isIntersecting||el.dataset.stR14State!=="pending")return;
    if(!visible(el))return;
    el.dataset.stR14State="queued";
    requestAnimationFrame(function(){
     if(el.dataset.stR14State!=="queued")return;
     if(reduce.matches){observer.unobserve(el);rest(el);return;}
     if(!visible(el)){el.dataset.stR14State="pending";observer.unobserve(el);observer.observe(el);return;}
     observer.unobserve(el);
     start(el);
    });
   });
  },{rootMargin:"-90px 0px -38px 0px",threshold:[0,.18,.36,.55,.8]});
  targets.forEach(function(el){observer.observe(el);});
  section.addEventListener("focusin",function(event){
   var el=event.target.closest(".st-r2__lead-content,.st-r2__support-content");
   if(!el)return;
   observer.unobserve(el);if(active.has(el))active.get(el).cancel();rest(el);
  });
  if(reduce.addEventListener)reduce.addEventListener("change",function(event){
   if(!event.matches)return;
   observer.disconnect();active.forEach(function(a){a.cancel();});targets.forEach(rest);
   if(stage)stage.classList.remove("st-r14-axis");
  });
 });
})();
