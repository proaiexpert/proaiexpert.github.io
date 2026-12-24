/* Optional progressive reveal. All content is present without JS; a single, restrained entry effect. */
(() => {
  const section=document.querySelector('#selected-work.selected-work-r2');
  if (!section || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const gallery=section.querySelector('.sw-gallery');
  if (!gallery || typeof gallery.animate!=='function') return;
  const observer=new IntersectionObserver(entries=>{
    if (!entries.some(entry=>entry.isIntersecting && entry.intersectionRatio>=.12)) return;
    observer.disconnect();
    gallery.animate([{opacity:.94,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:650,easing:'cubic-bezier(.22,.61,.36,1)',fill:'none'});
  },{threshold:[0,.12]});
  observer.observe(gallery);
})();
