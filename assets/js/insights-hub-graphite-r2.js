(() => {
  'use strict';
  const atlas = document.querySelector('#atlas[data-hub-revision="GRAPHITE-R2"]');
  if (!atlas || !('IntersectionObserver' in window)) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) return;
  const edge = atlas.querySelector('#featured .lead figure.art:not(.pending)');
  if (edge) {
    const once = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= .25)) return;
      once.disconnect();
      if (!reduced.matches) edge.classList.add('edge-sheen');
    }, { threshold: .25 });
    once.observe(edge);
  }
  if (!('animate' in Element.prototype)) return;
  const reveal = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      reveal.unobserve(target);
      if (!reduced.matches && !target.matches(':focus-within')) {
        target.animate([{ transform: 'translateY(4px)' }, { transform: 'translateY(0)' }], {
          duration: 220, easing: 'ease-out'
        });
      }
    }
  }, { threshold: .12 });
  atlas.querySelectorAll('[data-reveal]').forEach((section) => reveal.observe(section));
})();
