(() => {
  'use strict';
  const header = document.querySelector('[data-site-header]');
  if (!header) return;
  const toggle = header.querySelector('.site-header__menu-toggle');
  const nav = header.querySelector('.site-header__nav');
  if (!toggle || !nav) return;

  const openLabel = toggle.dataset.openLabel || 'Open menu';
  const closeLabel = toggle.dataset.closeLabel || 'Close menu';
  const mobileQuery = window.matchMedia('(max-width: 1080px)');
  const guardSelector = '[data-header-autohide-guard]';

  const styleId = 'proai-header-autohide-r1';
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
@media (max-width:1080px){
  .site-header{transform:translate3d(0,0,0);will-change:transform;transition:transform 260ms cubic-bezier(.22,1,.36,1),background-color 180ms var(--proai-ease),border-color 180ms var(--proai-ease),box-shadow 180ms var(--proai-ease),backdrop-filter 180ms var(--proai-ease)}
  .site-header.header-hidden{transform:translate3d(0,calc(-100% - 2px),0)}
  .site-header.header-guarded{transform:translate3d(0,calc(-100% - 2px),0)!important;transition:none!important}
  body.menu-open .site-header,body.menu-open .site-header.header-hidden,body.menu-open .site-header.header-guarded{transform:translate3d(0,0,0)!important}
}`;
    document.head.appendChild(style);
  }

  let lastScrollY = Math.max(0, window.scrollY || 0);
  let directionStartY = lastScrollY;
  let lastDirection = 0;
  let scrollTick = false;
  let headerInteractionHold = false;

  const isMenuOpen = () => toggle.getAttribute('aria-expanded') === 'true' || nav.classList.contains('is-open');
  const hasExplicitHeaderInteraction = () =>
    isMenuOpen() || headerInteractionHold;
  const revealHeader = () => header.classList.remove('header-hidden');

  const activeAutohideGuard = () => {
    const viewportHeight = window.visualViewport?.height || window.innerHeight;
    if (!viewportHeight) return null;
    const tolerance = 8;
    for (const guard of document.querySelectorAll(guardSelector)) {
      const rect = guard.getBoundingClientRect();
      if (rect.top <= tolerance && rect.bottom >= viewportHeight - tolerance) return guard;
    }
    return null;
  };

  const releaseHeaderGuard = () => {
    if (!header.classList.contains('header-guarded')) return false;
    header.classList.remove('header-guarded');
    // Establish the normal hidden transform as the new transition origin
    // before Header System decides whether to reveal or remain hidden.
    void header.offsetHeight;
    return true;
  };

  const resetAutoHide = ({ reveal = true } = {}) => {
    lastScrollY = Math.max(0, window.scrollY || 0);
    directionStartY = lastScrollY;
    lastDirection = 0;
    if (reveal) revealHeader();
  };

  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? closeLabel : openLabel);
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    if (open) {
      headerInteractionHold = true;
      releaseHeaderGuard();
      revealHeader();
      if (document.body.classList.contains('proai-golden-r12')) toggle.focus({ preventScroll: true });
    }
    resetAutoHide({ reveal: open });
    if (!open) window.requestAnimationFrame(requestScrollSync);
  };

  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (event) => { if (event.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', (event) => {
    // The expanded Home navigation precedes its close button in DOM order.
    if (event.key === 'Tab' && isMenuOpen() && document.body.classList.contains('proai-golden-r12')) {
      const items = [...header.querySelectorAll('a[href],button')].filter(el => el.getClientRects().length);
      const edge = event.shiftKey ? 0 : items.length - 1;
      if (document.activeElement === items[edge]) {
        event.preventDefault();
        items[event.shiftKey ? items.length - 1 : 0].focus();
      }
    }
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });
  document.addEventListener('click', (event) => {
    if (toggle.getAttribute('aria-expanded') === 'true' && !header.contains(event.target)) setOpen(false);
  });

  const syncScrollState = () => {
    scrollTick = false;
    const currentY = Math.max(0, window.scrollY || 0);
    header.classList.toggle('is-scrolled', currentY > 12);

    if (!mobileQuery.matches) {
      header.classList.remove('header-guarded');
      revealHeader();
      lastScrollY = currentY;
      directionStartY = currentY;
      lastDirection = 0;
      return;
    }

    const rawDelta = currentY - lastScrollY;
    const direction = Math.abs(rawDelta) < 1 ? 0 : rawDelta > 0 ? 1 : -1;

    if (direction && direction !== lastDirection) {
      directionStartY = lastScrollY;
      lastDirection = direction;
    }

    const directionalTravel = currentY - directionStartY;
    const shortLandscape = window.innerHeight <= 540 && window.innerWidth > window.innerHeight;
    const hideAfter = shortLandscape ? 90 : 120;

    const guard = activeAutohideGuard();
    const explicitHeaderInteraction = hasExplicitHeaderInteraction();
    const guardOwnsViewport = Boolean(guard) && !explicitHeaderInteraction;

    if (guardOwnsViewport) {
      // Immersive scroll stories need the same usable viewport in both
      // directions. The generic guard owns the transform directly so reverse
      // scrolling cannot race the ordinary 260ms header transition.
      header.classList.add('header-hidden');
      header.classList.add('header-guarded');
      directionStartY = currentY;
      lastDirection = 0;
    } else {
      releaseHeaderGuard();

      if (explicitHeaderInteraction || currentY < 24) {
        revealHeader();
        directionStartY = currentY;
        lastDirection = 0;
      } else if (direction < 0 && directionalTravel <= -8) {
        revealHeader();
        directionStartY = currentY;
      } else if (direction > 0 && currentY > hideAfter && directionalTravel >= 14) {
        header.classList.add('header-hidden');
      }
    }

    lastScrollY = currentY;
  };

  const requestScrollSync = () => {
    if (!isMenuOpen()) headerInteractionHold = false;
    if (scrollTick) return;
    scrollTick = true;
    window.requestAnimationFrame(syncScrollState);
  };

  const resetVisibleLifecycle = () => {
    resetAutoHide({ reveal: true });
    requestScrollSync();
  };

  header.addEventListener('focusin', () => {
    headerInteractionHold = true;
    releaseHeaderGuard();
    revealHeader();
    resetAutoHide({ reveal: false });
  });
  header.addEventListener('focusout', () => {
    headerInteractionHold = false;
    window.requestAnimationFrame(requestScrollSync);
  });

  resetVisibleLifecycle();
  window.addEventListener('scroll', requestScrollSync, { passive: true });
  window.addEventListener('pageshow', resetVisibleLifecycle);
  window.addEventListener('orientationchange', () => {
    window.setTimeout(resetVisibleLifecycle, 120);
  });
  window.addEventListener('resize', () => {
    if (!mobileQuery.matches) setOpen(false);
    resetVisibleLifecycle();
  }, { passive: true });
  window.visualViewport?.addEventListener('resize', requestScrollSync, { passive: true });
  mobileQuery.addEventListener?.('change', () => {
    if (!mobileQuery.matches) setOpen(false);
    resetVisibleLifecycle();
  });
})();