(() => {
  'use strict';
  const root = document.querySelector('#lumen');
  if (!root || !window.paintLumen) return;
  const $ = s => root.querySelector('.lumen-' + s);
  const view = $('view'), guide = $('guide'), exposure = $('exposure');
  const time = $('time'), clock = $('clock'), presets = [...root.querySelectorAll('[data-minute]')];
  const surfaces = [$('built'), $('plan')];
  const ru = document.documentElement.lang.startsWith('ru');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const touch = matchMedia('(pointer: coarse), (hover: none)');
  const src = document.currentScript?.src;
  const clamp = n => Math.max(0, Math.min(1, n));
  const label = minutes => [Math.floor(minutes/60),minutes%60].map(n=>String(n).padStart(2,'0')).join(':');
  let minutes = Number(time.value), reveal = Number(exposure.value), start = .37, span = .539;
  let ratio = 0, nearby = false, active = false, prepared = false, intro = 0, gesture;
  let untouched = true;

  // Clip the drawing, leaving a clean, unbroken view at either endpoint.
  function show(percent) {
    reveal = Math.round(100*clamp(percent/100));
    exposure.value = reveal;
    exposure.setAttribute('aria-valuetext', reveal + (ru ? '% павильона проявлено' : '% of the pavilion revealed'));
    const x = start*100 + span*reveal;
    root.style.setProperty('--cut',x+'%');
    guide.classList.toggle('is-limit',reveal === 0 || reveal === 100);
    surfaces[1].style.visibility = reveal === 100 ? 'hidden' : '';
    surfaces[1].style.clipPath = reveal === 0 ? 'none' : '';
  }
  function measure() {
    const n = clamp((1.4-view.clientWidth/view.clientHeight)/.8), k = n*n*(3-2*n);
    start = .37-.335*k;
    span = .539+.391*k;
    show(reveal);
    if (active) schedule(true);
  }
  function stopIntro() {
    untouched = false;
    cancelAnimationFrame(intro);
    intro = 0;
  }
  function enter() {
    if (!prepared || !active || !ratio || !untouched || !touch.matches || reduced.matches) return;
    // The roof and waterline both need to have entered the frame.
    const box = view.getBoundingClientRect();
    if (box.top + .71*box.height > innerHeight || box.top + .35*box.height < 0) return;
    untouched = false;
    const began = performance.now();
    function advance(now) {
      const t = clamp((now-began-130)/1750);
      show(87*t*t*(3-2*t));
      intro = t < 1 ? requestAnimationFrame(advance) : 0;
    }
    advance(began);
  }
  function setTime(n,live=false) {
    const changed = minutes !== n;
    if (!changed && time.hasAttribute('aria-valuetext')) return;
    minutes = n;
    time.value = n;
    time.setAttribute('aria-valuetext',label(n));
    clock.textContent = label(n);
    for (const button of presets) button.setAttribute('aria-pressed',String(+button.dataset.minute === n));
    if (changed) schedule(live);
  }

  // Keep just one render in progress and the latest request. Fine detail returns on release.
  let canWork = !!(src && location.protocol !== 'file:' && window.Worker && window.OffscreenCanvas);
  let worker, current, pending, lastKey, raf = 0, settle = 0, waiting = false;
  function schedule(live=false) {
    if (!active) return;
    clearTimeout(settle);
    if (live) settle = setTimeout(() => schedule(),190);
    const w = view.clientWidth, h = view.clientHeight;
    if (!w || !h) return;
    const scale = Math.min(devicePixelRatio || 1,(live ? 860 : 1960)/Math.max(w,h));
    const width = Math.round(w*scale), height = Math.round(h*scale);
    const key = width+'x'+height+'@'+minutes;
    pending = (current?.key || lastKey) === key ? null : {width,height,minutes,key};
    if (pending && !current && !raf) raf = requestAnimationFrame(render);
  }
  function resize(canvas,width,height) {
    if (width !== canvas.width) canvas.width = width;
    if (height !== canvas.height) canvas.height = height;
  }
  function complete() {
    lastKey = current.key;
    current = null;
    prepared = true;
    if(waiting && !pending){waiting=false;saveFrame()}
    enter();
    if (pending && active) raf = requestAnimationFrame(render);
  }
  function paintHere() {
    const {width,height,minutes} = current;
    surfaces.forEach(s => resize(s,width,height));
    window.paintLumen(surfaces[0],minutes,100,surfaces[1]);
    complete();
  }
  function fallback() {
    canWork = false;
    worker?.terminate();
    worker = null;
    if (current && active) paintHere();
  }
  function render() {
    raf = 0;
    if (!active || !pending) return;
    current = pending;
    pending = null;
    if (!canWork) return paintHere();
    try {
      if (!worker) {
        worker = new Worker(new URL('light.js',src));
        worker.onerror = event => { event.preventDefault(); fallback(); };
        worker.onmessage = ({data}) => {
          for (let i=0;i<2;i++) {
            const canvas = surfaces[i], bitmap = data[i];
            resize(canvas,bitmap.width,bitmap.height);
            canvas.getContext('2d').drawImage(bitmap,0,0);
            bitmap.close();
          }
          complete();
        };
      }
      worker.postMessage(current);
    } catch (_) { fallback(); }
  }
  function visibility() {
    const visible = (ratio > 0 || nearby) && !document.hidden;
    if (active === visible) return enter();
    active = visible;
    if (active) { schedule(!prepared && canWork); enter(); return; }
    clearTimeout(settle);
    cancelAnimationFrame(raf);
    raf = 0;
    gesture = null;waiting=false;
    current = pending = null;
    worker?.terminate();
    worker = null;
    if (intro) { stopIntro(); show(87); }
  }

  // Touch and pen never suppress scrolling, including gestures that begin on the handle.
  function position(x) {
    const box = view.getBoundingClientRect();
    return ((x-box.left)/box.width-start)*100/span;
  }
  view.addEventListener('pointermove', e => {
    if (!active || !e.isPrimary || e.pointerType !== 'mouse') return;
    stopIntro();
    const box = view.getBoundingClientRect();
    show(position(e.clientX));
    setTime(360+Math.round(960*clamp(((e.clientY-box.top)/box.height-.08)/.66)),true);
  },{passive:true});
  function horizontal(surface,accept,apply) {
    surface.addEventListener('pointerdown', e => {
      if (!e.isPrimary) { gesture = null; return; }
      if (!accept(e)) return;
      gesture = {id:e.pointerId,x:e.clientX,y:e.clientY,percent:reveal,drag:false};
      if (e.pointerType === 'mouse') surface.setPointerCapture(e.pointerId);
    },{passive:true});
    surface.addEventListener('pointermove', e => {
      if (!gesture || e.pointerId !== gesture.id) return;
      const dx = e.clientX-gesture.x, dy = e.clientY-gesture.y;
      if (!gesture.drag) {
        if (Math.max(Math.abs(dx),Math.abs(dy))<7) return;
        if (Math.abs(dx)<Math.abs(dy)*1.25) { gesture = null; return; }
        stopIntro();
        gesture.drag = true;
      }
      apply(e.clientX,dx);
    },{passive:true});
    surface.addEventListener('pointerup', e => {
      if (!gesture || e.pointerId !== gesture.id) return;
      if (!gesture.drag && Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)<7) {
        stopIntro();
        apply(e.clientX,null);
      }
      gesture = null;
    },{passive:true});
    surface.addEventListener('pointercancel',()=>{ gesture = null; });
  }
  horizontal(view,e=>e.pointerType !== 'mouse',(x,dx)=>{
    show(dx===null ? position(x) : gesture.percent+100*dx/(view.clientWidth*span));
  });
  const strip = $('light');
  horizontal(strip,e=>e.target===strip && touch.matches,x=>{
    const box = time.getBoundingClientRect();
    setTime(360+Math.round(960*clamp((x-box.left-8)/(box.width-16))),true);
  });
  exposure.addEventListener('input',()=>{ stopIntro(); show(+exposure.value); });
  time.addEventListener('input',()=>{ stopIntro(); setTime(+time.value,true); });
  for (const button of presets) button.addEventListener('click',()=>{
    stopIntro();
    setTime(+button.dataset.minute);
  });
  function saveFrame(){
    const frame=document.createElement('canvas');
    const [colour,plan]=surfaces;
    const w=colour.width,h=colour.height;
    resize(frame,w,h);
    const ctx=frame.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(colour,0,0);
    if(reveal<100){
      const x=reveal===0?0:Math.round(w*(start+span*reveal/100));
      ctx.drawImage(plan,x,0,w-x,h,x,0,w-x,h)
    }
    const scale=Math.min(w/760,h/700);
    const shade=ctx.createLinearGradient(0,h-127*scale,0,h);
    shade.addColorStop(0,'#02182400');shade.addColorStop(1,'#031521db');
    ctx.fillStyle=shade;ctx.fillRect(0,h-127*scale,w,127*scale);
    ctx.fillStyle='#fff7ea';ctx.font='490 '+(48*scale)+'px Studio,Arial';
    ctx.fillText(label(minutes),36*scale,h-52*scale);
    ctx.font='450 '+(18*scale)+'px Studio,Arial';
    ctx.fillText('ProAI Expert    /    '+(ru?'Павильон на озере · Демо':'Lake pavilion · Demo'),36*scale,h-22*scale);
    const filename='ProAI-Light-'+label(minutes).replace(':','')+'.png';
    frame.toBlob(blob=>{
      if (!blob) return;
      const a=document.createElement('a'),url=URL.createObjectURL(blob);
      a.href=url;a.download=filename;
      document.body.appendChild(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),30000)
    },'image/png')
  }
  $('save').addEventListener('click',()=>{
    stopIntro();
    if(current||pending||!prepared)schedule();
    if(current||pending||!prepared){waiting=true;return}
    saveFrame()
  });
  if (touch.matches && !reduced.matches) reveal = 0;
  setTime(minutes);
  measure();
  reduced.addEventListener?.('change',()=> {
    if (reduced.matches && (intro || untouched)) { stopIntro(); show(78); }
  });
  document.addEventListener('visibilitychange',visibility);
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(view);
  else window.addEventListener('resize',measure);
  if ('IntersectionObserver' in window) {
    // Paint the two aligned surfaces before entry. Only the viewport observer
    // can start the reveal, so a fast pass never consumes the introduction.
    if (canWork) new IntersectionObserver(([entry])=>{
      nearby = entry.isIntersecting && !prepared;
      visibility();
    },{rootMargin:'0px 0px 2600px'}).observe(view);
    new IntersectionObserver(([entry])=>{
      ratio = entry.intersectionRatio;
      if (ratio > 0) nearby = false;
      visibility();
    },{threshold:[0,.01,.38,.55,.65,.72,.78,.86,.95]}).observe(view);
  } else { ratio = 1; visibility(); }
})();
