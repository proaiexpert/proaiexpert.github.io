/* The intro is a recording of this cube's native paired turn. It stays available
   until the verified scene is rendered and if WebGL becomes unavailable. */
const slot = document.querySelector('[data-proai-hero-object]');
const canvas = document.getElementById('cube-canvas');
const intro = slot?.querySelector('.proai-cube-intro');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

if (slot && canvas) {
  let drag;
  // Owner-only preview transport adaptation: the static host ignores HTTP Range.
  // Load the identical video via a complete Blob on WebKit and preserve a frame-matched animated fallback.
  const fallback = slot.querySelector('.proai-cube-intro-fallback');
  const source = intro?.querySelector('source');
  const mediaUrl = source?.dataset.src || source?.src;
  let blobLoad, fallbackTimer;
  const isLive = () => slot.dataset.cubeMounted === 'true';
  const hideFallback = () => {
    slot.dataset.previewFallback = 'false';
    fallback?.removeAttribute('src');
  };
  const showFallback = () => {
    if (isLive() || reduced.matches || !fallback) return;
    if (!fallback.getAttribute('src')) fallback.src = fallback.dataset.src;
    slot.dataset.previewFallback = 'true';
    slot.dataset.previewVideo = 'false';
  };
  const loadBlob = () => {
    if (!intro || !mediaUrl || reduced.matches || isLive()) return;
    if (!blobLoad) blobLoad = fetch(mediaUrl).then(r => {
      if (!r.ok) throw new Error('Preview video HTTP '+r.status);
      return r.blob();
    }).then(blob => {
      if (!blob.size) throw new Error('Empty preview video');
      const url = URL.createObjectURL(blob);
      intro.src = url;
      intro.load();
      if (!isLive() && !reduced.matches) intro.play().catch(showFallback);
      window.addEventListener('pagehide', () => URL.revokeObjectURL(url), { once:true });
    }).catch(() => { blobLoad = null; showFallback(); });
    return blobLoad;
  };
  const playPreview = () => {
    if (!intro || isLive() || reduced.matches) return;
    clearTimeout(fallbackTimer);
    fallbackTimer = setTimeout(() => {
      if (slot.dataset.previewVideo !== 'true') { showFallback(); loadBlob(); }
    }, 1500);
    if (slot.dataset.previewIos === 'true' && !intro.src) { showFallback(); loadBlob(); }
    else intro.play().catch(() => { showFallback(); loadBlob(); });
  };
  if (intro) {
    intro.addEventListener('playing', () => {
      if (isLive() || reduced.matches) { intro.pause(); return; }
      clearTimeout(fallbackTimer);
      slot.dataset.previewVideo = 'true'; hideFallback();
    });
    intro.addEventListener('error', () => { if (!isLive() && !reduced.matches) { showFallback(); loadBlob(); } });
  }
  function setLive(live) {
    slot.dataset.cubeMounted = String(live);
    drag = null;
    if (!intro) return;
    if (live || reduced.matches) { clearTimeout(fallbackTimer); slot.dataset.previewVideo = 'false'; intro.pause(); hideFallback(); }
    else playPreview();
  }

  // Horizontal input can scrub the recorded turn even before WebGL starts.
  if (intro) {
    intro.muted = true;
    intro.addEventListener('pointerdown', e => {
      drag = e.isPrimary && !reduced.matches ? { id: e.pointerId, x: e.clientX, y: e.clientY, time: intro.currentTime } : null;
    }, { passive: true });
    intro.addEventListener('pointermove', e => {
      if (drag?.id !== e.pointerId || !Number.isFinite(intro.duration)) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (!drag.active) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
        if (Math.abs(dx) <= Math.abs(dy)) { drag = null; return; }
        drag.active = true;
        intro.pause();
      }
      const d = intro.duration;
      intro.currentTime = ((drag.time + dx * d / intro.clientWidth) % d + d) % d;
    }, { passive: true });
    const resume = () => setLive(slot.dataset.cubeMounted === 'true');
    for (const type of ['pointerup', 'pointercancel', 'pointerleave']) intro.addEventListener(type, resume);
    reduced.addEventListener?.('change', resume);
    setLive(false);
  }

  try {
    const { initialized, moving } = await import('./source-final-motion-r2-touch-auto-45-r1.js?v=live-1');
    const runtime = await initialized;
    const gl = canvas.getContext('webgl2');
    canvas.addEventListener('webglcontextlost', () => setLive(false));
    canvas.addEventListener('webglcontextrestored', () => requestAnimationFrame(() => setLive(true)));
    // Leave the recorded motion visible while the GPU compiles the first frame.
    await moving;
    setLive(!!gl && !gl.isContextLost());
    window.__PROAI_HERO_CUBE_GOLDEN_R1 = Object.freeze({
      authorityCommit: '497308fd5e9add24d4fa4254287cbd17f9c0112c',
      sourceBlob: 'fc2c0ba13692c94f5838008d09f05dda9859e9d2',
      baseBlob: '67ca618cf10a47561d351715968187d2e4c50351',
      materialsBlob: 'f9298b0b00feaae4123eb5a7161f24f669ae0eca',
      activeAutoInfluence: 0.45,
      runtime
    });
    document.documentElement.dataset.goldenCubeReady = 'true';
  } catch (error) {
    setLive(false);
    document.documentElement.dataset.goldenCubeReady = 'error';
    console.error('[ProAI] Cube initialization failed.', error);
  }
}
