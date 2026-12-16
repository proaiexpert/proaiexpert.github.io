/* FS17 E4.2 — local snapshot, same-page document and optional native file sharing. */
(()=>{
  'use strict';
  const ru=document.documentElement.lang==='ru',t=[{"title":"Your tax-season checklist","sub":"2026 records · 2027 filing season","open":"Open PDF","save":"Save PDF","share":"Share / save PDF","standalone":"Open separate printable page","close":"Close checklist preview","help":"Your marked document is shown below. Use Share / save PDF on a compatible device, or open the separate printable page and use the browser’s Print or Share menu. No marks are sent.","error":"PDF could not be shared. Use Save PDF or open the printable page and use the browser menu.","unavailable":"PDF generation is unavailable. The printable HTML document remains available.","marked":"Marked","unmarked":"Not marked"},{"title":"Чек-лист подготовки к налоговому сезону","sub":"Учёт за 2026 год · сезон подачи 2027","open":"Открыть PDF","save":"Сохранить PDF","share":"Поделиться / сохранить PDF","standalone":"Открыть отдельную страницу для печати","close":"Закрыть документ","help":"Документ с вашими отметками показан ниже. На совместимом устройстве выберите «Поделиться / сохранить PDF». Также можно открыть отдельную страницу и воспользоваться меню печати или «Поделиться» в браузере. Отметки не отправляются.","error":"Не удалось поделиться PDF. Используйте «Сохранить PDF» или отдельную страницу и меню браузера.","unavailable":"Создать PDF не удалось. Версия документа для печати в HTML остаётся доступной.","marked":"Отмечено","unmarked":"Не отмечено"}][ru?1:0];
  const bitsFromHash=()=>/^#[01]{6}$/.test(location.hash)?location.hash.slice(1):'000000';
  const pdfFileName='Financial-Stream-FS17-'+(ru?'ru':'en')+'.pdf';
  function makePDF(doc,bits){
    // Actual, independent one-page US Letter PDF. Rasterized at 216 dpi to preserve Cyrillic glyphs and marks without external fonts or libraries.
    {
      const cv=document.createElement('canvas');cv.width=1836;cv.height=2376;const g=cv.getContext('2d');g.scale(3,3);
      g.fillStyle='#ffffff';g.fillRect(0,0,612,792);g.fillStyle='#16756f';g.fillRect(42,42,528,3);
      const text=(s,x,y,size=12,color='#102b3b',family='Arial')=>{g.font=size+'px '+family;g.fillStyle=color;g.fillText(s,x,y)};
      const wrap=(s,x,y,max,size=12,line=16,color='#102b3b',family='Arial')=>{g.font=size+'px '+family;g.fillStyle=color;let row='';for(const w of s.split(/\s+/)){let v=row?row+' '+w:w;if(g.measureText(v).width>max&&row){g.fillText(row,x,y);y+=line;row=w}else row=v}if(row){g.fillText(row,x,y);y+=line}return y};
      text('FINANCIAL STREAM LLC',42,66,13,'#16756f');
      let y=wrap(doc.querySelector('[data-print-title],h1').textContent,42,95,528,24,28,'#102b3b','Georgia');text(doc.querySelector('header small').textContent,42,y+2,12,'#4f666b');y+=30;
      [...doc.querySelectorAll('[data-mark]')].forEach((mark,i)=>{const li=mark.closest('li');g.strokeStyle='#176e66';g.lineWidth=1.3;g.strokeRect(43,y-11,15,15);if(bits[i]==='1'){g.beginPath();g.moveTo(46,y-4);g.lineTo(50,y);g.lineTo(56,y-8);g.stroke()}y=wrap(li.querySelector('.item').textContent,70,y,500,12,16)+7;g.strokeStyle='#d4ddd7';g.lineWidth=.6;g.beginPath();g.moveTo(42,y);g.lineTo(570,y);g.stroke();y+=20});
      y=wrap(doc.querySelector('.warning').textContent,42,y,528,11,15,'#425c60')+10;
      if(y>738)throw Error('Checklist does not fit one page');
      text('financialstreamllc.com',42,755,10,'#4f666b');
      const jpeg=Uint8Array.from(atob(cv.toDataURL('image/jpeg',.94).split(',')[1]),c=>c.charCodeAt(0));
      const enc=new TextEncoder(),parts=[],offsets=[0];let n=0;
      const put=v=>{let b=typeof v==='string'?enc.encode(v):v;parts.push(b);n+=b.length};
      const obj=(id,body)=>{offsets[id]=n;put(id+' 0 obj\n');for(const x of body)put(x);put('\nendobj\n')};
      put('%PDF-1.4\n');obj(1,['<< /Type /Catalog /Pages 2 0 R >>']);obj(2,['<< /Type /Pages /Kids [3 0 R] /Count 1 >>']);obj(3,['<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>']);
      obj(4,['<< /Type /XObject /Subtype /Image /Width 1836 /Height 2376 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpeg.length+' >>\nstream\n',jpeg,'\nendstream']);
      const stream='q\n612 0 0 792 0 0 cm\n/Im0 Do\nQ\n';obj(5,['<< /Length '+enc.encode(stream).length+' >>\nstream\n',stream,'endstream']);
      const xref=n;put('xref\n0 6\n0000000000 65535 f \n');for(let i=1;i<=5;i++)put(String(offsets[i]).padStart(10,'0')+' 00000 n \n');put('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');

      return new Blob(parts,{type:'application/pdf'});
    }
  }
  function markDocument(doc,bits){
    [...doc.querySelectorAll('[data-mark]')].forEach((m,i)=>{
      const yes=bits[i]==='1';m.textContent=yes?'✓':'';m.dataset.checked=yes?'1':'0';
      m.setAttribute('aria-label',yes?t.marked:t.unmarked);
    });
  }
  function activateDocument(doc,bits){
    markDocument(doc,bits);
    const status=doc.querySelector('[data-pdf-status]');
    const share=doc.querySelector('[data-share-pdf]');
    let href=null, file=null;
    try{
      const blob=makePDF(doc,bits);
      href=URL.createObjectURL(blob);
      doc.querySelectorAll('[data-open-pdf],[data-save-pdf]').forEach(a=>{a.href=href;a.hidden=false});
      if(typeof File==='function'&&typeof navigator.share==='function'&&typeof navigator.canShare==='function'){
        file=new File([blob],pdfFileName,{type:'application/pdf'});
        if(navigator.canShare({files:[file]})){
          share.hidden=false;
          share.onclick=async()=>{
            try{await navigator.share({files:[file],title:t.title})}
            catch(e){if(e.name!=='AbortError')status.textContent=t.error}
          };
        }
      }
    }catch(e){status.textContent=t.unavailable;console.error('FS17 PDF generation failed',e)}
    const print=doc.querySelector('[data-print-doc]');
    if(print){print.hidden=false;print.onclick=()=>window.print()}
    return ()=>{if(href)URL.revokeObjectURL(href)};
  }
  const doc=document.querySelector('[data-fs17-print]');
  if(doc){
    let dispose=()=>{};
    const refresh=()=>{dispose();doc.querySelectorAll('[data-open-pdf],[data-save-pdf],[data-share-pdf]').forEach(el=>{el.hidden=true;if(el.tagName==='A')el.removeAttribute('href')});doc.querySelector('[data-pdf-status]').textContent='';dispose=activateDocument(doc,bitsFromHash())};
    refresh();window.addEventListener('hashchange',refresh);
    // Do not revoke on pagehide: browser back/forward cache can restore the document.
    return;
  }
  const root=document.querySelector('.e4-check-tools');if(!root)return;
  const boxes=[...document.querySelectorAll('.e3-checklist input[type=checkbox]')],link=root.querySelector('[data-e4-print]'),reset=root.querySelector('[data-e4-reset]');
  if(boxes.length!==6||!link||!reset)return;
  const bits=()=>boxes.map(x=>x.checked?'1':'0').join('');
  const refresh=()=>{const u=new URL(link.getAttribute('href'),location.href);u.hash=bits();link.href=u.href};
  reset.hidden=false;
  let panel=null,dispose=()=>{};
  function closePanel(restore=true){
    dispose();dispose=()=>{};
    document.body.classList.remove('fs17-document-open');
    if(panel){panel.remove();panel=null}
    link.setAttribute('aria-expanded','false');
    if(restore){link.focus({preventScroll:true});link.scrollIntoView({block:'center',behavior:'auto'})}
  }
  function showPanel(){
    closePanel(false);refresh();
    const p=document.createElement('section');p.className='e42-document';p.id='fs17-inline-document';p.setAttribute('aria-labelledby','fs17-inline-title');
    p.innerHTML='<header><p>FINANCIAL STREAM LLC</p><h3 id="fs17-inline-title" data-print-title tabindex="-1"></h3><small></small></header><div class="e42-tools"><button type="button" data-share-pdf hidden></button><a data-open-pdf hidden></a><a data-save-pdf hidden></a><a data-standalone></a><button type="button" data-close></button></div><p class="e42-status" data-pdf-status role="status"></p><p class="e42-help"></p><ol></ol><p class="warning"></p>';
    p.querySelector('h3').textContent=t.title;p.querySelector('small').textContent=t.sub;
    p.querySelector('[data-share-pdf]').textContent=t.share;p.querySelector('[data-open-pdf]').textContent=t.open;
    const save=p.querySelector('[data-save-pdf]');save.textContent=t.save;save.download=pdfFileName;
    const standalone=p.querySelector('[data-standalone]');standalone.textContent=t.standalone;standalone.href=link.href;
    p.querySelector('[data-close]').textContent=t.close;p.querySelector('[data-close]').onclick=()=>closePanel();
    p.querySelector('.e42-help').textContent=t.help;
    p.querySelector('.warning').textContent=document.querySelector('.e3-check-note').textContent.trim();
    for(const box of boxes){
      const li=document.createElement('li'),m=document.createElement('span'),item=document.createElement('span');
      m.className='mark';m.dataset.mark='';item.className='item';item.textContent=box.closest('label').querySelector('span:last-child').textContent;
      li.append(m,item);p.querySelector('ol').append(li);
    }
    root.after(p);panel=p;document.body.classList.add('fs17-document-open');dispose=activateDocument(p,bits());link.setAttribute('aria-expanded','true');
    const heading=p.querySelector('h3');heading.focus({preventScroll:true});p.scrollIntoView({block:'start',behavior:'instant'});
  }
  const changed=()=>{refresh();if(panel)closePanel(false)};
  boxes.forEach(x=>x.addEventListener('change',changed));window.addEventListener('pageshow',refresh);
  link.setAttribute('aria-expanded','false');link.addEventListener('click',e=>{
    refresh();if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    try{showPanel();e.preventDefault()}catch(err){closePanel(false);console.error('FS17 inline document failed',err)}
  });
  reset.addEventListener('click',()=>{boxes.forEach(x=>x.checked=false);changed()});refresh();
})();
