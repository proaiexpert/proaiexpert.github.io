(function () {
  const body = document.body;
  if (body) {
    body.classList.add('js-enabled');
  }
  const header = document.querySelector('[data-proto-header]');
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const mobilePanel = header ? header.querySelector('.site-header__panel') : null;
  const mobileHeaderQuery = window.matchMedia('(max-width: 768px), (max-width: 1024px) and (max-height: 520px) and (orientation: landscape)');
  let lastHeaderScrollY = window.scrollY;

  function syncHeaderState() {
    if (!header) return;
    const currentScrollY = window.scrollY;
    const isScrolled = header.classList.contains('is-scrolled');
    const shouldCompact = isScrolled ? currentScrollY > 8 : currentScrollY > 32;
    const shouldAutoHide = mobileHeaderQuery.matches;
    const scrollDelta = currentScrollY - lastHeaderScrollY;

    header.classList.toggle('is-scrolled', shouldCompact);

    if (!shouldAutoHide || header.classList.contains('is-open') || currentScrollY < 20) {
      header.classList.remove('is-hidden-mobile');
    } else if (scrollDelta > 8 && currentScrollY > 96) {
      header.classList.add('is-hidden-mobile');
    } else if (scrollDelta < -4) {
      header.classList.remove('is-hidden-mobile');
    }

    lastHeaderScrollY = Math.max(currentScrollY, 0);
  }

  if (header) {
    syncHeaderState();
    window.addEventListener('scroll', syncHeaderState, { passive: true });
    window.addEventListener('resize', syncHeaderState);
  }

  if (header && menuToggle) {
    if (mobilePanel) {
      mobilePanel.hidden = true;
    }

    menuToggle.addEventListener('click', function () {
      const open = header.classList.toggle('is-open');
      header.classList.remove('is-hidden-mobile');
      lastHeaderScrollY = Math.max(window.scrollY, 0);
      menuToggle.setAttribute('aria-expanded', String(open));
        if (mobilePanel) {
          mobilePanel.hidden = !open;
        }
      });

    header.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        if (window.innerWidth <= 1024 && header.classList.contains('is-open')) {
          header.classList.remove('is-open');
          menuToggle.setAttribute('aria-expanded', 'false');
          if (mobilePanel) {
            mobilePanel.hidden = true;
          }
        }
      });
    });
  }


  if(header && menuToggle && mobilePanel){
    const closeMenu=()=>{header.classList.remove('is-open');menuToggle.setAttribute('aria-expanded','false');mobilePanel.hidden=true;};
    menuToggle.addEventListener('click',()=>menuToggle.setAttribute('aria-label',header.classList.contains('is-open')?(document.documentElement.lang==='ru'?'Закрыть меню':'Close menu'):(document.documentElement.lang==='ru'?'Открыть меню':'Open menu')));
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('is-open')){closeMenu();menuToggle.setAttribute('aria-label',document.documentElement.lang==='ru'?'Открыть меню':'Open menu');menuToggle.focus();}});
    window.addEventListener('resize',()=>{if(!mobileHeaderQuery.matches&&window.innerWidth>1024&&header.classList.contains('is-open'))closeMenu();});
  }
  body.classList.add('proto-ready');
})();
