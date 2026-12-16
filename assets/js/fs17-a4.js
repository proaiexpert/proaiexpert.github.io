/* FS17 E4.1 — local checklist snapshot; no storage, submission or tax assessment. */
(()=>{
  const doc=document.querySelector('[data-fs17-print]');
  if(doc){
    const ru=document.documentElement.lang==='ru',bits=/^#[01]{6}$/.test(location.hash)?location.hash.slice(1):'000000';
    const marks=[...doc.querySelectorAll('[data-mark]')];
    marks.forEach((m,i)=>{const yes=bits[i]==='1';m.textContent=yes?'✓':'';m.dataset.checked=yes?'1':'0';m.setAttribute('aria-label',yes?(ru?'Отмечено':'Marked'):(ru?'Не отмечено':'Not marked'))});
    const print=doc.querySelector('[data-print-doc]');print.hidden=false;print.addEventListener('click',()=>window.print());
    // Actual, independent one-page US Letter PDF. Rasterized at 216 dpi to preserve Cyrillic glyphs and marks without external fonts or libraries.
    try{
      const cv=document.createElement('canvas');cv.width=1836;cv.height=2376;const g=cv.getContext('2d');g.scale(3,3);
      g.fillStyle='#ffffff';g.fillRect(0,0,612,792);g.fillStyle='#16756f';g.fillRect(42,42,528,3);
      const text=(s,x,y,size=12,color='#102b3b',family='Arial')=>{g.font=size+'px '+family;g.fillStyle=color;g.fillText(s,x,y)};
      const wrap=(s,x,y,max,size=12,line=16,color='#102b3b',family='Arial')=>{g.font=size+'px '+family;g.fillStyle=color;let row='';for(const w of s.split(/\s+/)){let v=row?row+' '+w:w;if(g.measureText(v).width>max&&row){g.fillText(row,x,y);y+=line;row=w}else row=v}if(row){g.fillText(row,x,y);y+=line}return y};
      text('FINANCIAL STREAM LLC',42,66,13,'#16756f');
      let y=wrap(doc.querySelector('h1').textContent,42,95,528,24,28,'#102b3b','Georgia');text(doc.querySelector('header small').textContent,42,y+2,12,'#4f666b');y+=30;
      [...doc.querySelectorAll('li')].forEach((li,i)=>{g.strokeStyle='#176e66';g.lineWidth=1.3;g.strokeRect(43,y-11,15,15);if(bits[i]==='1'){g.beginPath();g.moveTo(46,y-4);g.lineTo(50,y);g.lineTo(56,y-8);g.stroke()}y=wrap(li.querySelector('.item').textContent,70,y,500,12,16)+7;g.strokeStyle='#d4ddd7';g.lineWidth=.6;g.beginPath();g.moveTo(42,y);g.lineTo(570,y);g.stroke();y+=20});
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
      const href=URL.createObjectURL(new Blob(parts,{type:'application/pdf'}));for(const a of doc.querySelectorAll('[data-open-pdf],[data-save-pdf]')){a.href=href;a.hidden=false}
    }catch(e){console.error('FS17 PDF generation failed',e)}
    return;
  }
  const root=document.querySelector('.e4-check-tools');if(!root)return;
  const boxes=[...document.querySelectorAll('.e3-checklist input[type=checkbox]')],link=root.querySelector('[data-e4-print]');
  const refresh=()=>{const u=new URL(link.getAttribute('href'),location.href);u.hash=boxes.map(x=>x.checked?'1':'0').join('');link.href=u.href};
  root.querySelector('.e4-check-buttons').hidden=false;
  boxes.forEach(x=>x.addEventListener('change',refresh));window.addEventListener('pageshow',refresh);link.addEventListener('click',refresh);
  root.querySelector('[data-e4-reset]').addEventListener('click',()=>{boxes.forEach(x=>x.checked=false);refresh()});refresh();
})();
