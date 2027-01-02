/* ProAI Homepage Golden Assembly R1.2 — canonical clean-shell coordination only.
   Product copy and approved visual polish live in canonical HTML/CSS, not runtime overlays. */
(function () {
  'use strict';

  const revealNodes = Array.from(document.querySelectorAll('.homepage-founder-proof .reveal, .materials-editorial .reveal'));
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('active');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });
    revealNodes.forEach((node) => revealObserver.observe(node));
  } else {
    revealNodes.forEach((node) => node.classList.add('active'));
  }

  const insights = document.getElementById('insights');
  if (insights && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.2 });
    observer.observe(insights);
  } else if (insights) {
    insights.classList.add('is-visible');
  }

  // On a phone rotation, a former portrait scroll offset can hide the now
  // fully visible landscape Hero behind the fixed header. Restore its top
  // only on that orientation transition and only if the reader was in Hero.
  // A gesture cancels the pending restoration; all other scroll remains native.
  const hero = document.getElementById('hero');
  if (hero && typeof matchMedia === 'function') {
    const heroContent = hero.querySelector('.hero-content');
    const portrait = matchMedia('(orientation: portrait)');
    const compact = matchMedia('(orientation: landscape) and (min-width: 40em) and (max-width: 1000px) and (min-height: 19em) and (max-height: 540px)');
    let wasInHero = false;
    let pendingRotation = 0;
    let token = 0;

    function rememberPortraitPosition() {
      if (!portrait.matches) return;
      const rect = hero.getBoundingClientRect();
      const headerHeight = document.querySelector('.site-header')?.getBoundingClientRect().height || 0;
      // Include the text below the header, not the next section at the fold.
      wasInHero = rect.top <= 1 && rect.bottom > headerHeight + 1;
    }

    function cancelRotation() {
      if (pendingRotation) {
        cancelAnimationFrame(pendingRotation);
        pendingRotation = 0;
      }
      token++;
    }

    function orientationChanged(event) {
      cancelRotation();
      if (event.matches) {
        rememberPortraitPosition();
        return;
      }
      const enteredFromHero = wasInHero;
      wasInHero = false;
      // Initial landscape loads and ordinary resizes do not enter here.
      if (!enteredFromHero || !heroContent || !matchMedia('(hover: none) and (pointer: coarse)').matches) return;
      const ownToken = token;
      const deadline = performance.now() + 280;
      let previousGeometry = '';
      let stableFrames = 0;

      function restoreWhenStable() {
        pendingRotation = 0;
        if (ownToken !== token || portrait.matches || document.hidden) return;
        const vv = window.visualViewport;
        const usableHeight = Math.min(document.documentElement.clientHeight, vv?.height || innerHeight);
        const rect = hero.getBoundingClientRect();
        const geometry = [innerWidth, innerHeight, usableHeight, Math.round(rect.height)].join('/');
        stableFrames = geometry === previousGeometry ? stableFrames + 1 : 0;
        previousGeometry = geometry;
        const fits = compact.matches && getComputedStyle(heroContent).display === 'grid'
          && (!vv || Math.abs(vv.scale - 1) < .01)
          && rect.height <= usableHeight + 1;
        if (fits && stableFrames >= 1) {
          const top = Math.max(0, Math.round(scrollY + rect.top));
          if (Math.abs(scrollY - top) > 1) scrollTo({ top, behavior: 'instant' });
          return;
        }
        // Browser controls and reflow can settle over several frames. Never
        // snap after the brief rotation window or after a new user interaction.
        if (performance.now() < deadline) pendingRotation = requestAnimationFrame(restoreWhenStable);
      }
      pendingRotation = requestAnimationFrame(restoreWhenStable);
    }

    rememberPortraitPosition();
    addEventListener('scroll', rememberPortraitPosition, { passive: true });
    addEventListener('resize', rememberPortraitPosition, { passive: true });
    addEventListener('pageshow', rememberPortraitPosition, { passive: true });
    portrait.addEventListener('change', orientationChanged);
    for (const type of ['pointerdown', 'touchstart', 'wheel', 'keydown']) {
      addEventListener(type, cancelRotation, { passive: true, capture: true });
    }
  }

  window.__PROAI_HOME_GOLDEN_R12 = Object.freeze({
    cleanShell: true,
    connectedCount: document.querySelectorAll('[data-connected-system]').length,
    twoWorldsCount: document.querySelectorAll('[data-tw-r2][data-tw-golden-r1]').length,
    embeddedTechnologyCount: document.querySelectorAll('[data-tw-tech-r2], .tw-tech-r2').length,
    technologyCount: document.querySelectorAll('[data-home-tech-r2]').length,
    financialStreamCount: document.querySelectorAll('[data-fs-showcase-r11]').length,
    legacyCoreSplitCount: document.querySelectorAll('#core-split').length,
    legacyFinancialCount: document.querySelectorAll('#section-trigger').length,
    footerCount: document.querySelectorAll('footer[data-home-footer-golden-r3]').length
  });
}());
